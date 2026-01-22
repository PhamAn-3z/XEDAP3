import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Role } from './role.entity';
import { UserProfile } from './user-profile.entity';

@Entity({ name: 'users' })
export class User {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: string;

  @Index()
  @Column({ type: 'bigint', name: 'role_id', nullable: false })
  roleId: string;

  // Keep ManyToOne for easy join user -> role
  @ManyToOne(() => Role, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 255, nullable: false })
  email: string;

  @Column({
    type: 'varchar',
    length: 255,
    name: 'password_hash',
    nullable: false,
  })
  passwordHash: string;

  @Column({ type: 'varchar', length: 150, name: 'full_name', nullable: true })
  fullName?: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  phone?: string;

  @Column({ type: 'text', name: 'avatar_url', nullable: true })
  avatarUrl?: string;

  @Column({
    type: 'boolean',
    name: 'is_active',
    nullable: false,
    default: true,
  })
  isActive: boolean;

  @Column({
    type: 'boolean',
    name: 'email_verified',
    nullable: false,
    default: false,
  })
  emailVerified: boolean;

  @CreateDateColumn({
    type: 'timestamptz',
    name: 'created_at',
    nullable: false,
    default: () => 'now()',
  })
  createdAt: Date;

  @UpdateDateColumn({
    type: 'timestamptz',
    name: 'updated_at',
    nullable: false,
    default: () => 'now()',
  })
  updatedAt: Date;

  @Column({ type: 'text', name: 'refresh_token_hash', nullable: true })
  refreshTokenHash: string | null;

  @Column({ type: 'int', name: 'token_version', default: 1 })
  tokenVersion: number;

  //Keep: user <-> profile is core and frequently used
  @OneToOne(() => UserProfile, (p) => p.user)
  profile: UserProfile;
}