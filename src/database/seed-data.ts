import {
  AvailabilityStatus,
  CompatibilitySource,
  CompatibilityStatus,
  MerchantStatus,
  MerchantType,
  OfferCondition,
  OfferStatus,
  ProductType,
  UserRole,
} from '../common/enums.js';
import { DEVICE_IMAGES, PART_IMAGES } from './device-images.js';

export const SEED_PASSWORD = 'Password123!';
export const SEED_ADMIN_PASSWORD = 'Admin@12345';

export interface SeedDeviceModelEntry {
  key: string;
  brand: string;
  brandAr: string;
  family: string;
  model: string;
  modelAr: string;
  modelNumber?: string;
  aliases?: string[];
  categorySlug: string;
  specifications?: GenSpecs;
  catalogCode?: string;
  year?: number;
  images?: string[];
}

export interface SeedProductEntry {
  slug: string;
  name: string;
  nameAr: string;
  brand: string;
  brandAr: string;
  categorySlug: string;
  type: ProductType;
  modelNumber?: string;
  partNumber?: string;
  deviceModelKey?: string;
  aliases?: string[];
  specifications?: GenSpecs;
  summary?: string;
  catalogCode?: string;
  released?: number;
  images?: string[];
  comparisonGroup?: string;
}

// ---------------------------------------------------------------------------
// Generated catalogue expansion
//
// Adds 9 extra device models per ecosystem (10 total per category including
// the hand-written entries) plus two spare parts per device, with generated
// offers and compatibility records. Generation is deterministic.
// ---------------------------------------------------------------------------

type GenSpecs = Record<string, string | number | boolean>;

interface GenDevice {
  key: string;
  name: string;
  family: string;
  modelAr: string;
  modelNumber: string;
  partCode: string;
  price: number;
  screen: string;
  storage: string;
  ram?: string;
  cpu?: string;
  camera?: string;
  batteryMah?: string;
}

interface GenPartKind {
  slugWord: string;
  suffix: string;
  codeSuffix: string;
  partAr: string;
  price: [number, number];
  specs: GenSpecs;
}

interface GenEcosystem {
  brand: string;
  brandAr: string;
  categorySlug: string;
  partsCategorySlug: string;
  deviceArPrefix: string;
  devices: GenDevice[];
  partKinds: GenPartKind[];
  deviceSpecs: (d: GenDevice) => GenSpecs;
  secondOfferMerchant: string;
  compatMerchant: string;
}

