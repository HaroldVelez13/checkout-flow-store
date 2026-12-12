import { IsUUID } from 'class-validator';

export class GetDeliveryDto {
  @IsUUID('4')
  id: string;
}
