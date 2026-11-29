
import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateCompatibilityDto } from './create-compatibility.dto.js';

export class UpdateCompatibilityDto extends PartialType(
  OmitType(CreateCompatibilityDto, [
    'partId',
    'deviceModelId',
    'reportedByMerchantId',
  ] as const),
) {}
