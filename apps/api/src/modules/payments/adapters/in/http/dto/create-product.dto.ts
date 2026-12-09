import { IsInt, IsString, Min } from 'class-validator';

// Placeholder DTO: products are seeded, not created via an HTTP endpoint.
// Kept for future use when a creation endpoint is added.
export class CreateProductDto {
  @IsString()
  name: string;

  @IsInt()
  @Min(0)
  price: number;

  @IsInt()
  @Min(0)
  stock: number;
}
