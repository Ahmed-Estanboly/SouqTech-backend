import { Injectable } from '@nestjs/common';
import { PaginatedResult } from '../common/dto/pagination.dto.js';
import { CatalogService } from '../catalog/catalog.service.js';
import { SearchQueryDto } from './dto/search-query.dto.js';

@Injectable()
export class SearchService {
  constructor(private readonly catalogService: CatalogService) {}

  search(
    query: SearchQueryDto,
  ): Promise<PaginatedResult<Record<string, unknown>>> {
    return this.catalogService.searchProducts(query);
  }
}
