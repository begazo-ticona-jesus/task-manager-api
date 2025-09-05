import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateProjectMemberDto } from './dto/create-project-member.dto';
import { UpdateProjectMemberDto } from './dto/update-project-member.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { ProjectMember, Role } from './entities/project-member.entity';
import { EntityManager, Repository } from 'typeorm';
import { Project } from '../project/entities/project.entity';
import { User } from '../user/entities/user.entity';

@Injectable()
export class ProjectMembersService {
  constructor(
    @InjectRepository(ProjectMember)
    private readonly projectMemberRepository: Repository<ProjectMember>,
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(createProjectMemberDto: CreateProjectMemberDto): Promise<ProjectMember> {
    // 1. Verificar que el usuario existe
    const user = await this.userRepository.findOne({
      where: { id: createProjectMemberDto.user },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // 2. Verificar que el proyecto existe
    const project = await this.projectRepository.findOne({
      where: { id: createProjectMemberDto.project },
    });

    if (!project) {
      throw new NotFoundException('Proyecto no encontrado');
    }

    // 3. VALIDAR QUE NO EXISTA YA LA RELACIÓN
    const existingMember = await this.projectMemberRepository.findOne({
      where: {
        project: { id: createProjectMemberDto.project },
        user: { id: createProjectMemberDto.user },
      },
    });

    if (existingMember) {
      throw new ConflictException(
        `El usuario ya es miembro del proyecto con rol: ${existingMember.role}`,
      );
    }

    // 4. Validación adicional: No permitir múltiples OWNERS
    if (createProjectMemberDto.role === Role.OWNER) {
      const existingOwner = await this.projectMemberRepository.findOne({
        where: {
          project: { id: createProjectMemberDto.project },
          role: Role.OWNER,
        },
      });

      if (existingOwner) {
        throw new ConflictException('El proyecto ya tiene un propietario');
      }
    }

    try {
      const project_member = this.projectMemberRepository.create({
        project: { id: createProjectMemberDto.project },
        user: { id: createProjectMemberDto.user },
        role: createProjectMemberDto.role,
      });
      return await this.projectMemberRepository.save(project_member);
    } catch (error) {
      console.error('Error creating project:', error);
      throw new InternalServerErrorException('Error al asociar miembros y proyecto');
    }
  }

  async addOwner(
    manager: EntityManager,
    projectId: number,
    ownerId: number,
  ): Promise<ProjectMember> {
    try {
      // Verificar que no existe ya un owner
      const existingOwner = await manager.findOne(ProjectMember, {
        where: {
          project: { id: projectId },
          role: Role.OWNER,
        },
      });

      if (existingOwner) {
        throw new ConflictException('El proyecto ya tiene un propietario');
      }
      const member = manager.create(ProjectMember, {
        project: { id: projectId },
        user: { id: ownerId },
        role: Role.OWNER,
      });
      return await manager.save(member);
    } catch (error) {
      console.error('Error adding owner member:', error);
      throw new InternalServerErrorException('Error al crear miembro propietario');
    }
  }

  async findAll(): Promise<ProjectMember[]> {
    try {
      return await this.projectMemberRepository.find({
        relations: ['project', 'user'],
      });
    } catch (error) {
      console.error('Error fetching projects-members:', error);
      throw new InternalServerErrorException('Error al obtener proyectos y miembros');
    }
  }

  async findOne(id: number): Promise<ProjectMember> {
    try {
      const project_member = await this.projectMemberRepository.findOne({
        where: { id },
        relations: ['project', 'user'],
      });

      if (!project_member) {
        throw new NotFoundException(`Miembro de proyecto con ID ${id} no encontrado`);
      }

      return project_member;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error finding project-member:', error);
      throw new InternalServerErrorException('Error al buscar miembro de proyecto');
    }
  }

  async findByProject(projectId: number): Promise<ProjectMember[]> {
    try {
      const project = await this.projectRepository.findOne({
        where: { id: projectId },
      });

      if (!project) {
        throw new NotFoundException('Miembro de proyecto no encontrado');
      }
      return await this.projectMemberRepository.find({
        where: { project: { id: projectId } },
        relations: ['project', 'user'],
      });
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error fetching projects_members:', error);
      throw new InternalServerErrorException('Error al obtener miembros de proyecto');
    }
  }

  async update(id: number, updateProjectMemberDto: UpdateProjectMemberDto): Promise<ProjectMember> {
    const project_member = await this.findOne(id);

    try {
      Object.assign(project_member, updateProjectMemberDto);
      return await this.projectMemberRepository.save(project_member);
    } catch (error) {
      console.error('Error updating project-member:', error);
      throw new InternalServerErrorException('Error al actualizar miembro de proyecto');
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const project_member = await this.findOne(id);
      await this.projectMemberRepository.remove(project_member);
    } catch (error) {
      console.error('Error deleting project_member:', error);
      throw new InternalServerErrorException('Error al eliminar miembro de proyecto');
    }
  }
}
