import CompanyModule from '@modules/company/company.module';
import { ContactModule } from '@modules/contact/contact.module';
import DocumentModule from '@modules/document/document.module';
import LocationModule from '@modules/location/location.module';
import NotificationModule from '@modules/notification/notification.module';
import TransactionTypeModule from '@modules/transactionType/transactionType.module';
import UsersLocationsModule from '@modules/usersLocations/usersLocations.module';
import { forwardRef, Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { ParseJwtPipe } from '@pipes/parse-jwt.pipe';

import TokenModule from '../token/token.module';
import { UserModule } from '../user/user.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [
    forwardRef(() => UserModule),
    TokenModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    NotificationModule,
    forwardRef(() => DocumentModule),
    CompanyModule,
    UsersLocationsModule,
    LocationModule,
    ContactModule,
    TransactionTypeModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, ParseJwtPipe],
  exports: [PassportModule.register({ defaultStrategy: 'jwt' }), AuthService, ParseJwtPipe],
})
export class AuthModule {}
