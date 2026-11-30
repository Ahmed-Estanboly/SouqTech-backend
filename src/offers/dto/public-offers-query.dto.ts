import { IsEnum, IsOptional, IsString } from 'class-validator';
import {
  AvailabilityStatus,
  OfferCondition,
  OfferSort,
} from '../../common/enums.js';
import { PaginationDto } from '../../common/dto/pagination.dto.js';

export class PublicOffersQueryDto extends PaginationDto {
  @IsOptional()
  @IsString()
  product?: string;

  @IsOptional()
  @IsEnum(OfferCondition)
  condition?: OfferCondition;

  @IsOptional()
  @IsEnum(AvailabilityStatus)
  availability?: AvailabilityStatus;

  @IsOptional()
  @IsEnum(OfferSort)
  sort?: OfferSort;
}
