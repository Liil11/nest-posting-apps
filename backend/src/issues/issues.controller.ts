import { Controller, Get, Param, Query } from '@nestjs/common';
import { z } from 'zod';
import { IssuesService } from './issues.service.js';

const uuid = z.uuid();

@Controller('issues')
export class IssuesController {
  constructor(private readonly issuesService: IssuesService) {}

  @Get()
  findAll(@Query('projectId', { schema: uuid.optional() }) projectId?: string) {
    return this.issuesService.findAll(projectId);
  }

  @Get(':id')
  findOne(@Param('id', { schema: uuid }) id: string) {
    return this.issuesService.findOne(id);
  }
}
