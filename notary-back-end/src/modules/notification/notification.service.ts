import { UserConstant } from '@common/constants';
import { NotificationStatus, NotificationType } from '@common/constants/notification.constant';
import { PubSubActions } from '@common/constants/pubsub.constant';
import { OkResponse } from '@common/dto/OkResponse';
import { NotificationInput } from '@common/types';
import { getCurrentUser } from '@common/utils/request-context';
import { ServerException } from '@exceptions/server.exception';
import { INotificationSettings } from '@interfaces/INotification';
import { PUB_SUB_KEY } from '@modules/redis/redis.constants';
import { UserService } from '@modules/user/user.service';
import { BadRequestException, forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { ExpoService } from '@shared/services/expo.service';
import Expo from 'expo-server-sdk';
import { RedisPubSub } from 'graphql-redis-subscriptions';
import { Cluster, Redis } from 'ioredis';
import orderBy from 'lodash/orderBy';
import { In, Raw } from 'typeorm';

import AppNotification from './notification.entity';

@Injectable()
export default class NotificationService {
  private _redisService: Redis | Cluster;

  private readonly _logger = new Logger(NotificationService.name);

  constructor(
    @Inject(PUB_SUB_KEY) private _pubsub: RedisPubSub,
    private readonly _expoService: ExpoService,
    @Inject(forwardRef(() => UserService)) private readonly _userService: UserService,
  ) {
    this._redisService = _pubsub.getPublisher();
  }

  async releaseNewMobileVersion(version: string): Promise<OkResponse> {
    // Send push notification for all active users
    void this.sendPushNotificationsToMany({
      title: "You're missing new features",
      description: `You've been selected to try version ${version ? `v${version} ` : ''}first. Tell us what you think`,
      data: {
        type: NotificationType.NEW_RELEASE,
      },
    });

    return { ok: true };
  }

  newNotification() {
    return this._pubsub.asyncIterator(PubSubActions.NEW_NOTIFICATION);
  }

  async sendPushNotifications(tokens: string[], notification: NotificationInput): Promise<void> {
    try {
      await this._expoService.sendPushNotifications(tokens, {
        title: notification.title,
        body: notification.description,
        data: {
          ...notification,
          data: notification.data?.detail || notification.data,
        },
      });
    } catch (error) {
      this._logger.error(error);
    }
  }

  async sendPushNotificationsToMany(
    notification: Partial<NotificationInput> & Required<Pick<NotificationInput, 'title'>>,
    receiverIds?: string[],
  ): Promise<void> {
    const tokenMap = await this._getDeviceTokensForMany(receiverIds);

    for (const [receiverId, tokens] of Object.entries(tokenMap)) {
      await this._expoService.sendPushNotifications(tokens, {
        title: notification.title,
        body: notification.description,
        data: {
          ...notification,
          receiverId,
          data: notification.data?.detail || notification.data,
        },
      });
    }
  }

  async getMany(receiver: string): Promise<AppNotification[]> {
    const rawData = await this._redisService.hgetall(`notifications:${receiver}`);

    const notifications: AppNotification[] = [];

    Object.values(rawData).forEach((line) => {
      try {
        notifications.push(<AppNotification>JSON.parse(line));
      } catch (err) {
        console.log(
          'OUTPUT ~ file: notification.service.ts ~ line 45 ~ NotificationService ~ getNotifications ~ err',
          err,
        );
      }
    });

    return orderBy(notifications, 'createdAt', 'desc');
  }

  async create(payload: NotificationInput): Promise<AppNotification> {
    const notification = new AppNotification(payload);
    void this._pubsub.publish(PubSubActions.NEW_NOTIFICATION, notification);
    void this._redisService.hset(
      `notifications:${notification.receiver}`,
      notification.id,
      JSON.stringify(notification),
    );

    const tokens = await this._getDeviceTokens(notification.receiver!);
    if (tokens.length > 0) {
      void this.sendPushNotifications(tokens, payload);
    }

    return notification;
  }

  async update(receiver: string, id: string, status: NotificationStatus): Promise<AppNotification> {
    const rawData = await this._redisService.hget(`notifications:${receiver}`, id);

    if (rawData) {
      try {
        const notification = <AppNotification>JSON.parse(rawData);
        Object.assign(notification, {
          status,
          updatedAt: new Date(),
        });
        void this._redisService.hset(`notifications:${receiver}`, id, JSON.stringify(notification));

        return notification as any;
      } catch (err) {
        console.error(
          'OUTPUT ~ file: notification.service.ts ~ line 29 ~ NotificationService ~ readNotification ~ err',
          err,
        );
      }
    }
    return undefined as any;
  }

  async updateAll(receiver: string, status: NotificationStatus): Promise<AppNotification[]> {
    const ids = await this._redisService.hkeys(`notifications:${receiver}`);
    return Promise.all(ids.map((id) => this.update(receiver, id, status)));
  }

  async delete(receiver: string, id: string): Promise<number> {
    let result = 0;

    try {
      result = await this._redisService.hdel(`notifications:${receiver}`, id);
    } catch (err) {
      console.error(err);
    }

    return result;
  }

  async deleteAll(receiver: string): Promise<number> {
    let result = 0;

    try {
      result = await this._redisService.del(`notifications:${receiver}`);
    } catch (err) {
      console.error(err);
    }

    return result;
  }

  async registerNotificationDevice(deviceId: string, token: string): Promise<OkResponse> {
    try {
      const user = getCurrentUser();
      const { devices = {} } = user?.notificationSettings || {};

      if (!Expo.isExpoPushToken(token)) {
        throw new BadRequestException('Invalid Expo push token');
      }

      if (devices[deviceId] === token) {
        return { ok: true };
      }

      //   if (Object.values(devices).includes(token)) {
      //     throw new BadRequestException('Token already registered for another device');
      //   }

      user.notificationSettings = {
        ...user.notificationSettings,
        devices: {
          ...devices,
          [deviceId]: token,
        },
      };

      await this._userService.updateRaw({ id: user.id }, { notificationSettings: user.notificationSettings });

      return { ok: true };
    } catch (error) {
      throw new ServerException({
        logger: this._logger,
        error,
        serveMessage: 'Register device token failed',
      });
    }
  }

  async unregisterNotificationDevice(deviceId: string): Promise<OkResponse> {
    try {
      const user = getCurrentUser();
      const { devices = {} } = user?.notificationSettings || {};

      if (!devices[deviceId]) {
        return { ok: true };
      }

      delete devices[deviceId];
      user.notificationSettings = { ...user.notificationSettings, devices } as INotificationSettings;

      await this._userService.updateRaw({ id: user.id }, { notificationSettings: user.notificationSettings });

      return { ok: true };
    } catch (error) {
      throw new ServerException({
        logger: this._logger,
        error,
        serveMessage: 'Unregister device token failed',
      });
    }
  }

  private async _getDeviceTokens(receiverId: string): Promise<string[]> {
    const receiver = await this._userService.findOne({ id: receiverId }, { select: ['id', 'notificationSettings'] });
    if (!receiver) {
      throw new Error('Receiver not found');
    }

    const { devices = {} } = receiver.notificationSettings || {};
    return Object.values(devices);
  }

  private async _getDeviceTokensForMany(receiverIds?: string[]): Promise<Record<string, string[]>> {
    const receivers = await this._userService.find({
      where: {
        ...(receiverIds && receiverIds.length > 0 && { id: In(receiverIds) }),
        status: UserConstant.StatusType.ACTIVE,
        notificationSettings: Raw((alias) => `${alias} IS NOT NULL`),
      },
      select: ['id', 'notificationSettings'],
    });

    const tokenMap: Record<string, string[]> = {};

    for (const receiver of receivers) {
      const { devices = {} } = receiver.notificationSettings || {};
      tokenMap[receiver.id] = Object.values(devices);
    }

    return tokenMap;
  }
}
