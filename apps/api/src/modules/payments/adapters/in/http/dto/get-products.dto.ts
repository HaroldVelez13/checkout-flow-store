import { IsOptional, IsInt, Min, Max, IsString } from 'class-validator';

export class GetProductsDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  page?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @IsOptional()
  @IsString()
  cat?: string;

  @IsOptional()
  @IsString()
  search?: string;
}
