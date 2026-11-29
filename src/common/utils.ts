import { Types } from 'mongoose';

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function idOrSlugFilter(
  value: string,
  slugField = 'slug',
): Record<string, unknown> {
  if (Types.ObjectId.isValid(value)) {
    return {
      $or: [{ _id: new Types.ObjectId(value) }, { [slugField]: value }],
    };
  }
  return { [slugField]: value };
}
