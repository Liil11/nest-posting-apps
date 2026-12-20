import { Test } from '@nestjs/testing';
import { CommentsController } from './comments.controller.js';
import { CommentsService } from './comments.service.js';

describe('CommentsController', () => {
  let controller: CommentsController;
  const commentsService = {
    findAll: vi.fn(),
    findOne: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      controllers: [CommentsController],
      providers: [{ provide: CommentsService, useValue: commentsService }],
    }).compile();

    controller = module.get(CommentsController);
  });

  it('lists comments with optional issueId', async () => {
    commentsService.findAll.mockResolvedValue([]);
    await expect(controller.findAll('issue-1')).resolves.toEqual([]);
    expect(commentsService.findAll).toHaveBeenCalledWith('issue-1');
  });

  it('fetches a single comment by id', async () => {
    const comment = { id: 'comment-1', body: 'Hello' };
    commentsService.findOne.mockResolvedValue(comment);
    await expect(controller.findOne('comment-1')).resolves.toEqual(comment);
  });
});
