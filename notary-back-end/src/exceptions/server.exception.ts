import type { Logger } from '@nestjs/common';
import { BadRequestException, HttpException, InternalServerErrorException } from '@nestjs/common';

export class ServerException extends InternalServerErrorException {
  constructor({ logger, error, serveMessage }: { error: unknown; logger?: Logger; serveMessage?: string }) {
    // Don't need to log bad request exceptions
    const isBadRequestException = error instanceof BadRequestException;
    if (!isBadRequestException) {
      logger?.error(error as string);
    }

     
    const isHttpException = error instanceof HttpException && (error as any)?.status !== 500;
    if (isHttpException) {
      throw error;
    }

    super(serveMessage || error);
  }
}
