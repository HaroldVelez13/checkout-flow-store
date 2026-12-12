import { IsEmail, IsOptional, IsString } from 'class-validator';

export class GetCustomersDto {
  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  name?: string;
}
