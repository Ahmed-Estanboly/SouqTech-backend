import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { CompatibilityStatus } from '../../common/enums.js';

export class ReviewCompatibilityDto {
  @IsEnum(CompatibilityStatus)
  status: CompatibilityStatus;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}
