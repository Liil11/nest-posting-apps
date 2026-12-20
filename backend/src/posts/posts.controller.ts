import { Controller, Get, Param, Query } from '@nestjs/common';
import { z } from 'zod';
import { PostsService, type PostStatus } from './posts.service.js';

const uuid = z.uuid();
const statusSchema = z.enum(['draft', 'published', 'archived']).optional();

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  findAll(@Query('status', { schema: statusSchema }) status?: PostStatus) {
    return this.postsService.findAll(status);
  }

  @Get(':id')
  findOne(@Param('id', { schema: uuid }) id: string) {
    return this.postsService.findOne(id);
  }
}
