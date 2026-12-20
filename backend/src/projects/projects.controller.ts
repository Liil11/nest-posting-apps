import { Controller, Get, Param } from '@nestjs/common';
import { z } from 'zod';
import { ProjectsService } from './projects.service.js';

const uuid = z.uuid();

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  findAll() {
    return this.projectsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', { schema: uuid }) id: string) {
    return this.projectsService.findOne(id);
  }
}
