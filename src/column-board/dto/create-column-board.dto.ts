import { IsNotEmpty, IsNumber, IsString, MaxLength } from 'class-validator';

export class CreateColumnBoardDto {
  @IsNotEmpty({ message: 'El título es obligatorio' })
  @IsString({ message: 'El título debe ser texto' })
  @MaxLength(100, { message: 'El título no puede exceder 100 caracteres' })
  title: string;

  @IsNotEmpty({ message: 'El ID del board es obligatorio' })
  @IsNumber({}, { message: 'El ID del board debe ser un número' })
  board: number;
}
