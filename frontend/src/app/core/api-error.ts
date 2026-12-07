import { HttpErrorResponse } from '@angular/common/http';

interface ApiErrorBody {
  message?: string;
  errors?: { field?: string; message: string }[];
}

export function apiErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'Cannot reach the server. Make sure the backend is running.';
    if (err.status === 429) return 'Too many attempts. Please wait a few minutes and try again.';
    const body = err.error as ApiErrorBody | null;
    if (body?.errors?.length) {
      return body.errors.map((e) => (e.field ? e.field + ': ' : '') + e.message).join(' · ');
    }
    if (body?.message) return body.message;
  }
  return fallback;
}
