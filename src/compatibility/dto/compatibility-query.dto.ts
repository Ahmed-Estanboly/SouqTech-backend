import { IsMongoId, IsOptional } from 'class-validator';

export class CompatibilityQueryDto {
  @IsOptional()
  @IsMongoId()
  deviceModelId?: string;

  @IsOptional()
  @IsMongoId()
  partId?: string;
}
