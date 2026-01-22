// import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

// @Entity('roles')
// export class Role {
//   @PrimaryGeneratedColumn('increment')
//   id: number;

//   @Column({ unique: true })
//   code: string;

//   @Column()
//   name: string;
// }

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity({ name: 'roles' })
export class Role {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  code: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @CreateDateColumn({
    type: 'timestamptz',
    name: 'created_at',
    default: () => 'now()',
  })
  createdAt: Date;
}