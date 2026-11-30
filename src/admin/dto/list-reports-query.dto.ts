import { IsIn, IsOptional } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto.js';

const REPORT_STATUSES = ['open', 'reviewed', 'resolved', 'dismissed'] as const;

export class ListReportsQueryDto extends PaginationDto {
  @IsOptional()
  @IsIn(REPORT_STATUSES)
  status?: string;
}
