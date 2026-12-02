import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module.js';
import { TodoCompletion } from './entities/todo-completion.entity.js';
import { Todo } from './entities/todo.entity.js';
import { TodosController } from './todos.controller.js';
import { TodosService } from './todos.service.js';

@Module({
  imports: [UsersModule, TypeOrmModule.forFeature([Todo, TodoCompletion])],
  controllers: [TodosController],
  providers: [TodosService],
})
export class TodosModule {}
