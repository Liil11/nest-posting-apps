import { Test } from '@nestjs/testing';
import { ProjectsController } from './projects.controller.js';
import { ProjectsService } from './projects.service.js';

describe('ProjectsController', () => {
  let controller: ProjectsController;
  const projectsService = { findAll: vi.fn(), findOne: vi.fn() };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      controllers: [ProjectsController],
      providers: [{ provide: ProjectsService, useValue: projectsService }],
    }).compile();

    controller = module.get(ProjectsController);
  });

  it('lists projects', async () => {
    projectsService.findAll.mockResolvedValue([]);
    await expect(controller.findAll()).resolves.toEqual([]);
  });

  it('fetches a single project by id', async () => {
    const project = { id: 'proj-1', key: 'CORE' };
    projectsService.findOne.mockResolvedValue(project);
    await expect(controller.findOne('proj-1')).resolves.toEqual(project);
  });
});
