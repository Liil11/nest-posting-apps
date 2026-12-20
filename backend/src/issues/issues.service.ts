import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { asc, desc, eq, sql } from 'drizzle-orm';
import { handlePgError } from '../db/pg-errors.js';
import { issues, type Database } from '../db/schema.js';

export type IssueStatus = (typeof issues.$inferSelect)['status'];
export type IssuePriority = (typeof issues.$inferSelect)['priority'];

export interface CreateIssueInput {
  projectId: string;
  title: string;
  description?: string | null;
  status?: IssueStatus;
  priority?: IssuePriority;
  position?: number;
  assigneeId?: string | null;
  reporterId?: string | null;
  number?: number;
}

export interface UpdateIssueInput {
  title?: string;
  description?: string | null;
  status?: IssueStatus;
  priority?: IssuePriority;
  position?: number;
  assigneeId?: string | null;
}

@Injectable()
export class IssuesService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  findAll(projectId?: string) {
    return this.db
      .select()
      .from(issues)
      .where(projectId ? eq(issues.projectId, projectId) : undefined)
      .orderBy(asc(issues.position), desc(issues.createdAt));
  }

  async findOne(id: string) {
    const [issue] = await this.db
      .select()
      .from(issues)
      .where(eq(issues.id, id))
      .limit(1);

    if (!issue) throw new NotFoundException('Issue not found');
    return issue;
  }

  async create(input: CreateIssueInput) {
    try {
      let nextNumber = input.number;
      if (nextNumber === undefined) {
        const [row] = await this.db
          .select({ maxNum: sql<number>`COALESCE(MAX(${issues.number}), 0)` })
          .from(issues)
          .where(eq(issues.projectId, input.projectId));
        nextNumber = Number(row?.maxNum ?? 0) + 1;
      }

      const [created] = await this.db
        .insert(issues)
        .values({
          projectId: input.projectId,
          number: nextNumber,
          title: input.title,
          description: input.description ?? null,
          status: input.status ?? 'todo',
          priority: input.priority ?? 'medium',
          position: input.position ?? 0,
          assigneeId: input.assigneeId ?? null,
          reporterId: input.reporterId ?? null,
        })
        .returning();
      return created;
    } catch (error) {
      handlePgError(error, 'Issue number already exists in this project');
    }
  }

  async update(id: string, input: UpdateIssueInput) {
    try {
      const [updated] = await this.db
        .update(issues)
        .set({ ...input, updatedAt: new Date() })
        .where(eq(issues.id, id))
        .returning();

      if (!updated) throw new NotFoundException('Issue not found');
      return updated;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      handlePgError(error);
    }
  }

  async remove(id: string) {
    const [deleted] = await this.db
      .delete(issues)
      .where(eq(issues.id, id))
      .returning();

    if (!deleted) throw new NotFoundException('Issue not found');
    return deleted;
  }
}
