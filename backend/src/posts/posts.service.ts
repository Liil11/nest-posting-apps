import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { randomBytes } from 'node:crypto';
import { desc, eq } from 'drizzle-orm';
import { handlePgError } from '../db/pg-errors.js';
import { posts, type Database } from '../db/schema.js';

export type PostStatus = (typeof posts.$inferSelect)['status'];

export interface CreatePostInput {
  title: string;
  content: string;
  authorId: string;
  projectId?: string | null;
  slug?: string;
  excerpt?: string | null;
  status?: PostStatus;
}

export interface UpdatePostInput {
  title?: string;
  content?: string;
  excerpt?: string | null;
  status?: PostStatus;
  projectId?: string | null;
}

function slugify(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = randomBytes(3).toString('hex');
  return `${base || 'thread'}-${suffix}`;
}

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

  async create(input: CreatePostInput) {
    const status = input.status ?? 'published';
    try {
      const [created] = await this.db
        .insert(posts)
        .values({
          title: input.title,
          slug: input.slug ?? slugify(input.title),
          content: input.content,
          excerpt: input.excerpt ?? null,
          status,
          authorId: input.authorId,
          projectId: input.projectId ?? null,
          publishedAt: status === 'published' ? new Date() : null,
        })
        .returning();
      return created;
    } catch (error) {
      handlePgError(error, 'Post slug already exists');
    }
  }

  async update(id: string, input: UpdatePostInput) {
    try {
      const [updated] = await this.db
        .update(posts)
        .set({
          ...input,
          ...(input.status === 'published' ? { publishedAt: new Date() } : {}),
          updatedAt: new Date(),
        })
        .where(eq(posts.id, id))
        .returning();

      if (!updated) throw new NotFoundException('Post not found');
      return updated;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      handlePgError(error, 'Post slug already exists');
    }
  }

  async remove(id: string) {
    const [deleted] = await this.db
      .delete(posts)
      .where(eq(posts.id, id))
      .returning();

    if (!deleted) throw new NotFoundException('Post not found');
    return deleted;
  }
}
