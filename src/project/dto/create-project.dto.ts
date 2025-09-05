import { IsNotEmpty, IsString, MaxLength, IsOptional, IsNumber } from 'class-validator';

export class CreateProjectDto {
  @IsNotEmpty({ message: 'El nombre del proyecto es obligatorio' })
  @IsString({ message: 'El nombre debe ser texto' })
  @MaxLength(100, { message: 'El nombre no puede exceder 200 caracteres' })
  nombre: string;

  @IsOptional()
  @IsString({ message: 'La descripción debe ser texto' })
  @MaxLength(1000, { message: 'La descripción no puede exceder 1000 caracteres' })
  descripcion?: string;

  @IsNotEmpty({ message: 'El ID del propietario es obligatorio' })
  @IsNumber({}, { message: 'El ID del propietario debe ser un número' })
  owner: number;
}
