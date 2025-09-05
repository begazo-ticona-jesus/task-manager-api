import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ProjectMembersService } from './project-members.service';
import { CreateProjectMemberDto } from './dto/create-project-member.dto';
import { UpdateProjectMemberDto } from './dto/update-project-member.dto';
import { ProjectMemberResponseDto } from './dto/project-member-response.dto';

@Controller('project-members')
export class ProjectMembersController {
  constructor(private readonly projectMembersService: ProjectMembersService) {}

  @Post()
  async create(
    @Body() createProjectMemberDto: CreateProjectMemberDto,
  ): Promise<ProjectMemberResponseDto> {
    return await this.projectMembersService.create(createProjectMemberDto);
  }

  @Get()
  async findAll(): Promise<ProjectMemberResponseDto[]> {
    return await this.projectMembersService.findAll();
  }

  @Get('project/:projectId')
  async miembros_por_proyecto(
    @Param('projectId') projectId: string,
  ): Promise<ProjectMemberResponseDto[]> {
    return await this.projectMembersService.findByProject(parseInt(projectId));
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<ProjectMemberResponseDto> {
    return await this.projectMembersService.findOne(+id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateProjectMemberDto: UpdateProjectMemberDto,
  ): Promise<ProjectMemberResponseDto> {
    return await this.projectMembersService.update(+id, updateProjectMemberDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<{ message: string }> {
    await this.projectMembersService.remove(+id);
    return { message: 'Miembro de proyecto eliminado' };
  }
}
