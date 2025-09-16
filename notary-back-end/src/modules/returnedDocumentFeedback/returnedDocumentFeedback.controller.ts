import { getCurrentUser } from '@common/utils/request-context';
import { AuthGuard } from '@guards/auth.guard';
import { AuthUserInterceptor } from '@interceptors/auth-user-interceptor.service';
import {
  Body,
  Controller,
  InternalServerErrorException,
  Post,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { DeepPartial } from 'typeorm';

import ReturnedDocumentFeedbackDto from './dto/ReturnedDocumentFeedbackDto';
import ReturnedDocumentFeedbackService from './returnedDocumentFeedback.service';

@Controller('returned-document-feedback')
@ApiTags('returned-document-feedback')
export class NotaryUploadDocumentController {
  constructor(private readonly _returnedDocumentFeedbackService: ReturnedDocumentFeedbackService) {}

  @Post('leave')
  @UseGuards(AuthGuard)
  @UseInterceptors(AuthUserInterceptor, FilesInterceptor('files'))
  @ApiBearerAuth()
  @ApiOkResponse()
  async leaveFeedback(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() feedbackDto: DeepPartial<ReturnedDocumentFeedbackDto>,
  ): Promise<ReturnedDocumentFeedbackDto> {
    const user = getCurrentUser();
    try {
      const feedback = await this._returnedDocumentFeedbackService.leaveFeedback(user, feedbackDto, files);
      return feedback;
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }
}
