import { Expose, Type } from 'class-transformer';

export class ProjectOwnerDto {
  @Expose()
  id: number;

  @Expose()
  nombre: string;

  @Expose()
  email: string;
}

export class ProjectResponseDto {
  @Expose()
  id: number;

  @Expose()
  nombre: string;

  @Expose()
  descripcion: string;

  @Expose()
  @Type(() => ProjectOwnerDto)
  owner: ProjectOwnerDto;
}
