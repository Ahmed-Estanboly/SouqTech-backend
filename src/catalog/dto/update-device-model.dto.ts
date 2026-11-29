
import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateDeviceModelDto } from './create-device-model.dto.js';

export class UpdateDeviceModelDto extends PartialType(
  OmitType(CreateDeviceModelDto, ['categoryId'] as const),
) {}
