import {
  Entity,
  Column,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  PrimaryColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity({ name: 'user_profiles' })
export class UserProfile {
  @PrimaryColumn({ type: 'bigint', name: 'user_id' })
  userId: string;

  @OneToOne(() => User, (u) => u.profile, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'text', nullable: true })
  bio: string | null;

  @Column({ type: 'date', nullable: true })
  birthday: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  gender: string | null;

  @Column({
    type: 'numeric',
    precision: 4,
    scale: 2,
    name: 'reputation_score',
    default: 0,
  })
  reputationScore: string;

  @Column({ type: 'int', name: 'total_sold', default: 0 })
  totalSold: number;

  @Column({ type: 'int', name: 'total_listings', default: 0 })
  totalListings: number;

  @UpdateDateColumn({
    type: 'timestamptz',
    name: 'updated_at',
    default: () => 'now()',
  })
  updatedAt: Date;
}
