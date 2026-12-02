import { UsersService } from '../../users/users.service.js';

export function accountEmail(req: { body?: { email?: unknown } }): string {
  const email = req.body?.email;
  return typeof email === 'string' ? UsersService.normalizeEmail(email) : '';
}
