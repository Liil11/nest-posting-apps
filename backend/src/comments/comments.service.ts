import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, eq } from 'drizzle-orm';
import { handlePgError } from '../db/pg-errors.js';
import { comments, type Database } from '../db/schema.js';

export interface CreateCommentInput {
  body: string;
  authorId: string;
  postId?: string | null;
  issueId?: string | null;
}

@Injectable()
export class CommentsService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  findAll(filters: { issueId?: string; postId?: string } = {}) {
    const conditions = [
      filters.issueId ? eq(comments.issueId, filters.issueId) : undefined,
      filters.postId ? eq(comments.postId, filters.postId) : undefined,
    ].filter(Boolean);

    return this.db
      .select()
      .from(comments)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(asc(comments.createdAt));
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

  async create(input: CreateCommentInput) {
    try {
      const [created] = await this.db
        .insert(comments)
        .values({
          body: input.body,
          authorId: input.authorId,
          postId: input.postId ?? null,
          issueId: input.issueId ?? null,
        })
        .returning();
      return created;
    } catch (error) {
      handlePgError(error);
    }
  }

  async update(id: string, body: string) {
    const [updated] = await this.db
      .update(comments)
      .set({ body, updatedAt: new Date() })
      .where(eq(comments.id, id))
      .returning();

    if (!updated) throw new NotFoundException('Comment not found');
    return updated;
  }

  async remove(id: string) {
    const [deleted] = await this.db
      .delete(comments)
      .where(eq(comments.id, id))
      .returning();

    if (!deleted) throw new NotFoundException('Comment not found');
    return deleted;
  }
}
