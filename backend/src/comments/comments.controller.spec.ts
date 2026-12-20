import { Test } from '@nestjs/testing';
import { CommentsController } from './comments.controller.js';
import { CommentsService } from './comments.service.js';

describe('CommentsController', () => {
  let controller: CommentsController;
  const commentsService = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      controllers: [CommentsController],
      providers: [{ provide: CommentsService, useValue: commentsService }],
    }).compile();

    controller = module.get(CommentsController);
  });

  it('lists comments with optional issueId and postId', async () => {
    commentsService.findAll.mockResolvedValue([]);
    await expect(controller.findAll('issue-1', 'post-1')).resolves.toEqual([]);
    expect(commentsService.findAll).toHaveBeenCalledWith({
      issueId: 'issue-1',
      postId: 'post-1',
    });
  });

  it('creates, updates, and removes a comment', async () => {
    const comment = { id: 'c-1', body: 'Hello', postId: 'p-1' };
    commentsService.create.mockResolvedValue(comment);
    commentsService.update.mockResolvedValue({ ...comment, body: 'Edited' });
    commentsService.remove.mockResolvedValue(comment);

    await expect(
      controller.create({ body: 'Hello', authorId: 'u-1', postId: 'p-1' }),
    ).resolves.toEqual(comment);
    await expect(controller.update('c-1', { body: 'Edited' })).resolves.toEqual({
      ...comment,
      body: 'Edited',
    });
    await expect(controller.remove('c-1')).resolves.toEqual(comment);
  });
});
