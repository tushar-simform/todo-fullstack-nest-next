export const TODO_MESSAGES = {
  notFound: (id: string) => `Todo ${id} not found`,
  updateRequiresField: 'At least one field must be provided',
  dueDateRequired: 'Choose a due date, or pick the days to repeat on',
  dueTimeRequired: 'Choose a due time',
  reminderNotAllowed: 'That reminder does not fit this due time',
  invalidTimezone: 'Unknown timezone',
} as const;

export const AUTH_MESSAGES = {
  invalidCredentials: 'Invalid email or password',
  invalidCode: 'Invalid or expired code',
  emailNotVerified: 'Verify your email to continue',
  emailTaken: 'An account with this email already exists',
} as const;
