import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { TaskAssignmentService } from './task-assignment.service';
import { CreateTaskAssignmentDto } from './dto/create-task-assignment.dto';
import { UpdateTaskAssignmentDto } from './dto/update-task-assignment.dto';
import { TaskAssignmentResponseDto } from './dto/task-assignment-response.dto';

@Controller('task-assignment')
export class TaskAssignmentController {
  constructor(private readonly taskAssignmentService: TaskAssignmentService) {}

  @Post()
  async create(
    @Body() createTaskAssignmentDto: CreateTaskAssignmentDto,
  ): Promise<TaskAssignmentResponseDto> {
    return this.taskAssignmentService.create(createTaskAssignmentDto);
  }

  @Get()
  async findAll(@Query('taskId') taskId: string): Promise<TaskAssignmentResponseDto[]> {
    return this.taskAssignmentService.findAll(+taskId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<TaskAssignmentResponseDto> {
    return this.taskAssignmentService.findOne(+id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateTaskAssignmentDto: UpdateTaskAssignmentDto,
  ): Promise<TaskAssignmentResponseDto> {
    return this.taskAssignmentService.update(+id, updateTaskAssignmentDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<{ message: string }> {
    await this.taskAssignmentService.remove(+id);
    return { message: 'Task eliminado' };
  }
}
