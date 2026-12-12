import { IsString, IsUUID, IsOptional } from 'class-validator';

export class CreateDeliveryDto {
  @IsUUID('4')
  transactionId: string;

  @IsUUID('4')
  customerId: string;

  @IsString()
  address: string;

  @IsString()
  @IsOptional()
  city?: string;
}
