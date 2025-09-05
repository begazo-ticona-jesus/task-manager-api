import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { BoardService } from './board.service';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';
import { BoardResponseDto } from './dto/board-response.dto';

@Controller('board')
export class BoardController {
  constructor(private readonly boardService: BoardService) {}

  @Post()
  async create(@Body() createBoardDto: CreateBoardDto): Promise<BoardResponseDto> {
    return await this.boardService.create(createBoardDto);
  }

  @Get()
  async findAll(): Promise<BoardResponseDto[]> {
    return await this.boardService.findAll();
  }

  @Get('boards_por_proyecto/:projectId')
  async boards_por_proyecto(@Param('projectId') projectId: string): Promise<BoardResponseDto[]> {
    return await this.boardService.findByProject(parseInt(projectId));
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<BoardResponseDto> {
    return await this.boardService.findOne(+id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateBoardDto: UpdateBoardDto,
  ): Promise<BoardResponseDto> {
    return await this.boardService.update(+id, updateBoardDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<{ message: string }> {
    await this.boardService.remove(+id);
    return { message: 'Board eliminado' };
  }
}
