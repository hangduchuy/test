import { getCORSConfig } from '@common/utils';
import { asyncLocalStorageMiddleware } from '@common/utils/request-context';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import compression from 'compression';
import cookieParser from 'cookie-parser';
// import RateLimit from 'express-rate-limit';
// import helmet from 'helmet';
import morgan from 'morgan';

import MainModule from './main.module';
import { MyConfigService } from './myConfigService/myConfig.service';
import { setupSwagger } from './swagger';

/**
 * Initializes and configures the NestJS application.
 *
 * This function sets up various middlewares, configurations, and services
 * required for the application to run. It also conditionally sets up Swagger
 * for API documentation in development and staging environments.
 *
 * @async
 * @function bootstrap
 * @returns {Promise<void>} A promise that resolves when the application has started.
 *
 * @example
 * // Start the application
 * bootstrap();
 *
 * @remarks
 * - The application uses `NestFactory` to create an instance of `NestExpressApplication`.
 * - Configuration settings are retrieved from `MyConfigService`.
 * - Middleware such as `cookieParser`, `asyncLocalStorageMiddleware`, `compression`, and `morgan` are used.
 * - CORS is enabled with a custom configuration.
 * - Swagger is set up for development and staging environments.
 * - The server URL and available endpoints are logged to the console with ANSI colors.
 */
async function bootstrap() {
  // Create a new NestJS application instance
  const app = await NestFactory.create<NestExpressApplication>(MainModule);

  // Retrieve configuration settings from MyConfigService
  const { isStaging, isDevelopment, port } = app.get(MyConfigService).data;
  console.log(app.get(MyConfigService).data);

  // Set query parser to 'extended' for Express
  app.set('query parser', 'extended');

  // Middleware to parse cookies
  app.use(cookieParser());

  // Use custom middleware for managing request context (e.g., storing request-specific data)
  app.use(asyncLocalStorageMiddleware);

  // Uncomment to use security features lik
  // e helmet and rate limiting
  // app.use(helmet({ contentSecurityPolicy: configService.isDevelopment ? false : undefined }));
  // if (configService.isProduction) {
  //   app.use(
  //     RateLimit({
  //       windowMs: 1 * 60 * 1000, // 1 minute
  //       max: 100, // limit each IP to 100 requests per windowMs
  //     }),
  //   );
  // }

  // Enable compression for response bodies
  app.use(compression());

  // Use morgan for logging HTTP requests
  app.use(morgan('combined'));

  // Set a global prefix for all routes
  app.setGlobalPrefix('api');

  // Enable CORS with custom configuration
  app.enableCors(getCORSConfig());

  // Set up Swagger for API documentation in development and staging environments
  if (isDevelopment || isStaging) {
    setupSwagger(app);
  }
  //   await searchSetup();
  // Start the application and listen on the specified port
  await app.listen(port);

  // Construct the base URL of the running application
  const url = `${await app.getUrl()}`;

  // ANSI escape codes for adding colors to console output
  const reset = '\x1b[0m'; // Reset color
  const green = '\x1b[32m'; // Green color
  const cyan = '\x1b[36m'; // Cyan color

  // Log the server URL and available endpoints to the console
  console.info(
    `${green}Server running on:${reset}\n` +
      `  ${cyan}GraphQL: ${reset}${url}/graphql\n` + // GraphQL endpoint
      `  ${cyan}Resi API: ${reset}${url}/api`, // REST API endpoint
  );
}

// Start the application
bootstrap();
