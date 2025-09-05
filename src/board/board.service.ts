import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Board } from './entities/board.entity';
import { DataSource, Repository } from 'typeorm';
import { Project } from '../project/entities/project.entity';
import { ColumnBoard } from '../column-board/entities/column-board.entity';

@Injectable()
export class BoardService {
  constructor(
    @InjectRepository(Board)
    private readonly boardRepository: Repository<Board>,
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(ColumnBoard)
    private readonly columnBoardRepository: Repository<ColumnBoard>,
    private readonly dataSource: DataSource,
  ) {}
  async create(createBoardDto: CreateBoardDto): Promise<Board> {
    // 1. Verificar que el proyecto existe (FUERA de la transacción)
    const project = await this.projectRepository.findOne({
      where: { id: createBoardDto.project },
    });

    if (!project) {
      throw new NotFoundException('Proyecto no encontrado');
    }

    // 2. Verificar nombre único (FUERA de la transacción)
    const existingBoard = await this.boardRepository.findOne({
      where: { nombre: createBoardDto.nombre },
    });

    if (existingBoard) {
      throw new ConflictException('Ya existe un tablero con ese nombre');
    }

    // 3. TRANSACCIÓN para crear board + columnas
    return await this.dataSource.transaction(async (manager) => {
      try {
        // 3.1. Crear el board
        const board = manager.create(Board, {
          nombre: createBoardDto.nombre,
          project: { id: createBoardDto.project },
        });
        const savedBoard = await manager.save(board);

        // 3.2. Crear las 3 columnas por defecto
        const defaultColumns = [
          { title: 'Por hacer', orderOnBoard: 1 },
          { title: 'En proceso', orderOnBoard: 2 },
          { title: 'Finalizado', orderOnBoard: 10 },
        ];

        for (const columnData of defaultColumns) {
          const column = manager.create(ColumnBoard, {
            ...columnData,
            board: { id: savedBoard.id },
          });
          await manager.save(column);
        }

        return savedBoard;
      } catch (error) {
        console.error('Error in board creation transaction:', error);
        throw new InternalServerErrorException('Error al crear el tablero con sus columnas');
      }
    });
  }

  async findAll(): Promise<Board[]> {
    try {
      return await this.boardRepository.find({
        relations: ['project'],
      });
    } catch (error) {
      console.error('Error fetching boards:', error);
      throw new InternalServerErrorException('Error al obtener boards');
    }
  }

  async findByProject(projectId: number): Promise<Board[]> {
    try {
      const project = await this.projectRepository.findOne({
        where: { id: projectId },
      });

      if (!project) {
        throw new NotFoundException('Proyecto no encontrado');
      }
      return await this.boardRepository.find({
        where: { project: { id: projectId } },
        relations: ['project'],
      });
    } catch (error) {
      console.error('Error fetching boards:', error);
      throw new InternalServerErrorException('Error al obtener boards de un proyecto');
    }
  }

  async findOne(id: number): Promise<Board> {
    try {
      const board = await this.boardRepository.findOne({
        where: { id },
        relations: ['project'],
      });

      if (!board) {
        throw new NotFoundException(`Proyecto con ID ${id} no encontrado`);
      }

      return board;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error finding project-member:', error);
      throw new InternalServerErrorException('Error al buscar miembro de proyecto');
    }
  }

  async update(id: number, updateBoardDto: UpdateBoardDto): Promise<Board> {
    try {
      const board = await this.findOne(id);
      Object.assign(board, updateBoardDto);
      return await this.boardRepository.save(board);
    } catch (error) {
      console.error('Error updating project-member:', error);

      if (error instanceof NotFoundException) {
        throw error; // Preservar el error original de findOne
      }

      throw new InternalServerErrorException('Error al actualizar board');
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const board = await this.findOne(id);
      await this.boardRepository.remove(board);
    } catch (error) {
      console.error('Error deleting board:', error);
      throw new InternalServerErrorException('Error al eliminar board');
    }
  }
}
