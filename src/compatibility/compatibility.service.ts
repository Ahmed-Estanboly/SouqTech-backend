import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Compatibility,
  CompatibilityDocument,
} from './schemas/compatibility.schema.js';

@Injectable()
export class CompatibilityService {
  constructor(
    @InjectModel(Compatibility.name)
    private compatibilityModel: Model<CompatibilityDocument>,
  ) {}

  findAll() {
    return this.compatibilityModel.find().lean().exec();
  }
}
