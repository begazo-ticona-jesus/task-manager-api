import { Expose, Type } from 'class-transformer';
import { ProjectResponseDto } from '../../project/dto/project-response.dto';
import { UserResponseDto } from '../../user/dto/user-response.dto';
import { Role } from '../entities/project-member.entity';

export class ProjectMemberResponseDto {
  @Expose()
  id: number;

  @Expose()
  role: Role;

  @Expose()
  @Type(() => ProjectResponseDto)
  project: ProjectResponseDto;

  @Expose()
  @Type(() => UserResponseDto)
  user: UserResponseDto;
}
