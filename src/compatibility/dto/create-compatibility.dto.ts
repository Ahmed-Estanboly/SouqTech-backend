import {
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import {
  CompatibilitySource,
  CompatibilityStatus,
} from '../../common/enums.js';

export class CreateCompatibilityDto {
  @IsMongoId()
  partId: string;

  @IsMongoId()
  deviceModelId: string;

  @IsEnum(CompatibilityStatus)
  status: CompatibilityStatus;

  @IsOptional()
  @IsEnum(CompatibilitySource)
  source?: CompatibilitySource;

  @IsOptional()
  @IsMongoId()
  reportedByMerchantId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}
