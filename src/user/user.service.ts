import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
  UnauthorizedException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto, ChangePasswordDto } from './dto/update-user.dto';

interface PostgresError extends Error {
  code?: string;
  detail?: string;
  constraint?: string;
}

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    await this.validateUniqueEmail(createUserDto.email);

    // Crear usuario - el hook @BeforeInsert hasheará la password automáticamente
    try {
      const user = this.userRepository.create({
        nombre: createUserDto.nombre,
        user_name: createUserDto.user_name,
        email: createUserDto.email,
        passwordHash: createUserDto.password,
      });

      return await this.userRepository.save(user);
    } catch (error) {
      const pgError = error as PostgresError;

      switch (pgError.code) {
        case '23505':
          throw new ConflictException('El email ya está registrado');
        case '23502':
          throw new BadRequestException('Datos incompletos');
        case '23503':
          throw new BadRequestException('Referencia inválida');
        default:
          console.error('Error inesperado:', error);
          throw new InternalServerErrorException('Error interno del servidor');
      }
    }
  }
  async findAll(): Promise<User[]> {
    return this.userRepository.find();
  }

  async findOne(id: number): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    return user;
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);

    // Validar email único solo si se está actualizando
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      await this.validateUniqueEmail(updateUserDto.email);
    }

    Object.assign(user, updateUserDto);
    return this.userRepository.save(user);
  }

  async changePassword(id: number, changePasswordDto: ChangePasswordDto): Promise<void> {
    // Obtener usuario con password
    const user = await this.userRepository.findOne({
      where: { id },
      select: ['id', 'passwordHash'],
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Validar contraseña actual
    const isCurrentPasswordValid = await user.validatePassword(changePasswordDto.currentPassword);
    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('La contraseña actual es incorrecta');
    }

    // Actualizar con nueva contraseña
    user.passwordHash = changePasswordDto.newPassword;
    await this.userRepository.save(user);
  }

  async remove(id: number): Promise<void> {
    const user = await this.findOne(id);
    await this.userRepository.remove(user);
  }

  // Método para validación de login
  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.findByEmailWithPassword(email);
    const validatePassword = await user?.validatePassword(password);
    if (user && validatePassword) {
      return user;
    }

    return null;
  }
  // Método para encontrar usuario con password (para autenticación)
  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
      select: ['id', 'nombre', 'email', 'passwordHash'],
    });
  }

  private async validateUniqueEmail(email: string): Promise<void> {
    const existingUser = await this.userRepository.findOne({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('El email ya está registrado');
    }
  }
}
