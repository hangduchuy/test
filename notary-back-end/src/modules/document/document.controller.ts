import { FileException } from '@common/errors';
import { ServerException } from '@exceptions/server.exception';
import { AuthGuard } from '@guards/auth.guard';
import { AuthUserInterceptor } from '@interceptors/auth-user-interceptor.service';
import { AuthService } from '@modules/auth/auth.service';
import {
  BadRequestException,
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
import { JwtService } from '@nestjs/jwt';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ParseJwtPipe } from '@pipes/parse-jwt.pipe';
import { validate } from 'class-validator';
import { Response } from 'express';
import mime from 'mime-types';
import { DeepPartial } from 'typeorm';

import DocumentService from './document.service';
import DocumentUploadDto from './dto/DocumentUploadDto';

@Controller('document')
@ApiTags('document')
export class DocumentController {
  constructor(
    public readonly documentService: DocumentService,
    public readonly jwtService: JwtService,
    public readonly authService: AuthService,
  ) {}

  @Post('upload')
  @UseGuards(AuthGuard)
  @UseInterceptors(AuthUserInterceptor, FilesInterceptor('files'))
  @ApiBearerAuth()
  @ApiOkResponse()
  async uploadDocument(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() documentUploadDto: DeepPartial<DocumentUploadDto>,
  ) {
    documentUploadDto = new DocumentUploadDto(documentUploadDto);
    const errors = await validate(documentUploadDto as DocumentUploadDto);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }
    await this.documentService.checkPermissionUploadDocument(
      documentUploadDto.transactionId as any,
      JSON.parse(documentUploadDto.appointmentIds || '[]') as string[],
      documentUploadDto.subType as any,
    );
    try {
      const document = await this.documentService.uploadDocuments(
        documentUploadDto.transactionId as any,
        files,
        documentUploadDto.subType as any,
        JSON.parse(documentUploadDto.appointmentIds || '[]') as string[],
        documentUploadDto.details ? JSON.parse(documentUploadDto.details) : undefined,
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
  ): Promise<any> {
    try {
      const user = await this.authService.validateAccessToken(token);
      await this.documentService.checkPermissionGetDocument(user, id);

      const { file, stream: streamSrc, contentLength } = await this.documentService.getStreamDocument(id);
      const contentType = mime.contentType(file.extension as any);
      if (!contentType) {
        throw new Error('can not determine mime type');
      }
      /**
       * how browser determine download file
       * @see https://stackoverflow.com/questions/20508788/do-i-need-content-type-application-octet-stream-for-file-download
       */
      res.setHeader('Content-Length', contentLength);
      res.setHeader('Content-Type', contentType);
      streamSrc
        .once('readable', () => {
          // TODO: log msg
          streamSrc.pipe(res);
        })
        .once('error', (error) => {
          if ((error as any).code === 'TimeoutError') {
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
    } catch (err) {
      throw new ServerException({
        error: err,
        serveMessage: FileException.VIEW_ERROR,
      });
    }
  }

  @Get('download')
  public async downloadDocument(
    @Query('id', ParseUUIDPipe) id: string,
    @Query('token', ParseJwtPipe) token: string,
    @Res() res: Response,
  ): Promise<any> {
    const user = await this.authService.validateAccessToken(token);

    try {
      const { file, stream: streamSrc, contentLength } = await this.documentService.getStreamDocument(id);

      const contentType = mime.contentType(file.extension as any);
      if (!contentType) {
        throw new Error('can not determine mime type');
      }
      /**
       * how browser determine download file
       * @see https://stackoverflow.com/questions/20508788/do-i-need-content-type-application-octet-stream-for-file-download
       */
      res.setHeader('Content-Length', contentLength);
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.name)}"`);
      streamSrc
        .once('readable', () => {
          // TODO: log msg
          streamSrc.pipe(res);
        })
        .once('error', (error) => {
          if ((error as any).code === 'TimeoutError') {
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
        })
        .once('end', () => {
          void this.documentService.logDocumentActivity(file, user);
        });
    } catch (error) {
      throw new ServerException({
        error,
        serveMessage: FileException.DOWNLOAD_ERROR,
      });
    }
  }
}

// Support video range
// const { name: id } = path.parse(idWithExtension);
//     const dbFile = await this.service.findById(id);
//     if (!dbFile) {
//       throw new NotFoundException('File not found');
//     }

//     // Support video-range
//     const range: string = (req.headers as any).range;

//     const awsRequest = this.service.s3
//       .getObject({
//         Bucket: config.AWS_PUBLIC_BUCKET_NAME,
//         Key: dbFile.path,
//         Range: range,
//       })
//       .on('httpHeaders', (code, headers) => {
//         // Support video-range
//         res.status(code).set(_.pick(headers, 'content-length', 'last-modified', 'content-range', 'accept-ranges'));
//       });

//     const stream = awsRequest.createReadStream();

//     stream
//       .once('readable', () => {
//         res.setHeader('Content-Type', dbFile.mimeType);
//         stream.pipe(res);
//       })
//       .once('error', (error) => {
//         if (error?.code === 'TimeoutError') {
//           /**
//            * Timeout
//            * @see https://github.com/aws/aws-sdk-js/issues/2087
//            */
//            res.end();
//           } else {
//             // Normal error, log things to trace and send 400
//             console.log('awsRequest ~ error', {
//               error: error.message,
//               id: dbFile.id,
//               s3Url: dbFile.pipeFrom,
//               path: dbFile.path,
//             });
//             res
//               .json({
//                 statusCode: 400,
//                 message: 'Can not get file',
//                 error: 'Not Found',
//               })
//               .end();
//           }
//         });
