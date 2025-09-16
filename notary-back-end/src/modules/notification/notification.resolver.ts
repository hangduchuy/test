import { UserConstant } from '@common/constants';
import { NotificationStatus } from '@common/constants/notification.constant';
import { PubSubActions } from '@common/constants/pubsub.constant';
import { OkResponse } from '@common/dto/OkResponse';
import { Roles } from '@decorators/roles.decorator';
import GqlAuthGuard from '@guards/auth.guard';
import { RolesGuard } from '@guards/roles.guard';
import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver, Subscription } from '@nestjs/graphql';

import AppNotification from './notification.entity';
import NotificationService from './notification.service';

@Resolver(() => AppNotification)
@UseGuards(GqlAuthGuard)
export default class NotificationResolver {
  constructor(private _service: NotificationService) {}

  @Query(() => [AppNotification])
  async getNotifications(@Args('id') id: string): Promise<AppNotification[]> {
    return this._service.getMany(id);
  }

  @Mutation(() => [AppNotification])
  async updateNotification(
    @Args('receiver') receiver: string,
    @Args('id', { nullable: true }) id: string,
    @Args('status') status: NotificationStatus,
  ): Promise<AppNotification[]> {
    if (id) {
      const result = await this._service.update(receiver, id, status);
      return [result];
    }

    return this._service.updateAll(receiver, status);
  }

  @Mutation(() => Number)
  async deleteNotification(
    @Args('receiver') receiver: string,
    @Args('id', { nullable: true }) id: string,
  ): Promise<number> {
    if (id) {
      return this._service.delete(receiver, id);
    }

    return this._service.deleteAll(receiver);
  }

  @Mutation(() => OkResponse)
  async registerNotificationDevice(
    @Args('deviceId') deviceId: string,
    @Args('token') token: string,
  ): Promise<OkResponse> {
    return this._service.registerNotificationDevice(deviceId, token);
  }

  @Mutation(() => OkResponse)
  async unregisterNotificationDevice(@Args('deviceId') deviceId: string): Promise<OkResponse> {
    return this._service.unregisterNotificationDevice(deviceId);
  }

  @UseGuards(RolesGuard)
  @Roles(UserConstant.RoleType.ADMIN)
  @Mutation(() => OkResponse)
  async releaseNewMobileVersion(@Args('version', { nullable: true }) version: string): Promise<OkResponse> {
    return this._service.releaseNewMobileVersion(version);
  }

  @Subscription(() => AppNotification, {
    name: PubSubActions.NEW_NOTIFICATION,
    resolve: (payload: AppNotification) => payload,
    filter: (payload: AppNotification, variables) => payload.receiver === variables.id,
  })
  newNotification(@Args('id') _id: string) {
    return this._service.newNotification();
  }
}
