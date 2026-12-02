import { Body, Controller, HttpCode, HttpStatus, Patch } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { USERS_ME_ROUTE, USERS_ROUTE } from '../constants/index.js';
import {
  updateProfileSchema,
  type UpdateProfileDto,
} from './dto/user.schema.js';
import { UsersService } from './users.service.js';

@Controller(USERS_ROUTE)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  /** The browser sends its timezone here so reminders go out at the right local time. */
  @Patch(USERS_ME_ROUTE)
  @HttpCode(HttpStatus.NO_CONTENT)
  async updateMe(
    @CurrentUser('id') userId: string,
    @Body({ schema: updateProfileSchema }) dto: UpdateProfileDto,
  ): Promise<void> {
    await this.users.setTimezone(userId, dto.timezone);
  }
}
