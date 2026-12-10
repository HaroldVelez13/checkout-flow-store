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
import { TransactionStatus } from '../../../domain/transaction.js';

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

  @Column()
  currency: string;

  @Column()
  status: TransactionStatus;

  @Column()
  productId: string;

  @Column({ nullable: true })
  customerId: string | null;

  @Column({ nullable: true })
  wompiId: string | null;

  @Column({ nullable: true })
  acceptanceToken: string | null;

  @VersionColumn()
  version: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
