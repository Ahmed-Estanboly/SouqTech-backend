import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { MerchantStatus } from '../../common/enums.js';

export class SetMerchantStatusDto {
  @IsEnum(MerchantStatus)
  status: MerchantStatus;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  reason?: string;
}
