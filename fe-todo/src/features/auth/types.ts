export type AuthUser = { id: string; email: string; /** IANA timezone used for reminder emails. */ timezone: string };

/** React clears uncontrolled fields after submit, so `email` (and `code`) are echoed back. */
export type AuthFormState =
  | { error?: string; notice?: string; email?: string; code?: string; retryAfter?: number }
  | undefined;

export type LoginState = AuthFormState;
export type RegisterState = AuthFormState;
