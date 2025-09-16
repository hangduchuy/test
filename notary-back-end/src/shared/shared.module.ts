import { HttpModule } from '@nestjs/axios';
import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MyConfigService } from 'src/myConfigService/myConfig.service';

import { ElasticsearchService } from '../modules/elasticsearch/elasticsearch.service';
import { AwsS3Service } from './services/aws-s3.service';
import { ExpoService } from './services/expo.service';
import { FedExService } from './services/fedEx.service';
import { GeneratorService } from './services/generator.service';
import { SparkpostService } from './services/sparkpost.service';
import { ValidatorService } from './services/validator.service';

const providers = [
  ValidatorService,
  GeneratorService,
  FedExService,
  ElasticsearchService,
  SparkpostService,
  ExpoService,
  AwsS3Service,
];

@Global()
@Module({
  providers,
  imports: [
    HttpModule,
    JwtModule.registerAsync({
      useFactory: (myConfigService: MyConfigService) => ({
        secret: myConfigService.data.jwt.secret,
      }),
      inject: [MyConfigService],
    }),
  ],
  exports: [...providers, HttpModule, JwtModule],
})
export class SharedModule {}
