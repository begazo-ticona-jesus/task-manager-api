import { Module } from '@nestjs/common';
import { ColumnBoardService } from './column-board.service';
import { ColumnBoardController } from './column-board.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ColumnBoard } from './entities/column-board.entity';
import { Board } from 'src/board/entities/board.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ColumnBoard, Board])],
  controllers: [ColumnBoardController],
  providers: [ColumnBoardService],
})
export class ColumnBoardModule {}
