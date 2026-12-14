import { IsString, IsUUID, IsInt, Min } from 'class-validator';

export class CreateDeliveryDto {
  @IsUUID('4')
  transactionId: string;

  @IsUUID('4')
  customerId: string;

  @IsString()
  address: string;

  @IsString()
  city: string;

  @IsString()
  departamento: string;

  @IsInt()
  @Min(1)
  quantity: number;
}
