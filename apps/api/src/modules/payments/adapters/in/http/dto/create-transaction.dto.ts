import {
  IsEmail,
  IsInt,
  IsString,
  IsUUID,
  Min,
  IsOptional,
  IsNotEmpty,
  ValidateNested,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CustomerDeliveryDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsString()
  phone: string;

  @IsNotEmpty()
  @IsString()
  address: string;

  @IsNotEmpty()
  @IsString()
  city: string;

  @IsNotEmpty()
  @IsString()
  departamento: string;
}

export class DeliveryDetailDto {
  @IsNotEmpty()
  @IsString()
  address: string;

  @IsNotEmpty()
  @IsString()
  city: string;

  @IsNotEmpty()
  @IsString()
  departamento: string;

  @IsInt()
  @Min(1)
  quantity: number;
}

export class CreateTransactionDto {
  @IsUUID('4')
  productId: string;

  @IsInt()
  @Min(1)
  quantity: number;

  @ValidateNested()
  @Type(() => CustomerDeliveryDto)
  @IsObject()
  customer: CustomerDeliveryDto;

  @ValidateNested()
  @Type(() => DeliveryDetailDto)
  @IsObject()
  delivery: DeliveryDetailDto;

  @IsString()
  acceptanceToken: string;

  @IsOptional()
  @IsString()
  cardToken?: string;
}
