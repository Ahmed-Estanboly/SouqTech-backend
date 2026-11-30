import { IsEnum, IsMongoId, IsOptional, IsString } from 'class-validator';
import { ProductSort, ProductType } from '../../common/enums.js';
import { PaginationDto } from '../../common/dto/pagination.dto.js';

export class CatalogQueryDto extends PaginationDto {
  @IsOptional()
  @IsMongoId()
  categoryId?: string;

  @IsOptional()
  @IsString()
  brand?: string;

  @IsOptional()
  @IsEnum(ProductType)
  type?: ProductType;

  @IsOptional()
  @IsEnum(ProductSort)
  sort?: ProductSort;

  @IsOptional()
  @IsString()
  device?: string;
}
