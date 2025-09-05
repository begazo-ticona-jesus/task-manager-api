import { IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateTaskDto {
  @IsNotEmpty({ message: 'El título es obligatorio' })
  @IsString({ message: 'El título debe ser texto' })
  @MaxLength(100, { message: 'El título no puede exceder 100 caracteres' })
  title: string;

  @IsOptional()
  @IsString({ message: 'La descripción debe ser texto' })
  @MaxLength(1000, { message: 'La descripción no puede exceder 1000 caracteres' })
  description?: string;

  @IsNotEmpty({ message: 'El ID de la columna es obligatorio' })
  @IsNumber({}, { message: 'El ID de la columna debe ser un número' })
  column: number;

  @IsOptional()
  @IsNumber({}, { message: 'El orden en la columna debe ser un número' })
  orderOnColumn?: number;
}
