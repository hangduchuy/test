import events from 'events';

 
export function extractLogMessage(info: {
  level: string;
  message: string;
  timestamp: string;
  ms: string;
  stack: string;
}): string {
  if (info && info.stack && info.message) {
    return `${info.timestamp} ${info.level}: ${info.message} - ${info.ms}\n${info.stack}`;
  }
  return `${info.timestamp} ${info.level}: ${info.message} - ${info.ms}`;
}

export const logEvent = new events.EventEmitter();
