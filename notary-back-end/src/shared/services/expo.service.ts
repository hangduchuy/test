import { Injectable, Logger } from '@nestjs/common';
import { Expo, ExpoPushMessage } from 'expo-server-sdk';
import { MyConfigService } from 'src/myConfigService/myConfig.service';

@Injectable()
export class ExpoService {
  private readonly _logger = new Logger(ExpoService.name);

  private readonly _expo: Expo;

  constructor(private readonly myConfigService: MyConfigService) {
    const { accessToken } = this.myConfigService.data.expo;

    this._expo = new Expo({
      accessToken,
    });
  }

  async sendPushNotifications(tokens: string[], message: Pick<ExpoPushMessage, 'title' | 'body' | 'data'>) {
    if (tokens.length === 0) {
      return;
    }

    const messages: ExpoPushMessage[] = [];

    tokens.forEach((token) => {
      if (!Expo.isExpoPushToken(token)) {
        this._logger.error(`Push token ${token} is not a valid Expo push token`);
        return;
      }

      messages.push({
        ...message,
        to: token,
      });
    });

    const chunks = this._expo.chunkPushNotifications(messages);

    for (const chunk of chunks) {
      try {
        await this._expo.sendPushNotificationsAsync(chunk);
      } catch (error) {
        this._logger.error(error);
      }
    }
  }
}
