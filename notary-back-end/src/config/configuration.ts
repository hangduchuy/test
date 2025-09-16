import type { ClientOptions } from '@elastic/elasticsearch';
import { DatabaseLogger } from '@loggers/database.logger';
import { registerAs } from '@nestjs/config';
import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import type { RedisOptions } from 'ioredis';
import { SnakeNamingStrategy } from 'src/snake-naming.strategy';

/**
 * Configuration for the application, including database and JWT settings.
 * This configuration is registered with NestJS's ConfigModule.
 */
const configuration = registerAs('app', () => {
  const config = {
    port: Number(process.env.PORT), // Application port
    feUrl: process.env.FRONT_END_DOMAIN,
    database: {
      host: process.env.DB_HOST, // Database host
      port: Number(process.env.DB_PORT), // Database port
    },
    ormConfigs: {
      entities: [`${__dirname}/../modules/**/*.entity{.ts,.js}`],
      migrations: [`${__dirname}/../database/migrations/*{.ts,.js}`],
      factories: [`${__dirname}/../database/factories/*{.ts,.js}`],
      subscribers: [`${__dirname}/../shared/entitySubscribers/*{.ts,.js}`],
      seeds: [`${__dirname}/../database/seeds/*{.ts,.js}`],
      autoLoadEntities: true,
      keepConnectionAlive: true,
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
      migrationsRun: process.env.NODE_ENV !== 'development', // Run migrations automatically in non-development environments
      ...(process.env.NODE_ENV === 'development' && { logger: new DatabaseLogger() }),
      namingStrategy: new SnakeNamingStrategy(),
      synchronize: !!process.env.DB_SYNC,
      migrationsTransactionMode: 'each',
    } as const satisfies TypeOrmModuleOptions,
    nodeEnv: process.env.NODE_ENV, // Node environment
    isDevelopment: process.env.NODE_ENV === 'development', // Check if the environment is development
    isProduction: process.env.NODE_ENV === 'production', // Check if the environment is production
    isStaging: process.env.NODE_ENV === 'staging', // Check if the environment is staging

    jwt: {
      secret: process.env.JWT_SECRET_KEY as string,
      accessExpirationTime: Number(process.env.JWT_ACCESS_EXPIRATION_TIME),
      refreshExpirationTime: process.env.JWT_REFRESH_EXPIRATION_TIME,
    },

    expo: {
      accessToken: process.env.EXPO_ACCESS_TOKEN!,
    },

    awsS3: {
      accessKeyId: process.env.AWS_S3_ACCESS_KEY_ID as string,
      secretAccessKey: process.env.AWS_S3_SECRET_ACCESS_KEY as string,
      url: process.env.AWS_S3_URL as string,
      bucketName: process.env.S3_BUCKET_NAME as string,
      bucketFolder: process.env.S3_BUCKET_FOLDER as string,
      bucketRegion: process.env.S3_BUCKET_REGION as string,
      documentBucketName: process.env.S3_DOCUMENT_BUCKET_NAME as string,
      documentBucketFolder: process.env.S3_DOCUMENT_BUCKET_FOLDER as string,
      returnedDocumentFolderName: 'returned-document',
      resourceFolderName: 'resources',
      httpsUrl: `https://${process.env.S3_BUCKET_NAME}.${process.env.AWS_S3_URL}`,
    },
    redis: {
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
      password: process.env.REDIS_PASSWORD,
      enableAutoPipelining: true,
      maxRetriesPerRequest: 0,
      retryStrategy: null as any,
    } as RedisOptions,
    logger: {
      username: process.env.LOGGER_USERNAME,
      password: process.env.LOGGER_PASSWORD,
    },
    fedex: {
      defaultShippingAccount: process.env.FEDEX_DEFAULT_SHIPPING_ACCOUNT,
      apiUrl: process.env.FEDEX_API_URL,
      authUrl: process.env.FEDEX_AUTH_URL,
      apiKey: process.env.FEDEX_API_KEY,
      secretKey: process.env.FEDEX_SECRET_KEY,
    },
    blog: {
      email: process.env.BLOG_CONTACT_EMAIL,
    },

    elasticsearch: {
      node: process.env.ELASTICSEARCH_ENDPOINT,
      auth: {
        username: process.env.ELASTICSEARCH_USERNAME,
        password: process.env.ELASTICSEARCH_PASSWORD,
      },
    } as ClientOptions,
    sparkPost: {
      apiKey: process.env.SPARK_POST_API_KEY,
      s3TemplateFolder: process.env.S3_TEMPLATES_FOLDER as string,
      domain: process.env.SPARK_POST_DOMAIN,
    },
    sm: {
      facebook: process.env.SM_FACEBOOK,
      twitter: process.env.SM_TWITTER,
      linkedin: process.env.SM_LINKEDIN,
      google: process.env.SM_GOOGLE,
    },
  } as const;
  return config;
});

export default configuration;
