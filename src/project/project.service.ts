import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Project } from './entities/project.entity';
import { User } from '../user/entities/user.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectMembersService } from '../project-members/project-members.service';

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly projectMembersService: ProjectMembersService,
    private readonly dataSource: DataSource,
  ) {}

  async create(createProjectDto: CreateProjectDto): Promise<Project> {
    // Verificar que el usuario propietario existe
    const owner = await this.userRepository.findOne({
      where: { id: createProjectDto.owner },
    });

    if (!owner) {
      throw new NotFoundException('Usuario propietario no encontrado');
    }

    return await this.dataSource.transaction(async (manager) => {
      try {
        // 1. Crear el proyecto
        const project = manager.create(Project, {
          nombre: createProjectDto.nombre,
          descripcion: createProjectDto.descripcion,
          owner: owner,
        });
        const savedProject = await manager.save(project);

        // 2. Agregar automáticamente al propietario como miembro OWNER
        await this.projectMembersService.addOwner(manager, savedProject.id, createProjectDto.owner);

        return savedProject;
      } catch (error) {
        console.error('Error in project creation transaction:', error);
        throw new InternalServerErrorException('Error al crear proyecto y asignar propietario');
      }
    });
  }

  async findAll(): Promise<Project[]> {
    try {
      return await this.projectRepository.find({
        relations: ['owner'], // Incluye información del propietario
      });
    } catch (error) {
      console.error('Error fetching projects:', error);
      throw new InternalServerErrorException('Error al obtener proyectos');
    }
  }

  async findByOwner(ownerId: number): Promise<Project[]> {
    try {
      const owner = await this.userRepository.findOne({
        where: { id: ownerId },
      });

      if (!owner) {
        throw new NotFoundException('Usuario no encontrado');
      }

      return await this.projectRepository.find({
        where: { owner: { id: ownerId } },
        relations: ['owner'],
      });
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error fetching user projects:', error);
      throw new InternalServerErrorException('Error al obtener proyectos del usuario');
    }
  }
  async findOne(id: number): Promise<Project> {
    try {
      const project = await this.projectRepository.findOne({
        where: { id },
        relations: ['owner'],
      });

      if (!project) {
        throw new NotFoundException(`Proyecto con ID ${id} no encontrado`);
      }

      return project;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error finding project:', error);
      throw new InternalServerErrorException('Error al buscar proyecto');
    }
  }

  async update(
    id: number,
    updateProjectDto: UpdateProjectDto,
    currentUserId: number,
  ): Promise<Project> {
    const project = await this.findOne(id);

    // Verificar que el usuario actual es el propietario
    if (project.owner.id !== currentUserId) {
      throw new ForbiddenException('Solo el propietario puede modificar este proyecto');
    }

    try {
      Object.assign(project, updateProjectDto);
      return await this.projectRepository.save(project);
    } catch (error) {
      console.error('Error updating project:', error);
      throw new InternalServerErrorException('Error al actualizar proyecto');
    }
  }

  async remove(id: number, currentUserId: number): Promise<void> {
    const project = await this.findOne(id);

    // Verificar que el usuario actual es el propietario
    if (project.owner.id !== currentUserId) {
      throw new ForbiddenException('Solo el propietario puede eliminar este proyecto');
    }

    try {
      await this.projectRepository.remove(project);
    } catch (error) {
      console.error('Error deleting project:', error);
      throw new InternalServerErrorException('Error al eliminar proyecto');
    }
  }
}
