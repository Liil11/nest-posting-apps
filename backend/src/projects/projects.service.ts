import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { desc, eq } from 'drizzle-orm';
import { handlePgError } from '../db/pg-errors.js';
import { projects, type Database } from '../db/schema.js';

export interface CreateProjectInput {
  key: string;
  name: string;
  description?: string | null;
}

export interface UpdateProjectInput {
  key?: string;
  name?: string;
  description?: string | null;
}

@Injectable()
export class ProjectsService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  findAll() {
    return this.db.select().from(projects).orderBy(desc(projects.createdAt));
  }

  async findOne(id: string) {
    const [project] = await this.db
      .select()
      .from(projects)
      .where(eq(projects.id, id))
      .limit(1);

    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async create(input: CreateProjectInput) {
    try {
      const [created] = await this.db
        .insert(projects)
        .values({
          key: input.key.toUpperCase(),
          name: input.name,
          description: input.description ?? null,
        })
        .returning();
      return created;
    } catch (error) {
      handlePgError(error, 'Project key already exists');
    }
  }

  async update(id: string, input: UpdateProjectInput) {
    try {
      const [updated] = await this.db
        .update(projects)
        .set({
          ...input,
          ...(input.key ? { key: input.key.toUpperCase() } : {}),
          updatedAt: new Date(),
        })
        .where(eq(projects.id, id))
        .returning();

      if (!updated) throw new NotFoundException('Project not found');
      return updated;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      handlePgError(error, 'Project key already exists');
    }
  }

  async remove(id: string) {
    const [deleted] = await this.db
      .delete(projects)
      .where(eq(projects.id, id))
      .returning();

    if (!deleted) throw new NotFoundException('Project not found');
    return deleted;
  }
}
