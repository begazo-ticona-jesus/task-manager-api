import { Expose, Type } from 'class-transformer';
import { ColumnBoard } from '../../column-board/entities/column-board.entity';

export class TaskResponseDto {
  @Expose()
  id: number;

  @Expose()
  title: string;

  @Expose()
  description: string;

  @Expose()
  @Type(() => ColumnBoard)
  column: ColumnBoard;

  @Expose()
  orderOnColumn: number;
}
