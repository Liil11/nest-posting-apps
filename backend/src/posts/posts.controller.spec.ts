import { Test } from '@nestjs/testing';
import { PostsController } from './posts.controller.js';
import { PostsService } from './posts.service.js';

describe('PostsController', () => {
  let controller: PostsController;
  const postsService = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      controllers: [PostsController],
      providers: [{ provide: PostsService, useValue: postsService }],
    }).compile();

    controller = module.get(PostsController);
  });

  it('lists posts with optional status', async () => {
    postsService.findAll.mockResolvedValue([]);
    await expect(controller.findAll('published')).resolves.toEqual([]);
    expect(postsService.findAll).toHaveBeenCalledWith('published');
  });

  it('creates, updates, and removes a post', async () => {
    const post = { id: 'post-1', title: 'Hello', content: 'World' };
    postsService.create.mockResolvedValue(post);
    postsService.update.mockResolvedValue({ ...post, title: 'Updated' });
    postsService.remove.mockResolvedValue(post);

    await expect(
      controller.create({ title: 'Hello', content: 'World', authorId: 'u-1' }),
    ).resolves.toEqual(post);
    await expect(
      controller.update('post-1', { title: 'Updated' }),
    ).resolves.toEqual({ ...post, title: 'Updated' });
    await expect(controller.remove('post-1')).resolves.toEqual(post);
  });
});
