import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsMongoId,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { ProductType } from '../../common/enums.js';

export class CreateProductDto {
  @IsString()
  @MaxLength(200)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  nameAr?: string;

  @IsString()
  @MaxLength(220)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug must be lowercase kebab-case',
  })
  slug: string;

  @IsString()
  @MaxLength(120)
  brand: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  brandAr?: string;

  @IsMongoId()
  categoryId: string;

  @IsEnum(ProductType)
  type: ProductType;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  modelNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  partNumber?: string;

  @IsOptional()
  @IsMongoId()
  deviceModelId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  aliases?: string[];

  @IsOptional()
  @IsObject()
  specifications?: Record<string, string | number | boolean>;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
