import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Mailer } from '@nestjs/mail';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Not, Repository } from 'typeorm';
import { REMINDER_LOOKAHEAD_HOURS } from '../../constants/index.js';
import { User } from '../../users/entities/user.entity.js';
import { TodoCompletion } from '../../todos/entities/todo-completion.entity.js';
import { TodoReminder } from '../entities/todo-reminder.entity.js';
import { Todo } from '../../todos/entities/todo.entity.js';
import { reminderEmail } from '../mail/reminder-emails.js';
import { findDueReminders } from '../scheduling/due-reminders.js';

const MS_PER_HOUR = 3_600_000;

/**
 * Runs every minute. Exactly-once is enforced by the database: a reminder is claimed by
 * inserting a `todo_reminders` row and only the insert that succeeds sends the mail,
 * so restarts and multiple instances can't double-send.
 */
@Injectable()
export class RemindersService {
  private readonly logger = new Logger(RemindersService.name);

  constructor(
    @InjectRepository(Todo) private readonly todos: Repository<Todo>,
    @InjectRepository(TodoCompletion)
    private readonly completions: Repository<TodoCompletion>,
    @InjectRepository(TodoReminder)
    private readonly reminders: Repository<TodoReminder>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly mailer: Mailer,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async run(now = new Date()): Promise<void> {
    try {
      await this.sendDueReminders(now);
    } catch (error) {
      this.logger.error('Reminder run failed', error);
    }
  }

  async sendDueReminders(now: Date): Promise<void> {
    const todos = await this.candidates(now);
    if (todos.length === 0) return;

    const users = new Map(
      (
        await this.users.find({
          where: {
            id: In([...new Set(todos.map((t) => t.userId))]),
            emailVerifiedAt: Not(IsNull()),
          },
        })
      ).map((u) => [u.id, u]),
    );
    const completed = await this.completedDates(todos);

    for (const todo of todos) {
      const user = todo.userId ? users.get(todo.userId) : undefined;
      if (!user || !todo.reminderOption) continue;
      const due = findDueReminders(
        {
          reminderOption: todo.reminderOption,
          isCompleted: todo.isCompleted,
          dueAt: todo.dueAt,
          repeatDays: todo.repeatDays,
          repeatTime: todo.repeatTime,
          repeatStartDate: todo.repeatStartDate,
        },
        user.timezone,
        now,
        completed.get(todo.id),
      );
      for (const reminder of due) {
        await this.send(todo, user, reminder.occurrenceDate, reminder.due);
      }
    }
  }

  /** Todos with a reminder that could be due soon: one-time ones due within a day, and all repeating ones. */
  private candidates(now: Date): Promise<Todo[]> {
    const horizon = new Date(
      now.getTime() + REMINDER_LOOKAHEAD_HOURS * MS_PER_HOUR,
    );
    return this.todos
      .createQueryBuilder('todo')
      .where('todo.reminderOption IS NOT NULL')
      .andWhere(
        `(
          (cardinality(todo.repeatDays) = 0
            AND todo.isCompleted = false
            AND todo.dueAt > :now AND todo.dueAt <= :horizon)
          OR cardinality(todo.repeatDays) > 0
        )`,
        { now, horizon },
      )
      .getMany();
  }

  private async completedDates(
    todos: Todo[],
  ): Promise<Map<string, Set<string>>> {
    const repeating = todos.filter((t) => t.repeatDays.length > 0);
    const map = new Map<string, Set<string>>();
    if (repeating.length === 0) return map;
    const rows = await this.completions.find({
      where: { todoId: In(repeating.map((t) => t.id)) },
    });
    for (const { todoId, occurrenceDate } of rows) {
      const set = map.get(todoId) ?? new Set<string>();
      set.add(occurrenceDate);
      map.set(todoId, set);
    }
    return map;
  }

  private async send(
    todo: Todo,
    user: User,
    occurrenceDate: string,
    due: Date,
  ): Promise<void> {
    const claim = await this.reminders
      .createQueryBuilder()
      .insert()
      .into(TodoReminder)
      .values({ todoId: todo.id, occurrenceDate })
      .orIgnore()
      .returning('id')
      .execute();
    // Nothing inserted: another run (or instance) already claimed it.
    if (claim.raw.length === 0) return;

    try {
      await this.mailer.send({
        to: user.email,
        ...reminderEmail({
          title: todo.title,
          description: todo.description,
          due,
          timeZone: user.timezone,
        }),
      });
      await this.reminders.update(
        { todoId: todo.id, occurrenceDate },
        { sentAt: new Date() },
      );
    } catch (error) {
      // Release the claim so the next run (within the grace period) retries.
      await this.reminders.delete({ todoId: todo.id, occurrenceDate });
      this.logger.error(`Could not send reminder for todo ${todo.id}`, error);
    }
  }
}
