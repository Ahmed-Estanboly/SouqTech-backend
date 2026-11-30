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

export const SEED_PASSWORD = 'Password123!';
export const SEED_ADMIN_PASSWORD = 'Admin@12345';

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
  },
];

export const seedCategories = [
  {
    slug: 'laptops',
    name: 'Laptops',
    nameAr: 'حواسيب محمولة',
    productTypes: [ProductType.Device],
  },
  {
    slug: 'smartphones',
    name: 'Smartphones',
    nameAr: 'هواتف ذكية',
    productTypes: [ProductType.Device],
  },
  {
    slug: 'tablets',
    name: 'Tablets',
    nameAr: 'أجهزة لوحية',
    productTypes: [ProductType.Device],
  },
  {
    slug: 'laptop-spare-parts',
    name: 'Laptop Spare Parts',
    nameAr: 'قطع غيار الحواسيب المحمولة',
    parentSlug: 'laptops',
    productTypes: [ProductType.SparePart],
  },
  {
    slug: 'phone-spare-parts',
    name: 'Phone Spare Parts',
    nameAr: 'قطع غيار الهواتف',
    parentSlug: 'smartphones',
    productTypes: [ProductType.SparePart],
  },
  {
    slug: 'tablet-accessories',
    name: 'Tablet Accessories',
    nameAr: 'إكسسوارات الأجهزة اللوحية',
    parentSlug: 'tablets',
    productTypes: [ProductType.SparePart],
  },
];

export const seedDeviceModels = [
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
];

export const seedProducts = [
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
  ...generatedCatalogue.compatibilities,
];
