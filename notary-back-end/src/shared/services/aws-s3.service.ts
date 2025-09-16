import { UploadType } from '@common/constants/aws.constant';
import { Injectable, Logger } from '@nestjs/common';
import AWS from 'aws-sdk';
import {
  DeleteObjectOutput,
  DeleteObjectRequest,
  ListObjectsV2Output,
  ListObjectsV2Request,
  ListObjectVersionsOutput,
  ManagedUpload,
  PutObjectRequest,
} from 'aws-sdk/clients/s3';
import mime from 'mime-types';
import path from 'path';
import { MyConfigService } from 'src/myConfigService/myConfig.service';
import { Readable } from 'stream';

import { IFile, ISignedUrlDto, ISignedUrlFile } from '../../interfaces';
import { GeneratorService } from './generator.service';

@Injectable()
export class AwsS3Service {
  private readonly _logger: Logger = new Logger(AwsS3Service.name);

  private readonly _s3: AWS.S3;

  constructor(
    public myConfigService: MyConfigService,
    public generatorService: GeneratorService,
  ) {
    const { awsS3 } = myConfigService.data!;

    const options: AWS.S3.Types.ClientConfiguration = {
      // apiVersion: '2010-12-01',
      region: awsS3.bucketRegion,
    };
    if (awsS3.accessKeyId && awsS3.secretAccessKey) {
      options.credentials = awsS3;
    }

    this._s3 = new AWS.S3(options);
  }

  async deleteObject(params: Omit<DeleteObjectRequest, 'Bucket'>): Promise<DeleteObjectOutput> {
    return this._s3
      .deleteObject({
        Bucket: this.myConfigService.data.awsS3.bucketName!,
        ...params,
      })
      .promise();
  }

  async listObject(params: Omit<ListObjectsV2Request, 'Bucket'>): Promise<ListObjectsV2Output> {
    return this._s3
      .listObjectsV2({
        Bucket: this.myConfigService.data.awsS3.bucketName!,
        ...params,
      })
      .promise();
  }

  async uploadFile(params: Omit<PutObjectRequest, 'Bucket'>): Promise<ManagedUpload.SendData> {
    return this._s3
      .upload({
        Bucket: this.myConfigService.data.awsS3.bucketName!,
        ACL: 'public-read',
        ...params,
      })
      .promise();
  }

  async uploadImage(file: IFile): Promise<string> {
    const fileName = this.generatorService.fileName(<string>mime.extension(file.mimetype));
    const key = `images/${fileName}`;
    await this._s3
      .putObject({
        Bucket: this.myConfigService.data.awsS3.bucketName!,
        Body: file.buffer,
        ACL: 'public-read',
        Key: key,
      })
      .promise();

    return key;
  }

  async getSignedUrl({ filename, filetype, userId }: ISignedUrlFile): Promise<ISignedUrlDto> {
    const datetimestamp = Date.now();
    const fileurls: string[] = [];
    const signedUrlExpireSeconds = 60 * 60;
    const { bucketName } = this.myConfigService.data.awsS3;
    const { ext, name } = path.parse(filename);

    const key = `${this.myConfigService.data.awsS3.bucketFolder}/${userId}/${name}_${datetimestamp}${ext}`;
    const thumbnailKey = `${this.myConfigService.data.awsS3.bucketFolder}/${userId}/${name}_${datetimestamp}_thumbnail.jpg`;
    const params = {
      Bucket: bucketName,
      Key: key,
      Expires: signedUrlExpireSeconds,
      ContentType: filetype,
      ACL: 'public-read', // security later
    };

    const promise = Promise.all([
      this._s3.getSignedUrlPromise('putObject', params),
      this._s3.getSignedUrlPromise('putObject', {
        ...params,
        Key: thumbnailKey,
        ContentType: 'image/jpeg', // if user push other image type (png,...)
      }),
    ]);

    return promise.then(
      ([url, thumbnailUrl]) => {
        fileurls[0] = url;

        return {
          thumbnailUrl,
          success: true,
          urls: fileurls,
          pipeFrom: `${this.myConfigService.data.awsS3.httpsUrl}/${key}`,
          thumbnailPipeFrom: `${this.myConfigService.data.awsS3.httpsUrl}/${thumbnailKey}`,
          path: key,
        };
      },
      (err) => {
        console.error(err);

        return {
          success: false,
          error: 'Pre-Signed URL error',
          urls: fileurls,
          thumbnailUrl: '',
        };
      },
    );
  }

  getDocumentPath(file: Express.Multer.File, fileId: string): string {
    const fileName = `${fileId}.${<string>mime.extension(file.mimetype)}`;
    return `${this.myConfigService.data.awsS3.documentBucketFolder || '.'}/${fileName}`;
  }

  getFilePath(file: Express.Multer.File, fileId: string): string {
    const fileName = `${fileId}.${<string>mime.extension(file.mimetype)}`;
    return `${this.myConfigService.data.awsS3.resourceFolderName || '.'}/${fileName}`;
  }

  async uploadDocument(file: Express.Multer.File, fileId: string, uploadType?: UploadType): Promise<string> {
    let key = this.getDocumentPath(file, fileId);

    if (uploadType === UploadType.RETURNED_DOCUMENT) {
      key = this.getReturnedDocumentPath(file, fileId);
    }

    await this._s3
      .putObject({
        Bucket: this.myConfigService.data.awsS3.documentBucketName!,
        Body: file.buffer,
        ACL: 'private',
        Key: key,
      })
      .promise();
    return key;
  }

  createDocumentReadStream(key: string): Readable {
    return this._s3
      .getObject({
        Bucket: this.myConfigService.data.awsS3.documentBucketName!,
        Key: key,
      })
      .createReadStream();
  }

  getReturnedDocumentPath(file: Express.Multer.File, fileId: string): string {
    const fileName = `${fileId}.${<string>mime.extension(file.mimetype)}`;
    const { documentBucketFolder } = this.myConfigService.data.awsS3;
    const { returnedDocumentFolderName } = this.myConfigService.data.awsS3;

    return `${documentBucketFolder || '.'}/${returnedDocumentFolderName}/${fileName}`;
  }

  async getAllFileVersion(params: Omit<ListObjectsV2Request, 'Bucket'>): Promise<ListObjectVersionsOutput> {
    return this._s3
      .listObjectVersions({
        Bucket: this.myConfigService.data.awsS3.documentBucketName!,
        ...params,
      })
      .promise();
  }

  async getContentLength(key: string): Promise<number> {
    try {
      const { awsS3 } = this.myConfigService.data;

      const head = await this._s3
        .headObject({
          Bucket: awsS3.documentBucketName,
          Key: key,
        })
        .promise();
      return head.ContentLength!;
    } catch (error) {
      this._logger.error(`Failed to fetch metadata for ${key}`, error);
      throw error;
    }
  }
}
