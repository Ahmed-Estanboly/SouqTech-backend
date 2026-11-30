import { Types } from 'mongoose';

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function idOrSlugFilter(
  value: string,
  slugField = 'slug',
): Record<string, unknown> {
  const slugVariants = [...new Set([value, value.toLowerCase()])];
  const slugMatch =
    slugVariants.length === 1
      ? { [slugField]: value }
      : { [slugField]: { $in: slugVariants } };
  if (Types.ObjectId.isValid(value)) {
    return {
      $or: [{ _id: new Types.ObjectId(value) }, slugMatch],
    };
  }
  return slugMatch;
}
