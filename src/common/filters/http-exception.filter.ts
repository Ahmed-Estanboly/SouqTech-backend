import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface MappedError {
  status: number;
  message: string;
  error: string;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const isHttpException = exception instanceof HttpException;
    const mapped = isHttpException ? null : this.mapDatabaseError(exception);

    const status = isHttpException
      ? exception.getStatus()
      : (mapped?.status ?? HttpStatus.INTERNAL_SERVER_ERROR);

    const rawMessage = isHttpException
      ? exception.getResponse()
      : (mapped?.message ?? 'Internal server error');

    const message =
      typeof rawMessage === 'object' && rawMessage !== null && 'message' in rawMessage
        ? (rawMessage as { message: string | string[] }).message
        : rawMessage;

    const error = isHttpException
      ? (exception.getResponse() as { error?: string }).error ??
        HttpStatus[status]
      : (mapped?.error ?? 'Internal Server Error');

    if (status >= 500) {
      this.logger.error(
        `${request.method} ${request.url} -> ${status}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    response.status(status).json({
      statusCode: status,
      message,
      error,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }

  private mapDatabaseError(exception: unknown): MappedError | null {
    if (!(exception instanceof Error)) {
      return null;
    }

    switch (exception.name) {
      case 'CastError':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Invalid identifier format',
          error: 'Bad Request',
        };
      case 'ValidationError':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: exception.message,
          error: 'Bad Request',
        };
      case 'DocumentNotFoundError':
        return {
          status: HttpStatus.NOT_FOUND,
          message: 'Document not found',
          error: 'Not Found',
        };
      case 'VersionError':
        return {
          status: HttpStatus.CONFLICT,
          message: 'Document was modified concurrently, retry the request',
          error: 'Conflict',
        };
    }

    const mongoError = exception as { code?: number };
    if (mongoError.code === 11000) {
      return {
        status: HttpStatus.CONFLICT,
        message: 'Duplicate key violation',
        error: 'Conflict',
      };
    }

    const statusHint =
      (exception as { status?: number }).status ??
      (exception as { statusCode?: number }).statusCode;
    if (
      typeof statusHint === 'number' &&
      statusHint >= 400 &&
      statusHint < 500
    ) {
      return {
        status: statusHint,
        message: exception.message,
        error: HttpStatus[statusHint] ?? 'Bad Request',
      };
    }

    return null;
  }
}
