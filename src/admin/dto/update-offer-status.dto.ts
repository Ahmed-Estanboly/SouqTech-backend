import { IsEnum, IsNotEmpty } from 'class-validator';
import { OfferStatus } from '../../common/enums.js';

export class UpdateOfferStatusDto {
  @IsEnum(OfferStatus)
  @IsNotEmpty()
  status: OfferStatus;
}
