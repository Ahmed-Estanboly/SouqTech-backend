import { OmitType } from '@nestjs/mapped-types';
import { CreateMerchantDto } from './create-merchant.dto.js';

export class ApplyMerchantDto extends OmitType(CreateMerchantDto, [
  'ownerId',
  'status',
] as const) {}
