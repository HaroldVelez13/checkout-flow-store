import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  VersionColumn,
} from 'typeorm';
import { TransactionStatus } from '../../../domain/transaction.js';
import { ProductOrm } from './product.orm-entity.js';
import { CustomerOrm } from './customer.orm-entity.js';

@Entity('transactions')
@Index(['reference'], { unique: true })
@Check('"amountInCents" > 0')
export class TransactionOrm {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  reference: string;

  @Column('bigint')
  amountInCents: string;

  @Column('int')
  quantity: number;

  @Column()
  currency: string;

  @Column()
  status: TransactionStatus;

  @ManyToOne(() => ProductOrm)
  @JoinColumn({ name: 'productId' })
  productId: string;

  @ManyToOne(() => CustomerOrm)
  @JoinColumn({ name: 'customerId' })
  customerId: string | null;

  @Column({ nullable: true, type: 'varchar' })
  wompiId: string | null;

  @Column({ nullable: true, type: 'varchar' })
  acceptanceToken: string | null;

  @VersionColumn()
  version: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
