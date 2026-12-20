import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { z } from 'zod';
import { ProjectsService } from './projects.service.js';

const uuid = z.uuid();
const projectKey = z
  .string()
  .trim()
  .min(2)
  .max(10)
  .regex(/^[A-Za-z][A-Za-z0-9]*$/, 'Key must start with a letter and be alphanumeric');

const createProjectSchema = z.object({
  key: projectKey,
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(1_000).nullable().optional(),
});

const updateProjectSchema = z
  .object({
    key: projectKey,
    name: z.string().trim().min(1).max(120),
    description: z.string().trim().max(1_000).nullable(),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');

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

  @Post()
  create(
    @Body({ schema: createProjectSchema })
    body: z.infer<typeof createProjectSchema>,
  ) {
    return this.projectsService.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: uuid }) id: string,
    @Body({ schema: updateProjectSchema })
    body: z.infer<typeof updateProjectSchema>,
  ) {
    return this.projectsService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id', { schema: uuid }) id: string) {
    return this.projectsService.remove(id);
  }
}
