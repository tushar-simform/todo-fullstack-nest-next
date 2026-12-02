import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { TODO_REMINDERS_TABLE } from '../../constants/index.js';

/** One claimed reminder per todo occurrence; the unique key is the exactly-once guard (first insert sends). */
@Entity(TODO_REMINDERS_TABLE)
@Unique('todo_reminders_todo_id_occurrence_date_key', [
  'todoId',
  'occurrenceDate',
])
export class TodoReminder {
  @PrimaryGeneratedColumn('uuid', {
    primaryKeyConstraintName: 'todo_reminders_pkey',
  })
  id: string;

  @Column({ name: 'todo_id', type: 'uuid' })
  todoId: string;

  @Column({ name: 'occurrence_date', type: 'date' })
  occurrenceDate: string;

  /** Null while claimed but not yet delivered. */
  @Column({ name: 'sent_at', type: 'timestamptz', nullable: true })
  sentAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
