import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import AppModule from './modules/app.module';
import { MyConfigServiceModule } from './myConfigService/myConfig.module';
import { MyConfigService } from './myConfigService/myConfig.service';

@Module({
  imports: [
    AppModule,
    MyConfigServiceModule,
    TypeOrmModule.forRootAsync({
      useFactory: (configService: MyConfigService) => configService.data.ormConfigs,
      inject: [MyConfigService],
    }),
  ],
})
export default class MainModule {}
