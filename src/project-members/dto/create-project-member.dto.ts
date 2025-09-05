import { IsNotEmpty, IsOptional, IsNumber, IsEnum } from 'class-validator';
import { Role } from '../entities/project-member.entity';

export class CreateProjectMemberDto {
  @IsNotEmpty({ message: 'El ID del proyecto es obligatorio' })
  @IsNumber({}, { message: 'El ID del proyecto debe ser un número' })
  project: number;

  @IsNotEmpty({ message: 'El ID del usuario es obligatorio' })
  @IsNumber({}, { message: 'El ID del usuario debe ser un número' })
  user: number;

  @IsOptional()
  @IsEnum(Role, {
    message: 'El rol debe ser: OWNER, MEMBER o INVITED',
  })
  role?: Role;
}
