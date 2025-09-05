import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from './user/user.module';
import { ProjectModule } from './project/project.module';
import { ProjectMembersModule } from './project-members/project-members.module';
import { BoardModule } from './board/board.module';
import { ColumnBoardModule } from './column-board/column-board.module';
import { TaskModule } from './task/task.module';
import { TaskAssignmentModule } from './task-assignment/task-assignment.module';
import { ChatModule } from './chat/chat.module';
import * as dotenv from 'dotenv';

dotenv.config();

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
      autoLoadEntities: true,
      synchronize: false,
      migrationsRun: true,
    }),
    UserModule,
    ProjectModule,
    ProjectMembersModule,
    BoardModule,
    ColumnBoardModule,
    TaskModule,
    TaskAssignmentModule,
    ChatModule,
  ],
})
export class AppModule {}
