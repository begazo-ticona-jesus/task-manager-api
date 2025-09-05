import { Expose, Type } from 'class-transformer';
import { ProjectResponseDto } from '../../project/dto/project-response.dto';

export class BoardResponseDto {
  @Expose()
  id: number;

  @Expose()
  nombre: string;

  @Expose()
  @Type(() => ProjectResponseDto)
  project: ProjectResponseDto;
}
