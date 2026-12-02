import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { DEFAULT_TIMEZONE, USERS_TABLE } from '../../constants/index.js';

@Entity(USERS_TABLE)
@Unique('users_email_key', ['email'])
export class User {
  @PrimaryGeneratedColumn('uuid', { primaryKeyConstraintName: 'users_pkey' })
  id: string;

  /** Stored trimmed + lowercase (see UsersService.normalizeEmail). */
  @Column({ type: 'varchar', length: 320 })
  email: string;

  /** scrypt hash from PasswordHasher. Never returned by the API. */
  @Column({ name: 'password_hash', type: 'text' })
  passwordHash: string;

  /** Set once the owner proves the address with an emailed code. Null = can't log in. */
  @Column({ name: 'email_verified_at', type: 'timestamptz', nullable: true })
  emailVerifiedAt: Date | null;

  /** IANA timezone, e.g. `Asia/Kolkata`. Places "9 AM" and repeating times. */
  @Column({ type: 'varchar', length: 64, default: DEFAULT_TIMEZONE })
  timezone: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
