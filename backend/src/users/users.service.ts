import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { desc, eq } from 'drizzle-orm';
import { handlePgError } from '../db/pg-errors.js';
import { users, type Database } from '../db/schema.js';

export interface CreateUserInput {
  email: string;
  name: string;
  avatarUrl?: string | null;
}

export interface UpdateUserInput {
  email?: string;
  name?: string;
  avatarUrl?: string | null;
}

@Injectable()
export class UsersService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  findAll() {
    return this.db.select().from(users).orderBy(desc(users.createdAt));
  }

  async findOne(id: string) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async create(input: CreateUserInput) {
    try {
      const [created] = await this.db
        .insert(users)
        .values({
          email: input.email.toLowerCase(),
          name: input.name,
          avatarUrl: input.avatarUrl ?? null,
        })
        .returning();
      return created;
    } catch (error) {
      handlePgError(error, 'Email already registered');
    }
  }

  async update(id: string, input: UpdateUserInput) {
    try {
      const [updated] = await this.db
        .update(users)
        .set({
          ...input,
          ...(input.email ? { email: input.email.toLowerCase() } : {}),
          updatedAt: new Date(),
        })
        .where(eq(users.id, id))
        .returning();

      if (!updated) throw new NotFoundException('User not found');
      return updated;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      handlePgError(error, 'Email already registered');
    }
  }

  async remove(id: string) {
    const [deleted] = await this.db
      .delete(users)
      .where(eq(users.id, id))
      .returning();

    if (!deleted) throw new NotFoundException('User not found');
    return deleted;
  }
}
