import { IsNotEmpty, IsNumber } from 'class-validator';

export class CreateTaskAssignmentDto {
  @IsNotEmpty({ message: 'El ID del task es obligatorio' })
  @IsNumber({}, { message: 'El ID del task debe ser un número' })
  task: number;

  @IsNotEmpty({ message: 'El ID del usuario es obligatorio' })
  @IsNumber({}, { message: 'El ID del usuario debe ser un número' })
  user: number;
}
