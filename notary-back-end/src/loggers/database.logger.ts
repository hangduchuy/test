import { Logger } from '@nestjs/common';
import type { Logger as TypeOrmLogger, QueryRunner } from 'typeorm';
import { AdvancedConsoleLogger } from 'typeorm';
import { PlatformTools } from 'typeorm/platform/PlatformTools';

export class DatabaseLogger extends AdvancedConsoleLogger implements TypeOrmLogger {
  private readonly _logger = new Logger('Database');

  private readonly _color = {
    stop: '\x1b[37m',
    yellow: '\x1b[33m',
    green: '\x1b[32m',
    red: '\x1b[31m',
  };

  // constructor(options?: LoggerOptions) {
  //   super(options);
  // }

  logQuery(query: string, parameters?: unknown[], queryRunner?: QueryRunner) {
    if (queryRunner?.data?.isCreatingLogs) {
      return;
    }

    this._logger.log(this._formatQueryLog(query, parameters as any));
  }

  logQueryError(error: string, query: string, parameters?: unknown[], queryRunner?: QueryRunner) {
    if (queryRunner?.data?.isCreatingLogs) {
      return;
    }

    this._logger.error('===================   START ERROR   =======================');
    PlatformTools.logError('QUERY ERROR:', this._formatQueryLog(query, parameters as any, error));
    this._logger.error('===================    END ERROR    =======================');
  }

  logQuerySlow(time: number, query: string, parameters?: unknown[], queryRunner?: QueryRunner) {
    if (queryRunner?.data?.isCreatingLogs) {
      return;
    }

    this._logger.warn('===================   START WARNING   =======================');
    PlatformTools.logWarn(`QUERY SLOWLY [${time}]:`, this._formatQueryLog(query, parameters as any));
    this._logger.warn('===================    END WARING    =======================');
  }

  logMigration(message: string) {
    this._logger.log(message);
  }

  logSchemaBuild(message: string) {
    this._logger.log(message);
  }

  log(level: 'log' | 'info' | 'warn', message: string, queryRunner?: QueryRunner) {
    if (queryRunner?.data?.isCreatingLogs) {
      return;
    }

    switch (level) {
      case 'warn':
        this._logger.warn(message);
        break;
      default:
        this._logger.log(message);
    }
  }

  private _formatQueryLog(query: string, parameters: unknown[], error?: unknown) {
    const params = this._stringifyParameters(parameters);
    const parameterText = params ? `\n\x1b[2m-- Parameters:\x1b[0m ${params}` : '';

    const { message = '' } = (error as { message: string }) || {};
    const errorText = error ? `\n${this._color.red}-- Error: ${message}` : '';

    return `${PlatformTools.highlightSql(query)} ${parameterText} ${errorText}`;
  }

  private _stringifyParameters(parameters?: unknown[]): string {
    if (parameters?.length === 0) {
      return '';
    }

    try {
      return parameters!
        .map((parameter, index) => {
          const paramIndex = `${this._color.green}$${index + 1}${this._color.stop}`;
          const paramValue = typeof parameter === 'string' ? parameter : JSON.stringify(parameter);

          return `${paramIndex}:${this._color.yellow}${paramValue}${this._color.stop}`;
        })
        .join(', ');
    } catch (error) {
      return '';
    }
  }
}
