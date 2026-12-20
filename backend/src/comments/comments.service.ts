import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { desc, eq } from 'drizzle-orm';
import { comments, type Database } from '../db/schema.js';

@Injectable()
export class CommentsService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  findAll(issueId?: string) {
    return this.db
      .select()
      .from(comments)
      .where(issueId ? eq(comments.issueId, issueId) : undefined)
      .orderBy(desc(comments.createdAt));
  }

  async findOne(id: string) {
    const [comment] = await this.db
      .select()
      .from(comments)
      .where(eq(comments.id, id))
      .limit(1);

    if (!comment) throw new NotFoundException('Comment not found');
    return comment;
  }
}
