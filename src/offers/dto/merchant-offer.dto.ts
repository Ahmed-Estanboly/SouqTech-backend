import { OmitType } from '@nestjs/mapped-types';
import { CreateOfferDto } from './create-offer.dto.js';

export class MerchantOfferDto extends OmitType(CreateOfferDto, [
  'merchantId',
] as const) {}
