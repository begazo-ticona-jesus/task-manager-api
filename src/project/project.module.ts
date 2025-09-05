import { Module } from '@nestjs/common';
import { ProjectService } from './project.service';
import { ProjectController } from './project.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Project } from './entities/project.entity';
import { User } from 'src/user/entities/user.entity';
import { ProjectMember } from 'src/project-members/entities/project-member.entity';
import { ProjectMembersService } from 'src/project-members/project-members.service';

@Module({
  imports: [TypeOrmModule.forFeature([Project, User, ProjectMember])],
  controllers: [ProjectController],
  providers: [ProjectService, ProjectMembersService],
})
export class ProjectModule {}
