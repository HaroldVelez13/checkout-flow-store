/**
 * Wompi adapter - wraps Wompi-specific gateway operations.
 * Provides acceptance token retrieval from Wompi merchants endpoint.
 */
import type { WompiGateway } from '../application/ports.js';
import { WompiMerchantsGateway } from './api.adapter.js';

export class WompiAdapter {
  private readonly merchantsGateway: WompiGateway;

  constructor(merchantsGateway?: WompiGateway) {
    this.merchantsGateway = merchantsGateway ?? new WompiMerchantsGateway();
  }

  async getAcceptanceToken(): Promise<string> {
    return this.merchantsGateway.getAcceptanceToken();
  }
}
