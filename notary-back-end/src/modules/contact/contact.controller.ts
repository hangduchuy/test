import { CONTACT } from '@common/constants/url.constant';
import { BadRequestException, Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOkResponse } from '@nestjs/swagger';
import { SparkpostService } from '@shared/services/sparkpost.service';
import { MyConfigService } from 'src/myConfigService/myConfig.service';

import { SendContactEmailDto } from './dto/ContactEmailDto';

@Controller('contact')
export class ContactController {
  constructor(
    private readonly _sparkpostService: SparkpostService,
    private readonly myConfigService: MyConfigService,
  ) {}

  @Post('send-contact-email')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({
    type: String,
    description: 'Request has been sent',
  })
  async sendContactEmail(@Body() contactEmailPayload: SendContactEmailDto): Promise<string> {
    try {
      await this._sparkpostService.send(
        CONTACT.SEND_CONTACT_EMAIL,
        this.myConfigService.data.blog.email!,
        contactEmailPayload as Record<string, any>,
      );
      return 'SUCCESS';
    } catch (err) {
      throw new BadRequestException(err);
    }
  }
}
