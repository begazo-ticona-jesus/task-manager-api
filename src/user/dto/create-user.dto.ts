import { IsNotEmpty, IsString, IsEmail, MaxLength, MinLength, Matches } from 'class-validator';

export class CreateUserDto {
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @IsString({ message: 'El nombre de ser texto' })
  @MaxLength(50, { message: 'El nombre no puede exceder 50 caracteres' })
  @MinLength(2, { message: 'El nombre debe tener como mínimo 2 caracteres' })
  nombre: string;

  @IsNotEmpty({ message: 'El nombre de usuario es obligatorio' })
  @IsString({ message: 'El nombre de usuario de ser texto' })
  @MaxLength(50, { message: 'El nombre no puede exceder 50 caracteres' })
  @MinLength(2, { message: 'El nombre debe tener como mínimo 2 caracteres' })
  user_name: string;

  @IsNotEmpty({ message: 'El email es obligatorio' })
  @IsEmail({}, { message: 'El email debe ser válido' })
  @MaxLength(100, { message: 'El email no puede exceder 100 caracteres' })
  email: string;

  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  @IsString({ message: 'La contraseña debe ser texto' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(100, { message: 'La contraseña no puede exceder 50 caracteres' })
  @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message:
      'La contraseña debe contener al menos: una mayúscula, una minúscula, un número o símbolo',
  })
  password: string;
}
