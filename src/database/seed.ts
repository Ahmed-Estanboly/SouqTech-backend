import 'dotenv/config';
import mongoose, { Model, Types } from 'mongoose';
import bcrypt from 'bcrypt';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { Merchant, MerchantSchema } from '../merchants/schemas/merchant.schema.js';
import { Category, CategorySchema } from '../categories/schemas/category.schema.js';
import { Product, ProductSchema } from '../catalog/schemas/product.schema.js';
import {
  DeviceModel,
  DeviceModelSchema,
} from '../catalog/schemas/device-model.schema.js';
import { Offer, OfferSchema } from '../offers/schemas/offer.schema.js';
import {
  Compatibility,
  CompatibilitySchema,
} from '../compatibility/schemas/compatibility.schema.js';
import {
  seedCategories,
  seedCompatibilities,
  seedDeviceModels,
  seedMerchants,
  seedOffers,
  seedProducts,
  seedUsers,
} from './seed-data.js';

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is not set. Check your .env file.');
  process.exit(1);
}

const UserModel = mongoose.model(User.name, UserSchema);
const MerchantModel = mongoose.model(Merchant.name, MerchantSchema);
const CategoryModel = mongoose.model(Category.name, CategorySchema);
const DeviceModelModel = mongoose.model(DeviceModel.name, DeviceModelSchema);
const ProductModel = mongoose.model(Product.name, ProductSchema);
const OfferModel = mongoose.model(Offer.name, OfferSchema);
const CompatibilityModel = mongoose.model(
  Compatibility.name,
  CompatibilitySchema,
);

const placeholderImage = (label: string) =>
  `https://placehold.co/800x600/e2e8f0/475569?text=${encodeURIComponent(label)}`;

const catalogCodeFor = (slug: string) =>
  `PRD-${slug
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')}`;

const yearFromModelNumber = (modelNumber?: string): number | undefined => {
  const match = modelNumber?.match(/(19|20)\d{2}/);
  return match ? Number(match[0]) : undefined;
};

const specsFrom = (
  specifications?: Record<string, string | number | boolean>,
): { label: string; value: string }[] =>
  Object.entries(specifications ?? {}).map(([label, value]) => ({
    label,
    value: String(value),
  }));

const categoryComparisonGroup = new Map(
  seedCategories.map((c) => [
    c.slug,
    (c as { comparisonGroup?: string }).comparisonGroup ?? c.slug,
  ]),
);

async function upsert<T>(
  model: Model<T>,
  filter: Record<string, unknown>,
  doc: Record<string, unknown>,
): Promise<Types.ObjectId> {
  const result = await model.findOneAndUpdate(filter, { $set: doc }, {
    upsert: true,
    returnDocument: 'after',
    setDefaultsOnInsert: true,
    runValidators: true,
  });
  return (result as { _id: Types.ObjectId })._id;
}

async function seed() {
  await mongoose.connect(uri!);
  console.log('Connected to MongoDB');

  // Users
  const userIds = new Map<string, Types.ObjectId>();
  for (const u of seedUsers) {
    const { password, ...rest } = u;
    const passwordHash = await bcrypt.hash(password, 10);
    userIds.set(
      u.email,
      await upsert(UserModel, { email: u.email }, { ...rest, passwordHash }),
    );
  }
  console.log(`Users: ${seedUsers.length}`);

  // Merchants (need owner user ids)
  const merchantIds = new Map<string, Types.ObjectId>();
  for (const m of seedMerchants) {
    const { ownerEmail, ...rest } = m;
    merchantIds.set(
      m.slug,
      await upsert(
        MerchantModel,
        { slug: m.slug },
        { ...rest, owner: userIds.get(ownerEmail)! },
      ),
    );
  }
  console.log(`Merchants: ${seedMerchants.length}`);

  // Categories (parents first)
  const categoryIds = new Map<string, Types.ObjectId>();
  const sortedCategories = [...seedCategories].sort(
    (a, b) => Number(!!a.parentSlug) - Number(!!b.parentSlug),
  );
  for (const c of sortedCategories) {
    const { parentSlug, ...rest } = c;
    const parentId = parentSlug ? categoryIds.get(parentSlug) : undefined;
    categoryIds.set(
      c.slug,
      await upsert(CategoryModel, { slug: c.slug }, { ...rest, parent: parentId }),
    );
  }
  console.log(`Categories: ${seedCategories.length}`);

  // Device models
  const deviceModelIds = new Map<string, Types.ObjectId>();
  for (const d of seedDeviceModels) {
    const { key, categorySlug, ...rest } = d;
    const filter = d.modelNumber
      ? { modelNumber: d.modelNumber }
      : { brand: d.brand, model: d.model };
    deviceModelIds.set(
      key,
      await upsert(DeviceModelModel, filter, {
        catalogCode:
          d.catalogCode ??
          `DM-${key.toUpperCase().replace(/[^A-Z0-9]+/g, '-')}`,
        year: d.year ?? yearFromModelNumber(d.modelNumber) ?? 2025,
        images: d.images ?? [placeholderImage(d.model ?? d.modelAr ?? key)],
        ...rest,
        category: categoryIds.get(categorySlug),
      }),
    );
  }
  console.log(`Device models: ${seedDeviceModels.length}`);

  // Products
  const productIds = new Map<string, Types.ObjectId>();
  for (const p of seedProducts) {
    const { categorySlug, deviceModelKey, ...rest } = p;
    productIds.set(
      p.slug,
      await upsert(ProductModel, { slug: p.slug }, {
        summary:
          p.summary ??
          `${p.name} — compare verified offers from approved merchants on SouqTech.`,
        specs: specsFrom(p.specifications),
        catalogCode: p.catalogCode ?? catalogCodeFor(p.slug),
        released:
          p.released ?? yearFromModelNumber(p.modelNumber) ?? 2025,
        images: p.images ?? [placeholderImage(p.name)],
        comparisonGroup:
          p.comparisonGroup ?? categoryComparisonGroup.get(categorySlug) ?? categorySlug,
        ...rest,
        category: categoryIds.get(categorySlug),
        deviceModel: deviceModelKey ? deviceModelIds.get(deviceModelKey) : undefined,
      }),
    );
  }
  console.log(`Products: ${seedProducts.length}`);

  // Offers
  for (const o of seedOffers) {
    const { productSlug, merchantSlug, ...rest } = o;
    await upsert(
      OfferModel,
      {
        product: productIds.get(productSlug)!,
        merchant: merchantIds.get(merchantSlug)!,
      },
      {
        ...rest,
        product: productIds.get(productSlug)!,
        merchant: merchantIds.get(merchantSlug)!,
      },
    );
  }
  console.log(`Offers: ${seedOffers.length}`);

  // Compatibility records
  for (const c of seedCompatibilities) {
    const { partSlug, deviceModelKey, merchantSlug, ...rest } = c;
    await upsert(
      CompatibilityModel,
      {
        part: productIds.get(partSlug)!,
        deviceModel: deviceModelIds.get(deviceModelKey)!,
      },
      {
        ...rest,
        part: productIds.get(partSlug)!,
        deviceModel: deviceModelIds.get(deviceModelKey)!,
        reportedByMerchant: merchantSlug
          ? merchantIds.get(merchantSlug)
          : undefined,
      },
    );
  }
  console.log(`Compatibility records: ${seedCompatibilities.length}`);

  console.log('Seed complete');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
