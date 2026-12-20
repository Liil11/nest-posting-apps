import { Body, Controller, Get, Post } from '@nestjs/common';
import { z } from 'zod';
import { AiService } from './ai.service.js';

const respondSchema = z.object({
  postId: z.uuid(),
  prompt: z.string().trim().max(4_000).optional(),
});

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Get('status')
  getStatus() {
    return this.aiService.getStatus();
  }

  @Post('respond')
  respond(
    @Body({ schema: respondSchema }) body: z.infer<typeof respondSchema>,
  ) {
    return this.aiService.replyToThread(body.postId, body.prompt);
  }
}
