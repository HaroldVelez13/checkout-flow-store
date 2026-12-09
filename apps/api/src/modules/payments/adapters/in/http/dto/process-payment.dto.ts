import { IsUUID, IsString, IsInt, Min, Max } from 'class-validator';

export class ProcessPaymentDto {
  @IsUUID('4')
  transactionId: string;

  @IsString()
  cardToken: string;

  @IsInt()
  @Min(1)
  @Max(36)
  installments: number;
}
