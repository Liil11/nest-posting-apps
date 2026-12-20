import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { z } from 'zod';
import { UsersService } from './users.service.js';

const uuid = z.uuid();

const createUserSchema = z.object({
  email: z.email(),
  name: z.string().trim().min(1).max(120),
  avatarUrl: z.url().nullable().optional(),
});

const updateUserSchema = z
  .object({
    email: z.email(),
    name: z.string().trim().min(1).max(120),
    avatarUrl: z.url().nullable(),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', { schema: uuid }) id: string) {
    return this.usersService.findOne(id);
  }

  @Post()
  create(
    @Body({ schema: createUserSchema }) body: z.infer<typeof createUserSchema>,
  ) {
    return this.usersService.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: uuid }) id: string,
    @Body({ schema: updateUserSchema }) body: z.infer<typeof updateUserSchema>,
  ) {
    return this.usersService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id', { schema: uuid }) id: string) {
    return this.usersService.remove(id);
  }
}
