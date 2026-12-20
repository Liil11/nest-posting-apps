import { Test } from '@nestjs/testing';
import { AiController } from './ai.controller.js';
import { AI_COMPANION_MODEL, AiService } from './ai.service.js';

describe('AiController', () => {
  let controller: AiController;
  const aiService = {
    getStatus: vi.fn(),
    replyToThread: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      controllers: [AiController],
      providers: [{ provide: AiService, useValue: aiService }],
    }).compile();

    controller = module.get(AiController);
  });

  it('returns AI companion status', () => {
    const status = {
      configured: true,
      model: AI_COMPANION_MODEL,
      handles: ['@ai', '@gemini'],
    };
    aiService.getStatus.mockReturnValue(status);
    expect(controller.getStatus()).toEqual(status);
  });

  it('delegates thread reply generation to AiService', async () => {
    const response = {
      model: AI_COMPANION_MODEL,
      comment: { id: 'c-1', body: 'Check #CORE-1 next.' },
    };
    aiService.replyToThread.mockResolvedValue(response);

    await expect(
      controller.respond({
        postId: '11111111-1111-4111-8111-111111111111',
        prompt: '@ai summarize #CORE-1',
      }),
    ).resolves.toEqual(response);
    expect(aiService.replyToThread).toHaveBeenCalledWith(
      '11111111-1111-4111-8111-111111111111',
      '@ai summarize #CORE-1',
    );
  });
});
