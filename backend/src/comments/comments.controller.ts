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
import { CommentsService } from './comments.service.js';

const uuid = z.uuid();

const createCommentSchema = z
  .object({
    body: z.string().trim().min(1).max(5_000),
    authorId: uuid,
    postId: uuid.nullable().optional(),
    issueId: uuid.nullable().optional(),
  })
  .refine((v) => Boolean(v.postId || v.issueId), {
    message: 'Either postId or issueId is required',
  });

const updateCommentSchema = z.object({
  body: z.string().trim().min(1).max(5_000),
});

@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get()
  findAll(
    @Query('issueId', { schema: uuid.optional() }) issueId?: string,
    @Query('postId', { schema: uuid.optional() }) postId?: string,
  ) {
    return this.commentsService.findAll({ issueId, postId });
  }

  @Get(':id')
  findOne(@Param('id', { schema: uuid }) id: string) {
    return this.commentsService.findOne(id);
  }

  @Post()
  create(
    @Body({ schema: createCommentSchema })
    body: z.infer<typeof createCommentSchema>,
  ) {
    return this.commentsService.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: uuid }) id: string,
    @Body({ schema: updateCommentSchema })
    body: z.infer<typeof updateCommentSchema>,
  ) {
    return this.commentsService.update(id, body.body);
  }

  @Delete(':id')
  remove(@Param('id', { schema: uuid }) id: string) {
    return this.commentsService.remove(id);
  }
}
