import { UserModule } from '@modules/user/user.module';
import { forwardRef, Module } from '@nestjs/common';

import NotificationResolver from './notification.resolver';
import NotificationService from './notification.service';

@Module({
  imports: [forwardRef(() => UserModule)],
  exports: [NotificationService],
  providers: [NotificationService, NotificationResolver],
})
export default class NotificationModule {}
