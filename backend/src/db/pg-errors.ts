import { BadRequestException, ConflictException } from '@nestjs/common';

function getPgErrorCode(error: unknown): string | undefined {
  for (
    let e = error as { code?: string; cause?: unknown } | undefined;
    e;
    e = e.cause as typeof e
  ) {
    if (typeof e.code === 'string') return e.code;
  }
  return undefined;
}

/** Maps common PostgreSQL constraint errors into clean HTTP 4xx exceptions. */
export function handlePgError(
  error: unknown,
  conflictMessage = 'Resource already exists',
): never {
  const code = getPgErrorCode(error);
  if (code === '23505') throw new ConflictException(conflictMessage);
  if (code === '23503') {
    throw new BadRequestException('Referenced record does not exist');
  }
  throw error;
}
