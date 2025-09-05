import { Module } from '@nestjs/common';
import { TaskService } from './task.service';
import { TaskController } from './task.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Task } from './entities/task.entity';
import { ColumnBoard } from 'src/column-board/entities/column-board.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Task, ColumnBoard])],
  controllers: [TaskController],
  providers: [TaskService],
})
export class TaskModule {}
