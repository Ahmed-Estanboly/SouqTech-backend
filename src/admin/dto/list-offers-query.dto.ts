import { IsEnum, IsMongoId, IsOptional } from 'class-validator';
import { OfferStatus } from '../../common/enums.js';
import { PaginationDto } from '../../common/dto/pagination.dto.js';

export class ListOffersQueryDto extends PaginationDto {
  @IsOptional()
  @IsEnum(OfferStatus)
  status?: OfferStatus;

  @IsOptional()
  @IsMongoId()
  merchantId?: string;
}
