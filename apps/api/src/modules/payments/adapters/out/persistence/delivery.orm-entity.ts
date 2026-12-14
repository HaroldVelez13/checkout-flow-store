import {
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
import { DeliveryStatus } from '../../../domain/delivery.js';
import { TransactionOrm } from './transaction.orm-entity.js';
import { CustomerOrm } from './customer.orm-entity.js';

@Entity('deliveries')
@Index(['transactionId'], { unique: true })
export class DeliveryOrm {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => TransactionOrm)
  @JoinColumn({ name: 'transactionId' })
  transactionId: string;

  @ManyToOne(() => CustomerOrm)
  @JoinColumn({ name: 'customerId' })
  customerId: string;

  @Column()
  address: string;

  @Column()
  city: string;

  @Column({ type: 'varchar' })
  departamento: string;

  @Column('int')
  quantity: number;

  @Column()
  status: DeliveryStatus;

  @VersionColumn()
  version: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
