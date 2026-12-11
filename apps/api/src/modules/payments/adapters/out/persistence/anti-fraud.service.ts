/**
 * AntiFraudService - reglas de prevención de fraude para pagos.
 * Rate-limit en memoria (Map con TTL). No var, solo const/let necesario.
 * Early returns por cada regla. Devuelve Result<void, FraudError>.
 */

import { Injectable } from '@nestjs/common';
import { err, ok, Result } from 'neverthrow';
import { Money } from '../../../domain/value-objects/money.vo.js';
import { Stock } from '../../../domain/value-objects/stock.vo.js';

const MAX_AMOUNT_CENTS = 200_000_000; // 2.000.000 COP
const MAX_IP_ATTEMPTS_PER_MIN = 3;
const MAX_CARD_FAILURES = 5;
const CARD_FAILURE_WINDOW_MS = 10 * 60 * 1000; // 10 minutos
const IP_WINDOW_MS = 60 * 1000; // 1 minuto

export interface FraudInput {
  ip: string;
  amount: number;
  productId: string;
  quantity: number;
  cardNumberLast4: string;
}

export interface FraudError {
  kind: string;
  message: string;
}

interface AttemptRecord {
  timestamp: number;
}

@Injectable()
export class AntiFraudService {
  private readonly ipAttempts = new Map<string, number[]>();
  private readonly cardFailures = new Map<string, number[]>();

  private now(): number {
    return Date.now();
  }

  private prune(timestamps: number[], windowMs: number): number[] {
    const cutoff = this.now() - windowMs;
    return timestamps.filter((t) => t > cutoff);
  }

  private recordAttempt(
    map: Map<string, number[]>,
    key: string,
    windowMs: number,
  ): void {
    const attempts = this.prune(map.get(key) ?? [], windowMs);
    attempts.push(this.now());
    map.set(key, attempts);
  }

  /**
   * Ejecuta todas las reglas de fraude con early returns.
   * También registra el intento de IP al pasar la regla de rate-limit.
   */
  check(input: FraudInput): Result<void, FraudError> {
    // Regla 1: monto máximo (Money VO valida el monto)
    const moneyResult = Money.create(String(input.amount), 'COP');
    if (moneyResult.isErr()) {
      return err({ kind: 'invalid_amount', message: moneyResult.error.message });
    }
    if (input.amount > MAX_AMOUNT_CENTS) {
      return err({
        kind: 'amount_exceeded',
        message: `Monto supera el máximo de ${MAX_AMOUNT_CENTS} centavos`,
      });
    }

    // Regla 2: rate-limit por IP (máximo 3 intentos por minuto)
    const ipAttempts = this.prune(
      this.ipAttempts.get(input.ip) ?? [],
      IP_WINDOW_MS,
    );
    if (ipAttempts.length >= MAX_IP_ATTEMPTS_PER_MIN) {
      return err({
        kind: 'ip_rate_limited',
        message: 'Demasiados intentos por IP. Intente más tarde.',
      });
    }
    this.recordAttempt(this.ipAttempts, input.ip, IP_WINDOW_MS);

    // Regla 3: stock válido mediante Stock VO (quantity reservable)
    const stockResult = Stock.create(input.quantity, 0);
    if (stockResult.isErr()) {
      return err({ kind: 'invalid_stock', message: stockResult.error.message });
    }
    if (!stockResult.value.canReserve(input.quantity)) {
      return err({ kind: 'insufficient_stock', message: 'Stock insuficiente' });
    }

    // Regla 4: bloqueo por tarjeta con 5+ intentos fallidos en 10 min
    const failures = this.prune(
      this.cardFailures.get(input.cardNumberLast4) ?? [],
      CARD_FAILURE_WINDOW_MS,
    );
    if (failures.length >= MAX_CARD_FAILURES) {
      return err({
        kind: 'card_blocked',
        message: 'Tarjeta bloqueada por intentos fallidos repetidos',
      });
    }

    return ok(undefined);
  }

  /**
   * Registra un intento fallido de tarjeta para el anti-fraude.
   */
  recordCardFailure(cardNumberLast4: string): void {
    this.recordAttempt(this.cardFailures, cardNumberLast4, CARD_FAILURE_WINDOW_MS);
  }
}
