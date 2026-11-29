import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SearchService } from './search.service.js';
import { SearchQueryDto } from './dto/search-query.dto.js';

@ApiTags('search')
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @ApiOperation({
    summary:
      'Search products and spare parts by name, brand, model, model number, or part number (Arabic and Latin)',
  })
  search(@Query() query: SearchQueryDto) {
    return this.searchService.search(query);
  }
}
