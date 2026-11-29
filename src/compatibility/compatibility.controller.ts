import { Controller, Get } from '@nestjs/common';
import { CompatibilityService } from './compatibility.service.js';

@Controller('compatibility')
export class CompatibilityController {
  constructor(private readonly compatibilityService: CompatibilityService) {}

  @Get()
  findAll() {
    return this.compatibilityService.findAll();
  }
}
