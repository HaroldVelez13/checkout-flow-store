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

  @Column({ type: 'uuid' })
  transactionId: string;

  @Column({ type: 'uuid' })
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
