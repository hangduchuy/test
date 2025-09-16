import UsersLocationsEntity from '@modules/usersLocations/usersLocations.entity';
import { ArgumentMetadata, Injectable, ValidationPipe } from '@nestjs/common';
import { MyConfigService } from 'src/myConfigService/myConfig.service';

import { PageOptionsDto } from './dto/PageOptionsDto';
import { removeNullUndefined } from './utils/removeNullUndefined';

const listParse: any[] = [PageOptionsDto, UsersLocationsEntity];
@Injectable()
export class CustomValidationPipeGraphql extends ValidationPipe {
  constructor(private readonly myConfigService: MyConfigService) {
    super();
  }

  async transform(value: any, metadata: ArgumentMetadata) {
    // Apply transform only if the DTO is PageOptionsDto
    if (listParse.includes(metadata.metatype)) {
      const specificTransformPipe = new ValidationPipe({
        enableDebugMessages: this.myConfigService.data.isDevelopment,
        whitelist: true,
        transform: true,
        validationError: {
          target: false,
        },
      });
      return specificTransformPipe.transform(removeNullUndefined(value), metadata);
    }

    return super.transform(value, metadata); // Use default behavior otherwise
  }
}
@Injectable()
export class CustomValidationPipeRestApi extends ValidationPipe {
  constructor(private readonly myConfigService: MyConfigService) {
    super({
      enableDebugMessages: myConfigService.data.isDevelopment,
      whitelist: true,
      transform: true,
      validationError: {
        target: false,
      },
    });
  }
}
