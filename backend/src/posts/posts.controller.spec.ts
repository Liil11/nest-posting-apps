import { Test } from '@nestjs/testing';
import { PostsController } from './posts.controller.js';
import { PostsService } from './posts.service.js';

describe('PostsController', () => {
  let controller: PostsController;
  const postsService = { findAll: vi.fn(), findOne: vi.fn() };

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

  it('fetches a single post by id', async () => {
    const post = { id: 'post-1', title: 'Hello' };
    postsService.findOne.mockResolvedValue(post);
    await expect(controller.findOne('post-1')).resolves.toEqual(post);
  });
});
