import { Exclude, Expose } from 'class-transformer';

export class UserResponseDto {
  @Expose()
  id: number;

  @Expose()
  nombre: string;

  @Expose()
  user_name: string;

  @Expose()
  email: string;

  // NO exponer el hash de password
  @Exclude()
  passwordHash: string;
}
