import { Test } from '@nestjs/testing';
import { IssuesController } from './issues.controller.js';
import { IssuesService } from './issues.service.js';

describe('IssuesController', () => {
  let controller: IssuesController;
  const issuesService = { findAll: vi.fn(), findOne: vi.fn() };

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

  it('fetches a single issue by id', async () => {
    const issue = { id: 'issue-1', title: 'Fix bug' };
    issuesService.findOne.mockResolvedValue(issue);
    await expect(controller.findOne('issue-1')).resolves.toEqual(issue);
  });
});
