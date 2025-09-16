import { FileException } from '@common/errors';
import { getCurrentUser } from '@common/utils/request-context';
import { ServerException } from '@exceptions/server.exception';
import { AuthGuard } from '@guards/auth.guard';
import { AuthUserInterceptor } from '@interceptors/auth-user-interceptor.service';
import { AuthService } from '@modules/auth/auth.service';
import {
  Body,
  Controller,
  Get,
  InternalServerErrorException,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Res,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ParseJwtPipe } from '@pipes/parse-jwt.pipe';
import { Response } from 'express';
import mime from 'mime-types';
import { DeepPartial } from 'typeorm';

import NotaryUploadDocumentDto from './dto/NotaryUploadDocumentDto';
import NotaryUploadDocumentService from './notaryUploadDocument.service';

@Controller('returned-document')
@ApiTags('returned-document')
export class NotaryUploadDocumentController {
  constructor(
    private readonly _notaryUploadDocumentService: NotaryUploadDocumentService,
    public readonly authService: AuthService,
  ) {}

  @Post('upload')
  @UseGuards(AuthGuard)
  @UseInterceptors(AuthUserInterceptor, FilesInterceptor('files'))
  @ApiBearerAuth()
  @ApiOkResponse()
  async uploadDocument(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() documentUploadDto: DeepPartial<NotaryUploadDocumentDto>,
  ): Promise<NotaryUploadDocumentDto> {
    const user = getCurrentUser();
    try {
      this._notaryUploadDocumentService.checkPermissionUploadReturnedDocumentFile(user);

      const details =
        typeof documentUploadDto.details === 'string'
          ? JSON.parse(documentUploadDto.details)
          : documentUploadDto.details;

      const document = await this._notaryUploadDocumentService.uploadDocumentsForNotary(
        user,
        documentUploadDto.appointment as any,
        files[0],
        details,
      );
      return document;
    } catch (err) {
      throw new InternalServerErrorException(err);
    }
  }

  @Get('get/:filename')
  public async getDocument(
    @Param('filename') filename: string,
    @Query('id', ParseUUIDPipe) id: string,
    @Query('token', ParseJwtPipe) token: string,
    @Res() res: Response,
  ): Promise<void> {
    try {
      const user = await this.authService.validateAccessToken(token);

      await this._notaryUploadDocumentService.checkPermissionGetReturnedDocumentFile(user, id);
      const { file, contentLength, stream: streamSrc } = await this._notaryUploadDocumentService.getStreamDocument(id);

      const contentType = mime.contentType(file.extension as any);
      if (!contentType) {
        throw new Error('Can not determine mime type');
      }

      res.setHeader('Content-Length', contentLength);
      res.setHeader('Content-Type', contentType);
      streamSrc
        .once('readable', () => {
          // TODO: log msg
          streamSrc.pipe(res);
        })
        .once('error', (error) => {
          if ((error as any)?.code === 'TimeoutError') {
            /**
             * Timeout
             * @see https://github.com/aws/aws-sdk-js/issues/2087
             */
            res.end();
          } else {
            res
              .json({
                statusCode: 400,
                message: 'Can not get file',
                error: 'Not Found',
              })
              .end();
          }
        });
    } catch (error) {
      throw new ServerException({
        error,
        serveMessage: FileException.VIEW_ERROR,
      });
    }
  }

  @Get('download')
  public async downloadDocument(
    @Query('id', ParseUUIDPipe) id: string,
    @Query('token', ParseJwtPipe) token: string,
    @Res() res: Response,
  ): Promise<void> {
    try {
      await this.authService.validateAccessToken(token);
      const { file, contentLength, stream: streamSrc } = await this._notaryUploadDocumentService.getStreamDocument(id);

      const contentType = mime.contentType(file.extension as any);
      if (!contentType) {
        throw new Error('can not determine mime type');
      }

      res.setHeader('Content-Length', contentLength);
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.name)}"`);
      streamSrc
        .once('readable', () => {
          // TODO: log msg
          streamSrc.pipe(res);
        })
        .once('error', (error) => {
          if ((error as any)?.code === 'TimeoutError') {
            /**
             * Timeout
             * @see https://github.com/aws/aws-sdk-js/issues/2087
             */
            res.end();
          } else {
            res
              .json({
                statusCode: 400,
                message: 'Can not get file',
                error: 'Not Found',
              })
              .end();
          }
        });
    } catch (error) {
      throw new ServerException({
        error,
        serveMessage: FileException.DOWNLOAD_ERROR,
      });
    }
  }
}
