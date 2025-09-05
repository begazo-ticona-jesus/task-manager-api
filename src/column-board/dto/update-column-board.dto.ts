import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateColumnBoardDto } from './create-column-board.dto';

export class UpdateColumnBoardDto extends PartialType(
  OmitType(CreateColumnBoardDto, ['board' as const]),
) {}
