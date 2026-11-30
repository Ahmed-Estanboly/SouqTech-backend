import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminService } from './admin.service.js';
import { SetMerchantStatusDto } from './dto/set-merchant-status.dto.js';
import { ListMerchantsQueryDto } from './dto/list-merchants-query.dto.js';
import { ListCompatibilitiesQueryDto } from './dto/list-compatibilities-query.dto.js';
import { ListUsersQueryDto } from './dto/list-users-query.dto.js';
import { ListProductsQueryDto } from './dto/list-products-query.dto.js';
import { ListDeviceModelsQueryDto } from './dto/list-device-models-query.dto.js';
import { ListOffersQueryDto } from './dto/list-offers-query.dto.js';
import { ListReportsQueryDto } from './dto/list-reports-query.dto.js';
import { ListAuditLogsQueryDto } from './dto/list-audit-logs-query.dto.js';
import { CreateCompatibilityDto } from '../compatibility/dto/create-compatibility.dto.js';
import { ReviewCompatibilityDto } from './dto/review-compatibility.dto.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { UserRole } from '../common/enums.js';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.Admin)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('merchants')
  @ApiOperation({ summary: 'List merchants, optionally filtered by status' })
  listMerchants(@Query() query: ListMerchantsQueryDto) {
    return this.adminService.listMerchants(query);
  }

  @Patch('merchants/:id/status')
  @ApiOperation({
    summary: 'Approve, reject, or suspend a merchant',
  })
  setMerchantStatus(
    @Param('id') id: string,
    @Body() dto: SetMerchantStatusDto,
    @CurrentUser() admin: AuthUser,
  ) {
    return this.adminService.setMerchantStatus(id, dto, admin);
  }

  @Get('users')
  @ApiOperation({ summary: 'List users (q, role, status filters)' })
  listUsers(@Query() query: ListUsersQueryDto) {
    return this.adminService.listUsers(query);
  }

  @Get('products')
  @ApiOperation({ summary: 'List products (q, type, isActive filters)' })
  listProducts(@Query() query: ListProductsQueryDto) {
    return this.adminService.listProducts(query);
  }

  @Get('device-models')
  @ApiOperation({ summary: 'List device models' })
  listDeviceModels(@Query() query: ListDeviceModelsQueryDto) {
    return this.adminService.listDeviceModels(query);
  }

  @Get('offers')
  @ApiOperation({ summary: 'List offers (status, merchantId filters)' })
  listOffers(@Query() query: ListOffersQueryDto) {
    return this.adminService.listOffers(query);
  }

  @Get('reports')
  @ApiOperation({ summary: 'List user reports (status filter)' })
  listReports(@Query() query: ListReportsQueryDto) {
    return this.adminService.listReports(query);
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'List audit log entries (entityType, actorId filters)' })
  listAuditLogs(@Query() query: ListAuditLogsQueryDto) {
    return this.adminService.listAuditLogs(query);
  }

  @Get('compatibilities')
  @ApiOperation({ summary: 'List compatibility records for review' })
  listCompatibilities(@Query() query: ListCompatibilitiesQueryDto) {
    return this.adminService.listCompatibilities(query);
  }

  @Post('compatibilities')
  @ApiOperation({ summary: 'Create a part ↔ device-model compatibility record' })
  createCompatibility(@Body() dto: CreateCompatibilityDto, @CurrentUser() admin: AuthUser) {
    return this.adminService.createCompatibility(dto, admin);
  }

  @Patch('compatibilities/:id/review')
  @ApiOperation({
    summary: 'Review a compatibility record (set status, notes)',
  })
  reviewCompatibility(
    @Param('id') id: string,
    @Body() dto: ReviewCompatibilityDto,
    @CurrentUser() admin: AuthUser,
  ) {
    return this.adminService.reviewCompatibility(id, dto, admin);
  }
}
