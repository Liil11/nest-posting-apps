import { GoogleGenAI } from '@google/genai';
import {
  BadGatewayException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import { asc, eq } from 'drizzle-orm';
import {
  comments,
  issues,
  posts,
  projects,
  users,
  type Database,
} from '../db/schema.js';

export const AI_COMPANION_MODEL = 'gemini-3.5-flash-lite' as const;
export const AI_COMPANION_EMAIL = 'gemini@ai.local';
export const AI_COMPANION_NAME = 'Gemini AI';
export const AI_COMPANION_HANDLES = ['@ai', '@gemini'] as const;

const ISSUE_CODE_REGEX = /#([A-Z][A-Z0-9]*-\d+)/g;

@Injectable()
export class AiService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly configService: ConfigService,
  ) {}

  private getApiKey(): string | undefined {
    return (
      this.configService.get<string>('GEMINI_API_KEY')?.trim() ||
      this.configService.get<string>('GOOGLE_API_KEY')?.trim() ||
      undefined
    );
  }

  getStatus() {
    return {
      configured: Boolean(this.getApiKey()),
      model: AI_COMPANION_MODEL,
      handles: [...AI_COMPANION_HANDLES],
      companion: {
        name: AI_COMPANION_NAME,
        email: AI_COMPANION_EMAIL,
      },
    };
  }

  async ensureCompanionUser() {
    const [existing] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, AI_COMPANION_EMAIL))
      .limit(1);

    if (existing) return existing;

    await this.db
      .insert(users)
      .values({
        email: AI_COMPANION_EMAIL,
        name: AI_COMPANION_NAME,
        avatarUrl: null,
      })
      .onConflictDoNothing({ target: users.email });

    const [created] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, AI_COMPANION_EMAIL))
      .limit(1);

    if (!created) {
      throw new BadGatewayException('Unable to initialize AI companion user');
    }
    return created;
  }

  async replyToThread(postId: string, prompt?: string) {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new ServiceUnavailableException(
        'GEMINI_API_KEY is not set in backend/.env',
      );
    }

    const [post] = await this.db
      .select()
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    if (!post) throw new NotFoundException('Post not found');

    const [threadComments, allUsers, allProjects, allIssues] =
      await Promise.all([
        this.db
          .select()
          .from(comments)
          .where(eq(comments.postId, postId))
          .orderBy(asc(comments.createdAt)),
        this.db.select().from(users),
        this.db.select().from(projects),
        this.db.select().from(issues),
      ]);

    const userById = new Map(allUsers.map((u) => [u.id, u]));
    const projectById = new Map(allProjects.map((p) => [p.id, p]));

    const issueByCode = new Map<string, (typeof allIssues)[number]>();
    const issueCatalog = allIssues.map((issue) => {
      const projectKey = projectById.get(issue.projectId)?.key ?? 'ISS';
      const code = `${projectKey}-${issue.number}`;
      issueByCode.set(code, issue);
      return `- #${code} [${issue.status}, ${issue.priority}]: ${issue.title}${
        issue.description ? ` — ${issue.description}` : ''
      }`;
    });

    const postAuthor = userById.get(post.authorId)?.name ?? 'Unknown';
    const postProject = post.projectId
      ? projectById.get(post.projectId)
      : undefined;

    const conversationLines = [
      `Thread Title: ${post.title}`,
      `Author: ${postAuthor}`,
      ...(postProject
        ? [`Project: ${postProject.name} (${postProject.key})`]
        : []),
      `Body:\n${post.content}`,
    ];

    if (threadComments.length > 0) {
      conversationLines.push('', 'Replies so far:');
      for (const c of threadComments) {
        const authorName = userById.get(c.authorId)?.name ?? 'Unknown';
        conversationLines.push(`- ${authorName}: ${c.body}`);
      }
    }

    if (prompt?.trim()) {
      conversationLines.push('', `Latest mention/request:\n${prompt.trim()}`);
    }

    const systemInstruction = [
      'You are Gemini AI, a concise, helpful engineering companion embedded in a Threads-style issue tracker.',
      'You were mentioned via @ai or @gemini inside a conversation thread.',
      'Respond directly to the thread and latest mention in plain, natural text (2–5 concise sentences or short bullet points; no unnecessary fluff).',
      'Whenever you refer to a workspace issue, always format it with a leading hash like #CORE-1 so the UI renders it as a clickable issue chip.',
      'Only reference issue codes that exist in the workspace issue catalog below.',
    ].join(' ');

    const input = [
      'Workspace Issue Catalog:',
      issueCatalog.length > 0 ? issueCatalog.join('\n') : '(no issues yet)',
      '',
      'Thread Context:',
      conversationLines.join('\n'),
    ].join('\n');

    const client = new GoogleGenAI({ apiKey });
    let replyText: string | null | undefined;
    try {
      const interaction = await client.interactions.create({
        model: AI_COMPANION_MODEL,
        system_instruction: systemInstruction,
        input,
        store: false,
      });
      replyText = interaction.output_text?.trim();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Gemini API request failed';
      throw new BadGatewayException(`Gemini API error: ${message}`);
    }

    if (!replyText) {
      throw new BadGatewayException('Gemini returned an empty response');
    }

    const companionUser = await this.ensureCompanionUser();

    const mentionedCodes = Array.from(
      `${prompt ?? ''} ${replyText}`.matchAll(ISSUE_CODE_REGEX),
      (m) => m[1],
    );
    const linkedIssue = mentionedCodes
      .map((code) => issueByCode.get(code))
      .find(Boolean);

    const [savedComment] = await this.db
      .insert(comments)
      .values({
        postId: post.id,
        issueId: linkedIssue?.id ?? null,
        authorId: companionUser.id,
        body: replyText,
      })
      .returning();

    return {
      comment: savedComment,
      author: companionUser,
      model: AI_COMPANION_MODEL,
    };
  }
}
