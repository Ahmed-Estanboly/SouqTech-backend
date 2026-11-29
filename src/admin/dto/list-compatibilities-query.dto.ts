import { IsEnum, IsOptional } from 'class-validator';
import { CompatibilityStatus } from '../../common/enums.js';
import { PaginationDto } from '../../common/dto/pagination.dto.js';

export class ListCompatibilitiesQueryDto extends PaginationDto {
  @IsOptional()
  @IsEnum(CompatibilityStatus)
  status?: CompatibilityStatus;
}
