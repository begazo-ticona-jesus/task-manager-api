import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ColumnBoardService } from './column-board.service';
import { CreateColumnBoardDto } from './dto/create-column-board.dto';
import { UpdateColumnBoardDto } from './dto/update-column-board.dto';
import { ColumnBoardResponseDto } from './dto/column-board-response.dto';

@Controller('column-board')
export class ColumnBoardController {
  constructor(private readonly columnBoardService: ColumnBoardService) {}

  @Post()
  async create(
    @Body() createColumnBoardDto: CreateColumnBoardDto,
  ): Promise<ColumnBoardResponseDto> {
    return await this.columnBoardService.create(createColumnBoardDto);
  }

  @Get()
  async findAll(@Query('boardId') boardId: string): Promise<ColumnBoardResponseDto[]> {
    return await this.columnBoardService.findAll(+boardId);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateColumnBoardDto: UpdateColumnBoardDto,
  ): Promise<ColumnBoardResponseDto> {
    return await this.columnBoardService.update(+id, updateColumnBoardDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<{ message: string }> {
    await this.columnBoardService.remove(+id);
    return { message: 'Columna eliminada' };
  }
}
