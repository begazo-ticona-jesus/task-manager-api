import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ProjectService } from './project.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectResponseDto } from './dto/project-response.dto';

@Controller('project')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post()
  async create(@Body() createProjectDto: CreateProjectDto): Promise<ProjectResponseDto> {
    return await this.projectService.create(createProjectDto);
  }

  @Get()
  async findAll(@Query('ownerId') ownerId?: string): Promise<ProjectResponseDto[]> {
    if (ownerId) {
      return await this.projectService.findByOwner(parseInt(ownerId));
    }
    return await this.projectService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<ProjectResponseDto> {
    return await this.projectService.findOne(+id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateProjectDto: UpdateProjectDto,
    // TODO: Obtener currentUserId del token JWT cuando implementes autenticación
    @Query('currentUserId') currentUserId: string,
  ): Promise<ProjectResponseDto> {
    return await this.projectService.update(+id, updateProjectDto, +currentUserId);
  }

  @Delete(':id')
  async remove(
    @Param('id') id: string,
    // TODO: Obtener currentUserId del token JWT cuando implementes autenticación
    @Query('currentUserId') currentUserId: string,
  ): Promise<{ message: string }> {
    await this.projectService.remove(+id, +currentUserId);
    return { message: 'Proyecto eliminado correctamente' };
  }
}
