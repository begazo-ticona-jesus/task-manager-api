import { Expose, Type } from 'class-transformer';
import { BoardResponseDto } from '../../board/dto/board-response.dto';

export class ColumnBoardResponseDto {
  @Expose()
  id: number;

  @Expose()
  title: string;

  @Expose()
  orderOnBoard: number;

  @Expose()
  @Type(() => BoardResponseDto)
  board: BoardResponseDto;
}
