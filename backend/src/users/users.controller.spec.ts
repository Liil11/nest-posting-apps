import { Test } from '@nestjs/testing';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

describe('UsersController', () => {
  let controller: UsersController;
  const usersService = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: usersService }],
    }).compile();

    controller = module.get(UsersController);
  });

  it('lists, creates, updates, and removes users', async () => {
    const user = { id: 'user-1', email: 'alice@example.com', name: 'Alice' };
    usersService.findAll.mockResolvedValue([user]);
    usersService.create.mockResolvedValue(user);
    usersService.update.mockResolvedValue({ ...user, name: 'Alice J.' });
    usersService.remove.mockResolvedValue(user);

    await expect(controller.findAll()).resolves.toEqual([user]);
    await expect(
      controller.create({ email: 'alice@example.com', name: 'Alice' }),
    ).resolves.toEqual(user);
    await expect(
      controller.update('user-1', { name: 'Alice J.' }),
    ).resolves.toEqual({ ...user, name: 'Alice J.' });
    await expect(controller.remove('user-1')).resolves.toEqual(user);
  });
});
