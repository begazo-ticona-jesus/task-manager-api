import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Task } from './entities/task.entity';
import { Repository } from 'typeorm';
import { ColumnBoard } from '../column-board/entities/column-board.entity';

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    @InjectRepository(ColumnBoard)
    private readonly columnBoardRepository: Repository<ColumnBoard>,
  ) {}
  async create(createTaskDto: CreateTaskDto): Promise<Task> {
    const column = await this.columnBoardRepository.findOne({
      where: { id: createTaskDto.column },
    });

    if (!column) {
      throw new NotFoundException('Columna no encontrada');
    }

    const taskColumn = await this.taskRepository.find({
      where: { column: { id: column.id } },
      order: { orderOnColumn: 'DESC' },
    });

    const nextOrder = taskColumn.length > 0 ? taskColumn[0].orderOnColumn + 1 : 1;

    try {
      const task = this.taskRepository.create({
        title: createTaskDto.title,
        description: createTaskDto.description,
        column: { id: createTaskDto.column },
        orderOnColumn: nextOrder,
      });
      return await this.taskRepository.save(task);
    } catch (error) {
      console.error('Error creating task:', error);
      throw new InternalServerErrorException('Error al crear task');
    }
  }

  async findAll(columnId: number): Promise<Task[]> {
    try {
      const column = await this.columnBoardRepository.findOne({
        where: { id: columnId },
      });
      if (!column) {
        throw new NotFoundException('Columna no encontrada');
      }

      return await this.taskRepository.find({
        where: { column: { id: columnId } },
        relations: ['column'],
      });
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error fetching tasks:', error);
      throw new InternalServerErrorException('Error al obtener las tasks');
    }
  }

  async findOne(id: number): Promise<Task> {
    try {
      const task = await this.taskRepository.findOne({
        where: { id },
        relations: ['column'],
      });
      if (!task) {
        throw new NotFoundException(`Task con ID ${id} no encontrado`);
      }
      return task;
    } catch (error) {
      console.error('Error finding task:', error);
      throw new InternalServerErrorException('Error al buscar task');
    }
  }

  async update(id: number, updateTaskDto: UpdateTaskDto): Promise<Task> {
    const task = await this.findOne(id);

    // Si se cambió de columna, recalcular el orden
    if (updateTaskDto.column && updateTaskDto.column !== task.column.id) {
      const newColumn = await this.columnBoardRepository.findOne({
        where: { id: updateTaskDto.column },
      });

      if (!newColumn) {
        throw new NotFoundException('Nueva columna no encontrada');
      }
      // Obtener el próximo orden en la nueva columna
      const tasksInNewColumn = await this.taskRepository.find({
        where: { column: { id: updateTaskDto.column } },
        order: { orderOnColumn: 'DESC' },
      });
      const nextOrder = tasksInNewColumn.length > 0 ? tasksInNewColumn[0].orderOnColumn + 1 : 1;

      updateTaskDto.orderOnColumn = nextOrder;
    }

    try {
      Object.assign(task, updateTaskDto);
      return await this.taskRepository.save(task);
    } catch (error) {
      console.error('Error updating task:', error);
      throw new InternalServerErrorException('Error al actualizar la task');
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const task = await this.findOne(id);
      await this.taskRepository.remove(task);
    } catch (error) {
      console.error('Error deleting task:', error);
      throw new InternalServerErrorException('Error al eliminar task');
    }
  }
}
