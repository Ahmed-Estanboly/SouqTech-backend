import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Compatibility, CompatibilitySchema } from './schemas/compatibility.schema.js';
import { CompatibilityController } from './compatibility.controller.js';
import { CompatibilityService } from './compatibility.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Compatibility.name, schema: CompatibilitySchema },
    ]),
  ],
  controllers: [CompatibilityController],
  providers: [CompatibilityService],
  exports: [CompatibilityService],
})
export class CompatibilityModule {}
