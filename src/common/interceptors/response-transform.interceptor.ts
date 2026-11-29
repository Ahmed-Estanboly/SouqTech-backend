import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';

interface PaginatedPayload {
  data: unknown[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

function isPaginated(payload: unknown): payload is PaginatedPayload {
  if (typeof payload !== 'object' || payload === null) {
    return false;
  }
  const candidate = payload as Partial<PaginatedPayload>;
  return (
    Array.isArray(candidate.data) && typeof candidate.total === 'number'
  );
}

@Injectable()
export class ResponseTransformInterceptor<T> implements NestInterceptor<
  T,
  unknown
> {
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<unknown> {
    return next.handle().pipe(
      map((payload) => {
        const timestamp = new Date().toISOString();
        if (isPaginated(payload)) {
          return { success: true, ...payload, timestamp };
        }
        return {
          success: true,
          data: payload ?? null,
          timestamp,
        };
      }),
    );
  }
}
