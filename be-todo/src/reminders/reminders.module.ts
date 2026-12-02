import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity.js';
import { TodoCompletion } from '../todos/entities/todo-completion.entity.js';
import { Todo } from '../todos/entities/todo.entity.js';
import { TodoReminder } from './entities/todo-reminder.entity.js';
import { RemindersService } from './services/reminders.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Todo, TodoCompletion, TodoReminder, User]),
  ],
  providers: [RemindersService],
})
export class RemindersModule {}
