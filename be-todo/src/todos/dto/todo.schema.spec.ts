import { describe, expect, it } from 'vitest';
import { createTodoSchema, updateTodoSchema } from './todo.schema.js';

const DUE = '2030-01-01T10:00:00.000Z';

describe('createTodoSchema', () => {
  it('rejects a title-only todo', () => {
    expect(createTodoSchema.safeParse({ title: 'x' }).success).toBe(false);
  });

  it('rejects a blank title', () => {
    expect(
      createTodoSchema.safeParse({ title: '  ', dueAt: DUE }).success,
    ).toBe(false);
  });

  it('accepts a dated todo without a time', () => {
    const r = createTodoSchema.safeParse({
      title: 'x',
      dueAt: DUE,
      hasDueTime: false,
    });
    expect(r.success).toBe(true);
  });

  it('accepts a repeating todo without a due date', () => {
    const r = createTodoSchema.safeParse({ title: 'x', repeatDays: [1, 3] });
    expect(r.success).toBe(true);
  });
});

describe('updateTodoSchema', () => {
  it('still allows a partial update such as completing', () => {
    expect(updateTodoSchema.safeParse({ isCompleted: true }).success).toBe(
      true,
    );
  });

  it('rejects clearing the date of a one-time todo', () => {
    const r = updateTodoSchema.safeParse({ dueAt: null, repeatDays: [] });
    expect(r.success).toBe(false);
  });

  it('allows a null due date for a repeating todo', () => {
    const r = updateTodoSchema.safeParse({ dueAt: null, repeatDays: [2] });
    expect(r.success).toBe(true);
  });
});
