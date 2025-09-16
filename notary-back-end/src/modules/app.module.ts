import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { formatError } from '@common/utils';
import { CustomValidationPipeGraphql } from '@common/validationPipe';
import { HttpExceptionFilter } from '@filters/bad-request.filter';
import { QueryFailedFilter } from '@filters/query-failed.filter';
import { RedisModule } from '@modules/redis/redis.module';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { GraphQLModule } from '@nestjs/graphql';
import { SharedModule } from '@shared/shared.module';
import { join } from 'path';

import AppointmentModule from './appointment/appointment.module';
import AssignmentModule from './assignment/assignment.module';
import { AuthModule } from './auth/auth.module';
import ChatRelationModule from './chatRelation/chatRelation.module';
import ChatRoomModule from './chatRoom/chatRoom.module';
import CompanyModule from './company/company.module';
import { ContactModule } from './contact/contact.module';
import { DataLoaderModule } from './dataloader/dataloader.module';
import { DataLoaderService } from './dataloader/dataloader.service';
import DocumentModule from './document/document.module';
import { EmailModule } from './email/email.module';
import FileModule from './file/file.module';
import InvoiceModule from './invoice/invoice.module';
import InvoiceDetailModule from './invoiceDetail/invoiceDetail.module';
import LocationModule from './location/location.module';
import LoggerModule from './logger/logger.module';
import MessageModule from './message/message.module';
import NegotiationModule from './negotiation/negotiation.module';
import NotaryUploadDocumentModule from './notaryUploadDocument/notaryUploadDocument.module';
import NotificationModule from './notification/notification.module';
import PaymentModule from './payment/payment.module';
import PriceModule from './price/price.module';
import PriceSettingModule from './priceSetting/priceSetting.module';
import { ReturnedDocumentFeedbackModule } from './returnedDocumentFeedback/returnedDocumentFeedback.module';
import SearchModule from './search/search.module';
import ServiceTypeModule from './serviceType/serviceType.module';
import TransactionModule from './transaction/transaction.module';
import TransactionTypeModule from './transactionType/transactionType.module';
import { UserModule } from './user/user.module';
import { UserFavoriteModule } from './userFavorite/userFavorite.module';
import UserGroupModule from './userGroup/userGroup.module';
import { UserRatingModule } from './userRating/userRating.module';
import UserReviewModule from './userReview/userReview.module';
import UsersLocationsModule from './usersLocations/usersLocations.module';
import UserToGroupModule from './userToGroup/userToGroup.module';
import { WorkdayModule } from './workday/workday.module';
import WorktimeModule from './worktime/worktime.module';

const mainModules = [
  // User relevant
  UserModule,
  CompanyModule,
  WorkdayModule,
  WorktimeModule,
  ContactModule,
  UserReviewModule,
  UserGroupModule,
  UserToGroupModule,

  //  Location relevant
  LocationModule,
  UsersLocationsModule,

  // Main business
  TransactionModule,
  AppointmentModule,
  AssignmentModule,
  ServiceTypeModule,
  TransactionTypeModule,

  // Pay relevant
  PaymentModule,
  InvoiceModule,
  InvoiceDetailModule,

  // Chat relevant
  ChatRoomModule,
  ChatRelationModule,
  MessageModule,

  // User interaction relevant
  UserRatingModule,
  UserFavoriteModule,

  // Price relevant
  PriceModule,
  PriceSettingModule,
  NegotiationModule,

  // Document relevant
  DocumentModule,
  FileModule,
  ReturnedDocumentFeedbackModule,
  NotaryUploadDocumentModule,

  // Other relevant
  LoggerModule,
  NotificationModule,
  EmailModule,
];

const featureModules = [
  DataLoaderModule,
  SearchModule,
  RedisModule,
  EventEmitterModule.forRoot(),
  GraphQLModule.forRootAsync<ApolloDriverConfig>({
    driver: ApolloDriver,
    imports: [DataLoaderModule],
    useFactory: (dataLoaderService: DataLoaderService) => ({
      playground: false, // need to be false when enable plugin
      plugins: [ApolloServerPluginLandingPageLocalDefault()],
      include: mainModules,
      formatError,
      subscriptions: {
        'graphql-ws': true,
      },
      autoSchemaFile: join(process.cwd(), './src/modules/schema.gql'),
      context: () => ({
        loaders: dataLoaderService.getLoaders(),
      }),
    }),
    inject: [DataLoaderService],
  }),
];

@Module({
  imports: [SharedModule, AuthModule, ...mainModules, ...featureModules],

  providers: [
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
    { provide: APP_FILTER, useClass: QueryFailedFilter },
    { provide: APP_PIPE, useClass: CustomValidationPipeGraphql },
  ],
})
export default class AppModule {}
