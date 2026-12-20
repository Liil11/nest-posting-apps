import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { desc, eq } from 'drizzle-orm';
import { posts, type Database } from '../db/schema.js';

export type PostStatus = (typeof posts.$inferSelect)['status'];

@Injectable()
export class PostsService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  findAll(status?: PostStatus) {
    return this.db
      .select()
      .from(posts)
      .where(status ? eq(posts.status, status) : undefined)
      .orderBy(desc(posts.createdAt));
  }

  async findOne(id: string) {
    const [post] = await this.db
      .select()
      .from(posts)
      .where(eq(posts.id, id))
      .limit(1);

    if (!post) throw new NotFoundException('Post not found');
    return post;
  }
}
