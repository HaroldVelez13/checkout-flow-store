import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  VersionColumn,
} from 'typeorm';

@Entity('products')
@Index(['name'], { unique: true })
@Check('"stock" >= 0')
@Check('"reservedStock" >= 0')
export class ProductOrm {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  description: string;

  @Column()
  category: string;

  @Column('bigint')
  price: string;

  @Column({ default: 'COP' })
  currency: string;

  @Column()
  imageUrl: string;

  @Column('int')
  stock: number;

  @Column('int', { default: 0 })
  reservedStock: number;

  @VersionColumn()
  version: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  deletedAt: Date;
}
