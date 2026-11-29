import { IsEnum, IsOptional } from 'class-validator';
import { MerchantStatus } from '../../common/enums.js';
import { PaginationDto } from '../../common/dto/pagination.dto.js';

export class ListMerchantsQueryDto extends PaginationDto {
  @IsOptional()
  @IsEnum(MerchantStatus)
  status?: MerchantStatus;
}
