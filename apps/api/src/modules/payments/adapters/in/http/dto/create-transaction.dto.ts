import {
  IsEmail,
  IsInt,
  IsString,
  IsUUID,
  Min,
  IsOptional,
} from 'class-validator';

export class CreateTransactionDto {
  @IsUUID('4')
  productId: string;

  @IsInt()
  @Min(1)
  quantity: number;

  @IsEmail()
  customerEmail: string;

  @IsString()
  customerName: string;

  @IsString()
  acceptanceToken: string;

  @IsOptional()
  @IsString()
  cardToken?: string;
}
