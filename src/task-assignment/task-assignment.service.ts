import {
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateTaskAssignmentDto } from './dto/create-task-assignment.dto';
import { UpdateTaskAssignmentDto } from './dto/update-task-assignment.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskAssignment } from './entities/task-assignment.entity';
import { Task } from '../task/entities/task.entity';
import { User } from '../user/entities/user.entity';
import { ProjectMember } from '../project-members/entities/project-member.entity';

@Injectable()
export class TaskAssignmentService {
  constructor(
    @InjectRepository(TaskAssignment)
    private readonly taskAssignmentRepository: Repository<TaskAssignment>,
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(ProjectMember)
    private readonly projectMemberRepository: Repository<ProjectMember>,
  ) {}
  async create(createTaskAssignmentDto: CreateTaskAssignmentDto): Promise<TaskAssignment> {
    // 1. Una sola consulta con todas las relaciones necesarias
    const task = await this.taskRepository.findOne({
      where: { id: createTaskAssignmentDto.task },
      relations: ['column', 'column.board', 'column.board.project'],
    });

    if (!task) {
      throw new NotFoundException(`Task con ID ${createTaskAssignmentDto.task} no encontrada`);
    }

    // 2. Verificar que el usuario existe
    const user = await this.userRepository.findOne({
      where: { id: createTaskAssignmentDto.user },
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${createTaskAssignmentDto.user} no encontrado`);
    }

    // 3. Verificar que el usuario es miembro del proyecto
    const projectId = task.column.board.project.id;
    const isMember = await this.projectMemberRepository.findOne({
      where: {
        project: { id: projectId },
        user: { id: createTaskAssignmentDto.user },
      },
    });

    if (!isMember) {
      throw new ForbiddenException('El usuario no es miembro del proyecto');
    }

    // 4. Verificar que no existe ya la asignación (evitar duplicados)
    const existingAssignment = await this.taskAssignmentRepository.findOne({
      where: {
        task: { id: createTaskAssignmentDto.task },
        user: { id: createTaskAssignmentDto.user },
      },
    });

    if (existingAssignment) {
      throw new ConflictException('El usuario ya está asignado a esta tarea');
    }

    // 5. Crear y guardar la asignación
    try {
      const taskAssignment = this.taskAssignmentRepository.create({
        task: { id: createTaskAssignmentDto.task },
        user: { id: createTaskAssignmentDto.user },
      });

      return await this.taskAssignmentRepository.save(taskAssignment);
    } catch (error) {
      console.error('Error creating task assignment:', error);
      throw new InternalServerErrorException('Error al crear la asignación de tarea');
    }
  }

  async findAll(taskId: number): Promise<TaskAssignment[]> {
    try {
      const task = await this.taskRepository.findOne({
        where: { id: taskId },
      });
      if (!task) {
        throw new NotFoundException(`Task con ID ${taskId} no encontrada`);
      }
      return await this.taskAssignmentRepository.find({
        where: { task: { id: taskId } },
        relations: ['task', 'user'],
      });
    } catch (error) {
      console.error('Error fetching tasks:', error);
      throw new InternalServerErrorException('Error al obtener las tasks');
    }
  }

  async findOne(id: number): Promise<TaskAssignment> {
    try {
      const task_assignment = await this.taskAssignmentRepository.findOne({
        where: { id },
        relations: ['task', 'user'],
      });
      if (!task_assignment) {
        throw new NotFoundException(`Task assignment con ID ${id} no encontrado`);
      }
      return task_assignment;
    } catch (error) {
      console.error('Error finding task assignment:', error);
      throw new InternalServerErrorException('Error al buscar la asignación de task');
    }
  }

  async update(
    id: number,
    updateTaskAssignmentDto: UpdateTaskAssignmentDto,
  ): Promise<TaskAssignment> {
    try {
      const task_assignment = await this.findOne(id);
      if (!task_assignment) {
        throw new NotFoundException(`Task assignment con ID ${id} no encontrado`);
      }
      Object.assign(task_assignment, updateTaskAssignmentDto);
      return await this.taskAssignmentRepository.save(task_assignment);
    } catch (error) {
      console.error('Error updating task assignment:', error);
      throw new InternalServerErrorException('Error al editar la asignación de task');
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const task_assignment = await this.findOne(id);
      await this.taskAssignmentRepository.remove(task_assignment);
    } catch (error) {
      console.error('Error deleting task assignment:', error);
      throw new InternalServerErrorException('Error al eliminar asignación de task');
    }
  }
}
