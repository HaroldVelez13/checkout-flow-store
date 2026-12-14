import { IsEmail, IsString, Matches } from 'class-validator';

export class CreateCustomerDto {
  @IsEmail()
  email: string;

  @IsString()
  name: string;

  @IsString()
  @Matches(/^\d{10}$/, { message: 'Phone must be 10 digits' })
  phone: string;

  @IsString()
  address: string;

  @IsString()
  city: string;

  @IsString()
  departamento: string;
}
