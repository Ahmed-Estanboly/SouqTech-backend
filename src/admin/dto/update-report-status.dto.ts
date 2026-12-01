import { IsIn, IsNotEmpty } from 'class-validator';

const REPORT_STATUSES = ['open', 'reviewed', 'resolved', 'dismissed'] as const;

export class UpdateReportStatusDto {
  @IsIn(REPORT_STATUSES)
  @IsNotEmpty()
  status: (typeof REPORT_STATUSES)[number];
}
