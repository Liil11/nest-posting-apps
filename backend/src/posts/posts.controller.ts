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
import { PostsService, type PostStatus } from './posts.service.js';

const uuid = z.uuid();
const postStatus = z.enum(['draft', 'published', 'archived']);

const createPostSchema = z.object({
  title: z.string().trim().min(1).max(200),
  content: z.string().trim().min(1).max(10_000),
  authorId: uuid,
  projectId: uuid.nullable().optional(),
  slug: z.string().trim().min(1).max(120).optional(),
  excerpt: z.string().trim().max(500).nullable().optional(),
  status: postStatus.optional(),
});

const updatePostSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    content: z.string().trim().min(1).max(10_000),
    excerpt: z.string().trim().max(500).nullable(),
    status: postStatus,
    projectId: uuid.nullable(),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  findAll(
    @Query('status', { schema: postStatus.optional() }) status?: PostStatus,
  ) {
    return this.postsService.findAll(status);
  }

  @Get(':id')
  findOne(@Param('id', { schema: uuid }) id: string) {
    return this.postsService.findOne(id);
  }

  @Post()
  create(@Body({ schema: createPostSchema }) body: z.infer<typeof createPostSchema>) {
    return this.postsService.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: uuid }) id: string,
    @Body({ schema: updatePostSchema }) body: z.infer<typeof updatePostSchema>,
  ) {
    return this.postsService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id', { schema: uuid }) id: string) {
    return this.postsService.remove(id);
  }
}
