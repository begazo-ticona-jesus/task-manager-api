import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateColumnBoardDto } from './dto/create-column-board.dto';
import { UpdateColumnBoardDto } from './dto/update-column-board.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { ColumnBoard } from './entities/column-board.entity';
import { Repository } from 'typeorm';
import { Board } from '../board/entities/board.entity';

@Injectable()
export class ColumnBoardService {
  constructor(
    @InjectRepository(ColumnBoard)
    private readonly columnBoardRepository: Repository<ColumnBoard>,
    @InjectRepository(Board)
    private readonly boardRepository: Repository<Board>,
  ) {}
  async create(createColumnBoardDto: CreateColumnBoardDto): Promise<ColumnBoard> {
    // 1. Verificar que el board existe
    const board = await this.boardRepository.findOne({
      where: { id: createColumnBoardDto.board },
    });

    if (!board) {
      throw new NotFoundException('Board no encontrado');
    }

    // 2. Verificar que no exista una columna con el mismo título en este board
    const existingColumn = await this.columnBoardRepository.findOne({
      where: {
        title: createColumnBoardDto.title,
        board: { id: createColumnBoardDto.board },
      },
    });

    if (existingColumn) {
      throw new ConflictException('Ya existe una columna con ese título en este board');
    }

    // 3. Calcular el próximo order disponible (mínimo número disponible desde 3)
    const nextOrder = await this.calculateNextOrder(createColumnBoardDto.board);

    // 4. Verificar que no exceda el máximo de 10 columnas
    if (nextOrder > 10) {
      throw new ConflictException('No se pueden crear más de 10 columnas por board');
    }

    // 5. Crear y guardar la nueva columna
    try {
      const columnBoard = this.columnBoardRepository.create({
        title: createColumnBoardDto.title,
        orderOnBoard: nextOrder,
        board: { id: createColumnBoardDto.board },
      });
      return await this.columnBoardRepository.save(columnBoard);
    } catch (error) {
      console.error('Error creating project:', error);
      throw new InternalServerErrorException('Error al crear columna');
    }
  }

  async findAll(boardId: number): Promise<ColumnBoard[]> {
    try {
      const board = await this.boardRepository.findOne({
        where: { id: boardId },
      });

      if (!board) {
        throw new NotFoundException('Board no encontrado');
      }
      return await this.columnBoardRepository.find({
        where: { board: { id: boardId } },
        relations: ['board'],
      });
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error fetching boards:', error);
      throw new InternalServerErrorException('Error al obtener columnas de un board');
    }
  }

  async findOne(id: number): Promise<ColumnBoard> {
    try {
      const column_board = await this.columnBoardRepository.findOne({
        where: { id },
        relations: ['board'],
      });

      if (!column_board) {
        throw new NotFoundException(`Columna de Board con ID ${id} no encontrado`);
      }

      return column_board;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error finding column-board:', error);
      throw new InternalServerErrorException('Error al buscar columna de board');
    }
  }

  async update(id: number, updateColumnBoardDto: UpdateColumnBoardDto): Promise<ColumnBoard> {
    const column_board = await this.findOne(id);

    try {
      Object.assign(column_board, updateColumnBoardDto);
      return await this.columnBoardRepository.save(column_board);
    } catch (error) {
      console.error('Error updating column-board:', error);
      throw new InternalServerErrorException('Error al actualizar columna de board');
    }
  }
  async remove(id: number): Promise<void> {
    try {
      const column_board = await this.findOne(id);
      await this.columnBoardRepository.remove(column_board);
    } catch (error) {
      console.error('Error deleting column-board:', error);
      throw new InternalServerErrorException('Error al eliminar columna de board');
    }
  }

  private async calculateNextOrder(boardId: number): Promise<number> {
    const columns = await this.columnBoardRepository.find({
      where: { board: { id: boardId } },
      order: { orderOnBoard: 'ASC' },
    });

    // 1. Buscar huecos entre 1-10
    for (let i = 1; i <= 10; i++) {
      const orderExists = columns.some((column) => column.orderOnBoard === i);
      if (!orderExists) {
        return i;
      }
    }

    // 2. Si no hay huecos, verificar si ya hay 10 columnas
    if (columns.length >= 10) {
      throw new ConflictException('No se pueden crear más de 10 columnas por board');
    }

    // 3. Esto no debería ocurrir, pero por seguridad
    const maxOrder = Math.max(...columns.map((c) => c.orderOnBoard), 0);
    return maxOrder + 1;
  }
}
