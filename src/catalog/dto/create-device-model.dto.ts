import {
  IsArray,
  IsBoolean,
  IsMongoId,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateDeviceModelDto {
  @IsString()
  @MaxLength(120)
  brand: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  brandAr?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  family?: string;

  @IsString()
  @MaxLength(160)
  model: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  modelAr?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  modelNumber?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  aliases?: string[];

  @IsOptional()
  @IsMongoId()
  categoryId?: string;

  @IsOptional()
  @IsObject()
  specifications?: Record<string, string | number | boolean>;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
