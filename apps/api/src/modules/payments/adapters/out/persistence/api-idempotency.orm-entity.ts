import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

export type IdempotencyStatus = 'PROCESSING' | 'COMPLETED' | 'FAILED';

@Entity('api_idempotency')
@Index(['idempotencyKey'], { unique: true })
export class ApiIdempotencyOrm {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  idempotencyKey: string;

  @Column()
  reference: string;

  @Column('jsonb')
  result: Record<string, unknown>;

  @Column()
  status: IdempotencyStatus;

  @CreateDateColumn()
  createdAt: Date;
}
