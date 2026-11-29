import { IsEnum, IsOptional, IsString } from 'class-validator';
import {
  AvailabilityStatus,
  OfferCondition,
  OfferSort,
} from '../../common/enums.js';

export class PublicOffersQueryDto {
  @IsString()
  product: string;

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
