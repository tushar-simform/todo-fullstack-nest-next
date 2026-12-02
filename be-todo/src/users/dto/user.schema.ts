import { z } from 'zod';
import { TODO_MESSAGES } from '../../constants/index.js';
import { isValidTimeZone } from '../../common/time/zoned-time.js';

export const updateProfileSchema = z.object({
  timezone: z
    .string()
    .max(64)
    .refine(isValidTimeZone, { message: TODO_MESSAGES.invalidTimezone }),
});

export type UpdateProfileDto = z.infer<typeof updateProfileSchema>;
