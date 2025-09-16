import { Environment } from '@common/enums';
import type { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';
import { MyConfigService } from 'src/myConfigService/myConfig.service';

export const getCORSConfig = () => {
  const whitelistProd = [
    /^(https?:\/\/([a-z0-9|-]+\.)*notarizeme\.com(?::\d{1,5})?)$/,
    /^(https?:\/\/([a-z0-9|-]+\.)*notarizeme\.com\.([a-z0-9|-]+\.)*amazonaws\.com)$/,
    'http://192.168.0.66:8081',
  ];
  const whitelistDev = [MyConfigService.config.feUrl!, 'http://192.168.0.66:8081'];
  const releaseEnv: string[] = [Environment.PRODUCTION, Environment.STAGING];
  const isReleasedEnv = releaseEnv.includes(MyConfigService.config.nodeEnv!);

  return {
    origin: isReleasedEnv ? whitelistProd : whitelistDev,
    credentials: true,
  } as const satisfies CorsOptions;
};
