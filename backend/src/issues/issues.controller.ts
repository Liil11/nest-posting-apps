import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { z } from 'zod';
import { IssuesService } from './issues.service.js';

const uuid = z.uuid();
const issueStatus = z.enum(['backlog', 'todo', 'in_progress', 'in_review', 'done']);
const issuePriority = z.enum(['low', 'medium', 'high', 'urgent']);

const createIssueSchema = z.object({
  projectId: uuid,
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5_000).nullable().optional(),
  status: issueStatus.optional(),
  priority: issuePriority.optional(),
  position: z.number().int().min(0).optional(),
  assigneeId: uuid.nullable().optional(),
  reporterId: uuid.nullable().optional(),
  number: z.number().int().positive().optional(),
});

const updateIssueSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(5_000).nullable(),
    status: issueStatus,
    priority: issuePriority,
    position: z.number().int().min(0),
    assigneeId: uuid.nullable(),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');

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

  @Post()
  create(
    @Body({ schema: createIssueSchema }) body: z.infer<typeof createIssueSchema>,
  ) {
    return this.issuesService.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: uuid }) id: string,
    @Body({ schema: updateIssueSchema }) body: z.infer<typeof updateIssueSchema>,
  ) {
    return this.issuesService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id', { schema: uuid }) id: string) {
    return this.issuesService.remove(id);
  }
}
