import type { AppError, AppErrorCode } from '@/src/shared/types/domain';

export function appError(code: AppErrorCode, message: string, cause?: unknown): AppError {
  return { code, message, cause };
}

export function toAppError(err: unknown, fallback = 'Ocorreu um erro inesperado.'): AppError {
  if (isAppError(err)) return err;
  if (err instanceof Error) {
    return { code: 'UNKNOWN', message: err.message || fallback, cause: err };
  }
  return { code: 'UNKNOWN', message: fallback, cause: err };
}

export function isAppError(value: unknown): value is AppError {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return typeof v.code === 'string' && typeof v.message === 'string';
}
