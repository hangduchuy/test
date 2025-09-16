 
import AbstractResolverFactory from '@common/abstract.resolver';
import { Resolver } from '@nestjs/graphql';

import PriceArgs from './dto/PriceArgs';
import PriceInput from './dto/PriceInput';
import PriceEntity from './price.entity';
import PriceService from './price.service';

@Resolver(() => PriceEntity)
export default class PriceResolver extends AbstractResolverFactory(PriceEntity, PriceArgs, PriceInput) {
  constructor(private _priceService: PriceService) {
    super(_priceService);
  }
}