function hash32(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

const laptopDeviceSpecs = (d: GenDevice): GenSpecs => ({
  'Screen Size': d.screen,
  'Operating System': 'Windows 11',
  CPU: d.cpu ?? 'Intel Core i5',
  RAM: d.ram ?? '8 GB',
  Storage: d.storage,
});

const phoneDeviceSpecs = (d: GenDevice): GenSpecs => ({
  Display: d.screen,
  'Operating System': 'Android 15',
  RAM: d.ram ?? '8 GB',
  Storage: d.storage,
  'Main Camera': d.camera ?? '50 MP',
});

const tabletDeviceSpecs = (d: GenDevice): GenSpecs => ({
  Display: d.screen,
  'Operating System': 'Android 14',
  Storage: d.storage,
  'Battery': d.batteryMah ?? '8000 mAh',
});

const LAPTOP_DEVICES: GenDevice[] = [
  { key: 'apexbook-air-13', name: 'ApexBook Air 13', family: 'Air', modelAr: 'أبيكس بوك إير 13', modelNumber: 'ABA-13-2025', partCode: 'ABA-13', price: 649, screen: '13.3 inch', storage: '512 GB NVMe SSD', ram: '16 GB LPDDR5', cpu: 'Intel Core Ultra 5' },
  { key: 'apexbook-air-15', name: 'ApexBook Air 15', family: 'Air', modelAr: 'أبيكس بوك إير 15', modelNumber: 'ABA-15-2025', partCode: 'ABA-15', price: 729, screen: '15.6 inch', storage: '512 GB NVMe SSD', ram: '16 GB LPDDR5', cpu: 'Intel Core Ultra 7' },
  { key: 'apexbook-pro-13', name: 'ApexBook Pro 13', family: 'Pro', modelAr: 'أبيكس بوك برو 13', modelNumber: 'ABP-13-2025', partCode: 'ABP-13', price: 899, screen: '13.6 inch', storage: '512 GB NVMe SSD', ram: '16 GB DDR5', cpu: 'Intel Core i7-1360P' },
  { key: 'apexbook-pro-14', name: 'ApexBook Pro 14', family: 'Pro', modelAr: 'أبيكس بوك برو 14', modelNumber: 'ABP-14-2025', partCode: 'ABP-14', price: 999, screen: '14.2 inch', storage: '1 TB NVMe SSD', ram: '16 GB DDR5', cpu: 'Intel Core i7-13700H' },
  { key: 'apexbook-pro-16', name: 'ApexBook Pro 16', family: 'Pro', modelAr: 'أبيكس بوك برو 16', modelNumber: 'ABP-16-2025', partCode: 'ABP-16', price: 1199, screen: '16.2 inch', storage: '1 TB NVMe SSD', ram: '32 GB DDR5', cpu: 'Intel Core i9-13900H' },
  { key: 'apexbook-studio-15', name: 'ApexBook Studio 15', family: 'Studio', modelAr: 'أبيكس بوك ستوديو 15', modelNumber: 'ABS-15-2025', partCode: 'ABS-15', price: 1049, screen: '15.6 inch OLED', storage: '1 TB NVMe SSD', ram: '32 GB DDR5', cpu: 'AMD Ryzen 9 8945HS' },
  { key: 'apexbook-essential-14', name: 'ApexBook Essential 14', family: 'Essential', modelAr: 'أبيكس بوك إيسنشل 14', modelNumber: 'ABE-14-2025', partCode: 'ABE-14', price: 449, screen: '14 inch', storage: '256 GB SSD', ram: '8 GB DDR4', cpu: 'Intel Core i3-N305' },
  { key: 'apexbook-essential-15', name: 'ApexBook Essential 15', family: 'Essential', modelAr: 'أبيكس بوك إيسنشل 15', modelNumber: 'ABE-15-2025', partCode: 'ABE-15', price: 499, screen: '15.6 inch', storage: '512 GB SSD', ram: '8 GB DDR4', cpu: 'AMD Ryzen 5 7530U' },
  { key: 'apexbook-gaming-17', name: 'ApexBook Gaming 17', family: 'Gaming', modelAr: 'أبيكس بوك جيمنج 17', modelNumber: 'ABG-17-2025', partCode: 'ABG-17', price: 1399, screen: '17.3 inch 165Hz', storage: '2 TB NVMe SSD', ram: '32 GB DDR5', cpu: 'Intel Core i9-14900HX' },
];

const PHONE_DEVICES: GenDevice[] = [
  { key: 'novaphone-x13', name: 'NovaPhone X13', family: 'X', modelAr: 'نوفا فون إكس 13', modelNumber: 'NP-X13-2025', partCode: 'NPX13', price: 529, screen: '6.7 inch AMOLED 120Hz', storage: '256 GB', ram: '8 GB', camera: '50 MP' },
  { key: 'novaphone-x13-pro', name: 'NovaPhone X13 Pro', family: 'Pro', modelAr: 'نوفا فون إكس 13 برو', modelNumber: 'NP-X13P-2025', partCode: 'NPX13P', price: 629, screen: '6.7 inch LTPO AMOLED', storage: '512 GB', ram: '12 GB', camera: '50 MP + 50 MP telephoto' },
  { key: 'novaphone-lite-11', name: 'NovaPhone Lite 11', family: 'Lite', modelAr: 'نوفا فون لايت 11', modelNumber: 'NP-L11-2025', partCode: 'NPL11', price: 229, screen: '6.5 inch LCD 90Hz', storage: '128 GB', ram: '4 GB', camera: '48 MP' },
  { key: 'novaphone-lite-10', name: 'NovaPhone Lite 10', family: 'Lite', modelAr: 'نوفا فون لايت 10', modelNumber: 'NP-L10-2025', partCode: 'NPL10', price: 199, screen: '6.1 inch LCD', storage: '64 GB', ram: '4 GB', camera: '13 MP' },
  { key: 'novaphone-pro-max-12', name: 'NovaPhone Pro Max 12', family: 'Pro', modelAr: 'نوفا فون برو ماكس 12', modelNumber: 'NP-PM12-2025', partCode: 'NPPM12', price: 899, screen: '6.9 inch LTPO AMOLED', storage: '1 TB', ram: '16 GB', camera: '200 MP' },
  { key: 'novaphone-se-2025', name: 'NovaPhone SE 2025', family: 'SE', modelAr: 'نوفا فون إس إي 2025', modelNumber: 'NP-SE25-2025', partCode: 'NPSE25', price: 179, screen: '6.1 inch LCD', storage: '128 GB', ram: '4 GB', camera: '12 MP' },
  { key: 'novaphone-x12s', name: 'NovaPhone X12s', family: 'X', modelAr: 'نوفا فون إكس 12 إس', modelNumber: 'NP-X12S-2025', partCode: 'NPX12S', price: 459, screen: '6.6 inch AMOLED 120Hz', storage: '256 GB', ram: '8 GB', camera: '64 MP' },
  { key: 'novaphone-turbo-15', name: 'NovaPhone Turbo 15', family: 'Turbo', modelAr: 'نوفا فون توربو 15', modelNumber: 'NP-T15-2025', partCode: 'NPT15', price: 749, screen: '6.8 inch AMOLED 144Hz', storage: '512 GB', ram: '12 GB', camera: '50 MP + 64 MP periscope' },
  { key: 'novaphone-x14', name: 'NovaPhone X14', family: 'X', modelAr: 'نوفا فون إكس 14', modelNumber: 'NP-X14-2025', partCode: 'NPX14', price: 579, screen: '6.7 inch AMOLED', storage: '256 GB', ram: '12 GB', camera: '50 MP' },
];

const TABLET_DEVICES: GenDevice[] = [
  { key: 'quantel-pad-air-11', name: 'Quantel Pad Air 11', family: 'Air', modelAr: 'كوانتيل باد إير 11', modelNumber: 'QP-A11-2025', partCode: 'QPA11', price: 329, screen: '11 inch', storage: '128 GB', batteryMah: '8000 mAh' },
  { key: 'quantel-pad-air-13', name: 'Quantel Pad Air 13', family: 'Air', modelAr: 'كوانتيل باد إير 13', modelNumber: 'QP-A13-2025', partCode: 'QPA13', price: 379, screen: '13 inch', storage: '256 GB', batteryMah: '10000 mAh' },
  { key: 'quantel-pad-pro-11', name: 'Quantel Pad Pro 11', family: 'Pro', modelAr: 'كوانتيل باد برو 11', modelNumber: 'QP-P11-2025', partCode: 'QPP11', price: 479, screen: '11 inch OLED', storage: '256 GB', batteryMah: '9500 mAh' },
  { key: 'quantel-pad-pro-129', name: 'Quantel Pad Pro 12.9', family: 'Pro', modelAr: 'كوانتيل باد برو 12.9', modelNumber: 'QP-P129-2025', partCode: 'QPP129', price: 599, screen: '12.9 inch', storage: '512 GB', batteryMah: '12000 mAh' },
  { key: 'quantel-pad-pro-max-14', name: 'Quantel Pad Pro Max 14', family: 'Pro', modelAr: 'كوانتيل باد برو ماكس 14', modelNumber: 'QP-PM14-2025', partCode: 'QPPM14', price: 699, screen: '14.2 inch', storage: '1 TB', batteryMah: '14000 mAh' },
  { key: 'quantel-pad-mini-8', name: 'Quantel Pad Mini 8', family: 'Mini', modelAr: 'كوانتيل باد ميني 8', modelNumber: 'QP-M8-2025', partCode: 'QPM8', price: 229, screen: '8.3 inch', storage: '64 GB', batteryMah: '5100 mAh' },
  { key: 'quantel-pad-s2-10', name: 'Quantel Pad S2 10', family: 'S2', modelAr: 'كوانتيل باد إس 2 10', modelNumber: 'QP-S210-2025', partCode: 'QPS210', price: 279, screen: '10.1 inch', storage: '128 GB', batteryMah: '8000 mAh' },
  { key: 'quantel-pad-s2-plus', name: 'Quantel Pad S2 Plus', family: 'S2', modelAr: 'كوانتيل باد إس 2 بلس', modelNumber: 'QP-S2P-2025', partCode: 'QPS2P', price: 329, screen: '10.9 inch', storage: '256 GB', batteryMah: '9500 mAh' },
  { key: 'quantel-pad-lite-9', name: 'Quantel Pad Lite 9', family: 'Lite', modelAr: 'كوانتيل باد لايت 9', modelNumber: 'QP-L9-2025', partCode: 'QPL9', price: 159, screen: '9 inch', storage: '64 GB', batteryMah: '6000 mAh' },
];

const GEN_ECOSYSTEMS: GenEcosystem[] = [
  {
    brand: 'Apex',
    brandAr: 'أبيكس',
    categorySlug: 'laptops',
    partsCategorySlug: 'laptop-spare-parts',
    deviceArPrefix: 'حاسوب محمول',
    devices: LAPTOP_DEVICES,
    deviceSpecs: laptopDeviceSpecs,
    secondOfferMerchant: 'apex-trading',
    compatMerchant: 'quantel-parts',
    partKinds: [
      { slugWord: 'battery', suffix: 'Battery', codeSuffix: 'BAT', partAr: 'بطارية', price: [45, 85], specs: { Capacity: '57 Wh', Voltage: '15.4 V' } },
      { slugWord: 'display', suffix: 'Display Assembly', codeSuffix: 'LCD', partAr: 'شاشة', price: [110, 240], specs: { Type: 'LCD assembly' } },
    ],
  },
  {
    brand: 'Novatech',
    brandAr: 'نوفا تك',
    categorySlug: 'smartphones',
    partsCategorySlug: 'phone-spare-parts',
    deviceArPrefix: 'هاتف',
    devices: PHONE_DEVICES,
    deviceSpecs: phoneDeviceSpecs,
    secondOfferMerchant: 'novatech-store',
    compatMerchant: 'novatech-store',
    partKinds: [
      { slugWord: 'battery', suffix: 'Battery', codeSuffix: 'BAT', partAr: 'بطارية', price: [28, 65], specs: { Capacity: '5000 mAh', Voltage: '3.87 V' } },
      { slugWord: 'display', suffix: 'Display Assembly', codeSuffix: 'LCD', partAr: 'شاشة', price: [90, 210], specs: { Type: 'AMOLED assembly' } },
    ],
  },
  {
    brand: 'Quantel',
    brandAr: 'كوانتيل',
    categorySlug: 'tablets',
    partsCategorySlug: 'tablet-accessories',
    deviceArPrefix: 'جهاز لوحي',
    devices: TABLET_DEVICES,
    deviceSpecs: tabletDeviceSpecs,
    secondOfferMerchant: 'apex-trading',
    compatMerchant: 'quantel-parts',
    partKinds: [
      { slugWord: 'battery', suffix: 'Battery', codeSuffix: 'BAT', partAr: 'بطارية', price: [40, 90], specs: { Capacity: '8000 mAh', Voltage: '3.8 V' } },
      { slugWord: 'charger', suffix: '65W Fast Charger', codeSuffix: 'CHG65', partAr: 'شاحن سريع', price: [18, 45], specs: { Output: '65W USB-C PD', Cable: '1.5 m included' } },
    ],
  },
];

type GenDeviceModelEntry = {
  key: string;
  brand: string;
  brandAr: string;
  family: string;
  model: string;
  modelAr: string;
  modelNumber: string;
  aliases: string[];
  categorySlug: string;
  specifications: GenSpecs;
};

type GenProductEntry = {
  slug: string;
  name: string;
  nameAr: string;
  brand: string;
  brandAr: string;
  categorySlug: string;
  type: ProductType;
  modelNumber?: string;
  partNumber?: string;
  deviceModelKey: string;
  aliases: string[];
  specifications: GenSpecs;
};

type GenOfferEntry = {
  productSlug: string;
  merchantSlug: string;
  price: number;
  currency: string;
  condition: OfferCondition;
  availability: AvailabilityStatus;
  status: OfferStatus;
  quantity?: number;
  description?: string;
};

type GenCompatEntry = {
  partSlug: string;
  deviceModelKey: string;
  status: CompatibilityStatus;
  source: CompatibilitySource;
  merchantSlug?: string;
  notes?: string;
};

function buildGeneratedCatalogue() {
  const deviceModels: GenDeviceModelEntry[] = [];
  const products: GenProductEntry[] = [];
  const offers: GenOfferEntry[] = [];
  const compatibilities: GenCompatEntry[] = [];

  for (const eco of GEN_ECOSYSTEMS) {
    for (const d of eco.devices) {
      const specs = eco.deviceSpecs(d);
      deviceModels.push({
        key: d.key,
        brand: eco.brand,
        brandAr: eco.brandAr,
        family: d.family,
        model: d.name,
        modelAr: d.modelAr,
        modelNumber: d.modelNumber,
        aliases: [d.modelNumber, d.name, d.modelAr],
        categorySlug: eco.categorySlug,
        specifications: specs,
      });
      products.push({
        slug: d.key,
        name: d.name,
        nameAr: `${eco.deviceArPrefix} ${d.modelAr}`,
        brand: eco.brand,
        brandAr: eco.brandAr,
        categorySlug: eco.categorySlug,
        type: ProductType.Device,
        modelNumber: d.modelNumber,
        deviceModelKey: d.key,
        aliases: [d.modelNumber, d.name, d.modelAr],
        specifications: specs,
      });

      const h = hash32(d.key);
      offers.push(
        {
          productSlug: d.key,
          merchantSlug: 'apex-trading',
          price: Math.round(d.price * 1.08),
          currency: 'USD',
          condition: OfferCondition.New,
          availability: AvailabilityStatus.Available,
          status: OfferStatus.Active,
          quantity: 2 + (h % 8),
        },
        {
          productSlug: d.key,
          merchantSlug: 'novatech-store',
          price: Math.round(d.price * 0.92),
          currency: 'USD',
          condition: OfferCondition.Refurbished,
          availability: AvailabilityStatus.Available,
          status: OfferStatus.Active,
          quantity: 1 + (h % 5),
        },
        {
          productSlug: d.key,
          merchantSlug: 'quantel-parts',
          price: Math.round(d.price * 0.82),
          currency: 'USD',
          condition: OfferCondition.Used,
          availability: h % 4 === 0 ? AvailabilityStatus.Unavailable : AvailabilityStatus.Available,
          status: OfferStatus.Active,
        },
      );

      for (const kind of eco.partKinds) {
        const partSlug = `${d.key}-${kind.slugWord}`;
        const partNumber = `${d.partCode}-${kind.codeSuffix}`;
        const partPrice =
          kind.price[0] + (hash32(partSlug) % (kind.price[1] - kind.price[0] + 1));
        const isBattery = kind.codeSuffix === 'BAT';

        products.push({
          slug: partSlug,
          name: `${d.name} ${kind.suffix} (${partNumber})`,
          nameAr: `${kind.partAr} ${d.modelAr}`,
          brand: eco.brand,
          brandAr: eco.brandAr,
          categorySlug: eco.partsCategorySlug,
          type: ProductType.SparePart,
          partNumber,
          deviceModelKey: d.key,
          aliases: [partNumber, `${d.name} ${kind.suffix}`, `${kind.partAr} ${d.modelAr}`],
          specifications: { ...kind.specs, Compatibility: d.name },
        });
        offers.push(
          {
            productSlug: partSlug,
            merchantSlug: 'quantel-parts',
            price: partPrice,
            currency: 'USD',
            condition: OfferCondition.New,
            availability: AvailabilityStatus.Available,
            status: OfferStatus.Active,
          },
          {
            productSlug: partSlug,
            merchantSlug: eco.secondOfferMerchant,
            price: Math.round(partPrice * 0.88),
            currency: 'USD',
            condition: OfferCondition.Refurbished,
            availability: hash32(`${partSlug}x`) % 5 === 0 ? AvailabilityStatus.Unavailable : AvailabilityStatus.Available,
            status: OfferStatus.Active,
          },
        );
        compatibilities.push({
          partSlug,
          deviceModelKey: d.key,
          status: isBattery ? CompatibilityStatus.Confirmed : CompatibilityStatus.MerchantReported,
          source: isBattery ? CompatibilitySource.Admin : CompatibilitySource.Merchant,
          merchantSlug: isBattery ? undefined : eco.compatMerchant,
        });
      }
    }
  }

  return { deviceModels, products, offers, compatibilities };
}

// ---------------------------------------------------------------------------
// PC component catalogue: processors, graphics cards, memory, storage, monitors
// ---------------------------------------------------------------------------

interface GenComponent {
  slug: string;
  name: string;
  nameAr: string;
  brand: string;
  brandAr: string;
  categorySlug: string;
  modelNumber: string;
  catalogCode: string;
  released: number;
  price: number;
  summary: string;
  specs: GenSpecs;
  aliases: string[];
}

const COMPONENT_LINES: GenComponent[] = [
  // Processors — CoreTech
  { slug: 'coretech-c9-ultra-285k', name: 'CoreTech C9 Ultra 285K Processor', nameAr: 'معالج كور تك C9 ألترا 285K', brand: 'CoreTech', brandAr: 'كور تك', categorySlug: 'processors', modelNumber: 'CT-C9U-285K', catalogCode: 'CPU-CT-C9U-285K', released: 2025, price: 589, summary: 'Flagship desktop processor with 24 cores for gaming and content creation.', specs: { Socket: 'LGA1851', Cores: '24', Threads: '24', 'Base Clock': '3.7 GHz', 'Boost Clock': '5.7 GHz', TDP: '250 W', 'Integrated Graphics': 'Intel Arc' }, aliases: ['CT-C9U-285K', 'C9 Ultra 285K', 'كور تك C9'] },
  { slug: 'coretech-i9-14900k', name: 'CoreTech i9-14900K Processor', nameAr: 'معالج كور تك i9-14900K', brand: 'CoreTech', brandAr: 'كور تك', categorySlug: 'processors', modelNumber: 'CT-I9-14900K', catalogCode: 'CPU-CT-I9-14900K', released: 2024, price: 549, summary: 'High-end unlocked desktop CPU, excellent for gaming and streaming.', specs: { Socket: 'LGA1700', Cores: '24', Threads: '32', 'Base Clock': '3.2 GHz', 'Boost Clock': '6.0 GHz', TDP: '125 W', 'Integrated Graphics': 'Intel UHD 770' }, aliases: ['CT-I9-14900K', 'i9-14900K', '14900K'] },
  { slug: 'coretech-i7-14700k', name: 'CoreTech i7-14700K Processor', nameAr: 'معالج كور تك i7-14700K', brand: 'CoreTech', brandAr: 'كور تك', categorySlug: 'processors', modelNumber: 'CT-I7-14700K', catalogCode: 'CPU-CT-I7-14700K', released: 2024, price: 409, summary: 'Enthusiast-grade CPU with strong multi-thread performance.', specs: { Socket: 'LGA1700', Cores: '20', Threads: '28', 'Base Clock': '3.4 GHz', 'Boost Clock': '5.6 GHz', TDP: '125 W', 'Integrated Graphics': 'Intel UHD 770' }, aliases: ['CT-I7-14700K', 'i7-14700K', '14700K'] },
  { slug: 'coretech-i5-14600k', name: 'CoreTech i5-14600K Processor', nameAr: 'معالج كور تك i5-14600K', brand: 'CoreTech', brandAr: 'كور تك', categorySlug: 'processors', modelNumber: 'CT-I5-14600K', catalogCode: 'CPU-CT-I5-14600K', released: 2024, price: 299, summary: 'Best-value gaming CPU with hybrid performance cores.', specs: { Socket: 'LGA1700', Cores: '14', Threads: '20', 'Base Clock': '3.5 GHz', 'Boost Clock': '5.3 GHz', TDP: '125 W', 'Integrated Graphics': 'Intel UHD 770' }, aliases: ['CT-I5-14600K', 'i5-14600K', '14600K'] },
  { slug: 'coretech-c5-ultra-245k', name: 'CoreTech C5 Ultra 245K Processor', nameAr: 'معالج كور تك C5 ألترا 245K', brand: 'CoreTech', brandAr: 'كور تك', categorySlug: 'processors', modelNumber: 'CT-C5U-245K', catalogCode: 'CPU-CT-C5U-245K', released: 2025, price: 219, summary: 'Efficient mainstream CPU for everyday builds and office PCs.', specs: { Socket: 'LGA1851', Cores: '14', Threads: '14', 'Base Clock': '4.2 GHz', 'Boost Clock': '5.2 GHz', TDP: '159 W', 'Integrated Graphics': 'Intel Arc' }, aliases: ['CT-C5U-245K', 'C5 Ultra 245K', '245K'] },
  { slug: 'coretech-e5-2678-v3', name: 'CoreTech E5-2678 v3 Processor', nameAr: 'معالج كور تك E5-2678 v3', brand: 'CoreTech', brandAr: 'كور تك', categorySlug: 'processors', modelNumber: 'CT-E5-2678V3', catalogCode: 'CPU-CT-E5-2678V3', released: 2016, price: 85, summary: 'Budget multi-core server CPU repurposed for budget builds.', specs: { Socket: 'LGA2011-3', Cores: '12', Threads: '24', 'Base Clock': '2.5 GHz', 'Boost Clock': '3.3 GHz', TDP: '120 W', 'Integrated Graphics': 'None' }, aliases: ['CT-E5-2678V3', 'E5-2678 v3', '2678 v3'] },
  // Graphics cards — Graphix
  { slug: 'graphix-rtx-5090', name: 'Graphix RTX 5090 Graphics Card', nameAr: 'كرت شاشة جرافيكس RTX 5090', brand: 'Graphix', brandAr: 'جرافيكس', categorySlug: 'graphics-cards', modelNumber: 'GX-RTX5090', catalogCode: 'GPU-GX-RTX5090', released: 2025, price: 1999, summary: 'Top-tier GPU for 4K/8K gaming and AI workloads.', specs: { 'GPU Chipset': 'GB202', VRAM: '32 GB GDDR7', 'Memory Bus': '512-bit', TDP: '575 W', Outputs: '3x DisplayPort 2.1, 1x HDMI 2.1' }, aliases: ['GX-RTX5090', 'RTX 5090', '5090'] },
  { slug: 'graphix-rtx-5080', name: 'Graphix RTX 5080 Graphics Card', nameAr: 'كرت شاشة جرافيكس RTX 5080', brand: 'Graphix', brandAr: 'جرافيكس', categorySlug: 'graphics-cards', modelNumber: 'GX-RTX5080', catalogCode: 'GPU-GX-RTX5080', released: 2025, price: 999, summary: 'High-end GPU for 4K gaming at maximum settings.', specs: { 'GPU Chipset': 'GB203', VRAM: '16 GB GDDR7', 'Memory Bus': '256-bit', TDP: '360 W', Outputs: '3x DisplayPort 2.1, 1x HDMI 2.1' }, aliases: ['GX-RTX5080', 'RTX 5080', '5080'] },
  { slug: 'graphix-rtx-5070-ti', name: 'Graphix RTX 5070 Ti Graphics Card', nameAr: 'كرت شاشة جرافيكس RTX 5070 Ti', brand: 'Graphix', brandAr: 'جرافيكس', categorySlug: 'graphics-cards', modelNumber: 'GX-RTX5070TI', catalogCode: 'GPU-GX-RTX5070TI', released: 2025, price: 749, summary: 'Enthusiast GPU that handles 1440p ultrawide gaming.', specs: { 'GPU Chipset': 'GB203', VRAM: '16 GB GDDR7', 'Memory Bus': '256-bit', TDP: '300 W', Outputs: '3x DisplayPort 2.1, 1x HDMI 2.1' }, aliases: ['GX-RTX5070TI', 'RTX 5070 Ti', '5070 Ti'] },
  { slug: 'graphix-rx-9070-xt', name: 'Graphix RX 9070 XT Graphics Card', nameAr: 'كرت شاشة جرافيكس RX 9070 XT', brand: 'Graphix', brandAr: 'جرافيكس', categorySlug: 'graphics-cards', modelNumber: 'GX-RX9070XT', catalogCode: 'GPU-GX-RX9070XT', released: 2025, price: 599, summary: 'AMD flagship offering strong raster performance per dollar.', specs: { 'GPU Chipset': 'RDNA 4', VRAM: '16 GB GDDR6', 'Memory Bus': '256-bit', TDP: '304 W', Outputs: '2x DisplayPort 2.1, 2x HDMI 2.1' }, aliases: ['GX-RX9070XT', 'RX 9070 XT', '9070 XT'] },
  { slug: 'graphix-arc-b580', name: 'Graphix Arc B580 Graphics Card', nameAr: 'كرت شاشة جرافيكس Arc B580', brand: 'Graphix', brandAr: 'جرافيكس', categorySlug: 'graphics-cards', modelNumber: 'GX-ARCB580', catalogCode: 'GPU-GX-ARCB580', released: 2024, price: 249, summary: 'Budget GPU with excellent 1080p and entry 1440p value.', specs: { 'GPU Chipset': 'Battlemage', VRAM: '12 GB GDDR6', 'Memory Bus': '192-bit', TDP: '190 W', Outputs: '3x DisplayPort 2.0, 1x HDMI 2.1' }, aliases: ['GX-ARCB580', 'Arc B580', 'B580'] },
  { slug: 'graphix-gtx-1660-super', name: 'Graphix GTX 1660 Super Graphics Card', nameAr: 'كرت شاشة جرافيكس GTX 1660 Super', brand: 'Graphix', brandAr: 'جرافيكس', categorySlug: 'graphics-cards', modelNumber: 'GX-GTX1660S', catalogCode: 'GPU-GX-GTX1660S', released: 2019, price: 159, summary: 'Classic budget card still popular for entry-level gaming.', specs: { 'GPU Chipset': 'TU116', VRAM: '6 GB GDDR6', 'Memory Bus': '192-bit', TDP: '125 W', Outputs: '1x HDMI 2.0, 3x DisplayPort 1.4' }, aliases: ['GX-GTX1660S', 'GTX 1660 Super', '1660 Super'] },
  // Memory — MemCore
  { slug: 'memcore-ddr5-32gb-6000', name: 'MemCore DDR5 32GB 6000MHz Kit', nameAr: 'ذاكرة ميم كور DDR5 بسعة 32GB', brand: 'MemCore', brandAr: 'ميم كور', categorySlug: 'memory', modelNumber: 'MC-DDR5-32G', catalogCode: 'RAM-MC-DDR5-32G', released: 2024, price: 95, summary: 'Dual-channel DDR5 kit ideal for modern AM5 and LGA1700 builds.', specs: { Capacity: '32 GB (2x16 GB)', Type: 'DDR5', Speed: '6000 MT/s', 'CAS Latency': '36', Voltage: '1.35 V', 'Form Factor': 'DIMM' }, aliases: ['MC-DDR5-32G', 'DDR5 32GB', '32GB DDR5'] },
  { slug: 'memcore-ddr5-16gb-5600', name: 'MemCore DDR5 16GB 5600MHz Kit', nameAr: 'ذاكرة ميم كور DDR5 بسعة 16GB', brand: 'MemCore', brandAr: 'ميم كور', categorySlug: 'memory', modelNumber: 'MC-DDR5-16G', catalogCode: 'RAM-MC-DDR5-16G', released: 2024, price: 45, summary: 'Affordable single-stick DDR5 for basic upgrades.', specs: { Capacity: '16 GB (1x16 GB)', Type: 'DDR5', Speed: '5600 MT/s', 'CAS Latency': '46', Voltage: '1.1 V', 'Form Factor': 'DIMM' }, aliases: ['MC-DDR5-16G', 'DDR5 16GB', '16GB DDR5'] },
  { slug: 'memcore-ddr5-64gb-6400', name: 'MemCore DDR5 64GB 6400MHz Kit', nameAr: 'ذاكرة ميم كور DDR5 بسعة 64GB', brand: 'MemCore', brandAr: 'ميم كور', categorySlug: 'memory', modelNumber: 'MC-DDR5-64G', catalogCode: 'RAM-MC-DDR5-64G', released: 2025, price: 189, summary: 'High-capacity workstation kit for rendering and virtualization.', specs: { Capacity: '64 GB (2x32 GB)', Type: 'DDR5', Speed: '6400 MT/s', 'CAS Latency': '32', Voltage: '1.4 V', 'Form Factor': 'DIMM' }, aliases: ['MC-DDR5-64G', 'DDR5 64GB', '64GB DDR5'] },
  { slug: 'memcore-ddr4-16gb-3200', name: 'MemCore DDR4 16GB 3200MHz Kit', nameAr: 'ذاكرة ميم كور DDR4 بسعة 16GB', brand: 'MemCore', brandAr: 'ميم كور', categorySlug: 'memory', modelNumber: 'MC-DDR4-16G', catalogCode: 'RAM-MC-DDR4-16G', released: 2021, price: 32, summary: 'Reliable DDR4 kit for older platforms and budget builds.', specs: { Capacity: '16 GB (2x8 GB)', Type: 'DDR4', Speed: '3200 MT/s', 'CAS Latency': '16', Voltage: '1.35 V', 'Form Factor': 'DIMM' }, aliases: ['MC-DDR4-16G', 'DDR4 16GB', '16GB DDR4'] },
  { slug: 'memcore-ddr4-32gb-3200', name: 'MemCore DDR4 32GB 3200MHz Kit', nameAr: 'ذاكرة ميم كور DDR4 بسعة 32GB', brand: 'MemCore', brandAr: 'ميم كور', categorySlug: 'memory', modelNumber: 'MC-DDR4-32G', catalogCode: 'RAM-MC-DDR4-32G', released: 2021, price: 58, summary: '32GB DDR4 kit for content creators on older sockets.', specs: { Capacity: '32 GB (2x16 GB)', Type: 'DDR4', Speed: '3200 MT/s', 'CAS Latency': '16', Voltage: '1.35 V', 'Form Factor': 'DIMM' }, aliases: ['MC-DDR4-32G', 'DDR4 32GB', '32GB DDR4'] },
  { slug: 'memcore-ddr5-24gb-6000', name: 'MemCore DDR5 24GB 6000MHz Kit', nameAr: 'ذاكرة ميم كور DDR5 بسعة 24GB', brand: 'MemCore', brandAr: 'ميم كور', categorySlug: 'memory', modelNumber: 'MC-DDR5-24G', catalogCode: 'RAM-MC-DDR5-24G', released: 2024, price: 69, summary: 'Mixed-capacity DDR5 kit for smooth multitasking.', specs: { Capacity: '24 GB (16+8 GB)', Type: 'DDR5', Speed: '6000 MT/s', 'CAS Latency': '36', Voltage: '1.35 V', 'Form Factor': 'DIMM' }, aliases: ['MC-DDR5-24G', 'DDR5 24GB', '24GB DDR5'] },
  // Storage — DriveX
  { slug: 'drivex-nvme-gen4-1tb', name: 'DriveX NVMe Gen4 1TB SSD', nameAr: 'قرص درايف إكس NVMe Gen4 بسعة 1TB', brand: 'DriveX', brandAr: 'درايف إكس', categorySlug: 'storage', modelNumber: 'DX-NVME1T', catalogCode: 'STG-DX-NVME1T', released: 2024, price: 89, summary: 'Fast PCIe 4.0 NVMe drive for OS and game libraries.', specs: { Capacity: '1 TB', Interface: 'PCIe 4.0 NVMe', 'Form Factor': 'M.2 2280', 'Read Speed': '7400 MB/s', 'Write Speed': '6800 MB/s', NAND: '3D TLC' }, aliases: ['DX-NVME1T', 'NVMe 1TB', '1TB SSD'] },
  { slug: 'drivex-nvme-gen4-2tb', name: 'DriveX NVMe Gen4 2TB SSD', nameAr: 'قرص درايف إكس NVMe Gen4 بسعة 2TB', brand: 'DriveX', brandAr: 'درايف إكس', categorySlug: 'storage', modelNumber: 'DX-NVME2T', catalogCode: 'STG-DX-NVME2T', released: 2024, price: 149, summary: 'High-capacity Gen4 drive for large media and work files.', specs: { Capacity: '2 TB', Interface: 'PCIe 4.0 NVMe', 'Form Factor': 'M.2 2280', 'Read Speed': '7400 MB/s', 'Write Speed': '6400 MB/s', NAND: '3D TLC' }, aliases: ['DX-NVME2T', 'NVMe 2TB', '2TB SSD'] },
  { slug: 'drivex-nvme-gen5-1tb', name: 'DriveX NVMe Gen5 1TB SSD', nameAr: 'قرص درايف إكس NVMe Gen5 بسعة 1TB', brand: 'DriveX', brandAr: 'درايف إكس', categorySlug: 'storage', modelNumber: 'DX-NVME5G1T', catalogCode: 'STG-DX-NVME5G1T', released: 2025, price: 129, summary: 'Next-gen Gen5 drive with blistering sequential speeds.', specs: { Capacity: '1 TB', Interface: 'PCIe 5.0 NVMe', 'Form Factor': 'M.2 2280', 'Read Speed': '14000 MB/s', 'Write Speed': '12000 MB/s', NAND: '3D TLC' }, aliases: ['DX-NVME5G1T', 'NVMe Gen5', 'Gen5 SSD'] },
  { slug: 'drivex-sata-ssd-1tb', name: 'DriveX SATA SSD 1TB', nameAr: 'قرص درايف إكس SATA SSD بسعة 1TB', brand: 'DriveX', brandAr: 'درايف إكس', categorySlug: 'storage', modelNumber: 'DX-SATA1T', catalogCode: 'STG-DX-SATA1T', released: 2023, price: 69, summary: 'Budget 2.5-inch SATA SSD upgrade for older laptops.', specs: { Capacity: '1 TB', Interface: 'SATA 6 Gb/s', 'Form Factor': '2.5 inch', 'Read Speed': '550 MB/s', 'Write Speed': '500 MB/s', NAND: '3D TLC' }, aliases: ['DX-SATA1T', 'SATA SSD 1TB', '2.5 inch SSD'] },
  { slug: 'drivex-nvme-gen4-500gb', name: 'DriveX NVMe Gen4 500GB SSD', nameAr: 'قرص درايف إكس NVMe Gen4 بسعة 500GB', brand: 'DriveX', brandAr: 'درايف إكس', categorySlug: 'storage', modelNumber: 'DX-NVME500', catalogCode: 'STG-DX-NVME500', released: 2024, price: 54, summary: 'Compact Gen4 drive for budget builds and secondary storage.', specs: { Capacity: '500 GB', Interface: 'PCIe 4.0 NVMe', 'Form Factor': 'M.2 2280', 'Read Speed': '7400 MB/s', 'Write Speed': '6800 MB/s', NAND: '3D TLC' }, aliases: ['DX-NVME500', 'NVMe 500GB', '500GB SSD'] },
  { slug: 'drivex-hdd-desktop-4tb', name: 'DriveX HDD Desktop 4TB', nameAr: 'قرص صلب درايف إكس ديسكتوب 4TB', brand: 'DriveX', brandAr: 'درايف إكس', categorySlug: 'storage', modelNumber: 'DX-HDD4T', catalogCode: 'STG-DX-HDD4T', released: 2023, price: 79, summary: 'Spacious 3.5-inch desktop HDD for archives and backups.', specs: { Capacity: '4 TB', Interface: 'SATA 6 Gb/s', 'Form Factor': '3.5 inch', 'Read Speed': '190 MB/s', 'RPM': '7200', 'Cache': '64 MB' }, aliases: ['DX-HDD4T', 'HDD 4TB', '4TB hard drive'] },
  // Monitors — ViewPro
  { slug: 'viewpro-27-4k-60hz', name: 'ViewPro 27" 4K UHD 60Hz Monitor', nameAr: 'شاشة فيو برو 27 بوصة 4K', brand: 'ViewPro', brandAr: 'فيو برو', categorySlug: 'monitors', modelNumber: 'VP-27-4K', catalogCode: 'MON-VP-27-4K', released: 2024, price: 329, summary: 'Sharp 4K IPS panel for office work and media editing.', specs: { Size: '27 inch', Resolution: '3840x2160', 'Refresh Rate': '60 Hz', 'Panel Type': 'IPS', HDR: 'HDR10', Ports: '2x HDMI, 1x DisplayPort' }, aliases: ['VP-27-4K', '27 inch 4K', '4K monitor'] },
  { slug: 'viewpro-24-fhd-165hz', name: 'ViewPro 24" FHD 165Hz Gaming Monitor', nameAr: 'شاشة فيو برو 24 بوصة FHD للألعاب', brand: 'ViewPro', brandAr: 'فيو برو', categorySlug: 'monitors', modelNumber: 'VP-24-165', catalogCode: 'MON-VP-24-165', released: 2024, price: 159, summary: 'Fast 165Hz esports monitor with 1ms response time.', specs: { Size: '24 inch', Resolution: '1920x1080', 'Refresh Rate': '165 Hz', 'Panel Type': 'Fast IPS', HDR: 'HDR10', Ports: '2x HDMI, 1x DisplayPort' }, aliases: ['VP-24-165', '24 inch 165Hz', 'gaming monitor'] },
  { slug: 'viewpro-32-4k-144hz', name: 'ViewPro 32" 4K 144Hz Monitor', nameAr: 'شاشة فيو برو 32 بوصة 4K 144Hz', brand: 'ViewPro', brandAr: 'فيو برو', categorySlug: 'monitors', modelNumber: 'VP-32-4K144', catalogCode: 'MON-VP-32-4K144', released: 2025, price: 549, summary: 'Large 4K high-refresh display for creators and competitive gamers.', specs: { Size: '32 inch', Resolution: '3840x2160', 'Refresh Rate': '144 Hz', 'Panel Type': 'Fast IPS', HDR: 'HDR600', Ports: '2x HDMI 2.1, 1x DisplayPort 1.4' }, aliases: ['VP-32-4K144', '32 inch 4K 144Hz', '4K gaming monitor'] },
  { slug: 'viewpro-27-qhd-175hz', name: 'ViewPro 27" QHD 175Hz Gaming Monitor', nameAr: 'شاشة فيو برو 27 بوصة QHD 175Hz', brand: 'ViewPro', brandAr: 'فيو برو', categorySlug: 'monitors', modelNumber: 'VP-27-QHD175', catalogCode: 'MON-VP-27-QHD175', released: 2025, price: 279, summary: 'Sweet-spot 1440p monitor balancing clarity and frame rate.', specs: { Size: '27 inch', Resolution: '2560x1440', 'Refresh Rate': '175 Hz', 'Panel Type': 'Fast IPS', HDR: 'HDR400', Ports: '2x HDMI, 1x DisplayPort' }, aliases: ['VP-27-QHD175', '27 inch QHD', '1440p monitor'] },
  { slug: 'viewpro-34-uwqhd-100hz', name: 'ViewPro 34" UWQHD 100Hz Ultrawide', nameAr: 'شاشة فيو برو 34 بوصة UWQHD', brand: 'ViewPro', brandAr: 'فيو برو', categorySlug: 'monitors', modelNumber: 'VP-34-UWQHD', catalogCode: 'MON-VP-34-UWQHD', released: 2024, price: 399, summary: 'Curved ultrawide for immersive gaming and multitasking.', specs: { Size: '34 inch', Resolution: '3440x1440', 'Refresh Rate': '100 Hz', 'Panel Type': 'VA', HDR: 'HDR10', Ports: '2x HDMI, 1x DisplayPort' }, aliases: ['VP-34-UWQHD', '34 inch ultrawide', 'UWQHD monitor'] },
  { slug: 'viewpro-17-portable-fhd', name: 'ViewPro 17" Portable FHD Monitor', nameAr: 'شاشة فيو برو 17 بوصة محمولة', brand: 'ViewPro', brandAr: 'فيو برو', categorySlug: 'monitors', modelNumber: 'VP-17-PORT', catalogCode: 'MON-VP-17-PORT', released: 2023, price: 189, summary: 'Lightweight USB-C portable monitor for laptops on the go.', specs: { Size: '17.3 inch', Resolution: '1920x1080', 'Refresh Rate': '60 Hz', 'Panel Type': 'IPS', HDR: 'None', Ports: '2x USB-C' }, aliases: ['VP-17-PORT', 'portable monitor', '17 inch monitor'] },
];

const COMPONENT_OFFER_MERCHANTS = [
  'apex-trading',
  'novatech-store',
  'quantel-parts',
];
const COMPONENT_OFFER_CONDITIONS = [
  OfferCondition.New,
  OfferCondition.Refurbished,
  OfferCondition.Used,
];
const COMPONENT_PRICE_FACTORS = [1.08, 0.93, 0.85];

function buildComponentCatalogue(): {
  products: SeedProductEntry[];
  offers: GenOfferEntry[];
} {
  const products: SeedProductEntry[] = [];
  const offers: GenOfferEntry[] = [];

  for (const c of COMPONENT_LINES) {
    products.push({
      slug: c.slug,
      name: c.name,
      nameAr: c.nameAr,
      brand: c.brand,
      brandAr: c.brandAr,
      categorySlug: c.categorySlug,
      type: ProductType.Device,
      modelNumber: c.modelNumber,
      catalogCode: c.catalogCode,
      released: c.released,
      summary: c.summary,
      aliases: c.aliases,
      specifications: c.specs,
    });

    const h = hash32(c.slug);
    COMPONENT_OFFER_MERCHANTS.forEach((merchantSlug, i) => {
      offers.push({
        productSlug: c.slug,
        merchantSlug,
        price: Math.round(c.price * COMPONENT_PRICE_FACTORS[i]),
        currency: 'USD',
        condition: COMPONENT_OFFER_CONDITIONS[i],
        availability: AvailabilityStatus.Available,
        status: OfferStatus.Active,
        quantity: 1 + (h % 6),
      });
    });
  }

  return { products, offers };
}

const componentCatalogue = buildComponentCatalogue();

// ---------------------------------------------------------------------------
// Device intelligence: real-brand device models + genuine spare parts +
// compatibility records covering every evidence status.
// ---------------------------------------------------------------------------

interface DiPart {
  slug: string;
  name: string;
  nameAr: string;
  brand: string;
  brandAr: string;
  categorySlug: string;
  partNumber: string;
  deviceModelKey?: string;
  aliases: string[];
  specifications: GenSpecs;
  price: number;
}

const DI_DEVICE_MODELS: SeedDeviceModelEntry[] = [
  {
    key: 'asus-rog-zephyrus-g16',
    brand: 'ASUS',
    brandAr: 'أسوس',
    family: 'ROG Zephyrus',
    model: 'ASUS ROG Zephyrus G16',
    modelAr: 'أسوس آر أو جي زيفيروس G16',
    modelNumber: 'G614JV-2025',
    aliases: ['Zephyrus G16', 'G614', 'ROG G16'],
    categorySlug: 'laptops',
    year: 2025,
    specifications: {
      CPU: 'Intel Core Ultra 9 185H',
      RAM: '32 GB DDR5',
      Storage: '1 TB NVMe SSD',
      Display: '16 inch QHD+ 165Hz',
    },
  },
  {
    key: 'asus-tuf-gaming-a15',
    brand: 'ASUS',
    brandAr: 'أسوس',
    family: 'TUF Gaming',
    model: 'ASUS TUF Gaming A15',
    modelAr: 'أسوس تاف جيمنج A15',
    modelNumber: 'FA506NH-2024',
    aliases: ['TUF A15', 'FA506', 'TUF Gaming A15'],
    categorySlug: 'laptops',
    year: 2024,
    specifications: {
      CPU: 'AMD Ryzen 7 8845HS',
      RAM: '16 GB DDR5',
      Storage: '512 GB NVMe SSD',
      Display: '15.6 inch FHD 144Hz',
    },
  },
  {
    key: 'lenovo-legion-5-pro',
    brand: 'Lenovo',
    brandAr: 'لينوفو',
    family: 'Legion',
    model: 'Lenovo Legion 5 Pro',
    modelAr: 'لينوفو ليجيون 5 برو',
    modelNumber: 'Legion5Pro-16IAH10',
    aliases: ['Legion 5 Pro', 'Legion Pro', 'Legion 5'],
    categorySlug: 'laptops',
    year: 2024,
    specifications: {
      CPU: 'Intel Core i7-14700HX',
      RAM: '16 GB DDR5',
      Storage: '1 TB NVMe SSD',
      Display: '16 inch WQXGA 240Hz',
    },
  },
  {
    key: 'dell-xps-15',
    brand: 'Dell',
    brandAr: 'ديل',
    family: 'XPS',
    model: 'Dell XPS 15',
    modelAr: 'ديل إكس بي إس 15',
    modelNumber: 'XPS15-9530-2024',
    aliases: ['XPS 15', 'Dell XPS', 'XPS15'],
    categorySlug: 'laptops',
    year: 2024,
    specifications: {
      CPU: 'Intel Core i7-13700H',
      RAM: '16 GB DDR5',
      Storage: '512 GB NVMe SSD',
      Display: '15.6 inch OLED FHD+',
    },
  },
  {
    key: 'hp-victus-15',
    brand: 'HP',
    brandAr: 'إتش بي',
    family: 'Victus',
    model: 'HP Victus 15',
    modelAr: 'إتش بي فيكتس 15',
    modelNumber: '15-fb0000-2024',
    aliases: ['Victus 15', 'HP Victus', 'Victus'],
    categorySlug: 'laptops',
    year: 2024,
    specifications: {
      CPU: 'AMD Ryzen 5 7535HS',
      RAM: '16 GB DDR5',
      Storage: '512 GB NVMe SSD',
      Display: '15.6 inch FHD 144Hz',
    },
  },
  {
    key: 'apple-macbook-pro-14-m3',
    brand: 'Apple',
    brandAr: 'آبل',
    family: 'MacBook Pro',
    model: 'Apple MacBook Pro 14" M3',
    modelAr: 'ماك بوك برو 14 إم 3',
    modelNumber: 'MBP14-M3-2024',
    aliases: ['MBP 14', 'MacBook Pro 14', 'M3 Pro', 'MBP14'],
    categorySlug: 'laptops',
    year: 2024,
    specifications: {
      CPU: 'Apple M3 Pro',
      RAM: '18 GB Unified',
      Storage: '512 GB SSD',
      Display: '14.2 inch Liquid Retina XDR',
    },
  },
  {
    key: 'apple-macbook-air-m2',
    brand: 'Apple',
    brandAr: 'آبل',
    family: 'MacBook Air',
    model: 'Apple MacBook Air M2',
    modelAr: 'ماك بوك إير M2',
    modelNumber: 'MBA13-M2-2023',
    aliases: ['MBA M2', 'MacBook Air', 'M2 Air', 'MBA13'],
    categorySlug: 'laptops',
    year: 2023,
    specifications: {
      CPU: 'Apple M2',
      RAM: '8 GB Unified',
      Storage: '256 GB SSD',
      Display: '13.6 inch Liquid Retina',
    },
  },
  {
    key: 'samsung-galaxy-s24-ultra',
    brand: 'Samsung',
    brandAr: 'سامسونج',
    family: 'Galaxy S',
    model: 'Samsung Galaxy S24 Ultra',
    modelAr: 'سامسونج جالكسي S24 ألترا',
    modelNumber: 'SM-S928B',
    aliases: ['S24 Ultra', 'Galaxy S24U', 'S24U'],
    categorySlug: 'smartphones',
    year: 2024,
    specifications: {
      Display: '6.8 inch Dynamic AMOLED 2X',
      CPU: 'Snapdragon 8 Gen 3',
      RAM: '12 GB',
      Storage: '256 GB',
      Battery: '5000 mAh',
    },
  },
  {
    key: 'xiaomi-redmi-note-13',
    brand: 'Xiaomi',
    brandAr: 'شاومي',
    family: 'Redmi Note',
    model: 'Xiaomi Redmi Note 13',
    modelAr: 'شاومي ريدمي نوت 13',
    modelNumber: '23129RAA4G',
    aliases: ['Redmi Note 13', 'Note 13', 'RN13'],
    categorySlug: 'smartphones',
    year: 2024,
    specifications: {
      Display: '6.67 inch AMOLED 120Hz',
      CPU: 'Snapdragon 685',
      RAM: '8 GB',
      Storage: '256 GB',
      Battery: '5000 mAh',
    },
  },
  {
    key: 'apple-iphone-15-pro',
    brand: 'Apple',
    brandAr: 'آبل',
    family: 'iPhone',
    model: 'Apple iPhone 15 Pro',
    modelAr: 'آيفون 15 برو',
    modelNumber: 'A3104',
    aliases: ['iPhone 15 Pro', '15 Pro', 'IP15 Pro'],
    categorySlug: 'smartphones',
    year: 2024,
    specifications: {
      Display: '6.1 inch Super Retina XDR',
      CPU: 'A17 Pro',
      RAM: '8 GB',
      Storage: '256 GB',
      Battery: '3274 mAh',
    },
  },
  {
    key: 'samsung-galaxy-tab-s9',
    brand: 'Samsung',
    brandAr: 'سامسونج',
    family: 'Galaxy Tab',
    model: 'Samsung Galaxy Tab S9',
    modelAr: 'سامسونج جالكسي تاب S9',
    modelNumber: 'SM-X710',
    aliases: ['Tab S9', 'Galaxy Tab S9', 'TabS9'],
    categorySlug: 'tablets',
    year: 2023,
    specifications: {
      Display: '11 inch AMOLED 120Hz',
      CPU: 'Snapdragon 8 Gen 2',
      RAM: '8 GB',
      Storage: '128 GB',
      Battery: '8400 mAh',
    },
  },
];

const DI_PARTS: DiPart[] = [
  // Laptop-specific parts
  { slug: 'asus-rog-zephyrus-g16-battery', name: 'ASUS ROG Zephyrus G16 Battery (G614-BAT)', nameAr: 'بطارية أسوس زيفيروس G16', brand: 'ASUS', brandAr: 'أسوس', categorySlug: 'laptop-spare-parts', partNumber: 'G614-BAT', deviceModelKey: 'asus-rog-zephyrus-g16', aliases: ['G614 battery', 'Zephyrus G16 battery'], specifications: { Capacity: '90 Wh', Voltage: '15.4 V', Compatibility: 'ASUS ROG Zephyrus G16 only' }, price: 129 },
  { slug: 'asus-tuf-a15-battery', name: 'ASUS TUF Gaming A15 Battery (FA506-BAT)', nameAr: 'بطارية أسوس تاف A15', brand: 'ASUS', brandAr: 'أسوس', categorySlug: 'laptop-spare-parts', partNumber: 'FA506-BAT', deviceModelKey: 'asus-tuf-gaming-a15', aliases: ['FA506 battery', 'TUF A15 battery'], specifications: { Capacity: '56 Wh', Voltage: '15.4 V', Compatibility: 'ASUS TUF Gaming A15 only' }, price: 59 },
  { slug: 'asus-tuf-a15-display', name: 'ASUS TUF Gaming A15 Display Assembly (FA506-LCD)', nameAr: 'شاشة أسوس تاف A15', brand: 'ASUS', brandAr: 'أسوس', categorySlug: 'laptop-spare-parts', partNumber: 'FA506-LCD', deviceModelKey: 'asus-tuf-gaming-a15', aliases: ['FA506 screen', 'TUF A15 LCD'], specifications: { Size: '15.6 inch', Resolution: '1920x1080', Type: 'FHD IPS assembly' }, price: 149 },
  { slug: 'lenovo-legion-5-pro-battery', name: 'Lenovo Legion 5 Pro Battery (L5P-BAT)', nameAr: 'بطارية لينوفو ليجيون 5 برو', brand: 'Lenovo', brandAr: 'لينوفو', categorySlug: 'laptop-spare-parts', partNumber: 'L5P-BAT', deviceModelKey: 'lenovo-legion-5-pro', aliases: ['Legion 5 Pro battery', 'L5P battery'], specifications: { Capacity: '80 Wh', Voltage: '16.5 V', Compatibility: 'Lenovo Legion 5 Pro only' }, price: 99 },
  { slug: 'lenovo-legion-5-pro-keyboard', name: 'Lenovo Legion 5 Pro Keyboard (L5P-KB)', nameAr: 'لوحة مفاتيح لينوفو ليجيون 5 برو', brand: 'Lenovo', brandAr: 'لينوفو', categorySlug: 'laptop-spare-parts', partNumber: 'L5P-KB', deviceModelKey: 'lenovo-legion-5-pro', aliases: ['Legion 5 Pro keyboard', 'L5P keyboard'], specifications: { Layout: 'Backlit RGB', Compatibility: 'Lenovo Legion 5 Pro 16IAH10' }, price: 79 },
  { slug: 'dell-xps-15-battery', name: 'Dell XPS 15 Battery (XPS15-BAT)', nameAr: 'بطارية ديل إكس بي إس 15', brand: 'Dell', brandAr: 'ديل', categorySlug: 'laptop-spare-parts', partNumber: 'XPS15-BAT', deviceModelKey: 'dell-xps-15', aliases: ['XPS 15 battery', 'Dell XPS battery'], specifications: { Capacity: '86 Wh', Voltage: '11.4 V', Compatibility: 'Dell XPS 15 9530 only' }, price: 109 },
  { slug: 'dell-xps-15-display', name: 'Dell XPS 15 Display Assembly (XPS15-LCD)', nameAr: 'شاشة ديل إكس بي إس 15', brand: 'Dell', brandAr: 'ديل', categorySlug: 'laptop-spare-parts', partNumber: 'XPS15-LCD', deviceModelKey: 'dell-xps-15', aliases: ['XPS 15 screen', 'Dell XPS LCD'], specifications: { Size: '15.6 inch', Resolution: '1920x1200', Type: 'OLED assembly' }, price: 189 },
  { slug: 'hp-victus-15-battery', name: 'HP Victus 15 Battery (VIC15-BAT)', nameAr: 'بطارية إتش بي فيكتس 15', brand: 'HP', brandAr: 'إتش بي', categorySlug: 'laptop-spare-parts', partNumber: 'VIC15-BAT', deviceModelKey: 'hp-victus-15', aliases: ['Victus 15 battery', 'HP Victus battery'], specifications: { Capacity: '70 Wh', Voltage: '15.4 V', Compatibility: 'HP Victus 15 fb-series only' }, price: 69 },
  { slug: 'hp-victus-15-cooling-fan', name: 'HP Victus 15 Cooling Fan (VIC15-FAN)', nameAr: 'مروحة تبريد إتش بي فيكتس 15', brand: 'HP', brandAr: 'إتش بي', categorySlug: 'laptop-spare-parts', partNumber: 'VIC15-FAN', deviceModelKey: 'hp-victus-15', aliases: ['Victus fan', 'HP Victus cooling fan'], specifications: { Type: 'CPU/GPU dual fan', Compatibility: 'HP Victus 15 fb-series only' }, price: 35 },
  { slug: 'apple-mbp-14-m3-battery', name: 'Apple MacBook Pro 14" M3 Battery (MBP14-BAT)', nameAr: 'بطارية ماك بوك برو 14 إم 3', brand: 'Apple', brandAr: 'آبل', categorySlug: 'laptop-spare-parts', partNumber: 'MBP14-BAT', deviceModelKey: 'apple-macbook-pro-14-m3', aliases: ['MBP 14 battery', 'MacBook Pro 14 battery'], specifications: { Capacity: '72.4 Wh', Compatibility: 'MacBook Pro 14 M3 only' }, price: 149 },
  { slug: 'apple-mba-m2-battery', name: 'Apple MacBook Air M2 Battery (MBA-M2-BAT)', nameAr: 'بطارية ماك بوك إير M2', brand: 'Apple', brandAr: 'آبل', categorySlug: 'laptop-spare-parts', partNumber: 'MBA-M2-BAT', deviceModelKey: 'apple-macbook-air-m2', aliases: ['MBA M2 battery', 'MacBook Air M2 battery'], specifications: { Capacity: '52.6 Wh', Compatibility: 'MacBook Air M2 13-inch only' }, price: 119 },
  { slug: 'apple-mbp-14-m3-display', name: 'Apple MacBook Pro 14" M3 Display Assembly (MBP14-LCD)', nameAr: 'شاشة ماك بوك برو 14 إم 3', brand: 'Apple', brandAr: 'آبل', categorySlug: 'laptop-spare-parts', partNumber: 'MBP14-LCD', deviceModelKey: 'apple-macbook-pro-14-m3', aliases: ['MBP 14 screen', 'MacBook Pro 14 display'], specifications: { Size: '14.2 inch', Resolution: '3024x1964', Type: 'Liquid Retina XDR assembly' }, price: 329 },
  { slug: 'apple-mba-m2-display', name: 'Apple MacBook Air M2 Display Assembly (MBA-M2-LCD)', nameAr: 'شاشة ماك بوك إير M2', brand: 'Apple', brandAr: 'آبل', categorySlug: 'laptop-spare-parts', partNumber: 'MBA-M2-LCD', deviceModelKey: 'apple-macbook-air-m2', aliases: ['MBA M2 screen', 'MacBook Air M2 display'], specifications: { Size: '13.6 inch', Resolution: '2560x1664', Type: 'Liquid Retina assembly' }, price: 279 },
  // Phone parts
  { slug: 'samsung-s24-ultra-battery', name: 'Samsung Galaxy S24 Ultra Battery (S24U-BAT)', nameAr: 'بطارية سامسونج S24 ألترا', brand: 'Samsung', brandAr: 'سامسونج', categorySlug: 'phone-spare-parts', partNumber: 'S24U-BAT', deviceModelKey: 'samsung-galaxy-s24-ultra', aliases: ['S24 Ultra battery', 'SM-S928 battery'], specifications: { Capacity: '5000 mAh', Voltage: '3.88 V', Compatibility: 'Galaxy S24 Ultra SM-S928 only' }, price: 89 },
  { slug: 'samsung-s24-ultra-display', name: 'Samsung Galaxy S24 Ultra Display Assembly (S24U-LCD)', nameAr: 'شاشة سامسونج S24 ألترا', brand: 'Samsung', brandAr: 'سامسونج', categorySlug: 'phone-spare-parts', partNumber: 'S24U-LCD', deviceModelKey: 'samsung-galaxy-s24-ultra', aliases: ['S24 Ultra screen', 'SM-S928 LCD'], specifications: { Size: '6.8 inch', Type: 'Dynamic AMOLED 2X assembly' }, price: 219 },
  { slug: 'samsung-s24-ultra-back-cover', name: 'Samsung Galaxy S24 Ultra Back Cover (S24U-BACK)', nameAr: 'غطاء خلفي سامسونج S24 ألترا', brand: 'Samsung', brandAr: 'سامسونج', categorySlug: 'phone-spare-parts', partNumber: 'S24U-BACK', deviceModelKey: 'samsung-galaxy-s24-ultra', aliases: ['S24 Ultra back glass', 'SM-S928 back'], specifications: { Material: 'Gorilla Glass Victus 2', Compatibility: 'Galaxy S24 Ultra only' }, price: 45 },
  { slug: 'xiaomi-redmi-note-13-battery', name: 'Xiaomi Redmi Note 13 Battery (RN13-BAT)', nameAr: 'بطارية شاومي ريدمي نوت 13', brand: 'Xiaomi', brandAr: 'شاومي', categorySlug: 'phone-spare-parts', partNumber: 'RN13-BAT', deviceModelKey: 'xiaomi-redmi-note-13', aliases: ['Redmi Note 13 battery', 'RN13 battery'], specifications: { Capacity: '5000 mAh', Voltage: '3.88 V', Compatibility: 'Redmi Note 13 23129RAA4G only' }, price: 39 },
  { slug: 'xiaomi-redmi-note-13-display', name: 'Xiaomi Redmi Note 13 Display Assembly (RN13-LCD)', nameAr: 'شاشة شاومي ريدمي نوت 13', brand: 'Xiaomi', brandAr: 'شاومي', categorySlug: 'phone-spare-parts', partNumber: 'RN13-LCD', deviceModelKey: 'xiaomi-redmi-note-13', aliases: ['Redmi Note 13 screen', 'RN13 LCD'], specifications: { Size: '6.67 inch', Type: 'AMOLED assembly' }, price: 119 },
  { slug: 'xiaomi-redmi-note-13-charging-port', name: 'Xiaomi Redmi Note 13 Charging Port (RN13-CP)', nameAr: 'منفذ شحن شاومي ريدمي نوت 13', brand: 'Xiaomi', brandAr: 'شاومي', categorySlug: 'phone-spare-parts', partNumber: 'RN13-CP', deviceModelKey: 'xiaomi-redmi-note-13', aliases: ['Redmi Note 13 charging port', 'RN13 port'], specifications: { Type: 'USB-C flex cable', Compatibility: 'Redmi Note 13 only' }, price: 25 },
  { slug: 'apple-iphone-15-pro-battery', name: 'Apple iPhone 15 Pro Battery (IP15P-BAT)', nameAr: 'بطارية آيفون 15 برو', brand: 'Apple', brandAr: 'آبل', categorySlug: 'phone-spare-parts', partNumber: 'IP15P-BAT', deviceModelKey: 'apple-iphone-15-pro', aliases: ['iPhone 15 Pro battery', 'A3104 battery'], specifications: { Capacity: '3274 mAh', Compatibility: 'iPhone 15 Pro A3104 only' }, price: 69 },
  { slug: 'apple-iphone-15-pro-display', name: 'Apple iPhone 15 Pro Display Assembly (IP15P-LCD)', nameAr: 'شاشة آيفون 15 برو', brand: 'Apple', brandAr: 'آبل', categorySlug: 'phone-spare-parts', partNumber: 'IP15P-LCD', deviceModelKey: 'apple-iphone-15-pro', aliases: ['iPhone 15 Pro screen', 'A3104 display'], specifications: { Size: '6.1 inch', Type: 'Super Retina XDR assembly' }, price: 279 },
  { slug: 'apple-iphone-15-pro-charging-port', name: 'Apple iPhone 15 Pro Charging Port (IP15P-CP)', nameAr: 'منفذ شحن آيفون 15 برو', brand: 'Apple', brandAr: 'آبل', categorySlug: 'phone-spare-parts', partNumber: 'IP15P-CP', deviceModelKey: 'apple-iphone-15-pro', aliases: ['iPhone 15 Pro charging port', 'A3104 port'], specifications: { Type: 'USB-C flex cable', Compatibility: 'iPhone 15 Pro only' }, price: 35 },
  // Chargers & adapters (multi-device via compatibility records)
  { slug: 'samsung-45w-charger', name: 'Samsung 45W Super Fast Charger (SAM-45W)', nameAr: 'شاحن سامسونج 45W', brand: 'Samsung', brandAr: 'سامسونج', categorySlug: 'phone-spare-parts', partNumber: 'SAM-45W', aliases: ['Samsung 45W', 'EP-TA800'], specifications: { Output: '45W USB-C PD', Compatibility: 'Galaxy S24 Ultra, Galaxy Tab S9' }, price: 29 },
  { slug: 'apple-70w-adapter', name: 'Apple 70W USB-C Power Adapter (APPLE-70W)', nameAr: 'محول آبل 70W', brand: 'Apple', brandAr: 'آبل', categorySlug: 'laptop-spare-parts', partNumber: 'APPLE-70W', aliases: ['Apple 70W charger', 'MUH32'], specifications: { Output: '70W USB-C PD', Compatibility: 'MacBook Pro 14 M3, MacBook Air M2' }, price: 59 },
  { slug: 'apple-35w-adapter', name: 'Apple 35W USB-C Power Adapter (APPLE-35W)', nameAr: 'محول آبل 35W', brand: 'Apple', brandAr: 'آبل', categorySlug: 'laptop-spare-parts', partNumber: 'APPLE-35W', aliases: ['Apple 35W charger', 'MU6W2'], specifications: { Output: '35W USB-C PD', Compatibility: 'MacBook Air M2, MacBook Pro 14 M3' }, price: 39 },
  { slug: 'apple-20w-adapter', name: 'Apple 20W USB-C Power Adapter (APPLE-20W)', nameAr: 'محول آبل 20W', brand: 'Apple', brandAr: 'آبل', categorySlug: 'phone-spare-parts', partNumber: 'APPLE-20W', aliases: ['Apple 20W charger'], specifications: { Output: '20W USB-C PD', Compatibility: 'iPhone 15 Pro and other USB-C iPhones' }, price: 25 },
  { slug: 'voltedge-gan-65w', name: 'VoltEdge 65W GaN Charger (VE-GAN65)', nameAr: 'شاحن فولت إيدج 65W', brand: 'VoltEdge', brandAr: 'فولت إيدج', categorySlug: 'laptop-spare-parts', partNumber: 'VE-GAN65', aliases: ['65W GaN charger', 'USB-C 65W'], specifications: { Output: '65W USB-C PD GaN', Compatibility: 'Laptops, tablets, and phones with USB-C PD' }, price: 32 },
  // Generic internals (non-Apple laptops only — Apple RAM/SSD are soldered)
  { slug: 'drivex-nvme-1tb-oem', name: 'DriveX NVMe Gen4 1TB SSD (DX-NVME1T-OEM)', nameAr: 'قرص درايف إكس NVMe 1TB', brand: 'DriveX', brandAr: 'درايف إكس', categorySlug: 'laptop-spare-parts', partNumber: 'DX-NVME1T-OEM', aliases: ['NVMe 1TB laptop', 'M.2 2280 SSD'], specifications: { Capacity: '1 TB', Interface: 'PCIe 4.0 NVMe', 'Form Factor': 'M.2 2280', Compatibility: 'Standard M.2 slot laptops (not MacBook)' }, price: 99 },
  { slug: 'memcore-ddr5-sodimm-16', name: 'MemCore DDR5 SODIMM 16GB 5600 (MC-SODIMM16)', nameAr: 'ذاكرة ميم كور DDR5 SODIMM 16GB', brand: 'MemCore', brandAr: 'ميم كور', categorySlug: 'laptop-spare-parts', partNumber: 'MC-SODIMM16', aliases: ['DDR5 SODIMM 16GB', 'laptop RAM 16GB'], specifications: { Capacity: '16 GB', Type: 'DDR5 SODIMM', Speed: '5600 MT/s', Compatibility: 'DDR5 SODIMM slot laptops (not MacBook)' }, price: 49 },
  // Tablet part
  { slug: 'samsung-galaxy-tab-s9-battery', name: 'Samsung Galaxy Tab S9 Battery (TAB-S9-BAT)', nameAr: 'بطارية سامسونج تاب S9', brand: 'Samsung', brandAr: 'سامسونج', categorySlug: 'tablet-accessories', partNumber: 'TAB-S9-BAT', deviceModelKey: 'samsung-galaxy-tab-s9', aliases: ['Tab S9 battery', 'SM-X710 battery'], specifications: { Capacity: '8400 mAh', Voltage: '3.85 V', Compatibility: 'Galaxy Tab S9 SM-X710 only' }, price: 79 },
  { slug: 'samsung-galaxy-tab-s9-display', name: 'Samsung Galaxy Tab S9 Display Assembly (TAB-S9-LCD)', nameAr: 'شاشة سامسونج تاب S9', brand: 'Samsung', brandAr: 'سامسونج', categorySlug: 'tablet-accessories', partNumber: 'TAB-S9-LCD', deviceModelKey: 'samsung-galaxy-tab-s9', aliases: ['Tab S9 screen', 'SM-X710 LCD'], specifications: { Size: '11 inch', Type: 'AMOLED assembly' }, price: 169 },
];

interface DiCompat {
  partSlug: string;
  deviceModelKey: string;
  status: CompatibilityStatus;
  source: CompatibilitySource;
  merchantSlug?: string;
  notes: string;
}

const DI_COMPATIBILITIES: DiCompat[] = [
  // ASUS ROG Zephyrus G16
  { partSlug: 'asus-rog-zephyrus-g16-battery', deviceModelKey: 'asus-rog-zephyrus-g16', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: 'Genuine ASUS battery for G614JV chassis; verified against service manual.' },
  { partSlug: 'drivex-nvme-1tb-oem', deviceModelKey: 'asus-rog-zephyrus-g16', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: 'Dual M.2 2280 slots; PCIe 4.0 x4 supported.' },
  { partSlug: 'memcore-ddr5-sodimm-16', deviceModelKey: 'asus-rog-zephyrus-g16', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'apex-trading', notes: 'Two DDR5-5600 SODIMM slots confirmed during bench upgrade.' },
  { partSlug: 'voltedge-gan-65w', deviceModelKey: 'asus-rog-zephyrus-g16', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: 'USB-C PD 65W charges the laptop; sustained load may throttle.' },
  // ASUS TUF Gaming A15
  { partSlug: 'asus-tuf-a15-battery', deviceModelKey: 'asus-tuf-gaming-a15', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: 'FA506 battery verified for 2024 FA506NH units.' },
  { partSlug: 'asus-tuf-a15-display', deviceModelKey: 'asus-tuf-gaming-a15', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'quantel-parts', notes: 'Panel verified on FA506NH teardowns.' },
  { partSlug: 'drivex-nvme-1tb-oem', deviceModelKey: 'asus-tuf-gaming-a15', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: 'M.2 2280 slot confirmed by owners; no heatsink included.' },
  { partSlug: 'memcore-ddr5-sodimm-16', deviceModelKey: 'asus-tuf-gaming-a15', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'novatech-store', notes: 'Two SODIMM DDR5 slots; 64GB max supported.' },
  // Lenovo Legion 5 Pro
  { partSlug: 'lenovo-legion-5-pro-battery', deviceModelKey: 'lenovo-legion-5-pro', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: 'Internal 80Wh battery for 16IAH10 chassis.' },
  { partSlug: 'lenovo-legion-5-pro-keyboard', deviceModelKey: 'lenovo-legion-5-pro', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'deepfix-workshop', notes: 'Backlit keyboard assembly matches 16IAH10 layout.' },
  { partSlug: 'drivex-nvme-1tb-oem', deviceModelKey: 'lenovo-legion-5-pro', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'apex-trading', notes: 'Two M.2 slots; second slot may be PCIe 4.0 x4.' },
  { partSlug: 'memcore-ddr5-sodimm-16', deviceModelKey: 'lenovo-legion-5-pro', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: 'DDR5-5600 SODIMM slots confirmed by community upgrades.' },
  { partSlug: 'voltedge-gan-65w', deviceModelKey: 'lenovo-legion-5-pro', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: 'Charges via USB-C but below the 300W barrel rating under load.' },
  // Dell XPS 15
  { partSlug: 'dell-xps-15-battery', deviceModelKey: 'dell-xps-15', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: '86Wh battery for XPS15-9530 only.' },
  { partSlug: 'dell-xps-15-display', deviceModelKey: 'dell-xps-15', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'quantel-parts', notes: 'OLED assembly verified on 9530 teardowns.' },
  { partSlug: 'drivex-nvme-1tb-oem', deviceModelKey: 'dell-xps-15', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: 'Single M.2 2280 slot; supports PCIe 4.0.' },
  { partSlug: 'memcore-ddr5-sodimm-16', deviceModelKey: 'dell-xps-15', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'sahara-mobile', notes: 'Two DDR5-4800/5600 SODIMM slots.' },
  // HP Victus 15
  { partSlug: 'hp-victus-15-battery', deviceModelKey: 'hp-victus-15', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: '70Wh battery for fb-series Victus 15.' },
  { partSlug: 'hp-victus-15-cooling-fan', deviceModelKey: 'hp-victus-15', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'deepfix-workshop', notes: 'Dual-fan assembly confirmed during thermal service.' },
  { partSlug: 'drivex-nvme-1tb-oem', deviceModelKey: 'hp-victus-15', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: 'M.2 2280 slot; second slot populated by WWAN on some SKUs.' },
  { partSlug: 'voltedge-gan-65w', deviceModelKey: 'hp-victus-15', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'apex-trading', notes: 'USB-C PD charging supported on fb-series.' },
  // MacBook Pro 14 M3
  { partSlug: 'apple-mbp-14-m3-battery', deviceModelKey: 'apple-macbook-pro-14-m3', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: '72.4Wh battery for MBP14 M3 (A2918/A2982).' },
  { partSlug: 'apple-70w-adapter', deviceModelKey: 'apple-macbook-pro-14-m3', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: 'Ships with MBP14 M3; 70W PD profile confirmed.' },
  { partSlug: 'apple-mbp-14-m3-display', deviceModelKey: 'apple-macbook-pro-14-m3', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'quantel-parts', notes: 'Liquid Retina XDR assembly for 14-inch M3 chassis.' },
  { partSlug: 'apple-35w-adapter', deviceModelKey: 'apple-macbook-pro-14-m3', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: 'Charges at reduced speed; works but below 70W rating.' },
  // MacBook Air M2
  { partSlug: 'apple-mba-m2-battery', deviceModelKey: 'apple-macbook-air-m2', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: '52.6Wh battery for MBA13 M2 (A2681).' },
  { partSlug: 'apple-35w-adapter', deviceModelKey: 'apple-macbook-air-m2', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: 'Stock 35W adapter for MBA M2.' },
  { partSlug: 'apple-70w-adapter', deviceModelKey: 'apple-macbook-air-m2', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'apex-trading', notes: 'Higher-wattage PD adapter works; charges at 35W ceiling.' },
  { partSlug: 'apple-mba-m2-display', deviceModelKey: 'apple-macbook-air-m2', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: 'Display assembly fit reported by repair shops; verify revision.' },
  // iPhone 15 Pro
  { partSlug: 'apple-iphone-15-pro-battery', deviceModelKey: 'apple-iphone-15-pro', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: '3274mAh battery for A3104/A3101.' },
  { partSlug: 'apple-iphone-15-pro-display', deviceModelKey: 'apple-iphone-15-pro', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'novatech-store', notes: 'OLED assembly for 15 Pro frame.' },
  { partSlug: 'apple-iphone-15-pro-charging-port', deviceModelKey: 'apple-iphone-15-pro', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'deepfix-workshop', notes: 'USB-C port flex verified on bench repairs.' },
  { partSlug: 'apple-20w-adapter', deviceModelKey: 'apple-iphone-15-pro', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: '20W PD adapter supports fast charge on iPhone 15 Pro.' },
  // Galaxy S24 Ultra
  { partSlug: 'samsung-s24-ultra-battery', deviceModelKey: 'samsung-galaxy-s24-ultra', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: 'EB-BGMA battery for SM-S928 series.' },
  { partSlug: 'samsung-s24-ultra-display', deviceModelKey: 'samsung-galaxy-s24-ultra', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'quantel-parts', notes: '6.8-inch Dynamic AMOLED assembly verified.' },
  { partSlug: 'samsung-45w-charger', deviceModelKey: 'samsung-galaxy-s24-ultra', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: '45W PPS profile enables 65% charge in ~30 min.' },
  { partSlug: 'samsung-s24-ultra-back-cover', deviceModelKey: 'samsung-galaxy-s24-ultra', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'sahara-mobile', notes: 'Titanium-color-matched back glass for S24 Ultra.' },
  // Redmi Note 13
  { partSlug: 'xiaomi-redmi-note-13-battery', deviceModelKey: 'xiaomi-redmi-note-13', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: 'BN53 battery for 23129RAA4G.' },
  { partSlug: 'xiaomi-redmi-note-13-display', deviceModelKey: 'xiaomi-redmi-note-13', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'novatech-store', notes: 'AMOLED assembly verified on teardowns.' },
  { partSlug: 'xiaomi-redmi-note-13-charging-port', deviceModelKey: 'xiaomi-redmi-note-13', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'deepfix-workshop', notes: 'USB-C sub-board flex for Note 13.' },
  { partSlug: 'voltedge-gan-65w', deviceModelKey: 'xiaomi-redmi-note-13', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: 'PD charger works; device caps at ~33W input.' },
  // Galaxy Tab S9
  { partSlug: 'samsung-galaxy-tab-s9-battery', deviceModelKey: 'samsung-galaxy-tab-s9', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: 'EB-BW905 battery for SM-X710.' },
  { partSlug: 'samsung-galaxy-tab-s9-display', deviceModelKey: 'samsung-galaxy-tab-s9', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'quantel-parts', notes: '11-inch AMOLED assembly for Tab S9.' },
  { partSlug: 'samsung-45w-charger', deviceModelKey: 'samsung-galaxy-tab-s9', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: 'Stock 45W charger for Tab S9.' },
  { partSlug: 'voltedge-gan-65w', deviceModelKey: 'samsung-galaxy-tab-s9', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: 'PD 65W charges Tab S9 at its 45W ceiling.' },
];

const DI_OFFER_MERCHANTS = [
  'quantel-parts',
  'apex-trading',
  'novatech-store',
  'sahara-mobile',
  'deepfix-workshop',
];

function buildDeviceIntelligenceCatalogue(): {
  deviceModels: SeedDeviceModelEntry[];
  products: SeedProductEntry[];
  offers: GenOfferEntry[];
  compatibilities: GenCompatEntry[];
} {
  const products: SeedProductEntry[] = [];
  const offers: GenOfferEntry[] = [];
  const compatibilities: GenCompatEntry[] = DI_COMPATIBILITIES.map((c) => ({
    partSlug: c.partSlug,
    deviceModelKey: c.deviceModelKey,
    status: c.status,
    source: c.source,
    merchantSlug: c.merchantSlug,
    notes: c.notes,
  }));

  const deviceModels: SeedDeviceModelEntry[] = DI_DEVICE_MODELS.map((d) => ({
    ...d,
    images: DEVICE_IMAGES[d.key],
  }));

  for (const part of DI_PARTS) {
    products.push({
      slug: part.slug,
      name: part.name,
      nameAr: part.nameAr,
      brand: part.brand,
      brandAr: part.brandAr,
      categorySlug: part.categorySlug,
      type: ProductType.SparePart,
      partNumber: part.partNumber,
      deviceModelKey: part.deviceModelKey,
      aliases: part.aliases,
      specifications: part.specifications,
      images: PART_IMAGES[part.slug],
    });

    const h = hash32(part.slug);
    const m1 = DI_OFFER_MERCHANTS[h % DI_OFFER_MERCHANTS.length];
    const m2 = DI_OFFER_MERCHANTS[(h + 2) % DI_OFFER_MERCHANTS.length];
    offers.push(
      {
        productSlug: part.slug,
        merchantSlug: m1,
        price: part.price,
        currency: 'USD',
        condition: OfferCondition.New,
        availability: AvailabilityStatus.Available,
        status: OfferStatus.Active,
        quantity: 1 + (h % 5),
      },
      {
        productSlug: part.slug,
        merchantSlug: m2,
        price: Math.round(part.price * 0.9),
        currency: 'USD',
        condition: OfferCondition.Refurbished,
        availability: AvailabilityStatus.Available,
        status: OfferStatus.Active,
      },
    );
  }

  return {
    deviceModels,
    products,
    offers,
    compatibilities,
  };
}

const deviceIntelligenceCatalogue = buildDeviceIntelligenceCatalogue();

const generatedCatalogue = buildGeneratedCatalogue();

export const seedUsers = [
  {
    email: 'admin@souqtech.dev',
    password: SEED_ADMIN_PASSWORD,
    role: UserRole.Admin,
    fullName: 'SouqTech Admin',
  },
  {
    email: 'owner@apex.dev',
    password: SEED_PASSWORD,
    role: UserRole.Merchant,
    fullName: 'Omar Khalil',
  },
  {
    email: 'owner@novatech.dev',
    password: SEED_PASSWORD,
    role: UserRole.Merchant,
    fullName: 'Lina Haddad',
  },
  {
    email: 'owner@quantel.dev',
    password: SEED_PASSWORD,
    role: UserRole.Merchant,
    fullName: 'Karim Saleh',
  },
  {
    email: 'owner@pendingsouq.dev',
    password: SEED_PASSWORD,
    role: UserRole.Merchant,
    fullName: 'Rana Awad',
  },
  {
    email: 'owner@rejecteddeals.dev',
    password: SEED_PASSWORD,
    role: UserRole.Merchant,
    fullName: 'Tarek Nasser',
  },
  {
    email: 'owner@suspended.dev',
    password: SEED_PASSWORD,
    role: UserRole.Merchant,
    fullName: 'Samar Aziz',
  },
  {
    email: 'owner@sahara.dev',
    password: SEED_PASSWORD,
    role: UserRole.Merchant,
    fullName: 'Hassan Mourad',
  },
  {
    email: 'owner@deepfix.dev',
    password: SEED_PASSWORD,
    role: UserRole.Merchant,
    fullName: 'Fadi Suleiman',
  },
  {
    email: 'customer@demo.dev',
    password: SEED_PASSWORD,
    role: UserRole.Customer,
    fullName: 'Demo Customer',
  },
];

export const seedMerchants = [
  {
    slug: 'apex-trading',
    ownerEmail: 'owner@apex.dev',
    name: 'Apex Trading Co.',
    nameAr: 'شركة أبيكس للتجارة',
    description: 'Authorized electronics retailer since 2015.',
    city: 'Damascus',
    phone: '+963 11 555 0101',
    email: 'sales@apex-trading.example',
    type: MerchantType.Store,
    status: MerchantStatus.Approved,
    district: 'Al-Rawda',
    address: '10 Martyrs Square, Damascus',
    specialties: ['laptops', 'pc components', 'bulk orders'],
    verified: true,
    services: [],
  },
  {
    slug: 'novatech-store',
    ownerEmail: 'owner@novatech.dev',
    name: 'NovaTech Store',
    nameAr: 'متجر نوفا تك',
    description: 'Phones and accessories specialist.',
    city: 'Aleppo',
    phone: '+963 21 555 0202',
    email: 'hello@novatech.example',
    type: MerchantType.Store,
    status: MerchantStatus.Approved,
    district: 'Jdeideh',
    address: '5 Baron Street, Aleppo',
    specialties: ['smartphones', 'tablets', 'accessories'],
    verified: true,
    services: [],
  },
  {
    slug: 'quantel-parts',
    ownerEmail: 'owner@quantel.dev',
    name: 'Quantel Parts Workshop',
    nameAr: 'ورشة كوانتيل للقطع',
    description: 'Repair workshop and genuine spare parts supplier.',
    city: 'Homs',
    phone: '+963 31 555 0303',
    email: 'parts@quantel.example',
    type: MerchantType.Workshop,
    status: MerchantStatus.Approved,
    district: 'Ashrafieh',
    address: '12 Mahatta Street, Homs',
    specialties: ['spare parts', 'repair', 'refurbishment'],
    verified: true,
    services: [
      {
        name: 'Battery Replacement',
        description: 'Genuine battery swap with 90-day warranty.',
        price: 25,
        currency: 'USD',
        unit: 'service',
        turnaround: 'Same day',
        isActive: true,
      },
      {
        name: 'Screen Repair',
        description: 'Display replacement for phones and tablets.',
        price: 40,
        currency: 'USD',
        unit: 'service',
        turnaround: '1-2 days',
        isActive: true,
      },
      {
        name: 'Board-Level Repair',
        description: 'Microsoldering and board diagnostics.',
        price: 60,
        currency: 'USD',
        unit: 'service',
        turnaround: '3-5 days',
        isActive: true,
      },
      {
        name: 'Device Diagnostics',
        description: 'Full hardware and software inspection.',
        price: 10,
        currency: 'USD',
        unit: 'service',
        turnaround: 'Same day',
        isActive: true,
      },
    ],
  },
  {
    slug: 'pending-souq',
    ownerEmail: 'owner@pendingsouq.dev',
    name: 'Pending Souq Shop',
    nameAr: 'متجر السوق المعلق',
    description: 'New merchant application awaiting review.',
    city: 'Latakia',
    type: MerchantType.Store,
    status: MerchantStatus.Pending,
    district: 'Al-Raml',
    address: '7 Corniche Road, Latakia',
    specialties: [],
    verified: false,
    services: [],
  },
  {
    slug: 'rejected-deals',
    ownerEmail: 'owner@rejecteddeals.dev',
    name: 'Rejected Deals Market',
    nameAr: 'سوق الصفقات المرفوضة',
    description: 'Application rejected during moderation.',
    city: 'Tartus',
    type: MerchantType.Store,
    status: MerchantStatus.Rejected,
    district: 'Al-Sinaa',
    address: '2 Industrial Zone, Tartus',
    specialties: [],
    verified: false,
    services: [],
  },
  {
    slug: 'suspended-gadgets',
    ownerEmail: 'owner@suspended.dev',
    name: 'Suspended Gadgets',
    nameAr: 'الأدوات الموقوفة',
    description: 'Merchant suspended for policy violations.',
    city: 'Damascus',
    phone: '+963 11 555 0606',
    type: MerchantType.Store,
    status: MerchantStatus.Suspended,
    district: 'Al-Tadamon',
    address: '14 Al-Thawra Street, Damascus',
    specialties: [],
    verified: false,
    services: [],
  },
  {
    slug: 'sahara-mobile',
    ownerEmail: 'owner@sahara.dev',
    name: 'Sahara Mobile',
    nameAr: 'سوق الصحراء موبايل',
    description: 'Smartphones, tablets, and mobile accessories retailer.',
    city: 'Damascus',
    district: 'Malki',
    address: '23 Straight Street, Damascus',
    phone: '+963 11 555 0707',
    email: 'sales@sahara.example',
    type: MerchantType.Store,
    status: MerchantStatus.Approved,
    specialties: ['smartphones', 'tablets', 'mobile accessories'],
    verified: true,
    services: [],
  },
  {
    slug: 'deepfix-workshop',
    ownerEmail: 'owner@deepfix.dev',
    name: 'DeepFix Repair Workshop',
    nameAr: 'ورشة ديب فيكس',
    description:
      'Laptop and phone repair specialists with board-level service.',
    city: 'Aleppo',
    district: 'Hamidieh',
    address: '8 Baron Street, Aleppo',
    phone: '+963 21 555 0808',
    email: 'fix@deepfix.example',
    type: MerchantType.Workshop,
    status: MerchantStatus.Approved,
    specialties: ['laptop repair', 'phone repair', 'data recovery'],
    verified: true,
    services: [
      {
        name: 'Laptop Screen Replacement',
        description: 'OEM-quality display swap for all major brands.',
        price: 45,
        currency: 'USD',
        unit: 'service',
        turnaround: '1-2 days',
        isActive: true,
      },
      {
        name: 'Battery Service',
        description: 'Battery health check and replacement.',
        price: 30,
        currency: 'USD',
        unit: 'service',
        turnaround: 'Same day',
        isActive: true,
      },
      {
        name: 'Data Recovery',
        description: 'Recovery from failed drives and corrupted systems.',
        price: 80,
        currency: 'USD',
        unit: 'service',
        turnaround: '2-4 days',
        isActive: true,
      },
      {
        name: 'OS Installation & Setup',
        description: 'Clean Windows/Linux install with drivers and updates.',
        price: 20,
        currency: 'USD',
        unit: 'service',
        turnaround: 'Same day',
        isActive: true,
      },
    ],
  },
];

export const seedCategories = [
  {
    slug: 'laptops',
    name: 'Laptops',
    nameAr: 'حواسيب محمولة',
    productTypes: [ProductType.Device],
    comparisonGroup: 'laptops',
    images: [
    "https://live.staticflickr.com/3287/2885312134_cf031c3b8d.jpg",
    "https://live.staticflickr.com/8809/17783465600_08cd924dff_b.jpg",
  ],
    blurb: 'Compare laptops from verified merchants across Damascus and beyond.',
  },
  {
    slug: 'smartphones',
    name: 'Smartphones',
    nameAr: 'هواتف ذكية',
    productTypes: [ProductType.Device],
    comparisonGroup: 'smartphones',
    images: [
    "https://live.staticflickr.com/671/21135682726_f8f6da6372_b.jpg",
    "https://live.staticflickr.com/3834/19081088700_ccd6f065cc_b.jpg",
  ],
    blurb: 'The latest phones with offers from approved stores.',
  },
  {
    slug: 'tablets',
    name: 'Tablets',
    nameAr: 'أجهزة لوحية',
    productTypes: [ProductType.Device],
    comparisonGroup: 'tablets',
    images: [
    "https://live.staticflickr.com/2861/9176992674_887515e2a4_b.jpg",
    "https://live.staticflickr.com/5264/5756358063_4275d512cc_b.jpg",
  ],
    blurb: 'Tablets for work, study, and entertainment.',
  },
  {
    slug: 'processors',
    name: 'Processors',
    nameAr: 'معالجات',
    productTypes: [ProductType.Device],
    comparisonGroup: 'processors',
    images: [
    "https://live.staticflickr.com/64/153056995_5ef8b01016_b.jpg",
    "https://live.staticflickr.com/76/153062318_55699b478b_b.jpg",
  ],
    blurb: 'Desktop and laptop CPUs from budget to flagship.',
  },
  {
    slug: 'graphics-cards',
    name: 'Graphics Cards',
    nameAr: 'كروت شاشة',
    productTypes: [ProductType.Device],
    comparisonGroup: 'graphics-cards',
    images: [
    "https://live.staticflickr.com/3558/3570060270_c3006717c3_b.jpg",
    "https://live.staticflickr.com/4785/40886287482_6c1809ac4e_b.jpg",
  ],
    blurb: 'GPUs for gaming, rendering, and AI workloads.',
  },
  {
    slug: 'memory',
    name: 'Memory',
    nameAr: 'ذاكرة عشوائية',
    productTypes: [ProductType.Device],
    comparisonGroup: 'memory',
    images: [
    "https://live.staticflickr.com/8186/8104769811_06c82ebdc5.jpg",
    "https://live.staticflickr.com/2567/3836700346_44a3053f35_b.jpg",
  ],
    blurb: 'DDR4 and DDR5 RAM kits for every build.',
  },
  {
    slug: 'storage',
    name: 'Storage',
    nameAr: 'أجهزة تخزين',
    productTypes: [ProductType.Device],
    comparisonGroup: 'storage',
    images: [
    "https://live.staticflickr.com/65535/52975279526_7d4b460904_b.jpg",
    "https://live.staticflickr.com/5316/7072709381_6355560b8b_b.jpg",
  ],
    blurb: 'NVMe SSDs, SATA drives, and desktop hard drives.',
  },
  {
    slug: 'monitors',
    name: 'Monitors',
    nameAr: 'شاشات عرض',
    productTypes: [ProductType.Device],
    comparisonGroup: 'monitors',
    images: [
    "https://live.staticflickr.com/5006/5371825855_ceb37a5692_b.jpg",
    "https://live.staticflickr.com/3293/3126952638_de8f1c04d0_b.jpg",
  ],
    blurb: 'Gaming, office, and ultrawide displays.',
  },
  {
    slug: 'laptop-spare-parts',
    name: 'Laptop Spare Parts',
    nameAr: 'قطع غيار الحواسيب المحمولة',
    parentSlug: 'laptops',
    productTypes: [ProductType.SparePart],
    comparisonGroup: 'laptop-spare-parts',
    images: [
    "https://live.staticflickr.com/5044/5235482723_179d434503_b.jpg",
    "https://live.staticflickr.com/4009/4283747806_2e34b3e4c6_b.jpg",
  ],
    blurb: 'Genuine batteries, displays, and components for laptops.',
  },
  {
    slug: 'phone-spare-parts',
    name: 'Phone Spare Parts',
    nameAr: 'قطع غيار الهواتف',
    parentSlug: 'smartphones',
    productTypes: [ProductType.SparePart],
    comparisonGroup: 'phone-spare-parts',
    images: [
    "https://live.staticflickr.com/4602/25807632158_4169296e2a_b.jpg",
  ],
    blurb: 'Replacement parts for popular phone models.',
  },
  {
    slug: 'tablet-accessories',
    name: 'Tablet Accessories',
    nameAr: 'إكسسوارات الأجهزة اللوحية',
    parentSlug: 'tablets',
    productTypes: [ProductType.SparePart],
    comparisonGroup: 'tablet-accessories',
    images: [
    "https://live.staticflickr.com/7736/17390876935_54a150fb85_b.jpg",
    "https://live.staticflickr.com/7377/9837653433_410824ec75_b.jpg",
  ],
    blurb: 'Chargers, cases, and accessories for tablets.',
  },
];

export const seedDeviceModels: SeedDeviceModelEntry[] = [
  {
    key: 'apexbook-pro-15',
    brand: 'Apex',
    brandAr: 'أبيكس',
    family: 'Pro',
    model: 'ApexBook Pro 15',
    modelAr: 'أبيكس بوك برو 15',
    modelNumber: 'ABP-15-2024',
    aliases: ['ABP15', 'ApexBook Pro', 'ABP-15'],
    categorySlug: 'laptops',
    specifications: {
      'Screen Size': '15.6 inch',
      'Operating System': 'Windows 11',
      CPU: 'Intel Core i7-13700H',
      RAM: '16 GB DDR5',
      Storage: '512 GB NVMe SSD',
    },
  },
  {
    key: 'novaphone-x12',
    brand: 'Novatech',
    brandAr: 'نوفا تك',
    family: 'X',
    model: 'NovaPhone X12',
    modelAr: 'نوفا فون إكس 12',
    modelNumber: 'NPX12-256',
    aliases: ['X12', 'NovaPhone X12', 'NPX12'],
    categorySlug: 'smartphones',
    specifications: {
      Display: '6.7 inch AMOLED',
      'Operating System': 'Android 14',
      RAM: '8 GB',
      Storage: '256 GB',
    },
  },
  {
    key: 'quantel-pad-s',
    brand: 'Quantel',
    brandAr: 'كوانتيل',
    family: 'Pad',
    model: 'Quantel Pad S',
    modelAr: 'كوانتيل باد إس',
    modelNumber: 'QPS-10-2024',
    aliases: ['QPS10', 'Quantel Pad', 'Pad S'],
    categorySlug: 'tablets',
    specifications: {
      Display: '10.1 inch IPS',
      'Operating System': 'Android 13',
      Storage: '128 GB',
    },
  },
  ...generatedCatalogue.deviceModels,
  ...deviceIntelligenceCatalogue.deviceModels,
];

export const seedProducts: SeedProductEntry[] = [
  {
    slug: 'apexbook-pro-15-laptop-i7-512gb',
    name: 'ApexBook Pro 15 Laptop - i7 / 16GB / 512GB',
    nameAr: 'حاسوبي محمول أبيكس بوك برو 15',
    brand: 'Apex',
    brandAr: 'أبيكس',
    categorySlug: 'laptops',
    type: ProductType.Device,
    modelNumber: 'ABP-15-2024',
    deviceModelKey: 'apexbook-pro-15',
    aliases: ['ABP-15', 'ApexBook Pro 15', 'لابتوب أبيكس'],
    specifications: {
      'Screen Size': '15.6 inch FHD',
      'Operating System': 'Windows 11 Pro',
      CPU: 'Intel Core i7-13700H',
      RAM: '16 GB DDR5',
      Storage: '512 GB NVMe SSD',
      GPU: 'NVIDIA RTX 4050',
    },
  },
  {
    slug: 'novaphone-x12-256gb',
    name: 'NovaPhone X12 256GB',
    nameAr: 'هاتف نوفا فون إكس 12',
    brand: 'Novatech',
    brandAr: 'نوفا تك',
    categorySlug: 'smartphones',
    type: ProductType.Device,
    modelNumber: 'NPX12-256',
    deviceModelKey: 'novaphone-x12',
    aliases: ['X12', 'NovaPhone X12', 'نوفا فون'],
    specifications: {
      Display: '6.7 inch AMOLED 120Hz',
      'Operating System': 'Android 14',
      RAM: '8 GB',
      Storage: '256 GB',
      'Main Camera': '50 MP',
    },
  },
  {
    slug: 'quantel-pad-s-128gb',
    name: 'Quantel Pad S 128GB',
    nameAr: 'جهاز كوانتيل باد إس اللوحي',
    brand: 'Quantel',
    brandAr: 'كوانتيل',
    categorySlug: 'tablets',
    type: ProductType.Device,
    modelNumber: 'QPS-10-2024',
    deviceModelKey: 'quantel-pad-s',
    aliases: ['Pad S', 'QPS10', 'كوانتيل باد'],
    specifications: {
      Display: '10.1 inch IPS',
      'Operating System': 'Android 13',
      Storage: '128 GB',
      'Battery': '7000 mAh',
    },
  },
  {
    slug: 'apexbook-pro-15-battery',
    name: 'ApexBook Pro 15 Battery (ABP-15-BAT)',
    nameAr: 'بطارية حاسوب أبيكس بوك برو 15',
    brand: 'Apex',
    brandAr: 'أبيكس',
    categorySlug: 'laptop-spare-parts',
    type: ProductType.SparePart,
    partNumber: 'ABP-15-BAT',
    deviceModelKey: 'apexbook-pro-15',
    aliases: ['ABP battery', 'ApexBook battery', 'بطارية أبيكس'],
    specifications: {
      Capacity: '70 Wh',
      Voltage: '15.4 V',
      Compatibility: 'ApexBook Pro 15 only',
    },
  },
  {
    slug: 'apexbook-pro-15-lcd-assembly',
    name: 'ApexBook Pro 15 Display Assembly (ABP-15-LCD)',
    nameAr: 'شاشة حاسوب أبيكس بوك برو 15',
    brand: 'Apex',
    brandAr: 'أبيكس',
    categorySlug: 'laptop-spare-parts',
    type: ProductType.SparePart,
    partNumber: 'ABP-15-LCD',
    deviceModelKey: 'apexbook-pro-15',
    aliases: ['ABP screen', 'ApexBook LCD', 'شاشة أبيكس'],
    specifications: {
      Size: '15.6 inch',
      Resolution: '1920x1080',
      Type: 'IPS LCD assembly',
    },
  },
  {
    slug: 'novaphone-x12-battery',
    name: 'NovaPhone X12 Battery (NPX12-BAT)',
    nameAr: 'بطارية هاتف نوفا فون إكس 12',
    brand: 'Novatech',
    brandAr: 'نوفا تك',
    categorySlug: 'phone-spare-parts',
    type: ProductType.SparePart,
    partNumber: 'NPX12-BAT',
    deviceModelKey: 'novaphone-x12',
    aliases: ['X12 battery', 'NovaPhone battery', 'بطارية نوفا'],
    specifications: {
      Capacity: '5000 mAh',
      Voltage: '3.87 V',
    },
  },
  {
    slug: 'novaphone-x12-display',
    name: 'NovaPhone X12 Display Assembly (NPX12-LCD)',
    nameAr: 'شاشة هاتف نوفا فون إكس 12',
    brand: 'Novatech',
    brandAr: 'نوفا تك',
    categorySlug: 'phone-spare-parts',
    type: ProductType.SparePart,
    partNumber: 'NPX12-LCD',
    deviceModelKey: 'novaphone-x12',
    aliases: ['X12 screen', 'NovaPhone LCD', 'شاشة نوفا'],
    specifications: {
      Size: '6.7 inch',
      Type: 'AMOLED assembly',
    },
  },
  {
    slug: 'quantel-pad-s-65w-charger',
    name: 'Quantel Pad S 65W Fast Charger (QPS-CHG65)',
    nameAr: 'شاحن جهاز كوانتيل باد إس',
    brand: 'Quantel',
    brandAr: 'كوانتيل',
    categorySlug: 'tablet-accessories',
    type: ProductType.SparePart,
    partNumber: 'QPS-CHG65',
    deviceModelKey: 'quantel-pad-s',
    aliases: ['Pad S charger', 'QPS charger', 'شاحن كوانتيل'],
    specifications: {
      Output: '65W USB-C PD',
      Cable: '1.5 m included',
    },
  },
  ...generatedCatalogue.products,
  ...componentCatalogue.products,
  ...deviceIntelligenceCatalogue.products,
];

export const seedOffers = [
  {
    productSlug: 'apexbook-pro-15-laptop-i7-512gb',
    merchantSlug: 'apex-trading',
    price: 899,
    currency: 'USD',
    condition: OfferCondition.New,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
    quantity: 4,
    description: 'Brand new sealed unit with official warranty.',
    contactPhone: '+963 11 555 0101',
  },
  {
    productSlug: 'apexbook-pro-15-laptop-i7-512gb',
    merchantSlug: 'novatech-store',
    price: 845,
    currency: 'USD',
    condition: OfferCondition.Refurbished,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
    quantity: 2,
    description: 'Factory refurbished, 6-month warranty.',
  },
  {
    productSlug: 'apexbook-pro-15-laptop-i7-512gb',
    merchantSlug: 'quantel-parts',
    price: 790,
    currency: 'USD',
    condition: OfferCondition.Used,
    availability: AvailabilityStatus.Unavailable,
    status: OfferStatus.Active,
    description: 'Used unit, currently out of stock.',
  },
  {
    productSlug: 'apexbook-pro-15-laptop-i7-512gb',
    merchantSlug: 'suspended-gadgets',
    price: 720,
    currency: 'USD',
    condition: OfferCondition.Used,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
    description: 'Offer that must be hidden while merchant is suspended.',
  },
  {
    productSlug: 'apexbook-pro-15-laptop-i7-512gb',
    merchantSlug: 'sahara-mobile',
    price: 829,
    currency: 'USD',
    condition: OfferCondition.Refurbished,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
    quantity: 2,
    description: 'Refurbished unit with 6-month shop warranty.',
  },
  {
    productSlug: 'apexbook-pro-15-laptop-i7-512gb',
    merchantSlug: 'deepfix-workshop',
    price: 870,
    currency: 'USD',
    condition: OfferCondition.Used,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
    description: 'Used unit tested and certified by workshop technicians.',
  },
  {
    productSlug: 'novaphone-x12-256gb',
    merchantSlug: 'novatech-store',
    price: 429,
    currency: 'USD',
    condition: OfferCondition.New,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
    quantity: 10,
  },
  {
    productSlug: 'novaphone-x12-256gb',
    merchantSlug: 'apex-trading',
    price: 399,
    currency: 'USD',
    condition: OfferCondition.Refurbished,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
    quantity: 3,
  },
  {
    productSlug: 'quantel-pad-s-128gb',
    merchantSlug: 'quantel-parts',
    price: 249,
    currency: 'USD',
    condition: OfferCondition.New,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
    quantity: 6,
  },
  {
    productSlug: 'apexbook-pro-15-battery',
    merchantSlug: 'quantel-parts',
    price: 59,
    currency: 'USD',
    condition: OfferCondition.New,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
  },
  {
    productSlug: 'apexbook-pro-15-lcd-assembly',
    merchantSlug: 'quantel-parts',
    price: 189,
    currency: 'USD',
    condition: OfferCondition.New,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
  },
  {
    productSlug: 'apexbook-pro-15-lcd-assembly',
    merchantSlug: 'suspended-gadgets',
    price: 150,
    currency: 'USD',
    condition: OfferCondition.Used,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Inactive,
    description: 'Deactivated listing kept for demo purposes.',
  },
  {
    productSlug: 'novaphone-x12-battery',
    merchantSlug: 'novatech-store',
    price: 35,
    currency: 'USD',
    condition: OfferCondition.New,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
  },
  {
    productSlug: 'novaphone-x12-display',
    merchantSlug: 'quantel-parts',
    price: 129,
    currency: 'USD',
    condition: OfferCondition.Refurbished,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
  },
  {
    productSlug: 'quantel-pad-s-65w-charger',
    merchantSlug: 'quantel-parts',
    price: 29,
    currency: 'USD',
    condition: OfferCondition.New,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
  },
  ...generatedCatalogue.offers,
  ...componentCatalogue.offers,
  ...deviceIntelligenceCatalogue.offers,
];

export const seedCompatibilities = [
  {
    partSlug: 'apexbook-pro-15-battery',
    deviceModelKey: 'apexbook-pro-15',
    status: CompatibilityStatus.Confirmed,
    source: CompatibilitySource.Admin,
    notes:
      'Verified against Apex service documentation; part number ABP-15-BAT is listed for ABP-15-2024.',
  },
  {
    partSlug: 'apexbook-pro-15-lcd-assembly',
    deviceModelKey: 'apexbook-pro-15',
    status: CompatibilityStatus.Confirmed,
    source: CompatibilitySource.Merchant,
    merchantSlug: 'apex-trading',
    notes: 'Confirmed by authorized Apex dealer during intake inspection.',
  },
  {
    partSlug: 'novaphone-x12-battery',
    deviceModelKey: 'novaphone-x12',
    status: CompatibilityStatus.MerchantReported,
    source: CompatibilitySource.Merchant,
    merchantSlug: 'novatech-store',
    notes: 'Merchant reports fit for NPX12-256 units; awaiting admin verification.',
  },
  {
    partSlug: 'novaphone-x12-display',
    deviceModelKey: 'novaphone-x12',
    status: CompatibilityStatus.MerchantReported,
    source: CompatibilitySource.Merchant,
    merchantSlug: 'quantel-parts',
    notes: 'Reported compatible with NovaPhone X12; not yet verified.',
  },
  {
    partSlug: 'quantel-pad-s-65w-charger',
    deviceModelKey: 'quantel-pad-s',
    status: CompatibilityStatus.CommunityReported,
    source: CompatibilitySource.Import,
    notes: 'Community submission; charger spec matches QPS-10-2024 input rating.',
  },
  {
    partSlug: 'apexbook-pro-15-battery',
    deviceModelKey: 'apexbook-air-13',
    status: CompatibilityStatus.Unknown,
    source: CompatibilitySource.Import,
    notes:
      'Unverified cross-model fit claim; requires bench testing before listing.',
  },
  {
    partSlug: 'quantel-pad-s-65w-charger',
    deviceModelKey: 'quantel-pad-air-11',
    status: CompatibilityStatus.Unknown,
    source: CompatibilitySource.Import,
    notes:
      'Charger may support other Quantel pads but has not been confirmed.',
  },
  {
    partSlug: 'novaphone-x12-display',
    deviceModelKey: 'novaphone-x13',
    status: CompatibilityStatus.Unknown,
    source: CompatibilitySource.Import,
    notes: 'Similar form factor to X13 but panel revision differs; unverified.',
  },
  ...generatedCatalogue.compatibilities,
  ...deviceIntelligenceCatalogue.compatibilities,
];
