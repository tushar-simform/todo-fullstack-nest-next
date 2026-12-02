import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, In, Repository } from 'typeorm';
import { DEFAULT_TIMEZONE, TODO_MESSAGES } from '../constants/index.js';
import { UsersService } from '../users/users.service.js';
import {
  reminderProblem,
  type ReminderCandidate,
} from '../reminders/scheduling/reminder-rules.js';
import { TodoCompletion } from './entities/todo-completion.entity.js';
import { Todo } from './entities/todo.entity.js';
import type {
  CreateTodoDto,
  ListTodosQuery,
  UpdateTodoDto,
} from './dto/todo.schema.js';

export type TodoResponse = Omit<Todo, 'repeatTime' | 'userId'> & {
  repeatTime: string | null;
  completedDates: string[];
};

export type TodoPage = {
  items: TodoResponse[];
  /** Matches across all pages (after search). */
  total: number;
  page: number;
  limit: number;
  pageCount: number;
};

/** Updating any of these re-validates the reminder. */
const SCHEDULE_FIELDS = [
  'dueAt',
  'hasDueTime',
  'repeatDays',
  'repeatTime',
  'reminderOption',
] as const;

/** Escape `\`, `%` and `_` so user input is matched literally by `ILIKE`. */
const escapeLike = (text: string) => text.replace(/[\\%_]/g, '\\$&');

const toHourMinute = (time: string | null) => time?.slice(0, 5) ?? null;

function toResponse(todo: Todo, completedDates: string[] = []): TodoResponse {
  return {
    id: todo.id,
    title: todo.title,
    description: todo.description,
    isCompleted: todo.isCompleted,
    dueAt: todo.dueAt,
    hasDueTime: todo.hasDueTime,
    repeatDays: todo.repeatDays,
    repeatTime: toHourMinute(todo.repeatTime),
    repeatStartDate: todo.repeatStartDate,
    reminderOption: todo.reminderOption,
    createdAt: todo.createdAt,
    updatedAt: todo.updatedAt,
    completedDates,
  };
}

@Injectable()
export class TodosService {
  constructor(
    @InjectRepository(Todo) private readonly todos: Repository<Todo>,
    @InjectRepository(TodoCompletion)
    private readonly completions: Repository<TodoCompletion>,
    private readonly users: UsersService,
  ) {}

  async create(userId: string, dto: CreateTodoDto): Promise<TodoResponse> {
    await this.assertReminderFits(userId, {
      dueAt: dto.dueAt ?? null,
      repeatDays: dto.repeatDays ?? [],
      repeatTime: dto.repeatTime ?? null,
      reminderOption: dto.reminderOption ?? null,
    });
    const todo = await this.todos.save(
      this.todos.create({
        userId,
        title: dto.title,
        description: dto.description ?? null,
        dueAt: dto.dueAt ?? null,
        hasDueTime: dto.hasDueTime ?? false,
        repeatDays: dto.repeatDays ?? [],
        repeatTime: dto.repeatTime ?? null,
        repeatStartDate: dto.repeatStartDate ?? null,
        reminderOption: dto.reminderOption ?? null,
      }),
    );
    return toResponse(todo);
  }

  async findAll(userId: string): Promise<TodoResponse[]> {
    const todos = await this.todos.find({
      where: { userId },
      order: { createdAt: 'ASC' },
    });
    return this.withCompletionsFor(todos);
  }

  async findPage(
    userId: string,
    { search, page, limit }: ListTodosQuery,
  ): Promise<TodoPage> {
    const pattern = search ? `%${escapeLike(search)}%` : undefined;
    const [todos, total] = await this.todos.findAndCount({
      // An array of conditions is an OR; `userId` is repeated in each so it always applies.
      where: pattern
        ? [
            { userId, title: ILike(pattern) },
            { userId, description: ILike(pattern) },
          ]
        : { userId },
      // `id` breaks ties so items never repeat or vanish between pages.
      order: { createdAt: 'DESC', id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return {
      items: await this.withCompletionsFor(todos),
      total,
      page,
      limit,
      pageCount: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async findOne(userId: string, id: string): Promise<TodoResponse> {
    return this.withCompletions(await this.findEntity(userId, id));
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateTodoDto,
  ): Promise<TodoResponse> {
    const todo = await this.findEntity(userId, id);
    Object.assign(todo, dto);
    // Only re-check the reminder when the schedule or the reminder itself
    // changed, so renaming or completing an old todo always works.
    if (SCHEDULE_FIELDS.some((field) => field in dto)) {
      await this.assertReminderFits(userId, todo);
    }
    const saved = await this.todos.save(todo);
    return this.withCompletions(saved);
  }

  async remove(userId: string, id: string): Promise<void> {
    const { affected } = await this.todos.delete({ id, userId });
    if (!affected) throw new NotFoundException(TODO_MESSAGES.notFound(id));
  }

  async setCompletion(
    userId: string,
    id: string,
    occurrenceDate: string,
    isCompleted: boolean,
  ): Promise<TodoResponse> {
    const todo = await this.findEntity(userId, id);
    if (isCompleted) {
      await this.completions.upsert({ todoId: id, occurrenceDate }, [
        'todoId',
        'occurrenceDate',
      ]);
    } else {
      await this.completions.delete({ todoId: id, occurrenceDate });
    }
    return this.withCompletions(todo);
  }

  private async assertReminderFits(
    userId: string,
    todo: ReminderCandidate,
  ): Promise<void> {
    if (!todo.reminderOption) return;
    const user = await this.users.findById(userId);
    const problem = reminderProblem(
      todo,
      user?.timezone ?? DEFAULT_TIMEZONE,
      new Date(),
    );
    if (problem === 'time-required')
      throw new BadRequestException(TODO_MESSAGES.dueTimeRequired);
    if (problem === 'not-allowed')
      throw new BadRequestException(TODO_MESSAGES.reminderNotAllowed);
  }

  /** Only finds todos owned by `userId`: other users' ids look like 404s. */
  private async findEntity(userId: string, id: string): Promise<Todo> {
    const todo = await this.todos.findOneBy({ id, userId });
    if (!todo) throw new NotFoundException(TODO_MESSAGES.notFound(id));
    return todo;
  }

  private async withCompletionsFor(todos: Todo[]): Promise<TodoResponse[]> {
    const repeating = todos.filter((t) => t.repeatDays.length > 0);
    const rows = repeating.length
      ? await this.completions.find({
          where: { todoId: In(repeating.map((t) => t.id)) },
        })
      : [];

    const datesByTodo = new Map<string, string[]>();
    for (const { todoId, occurrenceDate } of rows) {
      datesByTodo.set(todoId, [
        ...(datesByTodo.get(todoId) ?? []),
        occurrenceDate,
      ]);
    }
    return todos.map((t) => toResponse(t, datesByTodo.get(t.id)));
  }

  private async withCompletions(todo: Todo): Promise<TodoResponse> {
    const rows = await this.completions.find({ where: { todoId: todo.id } });
    return toResponse(
      todo,
      rows.map((r) => r.occurrenceDate),
    );
  }
}
