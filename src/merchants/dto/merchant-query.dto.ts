import { IsEnum, IsOptional } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto.js';
import { MerchantType } from '../../common/enums.js';

export class MerchantQueryDto extends PaginationDto {
  @IsOptional()
  @IsEnum(MerchantType)
  type?: MerchantType;
}
