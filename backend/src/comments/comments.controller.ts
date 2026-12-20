import { Controller, Get, Param, Query } from '@nestjs/common';
import { z } from 'zod';
import { CommentsService } from './comments.service.js';

const uuid = z.uuid();

@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get()
  findAll(@Query('issueId', { schema: uuid.optional() }) issueId?: string) {
    return this.commentsService.findAll(issueId);
  }

  @Get(':id')
  findOne(@Param('id', { schema: uuid }) id: string) {
    return this.commentsService.findOne(id);
  }
}
