import { LogTypeEnum } from '@common/constants/logger.constant';
import Order from '@common/constants/order.constant';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import { logEvent } from '@common/utils/logger.utils';
import LoggerGuard from '@guards/logger.guard';
import { Controller, Query, Sse, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Observable } from 'rxjs';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { v4 } from 'uuid';

import LoggerEntity from './logger.entity';
import LoggerService from './logger.service';

// interface MessageEventInit<T = any> extends EventInit {
//   lastEventId?: string;
//   channel?: string;
//   data?: T;
//   origin?: string;
//   ports?: MessagePort[];
//   source?: Window;
// }

interface MessageEvent<T = any> extends Event {
  readonly data: T;
  readonly origin: string;
  readonly ports: any;
  readonly source: Window;
  initMessageEvent(
    typeArg: string,
    canBubbleArg: boolean,
    cancelableArg: boolean,
    dataArg: T,
    originArg: string,
    lastEventIdArg: string,
    sourceArg: Window,
  ): void;
}

// declare let MessageEvent: {
//   prototype: MessageEvent;
//   new <T>(type: string, eventInitDict?: MessageEventInit<T>): MessageEvent<T>;
// };

@Controller('logger')
@UseGuards(LoggerGuard)
export class LoggerController {
  constructor(
    private readonly _loggerService: LoggerService,
    @InjectRepository(LoggerEntity)
    private readonly _loggerRepository: Repository<LoggerEntity>,
  ) {}

  // @Get('stream')
  // stream(@Res() res: ServerResponse, @Query('line') _lineCount: number): void {
  //   const readableStream = fs.createReadStream(`${baseLogFiles}combined.log`, { encoding: 'utf-8' });

  //   res.writeHead(200, {
  //     'Content-Type': 'text/event-stream',
  //     'Cache-control': 'no-cache',
  //   });

  //   res.write('\n===========================Loading old logs========================\n');

  //   readableStream.on('data', (data: Buffer) => {
  //     res.write(data.toString());
  //   });

  //   readableStream.on('end', () => {
  //     res.write('\n===========================Streaming new logs========================\n');
  //     logEvent.on('data', (info: { timestamp: string; level: string; message: string; ms: string; stack: string }) => {
  //       res.write(extractLogMessage(info));
  //       res.write('\n');
  //     });
  //   });
  // }

  // @Get('error')
  // @HttpCode(HttpStatus.OK)
  // error(@Res() res: ServerResponse): void {
  //   const readableStream = fs.createReadStream(`${baseLogFiles}error.log`, { encoding: 'utf-8' });
  //   readableStream.pipe(res);
  // }

  // @Get('logs')
  // @HttpCode(HttpStatus.OK)
  // logs(@Res() res: ServerResponse): void {
  //   const readableStream = fs.createReadStream(`${baseLogFiles}combined.log`, { encoding: 'utf-8' });
  //   readableStream.pipe(res);
  // }

  async readOldDocumentLogs(from: number, requestId: string): Promise<void> {
    // Landing moon milestone
    from = from || -14254782000;
    const fromDate = new Date();
    fromDate.setTime(from);
    // get first page
    const pagination = new PageOptionsDto(1, 50); // max 50 records per page
    const defaultQuery = {
      where: {
        createdAt: MoreThanOrEqual(fromDate),
        type: LogTypeEnum.DOCUMENT,
      },
      order: {
        createdAt: Order.ASC,
      },
      take: pagination.take,
      skip: pagination.skip,
    };
    const [results, count] = await this._loggerRepository.findAndCount(defaultQuery);
    results.forEach((data) => {
      logEvent.emit(`document-data-${requestId}`, data);
    });
    // response other pages
    if (count > results.length) {
      const numPages = Math.floor(count / pagination.take);
      for (let iPage = 1; iPage < numPages; iPage++) {
        defaultQuery.skip = iPage * pagination.take;
        const logs = await this._loggerRepository.find(defaultQuery);
        logs.forEach((data) => {
          logEvent.emit(`document-data-${requestId}`, data);
        });
      }
    }
  }

  @Sse('document-log')
  sse(@Query('from') from?: number): Observable<MessageEvent<LoggerEntity>> {
    const requestId = v4();
    return new Observable((subscriber) => {
      logEvent.on('document-data', (data: LoggerEntity) => {
        //for broadcast log
        subscriber.next({ data: JSON.parse(JSON.stringify(data)) } as unknown as MessageEvent<LoggerEntity>);
      });
      logEvent.on(`document-data-${requestId}`, (data: LoggerEntity) => {
        //for specific request log
        subscriber.next({ data: JSON.parse(JSON.stringify(data)) } as unknown as MessageEvent<LoggerEntity>);
      });
      void this.readOldDocumentLogs(from as any, requestId);
    });
  }
}
