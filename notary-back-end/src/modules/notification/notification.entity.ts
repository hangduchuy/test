import {
  NotificationScope,
  NotificationStatus,
  NotificationSubType,
  NotificationType,
} from '@common/constants/notification.constant';
import { Field, InputType, ObjectType, registerEnumType } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { v4 } from 'uuid';

registerEnumType(NotificationScope, { name: 'NotificationScope' });
registerEnumType(NotificationStatus, { name: 'NotificationStatus' });
registerEnumType(NotificationType, { name: 'NotificationType' });
registerEnumType(NotificationSubType, { name: 'NotificationSubType' });

@ObjectType('Notification')
@InputType('NotificationInput')
export default class AppNotification {
  constructor(notification?: Partial<AppNotification>) {
    if (!notification) {
      return;
    }

    this.id = v4();
    this.title = notification.title!;
    this.description = notification.description;
    this.sender = notification.sender;
    this.receiver = notification.receiver;
    this.type = notification.type || this.type;
    this.subType = notification.subType || this.subType;
    this.scope = notification.scope || this.scope;
    this.link = notification.link;
    this.createdAt = new Date();
    this.data = notification.data;
  }

  @Field()
  title: string;

  @Field({ nullable: true })
  description?: string;

  @Field({ nullable: true })
  sender?: string;

  @Field({ nullable: true })
  receiver?: string;

  @Field({ nullable: true })
  link?: string;

  @Field(() => NotificationType)
  type = NotificationType.REQUIRE_ACTION;

  @Field(() => NotificationSubType, { nullable: true })
  subType?: NotificationSubType;

  @Field(() => NotificationScope)
  scope = NotificationScope.USER;

  @Field(() => NotificationStatus)
  status = NotificationStatus.UNREAD;

  @Field()
  id: string;

  @Field(() => String)
  createdAt: Date;

  @Field(() => String, { nullable: true })
  updatedAt?: Date;

  @Field(() => String, { nullable: true })
  deletedAt?: Date;

  @Field(() => GraphQLJSON, { nullable: true })
  data?: any;
}
