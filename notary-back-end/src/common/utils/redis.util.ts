import { MyConfigService } from 'src/myConfigService/myConfig.service';

export const getRedisConfigs = () => {
  return MyConfigService.config.redis;
};
