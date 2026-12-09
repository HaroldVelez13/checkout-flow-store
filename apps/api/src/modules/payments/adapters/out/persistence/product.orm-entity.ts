import { Column, Entity, Index, PrimaryGeneratedColumn, VersionColumn } from 'typeorm';

@Entity('products')
@Index(['name'], { unique: true })
export class ProductOrm {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column('bigint')
  price: string;

  @Column('int')
  stock: number;

  @VersionColumn()
  version: number;
}
