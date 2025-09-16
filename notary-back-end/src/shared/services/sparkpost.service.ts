import { EmailCategories } from '@common/constants/email.constant';
import { ISocialMediaUrl } from '@interfaces/ISocialMedia';
import { Injectable } from '@nestjs/common';
import { ObjectList } from 'aws-sdk/clients/s3';
import fs from 'fs';
import mapValues from 'lodash/mapValues';
import Mustache from 'mustache';
import path from 'path';
import SparkPost from 'sparkpost';
import { MyConfigService } from 'src/myConfigService/myConfig.service';

import { IEmailDisable, IEmailTemplate } from '../../interfaces';
import createEmailTemplates from '../emailTemplates';
import { AwsS3Service } from './aws-s3.service';

@Injectable()
export class SparkpostService {
  private _sparky: SparkPost;

  s3TemplateFolder: string;

  emailTemplates: ReturnType<typeof createEmailTemplates>;

  constructor(
    private readonly myConfigService: MyConfigService,
    private readonly _s3: AwsS3Service,
  ) {
    this._sparky = new SparkPost(myConfigService.data.sparkPost.apiKey);
    this.s3TemplateFolder = myConfigService.data.sparkPost.s3TemplateFolder;

    void this.init();
  }

  async initTemplateFolder(): Promise<void> {
    try {
      console.log('checking for aws template folder');

      let currentIcons: ObjectList = [];
      // Check if the template folder exists
      const listObjectResult = await this._s3.listObject({
        Prefix: `${this.s3TemplateFolder}/`,
      });

      currentIcons = listObjectResult.Contents!;
      const templatePath = path.resolve(__dirname, '../emailTemplates/icons');
      const templateIcons = fs.readdirSync(templatePath);

      for (const fileName of templateIcons) {
        const key = `${this.s3TemplateFolder}/${fileName}`;
        const found = currentIcons.find((obj) => obj.Key === key);
        if (found) {
          console.log('file is exists on S3', this.getS3TemplateUrl(`/${fileName}`));
          continue;
        }

        const file = fs.readFileSync(path.join(templatePath, fileName));

        try {
          const response = await this._s3.uploadFile({
            Key: key,
            Body: file,
            ContentType: 'image/png',
          });

          console.log(
            'OUTPUT ~ file: sparkpost.service.ts ~ line 51 ~ SparkpostService ~ initTemplateFolder ~ response',
            response,
          );
        } catch (uploadError) {
          console.log(
            'OUTPUT ~ file: sparkpost.service.ts ~ line 51 ~ SparkpostService ~ initTemplateFolder ~ err',
            uploadError,
          );
        }
      }
    } catch (err) {
      // Ignore
    }
  }

  async init(): Promise<void> {
    await this.initTemplateFolder();

    this.emailTemplates = createEmailTemplates(this.getS3TemplateUrl(), this.getSocialMediaUrl());
  }

  getSocialMediaUrl(): ISocialMediaUrl {
    return {
      FACEBOOK: this.myConfigService.data.sm.facebook || '#',
      TWITTER: this.myConfigService.data.sm.twitter || '#',
      LINKEDIN: this.myConfigService.data.sm.linkedin || '#',
      GOOGLE: this.myConfigService.data.sm.google || '#',
    };
  }

  getS3TemplateUrl(file = ''): string {
    const awsConfig = this.myConfigService.data.awsS3;

    return `https://${awsConfig.bucketName}.${awsConfig.url}/${this.s3TemplateFolder}${file}`;
  }

  injectDataToTemplate = (template: Record<string, string>, data: IEmailTemplate): Record<string, string> =>
    mapValues<Record<string, string>, string>(template, (prop) => Mustache.render(prop, data));

  async send(
    type: string,
    recipient: string,
    data: IEmailTemplate,
    category?: EmailCategories,
    emailDisable?: IEmailDisable,
  ) {
    try {
      if (category && emailDisable) {
        if (emailDisable[category] || emailDisable.all) {
          // ignore
          return;
        }
      }

      const content = this.injectDataToTemplate((this.emailTemplates as any)[type as any], data);

      return (
        await this._sparky.transmissions.send({
          content: {
            ...content,
            from: this.myConfigService.data.sparkPost.domain,
          },
          recipients: [{ address: recipient }],
        })
      ).results;
    } catch (error) {
      console.error(error);
      //   throw new InternalServerErrorException(error.message || '');
    }
  }
}
