import { Controller, Get, Param } from '@nestjs/common';
import { z } from 'zod';
import { UsersService } from './users.service.js';

const uuid = z.uuid();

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
}
