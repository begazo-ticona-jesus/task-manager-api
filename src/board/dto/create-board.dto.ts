import { IsNotEmpty, IsString, MaxLength, IsNumber } from 'class-validator';

export class CreateBoardDto {
  @IsNotEmpty({ message: 'El nombre del proyecto es obligatorio' })
  @IsString({ message: 'El nombre debe ser texto' })
  @MaxLength(100, { message: 'El nombre no puede exceder 100 caracteres' })
  nombre: string;

  @IsNotEmpty({ message: 'El ID del proyecto es obligatorio' })
  @IsNumber({}, { message: 'El ID del proyecto debe ser un número' })
  project: number;
}
