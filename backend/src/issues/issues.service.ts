import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { asc, desc, eq } from 'drizzle-orm';
import { issues, type Database } from '../db/schema.js';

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
}
