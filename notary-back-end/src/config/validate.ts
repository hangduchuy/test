import { plainToInstance } from 'class-transformer';
import { IsNumber, IsString, validateSync } from 'class-validator';

class EnvironmentVariables {
  @IsNumber()
  PORT: number;

  @IsString()
  BE_URL: string;

  @IsString()
  FRONT_END_DOMAIN: string;

  @IsString()
  DB_HOST: string;

  @IsNumber()
  DB_PORT: number;

  @IsString()
  DB_USERNAME: string;

  @IsString()
  DB_PASSWORD: string;

  @IsString()
  DB_DATABASE: string;

  @IsString()
  NODE_ENV: string;

  @IsString()
  JWT_SECRET: string;

  @IsNumber()
  JWT_ACCESS_TOKEN_TTL: number;

  @IsNumber()
  JWT_REFRESH_TOKEN_TTL: number;

  @IsString()
  FIREBASE_PROJECT_ID: string;

  @IsString()
  FIREBASE_PRIVATE_KEY: string;

  @IsString()
  FIREBASE_CLIENT_EMAIL: string;

  @IsString()
  AWS_S3_ACCESS_KEY_ID: string;

  @IsString()
  AWS_S3_SECRET_ACCESS_KEY: string;

  @IsString()
  AWS_S3_URL: string;

  @IsString()
  S3_BUCKET_NAME: string;

  @IsString()
  S3_BUCKET_FOLDER: string;

  @IsString()
  S3_BUCKET_REGION: string;

  @IsString()
  S3_DOCUMENT_BUCKET_NAME: string;

  @IsString()
  S3_DOCUMENT_BUCKET_FOLDER: string;
}

export function validateConfig(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, { enableImplicitConversion: true });

  const errors = validateSync(validatedConfig, { skipMissingProperties: false });

  if (errors.length > 0) {
    const formattedErrors = errors.map((err) => {
      return {
        property: err.property,
        constraints: err.constraints,
      };
    });
    throw new Error(JSON.stringify(formattedErrors, null, 2));
  }
  return validatedConfig;
}
