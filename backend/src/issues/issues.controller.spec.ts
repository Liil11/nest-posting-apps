import { Test } from '@nestjs/testing';
import { IssuesController } from './issues.controller.js';
import { IssuesService } from './issues.service.js';

describe('IssuesController', () => {
  let controller: IssuesController;
  const issuesService = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      controllers: [IssuesController],
      providers: [{ provide: IssuesService, useValue: issuesService }],
    }).compile();

    controller = module.get(IssuesController);
  });

  it('lists issues with optional projectId', async () => {
    issuesService.findAll.mockResolvedValue([]);
    await expect(controller.findAll('proj-1')).resolves.toEqual([]);
    expect(issuesService.findAll).toHaveBeenCalledWith('proj-1');
  });

  it('creates, updates, and removes an issue', async () => {
    const issue = { id: 'issue-1', title: 'Fix bug' };
    issuesService.create.mockResolvedValue(issue);
    issuesService.update.mockResolvedValue({ ...issue, status: 'done' });
    issuesService.remove.mockResolvedValue(issue);

    await expect(
      controller.create({ projectId: 'proj-1', title: 'Fix bug' }),
    ).resolves.toEqual(issue);
    await expect(
      controller.update('issue-1', { status: 'done' }),
    ).resolves.toEqual({ ...issue, status: 'done' });
    await expect(controller.remove('issue-1')).resolves.toEqual(issue);
  });
});
