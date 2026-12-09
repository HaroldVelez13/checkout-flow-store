import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  VersionColumn,
} from 'typeorm';
import { DeliveryStatus } from '../../../domain/delivery.js';

@Entity('deliveries')
@Index(['transactionId'], { unique: true })
export class DeliveryOrm {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  transactionId: string;

  @Column()
  customerId: string;

  @Column()
  address: string;

  @Column()
  city: string;

  @Column()
  status: DeliveryStatus;

  @VersionColumn()
  version: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
