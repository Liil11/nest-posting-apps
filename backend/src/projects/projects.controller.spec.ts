import { Test } from '@nestjs/testing';
import { ProjectsController } from './projects.controller.js';
import { ProjectsService } from './projects.service.js';

describe('ProjectsController', () => {
  let controller: ProjectsController;
  const projectsService = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      controllers: [ProjectsController],
      providers: [{ provide: ProjectsService, useValue: projectsService }],
    }).compile();

    controller = module.get(ProjectsController);
  });

  it('lists, creates, updates, and removes projects', async () => {
    const project = { id: 'proj-1', key: 'CORE', name: 'Core' };
    projectsService.findAll.mockResolvedValue([project]);
    projectsService.create.mockResolvedValue(project);
    projectsService.update.mockResolvedValue({ ...project, name: 'Platform' });
    projectsService.remove.mockResolvedValue(project);

    await expect(controller.findAll()).resolves.toEqual([project]);
    await expect(
      controller.create({ key: 'CORE', name: 'Core' }),
    ).resolves.toEqual(project);
    await expect(
      controller.update('proj-1', { name: 'Platform' }),
    ).resolves.toEqual({ ...project, name: 'Platform' });
    await expect(controller.remove('proj-1')).resolves.toEqual(project);
  });
});
