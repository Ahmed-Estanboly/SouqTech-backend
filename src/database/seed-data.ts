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
import { GEN_IMAGES } from './product-images.js';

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
  brand: string;
  brandAr: string;
  name: string;
  family: string;
  modelAr: string;
  modelNumber: string;
  partCode?: string;
  price: number;
  screen: string;
  storage: string;
  ram?: string;
  cpu?: string;
  camera?: string;
  batteryMah?: string;
  usbC?: boolean;
}

interface GenAccessory {
  slug: string;
  name: string;
  nameAr: string;
  brand: string;
  brandAr: string;
  partNumber: string;
  price: number;
  specs: GenSpecs;
  aliases: string[];
  // Device keys this accessory genuinely fits; undefined = every device in
  // the ecosystem (e.g. USB-C PD chargers and power banks).
  deviceKeys?: string[];
}

interface GenEcosystem {
  categorySlug: string;
  partsCategorySlug: string;
  deviceArPrefix: string;
  devices: GenDevice[];
  accessories: GenAccessory[];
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
  { key: 'acer-aspire-5-a515', brand: 'Acer', brandAr: 'آيسر', name: 'Acer Aspire 5 A515-58', family: 'Aspire', modelAr: 'آيسر أسباير 5', modelNumber: 'A515-58', partCode: 'A51558', price: 479, screen: '15.6 inch FHD IPS', storage: '512 GB NVMe SSD', ram: '16 GB DDR4', cpu: 'Intel Core i5-1335U', usbC: true },
  { key: 'acer-nitro-v-15', brand: 'Acer', brandAr: 'آيسر', name: 'Acer Nitro V 15 ANV15-51', family: 'Nitro', modelAr: 'آيسر نيترو V 15', modelNumber: 'ANV15-51', partCode: 'ANV1551', price: 799, screen: '15.6 inch FHD 144Hz', storage: '512 GB NVMe SSD', ram: '16 GB DDR5', cpu: 'Intel Core i5-13420H', usbC: true },
  { key: 'lenovo-ideapad-slim-3', brand: 'Lenovo', brandAr: 'لينوفو', name: 'Lenovo IdeaPad Slim 3 15IRH10', family: 'IdeaPad', modelAr: 'لينوفو أيدياباد سليم 3', modelNumber: '82XK000KUS', price: 429, screen: '15.6 inch FHD IPS', storage: '512 GB NVMe SSD', ram: '8 GB DDR4', cpu: 'Intel Core i5-1335U', usbC: true },
  { key: 'lenovo-loq-15', brand: 'Lenovo', brandAr: 'لينوفو', name: 'Lenovo LOQ 15IRH10', family: 'LOQ', modelAr: 'لينوفو LOQ 15', modelNumber: '83JC000KUS', price: 849, screen: '15.6 inch FHD 144Hz', storage: '512 GB NVMe SSD', ram: '16 GB DDR5', cpu: 'Intel Core i5-12450HX', usbC: true },
  { key: 'dell-inspiron-15-3530', brand: 'Dell', brandAr: 'ديل', name: 'Dell Inspiron 15 3530', family: 'Inspiron', modelAr: 'ديل إنسبيرون 15', modelNumber: '3530', price: 459, screen: '15.6 inch FHD', storage: '512 GB NVMe SSD', ram: '16 GB DDR4', cpu: 'Intel Core i5-1334U', usbC: true },
  { key: 'hp-pavilion-15-eg2', brand: 'HP', brandAr: 'إتش بي', name: 'HP Pavilion 15-eg2xxx', family: 'Pavilion', modelAr: 'إتش بي بافيليون 15', modelNumber: '15-eg2xxx', price: 499, screen: '15.6 inch FHD IPS', storage: '512 GB SSD', ram: '16 GB DDR4', cpu: 'Intel Core i5-1334U', usbC: true },
  { key: 'msi-katana-15', brand: 'MSI', brandAr: 'إم إس آي', name: 'MSI Katana 15 B13VE', family: 'Katana', modelAr: 'إم إس آي كاتانا 15', modelNumber: 'B13VE-009', price: 1099, screen: '15.6 inch FHD 144Hz', storage: '512 GB NVMe SSD', ram: '16 GB DDR5', cpu: 'Intel Core i7-13620H', usbC: true },
  { key: 'asus-vivobook-15', brand: 'ASUS', brandAr: 'أسوس', name: 'ASUS Vivobook 15 X1504', family: 'Vivobook', modelAr: 'أسوس فيفوبوك 15', modelNumber: 'X1504ZA', price: 449, screen: '15.6 inch FHD IPS', storage: '512 GB NVMe SSD', ram: '8 GB DDR4', cpu: 'Intel Core 7 150U', usbC: true },
  { key: 'samsung-galaxy-book4', brand: 'Samsung', brandAr: 'سامسونج', name: 'Samsung Galaxy Book4 NP750XFG', family: 'Galaxy Book', modelAr: 'سامسونج جالكسي بوك 4', modelNumber: 'NP750XFG-KA1US', price: 699, screen: '15.6 inch FHD AMOLED', storage: '512 GB NVMe SSD', ram: '16 GB LPDDR5X', cpu: 'Intel Core Ultra 5 125H', usbC: true },
];

const PHONE_DEVICES: GenDevice[] = [
  { key: 'samsung-galaxy-a15', brand: 'Samsung', brandAr: 'سامسونج', name: 'Samsung Galaxy A15 4G', family: 'Galaxy A', modelAr: 'سامسونج جالكسي A15', modelNumber: 'SM-A155F', partCode: 'A155F', price: 199, screen: '6.5 inch Super AMOLED 90Hz', storage: '128 GB', ram: '6 GB', camera: '50 MP', usbC: true },
  { key: 'samsung-galaxy-a35', brand: 'Samsung', brandAr: 'سامسونج', name: 'Samsung Galaxy A35 5G', family: 'Galaxy A', modelAr: 'سامسونج جالكسي A35', modelNumber: 'SM-A356E', partCode: 'A356E', price: 349, screen: '6.6 inch Super AMOLED 120Hz', storage: '128 GB', ram: '8 GB', camera: '50 MP + 8 MP ultrawide', usbC: true },
  { key: 'samsung-galaxy-a55', brand: 'Samsung', brandAr: 'سامسونج', name: 'Samsung Galaxy A55 5G', family: 'Galaxy A', modelAr: 'سامسونج جالكسي A55', modelNumber: 'SM-A556E', partCode: 'A556E', price: 449, screen: '6.6 inch Super AMOLED 120Hz', storage: '256 GB', ram: '12 GB', camera: '50 MP + 12 MP ultrawide', usbC: true },
  { key: 'xiaomi-redmi-note-12', brand: 'Xiaomi', brandAr: 'شاومي', name: 'Xiaomi Redmi Note 12', family: 'Redmi Note', modelAr: 'شاومي ريدمي نوت 12', modelNumber: '23129RAA4G', partCode: 'RN12', price: 229, screen: '6.67 inch AMOLED 120Hz', storage: '256 GB', ram: '8 GB', camera: '48 MP', usbC: true },
  { key: 'xiaomi-redmi-note-13-pro', brand: 'Xiaomi', brandAr: 'شاومي', name: 'Xiaomi Redmi Note 13 Pro', family: 'Redmi Note', modelAr: 'شاومي ريدمي نوت 13 برو', modelNumber: '2312DRAABC', partCode: 'RN13P', price: 299, screen: '6.67 inch AMOLED 120Hz', storage: '256 GB', ram: '8 GB', camera: '200 MP', usbC: true },
  { key: 'realme-note-50', brand: 'realme', brandAr: 'ريلمي', name: 'realme Note 50', family: 'Note', modelAr: 'ريلمي نوت 50', modelNumber: 'RMX3834', partCode: 'RMX3834', price: 179, screen: '6.74 inch LCD 90Hz', storage: '128 GB', ram: '4 GB', camera: '13 MP', usbC: true },
  { key: 'google-pixel-7a', brand: 'Google', brandAr: 'جوجل', name: 'Google Pixel 7a', family: 'Pixel a', modelAr: 'جوجل بكسل 7a', modelNumber: 'GVU6C', partCode: 'GVU6C', price: 349, screen: '6.1 inch OLED 90Hz', storage: '128 GB', ram: '8 GB', camera: '64 MP', usbC: true },
  { key: 'apple-iphone-13', brand: 'Apple', brandAr: 'آبل', name: 'Apple iPhone 13', family: 'iPhone', modelAr: 'آيفون 13', modelNumber: 'A2633', partCode: 'IP13', price: 429, screen: '6.1 inch Super Retina XDR', storage: '128 GB', ram: '4 GB', camera: '12 MP dual', usbC: true },
  { key: 'apple-iphone-15', brand: 'Apple', brandAr: 'آبل', name: 'Apple iPhone 15', family: 'iPhone', modelAr: 'آيفون 15', modelNumber: 'A2846', partCode: 'IP15', price: 599, screen: '6.1 inch Super Retina XDR', storage: '128 GB', ram: '6 GB', camera: '48 MP dual', usbC: true },
];

const TABLET_DEVICES: GenDevice[] = [
  { key: 'samsung-galaxy-tab-a9', brand: 'Samsung', brandAr: 'سامسونج', name: 'Samsung Galaxy Tab A9', family: 'Galaxy Tab A', modelAr: 'سامسونج جالكسي تاب A9', modelNumber: 'SM-X110', partCode: 'X110', price: 199, screen: '8.7 inch TFT LCD', storage: '64 GB', batteryMah: '5100 mAh', usbC: true },
  { key: 'samsung-galaxy-tab-a11', brand: 'Samsung', brandAr: 'سامسونج', name: 'Samsung Galaxy Tab A11', family: 'Galaxy Tab A', modelAr: 'سامسونج جالكسي تاب A11', modelNumber: 'SM-X135', partCode: 'X135', price: 219, screen: '8.7 inch TFT LCD 90Hz', storage: '64 GB', batteryMah: '7040 mAh', usbC: true },
  { key: 'samsung-galaxy-tab-s9-fe', brand: 'Samsung', brandAr: 'سامسونج', name: 'Samsung Galaxy Tab S9 FE', family: 'Galaxy Tab S', modelAr: 'سامسونج جالكسي تاب S9 FE', modelNumber: 'SM-X510', partCode: 'X510', price: 449, screen: '10.9 inch LCD 90Hz', storage: '128 GB', batteryMah: '8000 mAh', usbC: true },
  { key: 'lenovo-tab-m10-plus-3', brand: 'Lenovo', brandAr: 'لينوفو', name: 'Lenovo Tab M10 Plus 3rd Gen', family: 'Tab M', modelAr: 'لينوفو تابلت M10 بلس', modelNumber: 'TB-128XU', partCode: 'TB128', price: 169, screen: '10.61 inch FHD IPS', storage: '64 GB', batteryMah: '7700 mAh', usbC: true },
  { key: 'lenovo-tab-m11', brand: 'Lenovo', brandAr: 'لينوفو', name: 'Lenovo Tab M11', family: 'Tab M', modelAr: 'لينوفو تابلت M11', modelNumber: 'TB-128FU', partCode: 'TB128F', price: 149, screen: '10.95 inch FHD IPS', storage: '64 GB', batteryMah: '7040 mAh', usbC: true },
  { key: 'xiaomi-redmi-pad-se', brand: 'Xiaomi', brandAr: 'شاومي', name: 'Xiaomi Redmi Pad SE', family: 'Redmi Pad', modelAr: 'شاومي ريدمي باد SE', modelNumber: '23113RP34G', partCode: 'RPS4G', price: 189, screen: '11 inch LCD 90Hz', storage: '128 GB', batteryMah: '8000 mAh', usbC: true },
  { key: 'xiaomi-pad-6', brand: 'Xiaomi', brandAr: 'شاومي', name: 'Xiaomi Pad 6', family: 'Xiaomi Pad', modelAr: 'شاومي باد 6', modelNumber: '23043RP34C', partCode: 'XP6', price: 329, screen: '11 inch LCD 144Hz', storage: '128 GB', batteryMah: '8840 mAh', usbC: true },
  { key: 'apple-ipad-10', brand: 'Apple', brandAr: 'آبل', name: 'Apple iPad 10th Gen', family: 'iPad', modelAr: 'آيباد الجيل العاشر', modelNumber: 'A2696', partCode: 'IPAD10', price: 449, screen: '10.9 inch Liquid Retina', storage: '64 GB', batteryMah: '28.65 Wh', usbC: true },
  { key: 'oneplus-pad', brand: 'OnePlus', brandAr: 'ون بلس', name: 'OnePlus Pad', family: 'Pad', modelAr: 'ون بلس باد', modelNumber: 'OPD2201', partCode: 'OPD2201', price: 479, screen: '11.61 inch LCD 120Hz', storage: '128 GB', batteryMah: '9510 mAh', usbC: true },
];

const GEN_ECOSYSTEMS: GenEcosystem[] = [
  {
    categorySlug: 'laptops',
    partsCategorySlug: 'laptop-spare-parts',
    deviceArPrefix: 'حاسوب محمول',
    devices: LAPTOP_DEVICES,
    deviceSpecs: laptopDeviceSpecs,
    secondOfferMerchant: 'apex-trading',
    compatMerchant: 'deepfix-workshop',
    accessories: [
      { slug: 'ugreen-7in1-usb-c-hub', name: 'UGREEN 7-in-1 USB-C Hub (100W PD)', nameAr: 'موزع يو غرين USB-C سبعة في واحد', brand: 'UGREEN', brandAr: 'يو غرين', partNumber: 'UGREEN-HUB7', price: 49, specs: { Ports: 'HDMI 4K, 3x USB 3.0, SD/microSD, 100W PD passthrough', Compatibility: 'Any laptop or tablet with USB-C' }, aliases: ['USB-C hub', 'UGREEN hub', 'multiport adapter'], deviceKeys: undefined },
      { slug: 'anker-535-usb-c-hub', name: 'Anker 535 USB-C Hub (8-in-1, 100W)', nameAr: 'موزع أنكير USB-C ثمانية في واحد', brand: 'Anker', brandAr: 'أنكير', partNumber: 'A8383', price: 65, specs: { Ports: 'USB-C data, 2x USB-A, HDMI 4K, SD/microSD, 100W PD', Compatibility: 'USB-C laptops, tablets, and phones' }, aliases: ['Anker hub', 'USB-C multiport', '8-in-1 hub'], deviceKeys: undefined },
      { slug: 'ugreen-nexode-65w', name: 'UGREEN Nexode 65W GaN Charger', nameAr: 'شاحن يو غرين نيكسود 65W', brand: 'UGREEN', brandAr: 'يو غرين', partNumber: 'NEXODE-65W', price: 33, specs: { Output: '65W USB-C PD GaN', Compatibility: 'USB-C PD laptops and tablets' }, aliases: ['65W GaN charger', 'UGREEN charger', 'Nexode charger'] },
      { slug: 'sabrent-usb-c-hub', name: 'Sabrent 4-in-1 USB-C Hub', nameAr: 'موزع سابرنت USB-C أربعة في واحد', brand: 'Sabrent', brandAr: 'سابرنت', partNumber: 'HB-U3P', price: 29, specs: { Ports: 'HDMI 4K, USB-A 3.0 x2, USB-C data', Compatibility: 'USB-C laptops and tablets' }, aliases: ['Sabrent hub', 'USB-C hub 4-in-1'], deviceKeys: undefined },
    ],
  },
  {
    categorySlug: 'smartphones',
    partsCategorySlug: 'phone-spare-parts',
    deviceArPrefix: 'هاتف',
    devices: PHONE_DEVICES,
    deviceSpecs: phoneDeviceSpecs,
    secondOfferMerchant: 'novatech-store',
    compatMerchant: 'novatech-store',
    accessories: [
      { slug: 'anker-523-power-bank', name: 'Anker 523 Power Bank (10000mAh, 30W)', nameAr: 'بنك طاقة أنكير 523', brand: 'Anker', brandAr: 'أنكير', partNumber: 'A1289', price: 36, specs: { Capacity: '10000 mAh', Output: '30W USB-C PD', Compatibility: 'All USB-C phones and tablets' }, aliases: ['power bank', 'Anker 523', 'شاحن متنقل'], deviceKeys: undefined },
      { slug: 'baseus-65w-gan', name: 'Baseus 65W GaN Charger (2-Port)', nameAr: 'شاحن بيسوس 65W', brand: 'Baseus', brandAr: 'بيسوس', partNumber: 'BS-GAN65', price: 33, specs: { Output: '65W USB-C PD GaN, 2 ports', Compatibility: 'USB-C PD phones and tablets' }, aliases: ['Baseus charger', '65W GaN', 'شاحن سريع'] },
      { slug: 'ugreen-usb-c-cable-100w', name: 'UGREEN USB-C to USB-C Cable 100W 2-Pack', nameAr: 'كيبل يو غرين USB-C 100W', brand: 'UGREEN', brandAr: 'يو غرين', partNumber: 'UGREEN-C100', price: 15, specs: { Length: '1 m x2', Rating: '100W PD, 480Mbps', Compatibility: 'All USB-C devices' }, aliases: ['USB-C cable', 'Type-C cable', 'شاحن كيبل'], deviceKeys: undefined },
      { slug: 'spigen-liquid-air-iphone-15', name: 'Spigen Liquid Air Case for iPhone 15', nameAr: 'غطاء سبيجن آيفون 15', brand: 'Spigen', brandAr: 'سبيجن', partNumber: 'ACS03734', price: 15, specs: { Material: 'Polycarbonate + TPU', Compatibility: 'Apple iPhone 15 only' }, aliases: ['iPhone 15 case', 'Spigen case'], deviceKeys: ['apple-iphone-15'] },
      { slug: 'spigen-glasstrip-iphone-13', name: 'Spigen Glasstrt Tempered Glass for iPhone 13', nameAr: 'زجاج سبيجن آيفون 13', brand: 'Spigen', brandAr: 'سبيجن', partNumber: 'AGL11088', price: 12, specs: { Type: '9H tempered glass', Compatibility: 'Apple iPhone 13 only' }, aliases: ['iPhone 13 screen protector', ' tempered glass'], deviceKeys: ['apple-iphone-13'] },
      { slug: 'anker-nano-30w', name: 'Anker Nano Charger 30W (A2347)', nameAr: 'شاحن أنكير نانو 30W', brand: 'Anker', brandAr: 'أنكير', partNumber: 'A2347', price: 25, specs: { Output: '30W USB-C PD', Compatibility: 'USB-C PD phones' }, aliases: ['Anker 30W', 'nano charger', 'شاحن 30W'] },
    ],
  },
  {
    categorySlug: 'tablets',
    partsCategorySlug: 'tablet-accessories',
    deviceArPrefix: 'جهاز لوحي',
    devices: TABLET_DEVICES,
    deviceSpecs: tabletDeviceSpecs,
    secondOfferMerchant: 'apex-trading',
    compatMerchant: 'quantel-parts',
    accessories: [
      { slug: 'anker-325-power-bank', name: 'Anker 325 Power Bank (10000mAh, 22.5W)', nameAr: 'بنك طاقة أنكير 325', brand: 'Anker', brandAr: 'أنكير', partNumber: 'A1283', price: 36, specs: { Capacity: '10000 mAh', Output: '22.5W USB-C PD', Compatibility: 'USB-C tablets and phones' }, aliases: ['power bank', 'Anker 325', 'شاحن متنقل'], deviceKeys: undefined },
      { slug: 'fintie-keyboard-tab-m10', name: 'Fintie Keyboard Case for Lenovo Tab M10 Plus', nameAr: 'لوحة مفاتيح فينتي لتابلت M10', brand: 'Fintie', brandAr: 'فينتي', partNumber: 'FIN-M10-KB', price: 39, specs: { Type: 'Detachable Bluetooth keyboard + case', Compatibility: 'Lenovo Tab M10 Plus 3rd Gen only' }, aliases: ['keyboard case', 'Tab M10 keyboard'], deviceKeys: ['lenovo-tab-m10-plus-3'] },
      { slug: 'spigen-strap-pro-ipad-10', name: 'Spigen Strap Pro Case for iPad 10th Gen', nameAr: 'غطاء سبيجن آيباد الجيل العاشر', brand: 'Spigen', brandAr: 'سبيجن', partNumber: 'AGD03515', price: 20, specs: { Type: 'Rugged dual-layer case', Compatibility: 'Apple iPad 10th Gen (A2696) only' }, aliases: ['iPad case', 'Spigen iPad'], deviceKeys: ['apple-ipad-10'] },
      { slug: 'ugreen-nexode-45w', name: 'UGREEN Nexode 45W GaN Charger', nameAr: 'شاحن يو غرين نيكسود 45W', brand: 'UGREEN', brandAr: 'يو غرين', partNumber: 'NEXODE-45W', price: 29, specs: { Output: '45W USB-C PD GaN', Compatibility: 'USB-C tablets and phones' }, aliases: ['45W GaN charger', 'UGREEN 45W', 'شاحن سريع'] },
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
  images?: string[];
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
  deviceModelKey?: string;
  aliases: string[];
  specifications: GenSpecs;
  images?: string[];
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
    const deviceKeys = new Set(eco.devices.map((d) => d.key));
    for (const d of eco.devices) {
      const specs = eco.deviceSpecs(d);
      deviceModels.push({
        key: d.key,
        brand: d.brand,
        brandAr: d.brandAr,
        family: d.family,
        model: d.name,
        modelAr: d.modelAr,
        modelNumber: d.modelNumber,
        aliases: [d.modelNumber, d.name, d.modelAr],
        categorySlug: eco.categorySlug,
        specifications: specs,
        images: GEN_IMAGES[d.key],
      });
      products.push({
        slug: d.key,
        name: d.name,
        nameAr: `${eco.deviceArPrefix} ${d.modelAr}`,
        brand: d.brand,
        brandAr: d.brandAr,
        categorySlug: eco.categorySlug,
        type: ProductType.Device,
        modelNumber: d.modelNumber,
        deviceModelKey: d.key,
        aliases: [d.modelNumber, d.name, d.modelAr],
        specifications: specs,
        images: GEN_IMAGES[d.key],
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
    }

    // Shared real-brand accessories: one product each, linked to every device
    // they genuinely fit via compatibility records.
    const accessoryStatuses: CompatibilityStatus[] = [
      CompatibilityStatus.CommunityReported,
      CompatibilityStatus.MerchantReported,
      CompatibilityStatus.CommunityReported,
    ];
    for (const acc of eco.accessories) {
      products.push({
        slug: acc.slug,
        name: acc.name,
        nameAr: acc.nameAr,
        brand: acc.brand,
        brandAr: acc.brandAr,
        categorySlug: eco.partsCategorySlug,
        type: ProductType.SparePart,
        partNumber: acc.partNumber,
        aliases: acc.aliases,
        specifications: { ...acc.specs, Category: eco.partsCategorySlug },
        images: GEN_IMAGES[acc.slug],
      });
      const ah = hash32(acc.slug);
      offers.push(
        {
          productSlug: acc.slug,
          merchantSlug: 'quantel-parts',
          price: acc.price,
          currency: 'USD',
          condition: OfferCondition.New,
          availability: AvailabilityStatus.Available,
          status: OfferStatus.Active,
        },
        {
          productSlug: acc.slug,
          merchantSlug: eco.secondOfferMerchant,
          price: Math.round(acc.price * 0.9),
          currency: 'USD',
          condition: OfferCondition.Refurbished,
          availability: ah % 5 === 0 ? AvailabilityStatus.Unavailable : AvailabilityStatus.Available,
          status: OfferStatus.Active,
        },
      );

      const fits = acc.deviceKeys ?? [...deviceKeys];
      fits.forEach((key, i) => {
        const narrowFit = acc.deviceKeys !== undefined;
        compatibilities.push({
          partSlug: acc.slug,
          deviceModelKey: key,
          status: narrowFit
            ? CompatibilityStatus.Confirmed
            : accessoryStatuses[i % accessoryStatuses.length],
          source: narrowFit ? CompatibilitySource.Admin : CompatibilitySource.Import,
          merchantSlug: narrowFit ? undefined : eco.compatMerchant,
          notes: narrowFit
            ? `Manufacturer-confirmed fit for ${key.replace(/-/g, ' ')}.`
            : `USB-C accessory verified by ${eco.compatMerchant} on this model.`,
        });
      });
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
  // Processors — Intel & AMD
  { slug: 'intel-core-i5-14400f', name: 'Intel Core i5-14400F Processor', nameAr: 'معالج إنتل كور i5-14400F', brand: 'Intel', brandAr: 'إنتل', categorySlug: 'processors', modelNumber: 'BX8071514400F', catalogCode: 'CPU-INTEL-14400F', released: 2024, price: 219, summary: 'Efficient 10-core LGA1700 CPU; the F-series skips iGPU for value.', specs: { Socket: 'LGA1700', Cores: '10 (6P+4E)', Threads: '16', 'Base Clock': '2.5 GHz', 'Boost Clock': '4.7 GHz', TDP: '65 W', 'Integrated Graphics': 'None (F-series)' }, aliases: ['14400F', 'i5-14400F', 'BX8071514400F'] },
  { slug: 'intel-core-i7-14700k', name: 'Intel Core i7-14700K Processor', nameAr: 'معالج إنتل كور i7-14700K', brand: 'Intel', brandAr: 'إنتل', categorySlug: 'processors', modelNumber: 'BX8071514700K', catalogCode: 'CPU-INTEL-14700K', released: 2023, price: 389, summary: 'Enthusiast-grade CPU with strong multi-thread performance.', specs: { Socket: 'LGA1700', Cores: '20 (8P+12E)', Threads: '28', 'Base Clock': '3.4 GHz', 'Boost Clock': '5.6 GHz', TDP: '125 W', 'Integrated Graphics': 'Intel UHD 770' }, aliases: ['14700K', 'i7-14700K', 'BX8071514700K'] },
  { slug: 'intel-core-i9-14900k', name: 'Intel Core i9-14900K Processor', nameAr: 'معالج إنتل كور i9-14900K', brand: 'Intel', brandAr: 'إنتل', categorySlug: 'processors', modelNumber: 'BX8071514900K', catalogCode: 'CPU-INTEL-14900K', released: 2023, price: 589, summary: 'Flagship desktop CPU for gaming and content creation.', specs: { Socket: 'LGA1700', Cores: '24 (8P+16E)', Threads: '32', 'Base Clock': '3.2 GHz', 'Boost Clock': '6.0 GHz', TDP: '125 W', 'Integrated Graphics': 'Intel UHD 770' }, aliases: ['14900K', 'i9-14900K', 'BX8071514900K'] },
  { slug: 'amd-ryzen-5-7600x', name: 'AMD Ryzen 5 7600X Processor', nameAr: 'معالج إيه إم دي رايزن 5 7600X', brand: 'AMD', brandAr: 'إيه إم دي', categorySlug: 'processors', modelNumber: '100-100000593BOX', catalogCode: 'CPU-AMD-7600X', released: 2022, price: 229, summary: '6-core AM5 CPU; great 1080p gaming value on DDR5.', specs: { Socket: 'AM5', Cores: '6', Threads: '12', 'Base Clock': '4.7 GHz', 'Boost Clock': '5.3 GHz', TDP: '105 W', 'Integrated Graphics': 'AMD Radeon (2 CU)' }, aliases: ['7600X', 'Ryzen 5 7600X', '100-100000593BOX'] },
  { slug: 'amd-ryzen-7-7800x3d', name: 'AMD Ryzen 7 7800X3D Processor', nameAr: 'معالج إيه إم دي رايزن 7 7800X3D', brand: 'AMD', brandAr: 'إيه إم دي', categorySlug: 'processors', modelNumber: '100-100000910WOF', catalogCode: 'CPU-AMD-7800X3D', released: 2023, price: 449, summary: '3D V-Cache gaming king; the fastest gaming CPU available.', specs: { Socket: 'AM5', Cores: '8', Threads: '16', 'Base Clock': '4.2 GHz', 'Boost Clock': '5.0 GHz', TDP: '120 W', 'Integrated Graphics': 'AMD Radeon (2 CU)' }, aliases: ['7800X3D', 'Ryzen 7 7800X3D'] },
  { slug: 'amd-ryzen-9-7950x', name: 'AMD Ryzen 9 7950X Processor', nameAr: 'معالج إيه إم دي رايزن 9 7950X', brand: 'AMD', brandAr: 'إيه إم دي', categorySlug: 'processors', modelNumber: '100-100000590WOF', catalogCode: 'CPU-AMD-7950X', released: 2022, price: 549, summary: '16-core flagship for rendering, streaming, and productivity.', specs: { Socket: 'AM5', Cores: '16', Threads: '32', 'Base Clock': '4.5 GHz', 'Boost Clock': '5.7 GHz', TDP: '170 W', 'Integrated Graphics': 'AMD Radeon (2 CU)' }, aliases: ['7950X', 'Ryzen 9 7950X'] },
  // Graphics cards — NVIDIA, AMD, Intel Arc
  { slug: 'nvidia-rtx-4060-8gb', name: 'NVIDIA GeForce RTX 4060 8GB', nameAr: 'كرت شاشة إنفيديا RTX 4060', brand: 'NVIDIA', brandAr: 'إنفيديا', categorySlug: 'graphics-cards', modelNumber: '900-1G136-2500-000', catalogCode: 'GPU-NV-4060', released: 2023, price: 299, summary: 'Entry RTX card with DLSS 3 frame generation for 1080p/1440p.', specs: { 'GPU Chipset': 'AD107', VRAM: '8 GB GDDR6', 'Memory Bus': '128-bit', TDP: '115 W', Outputs: '3x DisplayPort 1.4a, 1x HDMI 2.1a' }, aliases: ['RTX 4060', '4060', '900-1G136'] },
  { slug: 'nvidia-rtx-4070-super', name: 'NVIDIA GeForce RTX 4070 Super 12GB', nameAr: 'كرت شاشة إنفيديا RTX 4070 Super', brand: 'NVIDIA', brandAr: 'إنفيديا', categorySlug: 'graphics-cards', modelNumber: '900-1G143-2530-000', catalogCode: 'GPU-NV-4070S', released: 2024, price: 599, summary: 'High-end GPU for 1440p ultrawide gaming at max settings.', specs: { 'GPU Chipset': 'AD104', VRAM: '12 GB GDDR6X', 'Memory Bus': '192-bit', TDP: '220 W', Outputs: '3x DisplayPort 1.4a, 1x HDMI 2.1a' }, aliases: ['RTX 4070 Super', '4070 Super'] },
  { slug: 'nvidia-rtx-4080-super', name: 'NVIDIA GeForce RTX 4080 Super 16GB', nameAr: 'كرت شاشة إنفيديا RTX 4080 Super', brand: 'NVIDIA', brandAr: 'إنفيديا', categorySlug: 'graphics-cards', modelNumber: '900-1G133-2530-000', catalogCode: 'GPU-NV-4080S', released: 2024, price: 999, summary: '4K gaming powerhouse with DLSS 3 frame generation.', specs: { 'GPU Chipset': 'AD103', VRAM: '16 GB GDDR6X', 'Memory Bus': '256-bit', TDP: '320 W', Outputs: '3x DisplayPort 1.4a, 1x HDMI 2.1a' }, aliases: ['RTX 4080 Super', '4080 Super'] },
  { slug: 'amd-radeon-rx-7600', name: 'AMD Radeon RX 7600 8GB', nameAr: 'كرت شاشة إيه إم دي RX 7600', brand: 'AMD', brandAr: 'إيه إم دي', categorySlug: 'graphics-cards', modelNumber: '113-2E3930HS', catalogCode: 'GPU-AMD-RX7600', released: 2023, price: 269, summary: 'Budget RDNA 3 card for smooth 1080p gaming.', specs: { 'GPU Chipset': 'Navi 33', VRAM: '8 GB GDDR6', 'Memory Bus': '128-bit', TDP: '165 W', Outputs: '2x DisplayPort 2.1, 2x HDMI 2.1' }, aliases: ['RX 7600', 'Radeon 7600'] },
  { slug: 'amd-radeon-rx-7800-xt', name: 'AMD Radeon RX 7800 XT 16GB', nameAr: 'كرت شاشة إيه أم دي RX 7800 XT', brand: 'AMD', brandAr: 'إيه أم دي', categorySlug: 'graphics-cards', modelNumber: '113-2E3422SA', catalogCode: 'GPU-AMD-RX7800XT', released: 2023, price: 499, summary: 'Strong 1440p raster performance; great price per frame.', specs: { 'GPU Chipset': 'Navi 32', VRAM: '16 GB GDDR6', 'Memory Bus': '256-bit', TDP: '263 W', Outputs: '2x DisplayPort 2.1, 2x HDMI 2.1' }, aliases: ['RX 7800 XT', 'Radeon 7800 XT'] },
  { slug: 'intel-arc-b580', name: 'Intel Arc B580 12GB', nameAr: 'كرت شاشة إنتل آر ك B580', brand: 'Intel', brandAr: 'إنتل', categorySlug: 'graphics-cards', modelNumber: 'AIB-B580-12G', catalogCode: 'GPU-INTEL-B580', released: 2024, price: 249, summary: 'Budget Battlemage GPU with excellent 1080p and entry 1440p value.', specs: { 'GPU Chipset': 'BMG-G21', VRAM: '12 GB GDDR6', 'Memory Bus': '192-bit', TDP: '190 W', Outputs: '3x DisplayPort 2.0, 1x HDMI 2.1' }, aliases: ['Arc B580', 'B580', 'Intel B580'] },
  // Memory — Kingston, Crucial, Corsair, G.Skill
  { slug: 'kingston-fury-beast-ddr5-32gb-6000', name: 'Kingston Fury Beast DDR5 32GB 6000MHz Kit', nameAr: 'ذاكرة كينغستون فيور DDR5 بسعة 32GB', brand: 'Kingston', brandAr: 'كينغستون', categorySlug: 'memory', modelNumber: 'KF560C36BBEK2-32', catalogCode: 'RAM-KING-32G', released: 2024, price: 89, summary: 'Dual-channel DDR5 kit ideal for modern AM5 and LGA1700 builds.', specs: { Capacity: '32 GB (2x16 GB)', Type: 'DDR5', Speed: '6000 MT/s', 'CAS Latency': '36', Voltage: '1.35 V', 'Form Factor': 'DIMM' }, aliases: ['KF560C36', 'DDR5 32GB', '32GB DDR5'] },
  { slug: 'crucial-ddr5-16gb-5600', name: 'Crucial DDR5 16GB 5600MHz', nameAr: 'ذاكرة كروشيال DDR5 بسعة 16GB', brand: 'Crucial', brandAr: 'كروشيال', categorySlug: 'memory', modelNumber: 'CT16G56C46U5', catalogCode: 'RAM-CRU-16G', released: 2024, price: 45, summary: 'Affordable single-stick DDR5 for basic upgrades.', specs: { Capacity: '16 GB (1x16 GB)', Type: 'DDR5', Speed: '5600 MT/s', 'CAS Latency': '46', Voltage: '1.1 V', 'Form Factor': 'DIMM' }, aliases: ['CT16G56C46U5', 'DDR5 16GB', '16GB DDR5'] },
  { slug: 'corsair-vengeance-ddr5-32gb-6000', name: 'Corsair Vengeance DDR5 32GB 6000MHz Kit', nameAr: 'ذاكرة كورسير فينجيانس DDR5 32GB', brand: 'Corsair', brandAr: 'كورسير', categorySlug: 'memory', modelNumber: 'CMK32GX5M2E6000Z36', catalogCode: 'RAM-COR-32G', released: 2023, price: 99, summary: 'Performance DDR5 kit with low-profile heat spreader.', specs: { Capacity: '32 GB (2x16 GB)', Type: 'DDR5', Speed: '6000 MT/s', 'CAS Latency': '36', Voltage: '1.35 V', 'Form Factor': 'DIMM' }, aliases: ['CMK32GX5M2E6000Z36', 'Vengeance DDR5', 'DDR5 32GB'] },
  { slug: 'gskill-trident-z5-ddr5-32gb-6400', name: 'G.Skill Trident Z5 DDR5 32GB 6400MHz Kit', nameAr: 'ذاكرة جي سكيل تريدنت Z5 DDR5 32GB', brand: 'G.Skill', brandAr: 'جي سكيل', categorySlug: 'memory', modelNumber: 'F5-6400J3239F32GX2-TZ5NR', catalogCode: 'RAM-GSK-32G', released: 2024, price: 119, summary: 'High-speed RGB kit for enthusiasts and overclockers.', specs: { Capacity: '32 GB (2x16 GB)', Type: 'DDR5', Speed: '6400 MT/s', 'CAS Latency': '32', Voltage: '1.4 V', 'Form Factor': 'DIMM' }, aliases: ['Trident Z5', 'F5-6400J32', 'DDR5 6400'] },
  { slug: 'kingston-fury-beast-ddr4-32gb-3200', name: 'Kingston Fury Beast DDR4 32GB 3200MHz Kit', nameAr: 'ذاكرة كينغستون فيور DDR4 32GB', brand: 'Kingston', brandAr: 'كينغستون', categorySlug: 'memory', modelNumber: 'KF432C16BBK2-32', catalogCode: 'RAM-KING-32G4', released: 2021, price: 62, summary: 'Reliable DDR4 kit for older platforms and budget builds.', specs: { Capacity: '32 GB (2x16 GB)', Type: 'DDR4', Speed: '3200 MT/s', 'CAS Latency': '16', Voltage: '1.35 V', 'Form Factor': 'DIMM' }, aliases: ['KF432C16', 'DDR4 32GB', '32GB DDR4'] },
  { slug: 'crucial-ddr4-16gb-3200', name: 'Crucial DDR4 16GB 3200MHz Kit', nameAr: 'ذاكرة كروشيال DDR4 16GB', brand: 'Crucial', brandAr: 'كروشيال', categorySlug: 'memory', modelNumber: 'CT16G4DFRA32A', catalogCode: 'RAM-CRU-16G4', released: 2020, price: 35, summary: 'Budget 2x8GB DDR4 kit for older motherboards.', specs: { Capacity: '16 GB (2x8 GB)', Type: 'DDR4', Speed: '3200 MT/s', 'CAS Latency': '22', Voltage: '1.2 V', 'Form Factor': 'DIMM' }, aliases: ['CT16G4DFRA32A', 'DDR4 16GB', '16GB DDR4'] },
  // Storage — Samsung, WD, Crucial, Seagate
  { slug: 'samsung-990-evo-plus-1tb', name: 'Samsung 990 EVO Plus 1TB NVMe SSD', nameAr: 'قرص سامسونج 990 EVO Plus بسعة 1TB', brand: 'Samsung', brandAr: 'سامسونج', categorySlug: 'storage', modelNumber: 'MZ-V9S1T0B/AM', catalogCode: 'STG-SAM-990E1T', released: 2024, price: 79, summary: 'Fast PCIe 4.0 NVMe drive for OS and game libraries.', specs: { Capacity: '1 TB', Interface: 'PCIe 4.0 NVMe', 'Form Factor': 'M.2 2280', 'Read Speed': '7250 MB/s', 'Write Speed': '6300 MB/s', NAND: 'V-NAND TLC' }, aliases: ['990 EVO Plus', 'MZ-V9S1T0B', 'NVMe 1TB'] },
  { slug: 'samsung-990-evo-plus-2tb', name: 'Samsung 990 EVO Plus 2TB NVMe SSD', nameAr: 'قرص سامسونج 990 EVO Plus بسعة 2TB', brand: 'Samsung', brandAr: 'سامسونج', categorySlug: 'storage', modelNumber: 'MZ-V9S2T0B/AM', catalogCode: 'STG-SAM-990E2T', released: 2024, price: 129, summary: 'High-capacity Gen4 drive for large media and work files.', specs: { Capacity: '2 TB', Interface: 'PCIe 4.0 NVMe', 'Form Factor': 'M.2 2280', 'Read Speed': '7250 MB/s', 'Write Speed': '6300 MB/s', NAND: 'V-NAND TLC' }, aliases: ['990 EVO Plus 2TB', 'MZ-V9S2T0B', 'NVMe 2TB'] },
  { slug: 'wd-black-sn770-1tb', name: 'WD Black SN770 1TB NVMe SSD', nameAr: 'قرص ويسترن ديجيتال SN770 بسعة 1TB', brand: 'Western Digital', brandAr: 'ويسترن ديجيتال', categorySlug: 'storage', modelNumber: 'WDS100T3X0E', catalogCode: 'STG-WD-SN770', released: 2022, price: 69, summary: 'Reliable Gen4 NVMe drive with strong sustained writes.', specs: { Capacity: '1 TB', Interface: 'PCIe 4.0 NVMe', 'Form Factor': 'M.2 2280', 'Read Speed': '5150 MB/s', 'Write Speed': '4900 MB/s', NAND: 'BiCS5 TLC' }, aliases: ['SN770', 'WDS100T3X0E', 'WD SN770'] },
  { slug: 'crucial-t500-2tb', name: 'Crucial T500 2TB NVMe SSD', nameAr: 'قرص كروشيال T500 بسعة 2TB', brand: 'Crucial', brandAr: 'كروشيال', categorySlug: 'storage', modelNumber: 'CT2000T500SSD8', catalogCode: 'STG-CRU-T500', released: 2024, price: 119, summary: 'Flagship Gen4 drive with heatsink option and top endurance.', specs: { Capacity: '2 TB', Interface: 'PCIe 4.0 NVMe', 'Form Factor': 'M.2 2280', 'Read Speed': '7400 MB/s', 'Write Speed': '6600 MB/s', NAND: 'Micron 232L TLC' }, aliases: ['T500', 'CT2000T500SSD8', 'Crucial T500'] },
  { slug: 'samsung-870-evo-1tb', name: 'Samsung 870 EVO 1TB SATA SSD', nameAr: 'قرص سامسونج 870 EVO SATA بسعة 1TB', brand: 'Samsung', brandAr: 'سامسونج', categorySlug: 'storage', modelNumber: 'MZ-77E1T0B/AM', catalogCode: 'STG-SAM-870E1T', released: 2018, price: 59, summary: 'Budget 2.5-inch SATA SSD upgrade for older laptops.', specs: { Capacity: '1 TB', Interface: 'SATA 6 Gb/s', 'Form Factor': '2.5 inch', 'Read Speed': '560 MB/s', 'Write Speed': '530 MB/s', NAND: 'V-NAND TLC' }, aliases: ['870 EVO', 'MZ-77E1T0B', 'SATA SSD 1TB'] },
  { slug: 'seagate-barracuda-4tb', name: 'Seagate BarraCuda 4TB Desktop HDD', nameAr: 'قرص صلب سيجيت باراكودا 4TB', brand: 'Seagate', brandAr: 'سيجيت', categorySlug: 'storage', modelNumber: 'ST4000DM004', catalogCode: 'STG-SEG-4T', released: 2020, price: 89, summary: 'Spacious 3.5-inch desktop HDD for archives and backups.', specs: { Capacity: '4 TB', Interface: 'SATA 6 Gb/s', 'Form Factor': '3.5 inch', 'Read Speed': '190 MB/s', RPM: '5400', Cache: '256 MB' }, aliases: ['BarraCuda 4TB', 'ST4000DM004', 'HDD 4TB'] },
  // Monitors — LG, Samsung, Dell, ASUS, AOC, MSI
  { slug: 'lg-27gp850-b', name: 'LG UltraGear 27GP850-B 27" QHD Gaming Monitor', nameAr: 'شاشة إل جي الترا جير 27GP850', brand: 'LG', brandAr: 'إل جي', categorySlug: 'monitors', modelNumber: '27GP850-B', catalogCode: 'MON-LG-27GP850', released: 2021, price: 329, summary: 'Fast 1440p Nano IPS monitor with 1ms GtG response.', specs: { Size: '27 inch', Resolution: '2560x1440', 'Refresh Rate': '180 Hz', 'Panel Type': 'Nano IPS', HDR: 'HDR10', Ports: '2x HDMI, 1x DisplayPort' }, aliases: ['27GP850', 'LG UltraGear', '27 inch QHD'] },
  { slug: 'samsung-odyssey-g5-c27g55', name: 'Samsung Odyssey G5 C27G55 27" FHD Monitor', nameAr: 'شاشة سامسونج أوديسي G5', brand: 'Samsung', brandAr: 'سامسونج', categorySlug: 'monitors', modelNumber: 'C27G55', catalogCode: 'MON-SAM-G5', released: 2022, price: 279, summary: 'Curved 165Hz VA panel for immersive budget gaming.', specs: { Size: '27 inch', Resolution: '1920x1080', 'Refresh Rate': '165 Hz', 'Panel Type': 'VA 1000R', HDR: 'HDR10', Ports: '2x HDMI, 1x DisplayPort' }, aliases: ['Odyssey G5', 'C27G55', 'Samsung G5'] },
  { slug: 'dell-s2721dgf', name: 'Dell S2721DGF 27" QHD Gaming Monitor', nameAr: 'شاشة ديل S2721DGF', brand: 'Dell', brandAr: 'ديل', categorySlug: 'monitors', modelNumber: 'S2721DGF', catalogCode: 'MON-DEL-S2721', released: 2021, price: 249, summary: 'Reliable 165Hz QHD monitor with AMD FreeSync.', specs: { Size: '27 inch', Resolution: '2560x1440', 'Refresh Rate': '165 Hz', 'Panel Type': 'TN', HDR: 'HDR400', Ports: '2x HDMI, 1x DisplayPort' }, aliases: ['S2721DGF', 'Dell S2721', '27 inch 165Hz'] },
  { slug: 'asus-vg27aq', name: 'ASUS TUF Gaming VG27AQ 27" QHD Monitor', nameAr: 'شاشة أسوس TUF VG27AQ', brand: 'ASUS', brandAr: 'أسوس', categorySlug: 'monitors', modelNumber: 'VG27AQ', catalogCode: 'MON-ASU-VG27AQ', released: 2019, price: 279, summary: 'Elbow-swivel stand and ELMB motion blur reduction.', specs: { Size: '27 inch', Resolution: '2560x1440', 'Refresh Rate': '165 Hz', 'Panel Type': 'IPS', HDR: 'HDR10', Ports: '2x HDMI, 1x DisplayPort' }, aliases: ['VG27AQ', 'ASUS VG27AQ', 'TUF monitor'] },
  { slug: 'aoc-24g2', name: 'AOC 24G2 24" FHD Gaming Monitor', nameAr: 'شاشة إيه أو سي 24G2', brand: 'AOC', brandAr: 'إيه أو سي', categorySlug: 'monitors', modelNumber: '24G2SPAE', catalogCode: 'MON-AOC-24G2', released: 2021, price: 149, summary: 'Budget 165Hz esports monitor with 1ms MPRT.', specs: { Size: '24 inch', Resolution: '1920x1080', 'Refresh Rate': '165 Hz', 'Panel Type': 'IPS', HDR: 'HDR10', Ports: '2x HDMI, 1x DisplayPort' }, aliases: ['24G2', 'AOC 24G2', '24 inch 165Hz'] },
  { slug: 'msi-mag-274qf', name: 'MSI MAG 274QF 27" QHD Gaming Monitor', nameAr: 'شاشة إم إس آي MAG 274QF', brand: 'MSI', brandAr: 'إم إس آي', categorySlug: 'monitors', modelNumber: 'MAG 274QF', catalogCode: 'MON-MSI-274QF', released: 2024, price: 279, summary: 'Rapid IPS QHD 180Hz monitor for competitive play.', specs: { Size: '27 inch', Resolution: '2560x1440', 'Refresh Rate': '180 Hz', 'Panel Type': 'Rapid IPS', HDR: 'HDR10', Ports: '2x HDMI 2.1, 1x DisplayPort 1.4' }, aliases: ['MAG 274QF', 'MSI 274QF', '27 inch 180Hz'] },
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
      images: GEN_IMAGES[c.slug],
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
  { slug: 'anker-737-140w', name: 'Anker 737 Power Bank (PowerCore 24K, 140W)', nameAr: 'بنك طاقة أنكير 737', brand: 'Anker', brandAr: 'أنكير', categorySlug: 'laptop-spare-parts', partNumber: 'A1289', aliases: ['Anker 737', '140W power bank', 'شاحن متنقل 140W'], specifications: { Capacity: '24000 mAh', Output: '140W USB-C PD', Compatibility: 'USB-C PD laptops, tablets, and phones' }, price: 149 },
  // Generic internals (non-Apple laptops only — Apple RAM/SSD are soldered)
  // NVMe upgrades reuse the storage-category product 'samsung-990-evo-plus-1tb'
  // via compatibility records — no duplicate part listing needed.
  { slug: 'crucial-16gb-ddr5-sodimm-5600', name: 'Crucial 16GB DDR5 SODIMM 5600MHz (CT16G56C46S5)', nameAr: 'ذاكرة كروشيال DDR5 SODIMM 16GB', brand: 'Crucial', brandAr: 'كروشيال', categorySlug: 'laptop-spare-parts', partNumber: 'CT16G56C46S5', aliases: ['DDR5 SODIMM 16GB', 'laptop RAM 16GB', 'CT16G56C46S5'], specifications: { Capacity: '16 GB', Type: 'DDR5 SODIMM', Speed: '5600 MT/s', Compatibility: 'DDR5 SODIMM slot laptops (not MacBook)' }, price: 55 },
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
  { partSlug: 'samsung-990-evo-plus-1tb', deviceModelKey: 'asus-rog-zephyrus-g16', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: 'Dual M.2 2280 slots; PCIe 4.0 x4 supported.' },
  { partSlug: 'crucial-16gb-ddr5-sodimm-5600', deviceModelKey: 'asus-rog-zephyrus-g16', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'apex-trading', notes: 'Two DDR5-5600 SODIMM slots confirmed during bench upgrade.' },
  { partSlug: 'anker-737-140w', deviceModelKey: 'asus-rog-zephyrus-g16', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: 'USB-C PD 65W charges the laptop; sustained load may throttle.' },
  // ASUS TUF Gaming A15
  { partSlug: 'asus-tuf-a15-battery', deviceModelKey: 'asus-tuf-gaming-a15', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: 'FA506 battery verified for 2024 FA506NH units.' },
  { partSlug: 'asus-tuf-a15-display', deviceModelKey: 'asus-tuf-gaming-a15', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'quantel-parts', notes: 'Panel verified on FA506NH teardowns.' },
  { partSlug: 'samsung-990-evo-plus-1tb', deviceModelKey: 'asus-tuf-gaming-a15', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: 'M.2 2280 slot confirmed by owners; no heatsink included.' },
  { partSlug: 'crucial-16gb-ddr5-sodimm-5600', deviceModelKey: 'asus-tuf-gaming-a15', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'novatech-store', notes: 'Two SODIMM DDR5 slots; 64GB max supported.' },
  // Lenovo Legion 5 Pro
  { partSlug: 'lenovo-legion-5-pro-battery', deviceModelKey: 'lenovo-legion-5-pro', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: 'Internal 80Wh battery for 16IAH10 chassis.' },
  { partSlug: 'lenovo-legion-5-pro-keyboard', deviceModelKey: 'lenovo-legion-5-pro', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'deepfix-workshop', notes: 'Backlit keyboard assembly matches 16IAH10 layout.' },
  { partSlug: 'samsung-990-evo-plus-1tb', deviceModelKey: 'lenovo-legion-5-pro', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'apex-trading', notes: 'Two M.2 slots; second slot may be PCIe 4.0 x4.' },
  { partSlug: 'crucial-16gb-ddr5-sodimm-5600', deviceModelKey: 'lenovo-legion-5-pro', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: 'DDR5-5600 SODIMM slots confirmed by community upgrades.' },
  { partSlug: 'anker-737-140w', deviceModelKey: 'lenovo-legion-5-pro', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: 'Charges via USB-C but below the 300W barrel rating under load.' },
  // Dell XPS 15
  { partSlug: 'dell-xps-15-battery', deviceModelKey: 'dell-xps-15', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: '86Wh battery for XPS15-9530 only.' },
  { partSlug: 'dell-xps-15-display', deviceModelKey: 'dell-xps-15', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'quantel-parts', notes: 'OLED assembly verified on 9530 teardowns.' },
  { partSlug: 'samsung-990-evo-plus-1tb', deviceModelKey: 'dell-xps-15', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: 'Single M.2 2280 slot; supports PCIe 4.0.' },
  { partSlug: 'crucial-16gb-ddr5-sodimm-5600', deviceModelKey: 'dell-xps-15', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'sahara-mobile', notes: 'Two DDR5-4800/5600 SODIMM slots.' },
  // HP Victus 15
  { partSlug: 'hp-victus-15-battery', deviceModelKey: 'hp-victus-15', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: '70Wh battery for fb-series Victus 15.' },
  { partSlug: 'hp-victus-15-cooling-fan', deviceModelKey: 'hp-victus-15', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'deepfix-workshop', notes: 'Dual-fan assembly confirmed during thermal service.' },
  { partSlug: 'samsung-990-evo-plus-1tb', deviceModelKey: 'hp-victus-15', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: 'M.2 2280 slot; second slot populated by WWAN on some SKUs.' },
  { partSlug: 'anker-737-140w', deviceModelKey: 'hp-victus-15', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'apex-trading', notes: 'USB-C PD charging supported on fb-series.' },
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
  { partSlug: 'anker-737-140w', deviceModelKey: 'xiaomi-redmi-note-13', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: 'PD charger works; device caps at ~33W input.' },
  // Galaxy Tab S9
  { partSlug: 'samsung-galaxy-tab-s9-battery', deviceModelKey: 'samsung-galaxy-tab-s9', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: 'EB-BW905 battery for SM-X710.' },
  { partSlug: 'samsung-galaxy-tab-s9-display', deviceModelKey: 'samsung-galaxy-tab-s9', status: CompatibilityStatus.MerchantReported, source: CompatibilitySource.Merchant, merchantSlug: 'quantel-parts', notes: '11-inch AMOLED assembly for Tab S9.' },
  { partSlug: 'samsung-45w-charger', deviceModelKey: 'samsung-galaxy-tab-s9', status: CompatibilityStatus.Confirmed, source: CompatibilitySource.Admin, notes: 'Stock 45W charger for Tab S9.' },
  { partSlug: 'anker-737-140w', deviceModelKey: 'samsung-galaxy-tab-s9', status: CompatibilityStatus.CommunityReported, source: CompatibilitySource.Import, notes: 'PD 65W charges Tab S9 at its 45W ceiling.' },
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
    images: d.key === 'apple-iphone-15-pro' ? DEVICE_IMAGES[d.key] : (GEN_IMAGES[d.key] ?? DEVICE_IMAGES[d.key]),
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
      images: GEN_IMAGES[part.slug] ?? PART_IMAGES[part.slug],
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
    ...(GEN_IMAGES['apple-macbook-pro-14-m3'] ?? []),
    ...(GEN_IMAGES['acer-nitro-v-15'] ?? []),
    ...(GEN_IMAGES['dell-xps-15'] ?? []),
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
    ...(GEN_IMAGES['samsung-galaxy-s24-ultra'] ?? []),
    ...(GEN_IMAGES['apple-iphone-15'] ?? []),
    ...(GEN_IMAGES['xiaomi-redmi-note-13'] ?? []),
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
    ...(GEN_IMAGES['samsung-galaxy-tab-s9'] ?? []),
    ...(GEN_IMAGES['apple-ipad-10'] ?? []),
    ...(GEN_IMAGES['lenovo-tab-m10-plus-3'] ?? []),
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
    ...(GEN_IMAGES['intel-core-i9-14900k'] ?? []),
    ...(GEN_IMAGES['amd-ryzen-7-7800x3d'] ?? []),
    ...(GEN_IMAGES['intel-core-i5-14400f'] ?? []),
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
    ...(GEN_IMAGES['nvidia-rtx-4070-super'] ?? []),
    ...(GEN_IMAGES['amd-radeon-rx-7800-xt'] ?? []),
    ...(GEN_IMAGES['intel-arc-b580'] ?? []),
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
    ...(GEN_IMAGES['gskill-trident-z5-ddr5-32gb-6400'] ?? []),
    ...(GEN_IMAGES['kingston-fury-beast-ddr5-32gb-6000'] ?? []),
    ...(GEN_IMAGES['crucial-ddr4-16gb-3200'] ?? []),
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
    ...(GEN_IMAGES['samsung-990-evo-plus-1tb'] ?? []),
    ...(GEN_IMAGES['samsung-990-evo-plus-2tb'] ?? []),
    ...(GEN_IMAGES['wd-black-sn770-1tb'] ?? []),
    ...(GEN_IMAGES['seagate-barracuda-4tb'] ?? []),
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
    ...(GEN_IMAGES['dell-s2721dgf'] ?? []),
    ...(GEN_IMAGES['samsung-odyssey-g5-c27g55'] ?? []),
    ...(GEN_IMAGES['msi-mag-274qf'] ?? []),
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
    ...(GEN_IMAGES['asus-tuf-a15-battery'] ?? []),
    ...(GEN_IMAGES['asus-tuf-a15-display'] ?? []),
    ...(GEN_IMAGES['hp-victus-15-cooling-fan'] ?? []),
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
    ...(GEN_IMAGES['samsung-s24-ultra-battery'] ?? []),
    ...(GEN_IMAGES['samsung-s24-ultra-display'] ?? []),
    ...(GEN_IMAGES['xiaomi-redmi-note-13-charging-port'] ?? []),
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
    ...(GEN_IMAGES['fintie-keyboard-tab-m10'] ?? []),
    ...(GEN_IMAGES['spigen-strap-pro-ipad-10'] ?? []),
    ...(GEN_IMAGES['samsung-galaxy-tab-s9-battery'] ?? []),
  ],
    blurb: 'Chargers, cases, and accessories for tablets.',
  },
];

export const seedDeviceModels: SeedDeviceModelEntry[] = [
  ...generatedCatalogue.deviceModels,
  ...deviceIntelligenceCatalogue.deviceModels,
];

export const seedProducts: SeedProductEntry[] = [
  ...generatedCatalogue.products,
  ...componentCatalogue.products,
  ...deviceIntelligenceCatalogue.products,
];

export const seedOffers = [
  {
    productSlug: 'msi-katana-15',
    merchantSlug: 'apex-trading',
    price: 1099,
    currency: 'USD',
    condition: OfferCondition.New,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
    quantity: 4,
    description: 'Brand new sealed unit with official warranty.',
    contactPhone: '+963 11 555 0101',
  },
  {
    productSlug: 'msi-katana-15',
    merchantSlug: 'novatech-store',
    price: 1039,
    currency: 'USD',
    condition: OfferCondition.Refurbished,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
    quantity: 2,
    description: 'Factory refurbished, 6-month warranty.',
  },
  {
    productSlug: 'msi-katana-15',
    merchantSlug: 'quantel-parts',
    price: 949,
    currency: 'USD',
    condition: OfferCondition.Used,
    availability: AvailabilityStatus.Unavailable,
    status: OfferStatus.Active,
    description: 'Used unit, currently out of stock.',
  },
  {
    productSlug: 'msi-katana-15',
    merchantSlug: 'suspended-gadgets',
    price: 899,
    currency: 'USD',
    condition: OfferCondition.Used,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
    description: 'Offer that must be hidden while merchant is suspended.',
  },
  {
    productSlug: 'msi-katana-15',
    merchantSlug: 'sahara-mobile',
    price: 1019,
    currency: 'USD',
    condition: OfferCondition.Refurbished,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
    quantity: 2,
    description: 'Refurbished unit with 6-month shop warranty.',
  },
  {
    productSlug: 'msi-katana-15',
    merchantSlug: 'deepfix-workshop',
    price: 1049,
    currency: 'USD',
    condition: OfferCondition.Used,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
    description: 'Used unit tested and certified by workshop technicians.',
  },
  {
    productSlug: 'samsung-galaxy-a55',
    merchantSlug: 'novatech-store',
    price: 449,
    currency: 'USD',
    condition: OfferCondition.New,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
    quantity: 10,
  },
  {
    productSlug: 'samsung-galaxy-a55',
    merchantSlug: 'apex-trading',
    price: 419,
    currency: 'USD',
    condition: OfferCondition.Refurbished,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
    quantity: 3,
  },
  {
    productSlug: 'samsung-galaxy-tab-s9-fe',
    merchantSlug: 'quantel-parts',
    price: 449,
    currency: 'USD',
    condition: OfferCondition.New,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
    quantity: 6,
  },
  {
    productSlug: 'anker-523-power-bank',
    merchantSlug: 'quantel-parts',
    price: 36,
    currency: 'USD',
    condition: OfferCondition.New,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
  },
  {
    productSlug: 'crucial-16gb-ddr5-sodimm-5600',
    merchantSlug: 'quantel-parts',
    price: 55,
    currency: 'USD',
    condition: OfferCondition.New,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
  },
  {
    productSlug: 'crucial-16gb-ddr5-sodimm-5600',
    merchantSlug: 'suspended-gadgets',
    price: 44,
    currency: 'USD',
    condition: OfferCondition.Used,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Inactive,
    description: 'Deactivated listing kept for demo purposes.',
  },
  {
    productSlug: 'anker-nano-30w',
    merchantSlug: 'novatech-store',
    price: 25,
    currency: 'USD',
    condition: OfferCondition.New,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
  },
  {
    productSlug: 'spigen-liquid-air-iphone-15',
    merchantSlug: 'quantel-parts',
    price: 15,
    currency: 'USD',
    condition: OfferCondition.Refurbished,
    availability: AvailabilityStatus.Available,
    status: OfferStatus.Active,
  },
  {
    productSlug: 'ugreen-nexode-45w',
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
    partSlug: 'crucial-16gb-ddr5-sodimm-5600',
    deviceModelKey: 'msi-katana-15',
    status: CompatibilityStatus.Confirmed,
    source: CompatibilitySource.Admin,
    notes:
      'Two DDR5-5600 SODIMM slots on the Katana 15 B13VE; Crucial CT16G56C46S5 verified in service docs.',
  },
  {
    partSlug: 'samsung-990-evo-plus-1tb',
    deviceModelKey: 'msi-katana-15',
    status: CompatibilityStatus.Confirmed,
    source: CompatibilitySource.Merchant,
    merchantSlug: 'apex-trading',
    notes: 'M.2 2280 PCIe 4.0 slot confirmed during upgrade inspection.',
  },
  {
    partSlug: 'anker-523-power-bank',
    deviceModelKey: 'samsung-galaxy-a55',
    status: CompatibilityStatus.MerchantReported,
    source: CompatibilitySource.Merchant,
    merchantSlug: 'novatech-store',
    notes: '10000mAh bank tested on SM-A556E units; USB-C PD output confirmed.',
  },
  {
    partSlug: 'spigen-liquid-air-iphone-15',
    deviceModelKey: 'apple-iphone-15',
    status: CompatibilityStatus.MerchantReported,
    source: CompatibilitySource.Merchant,
    merchantSlug: 'quantel-parts',
    notes: 'Exact-model Spigen case for iPhone 15 (A2846).',
  },
  {
    partSlug: 'ugreen-nexode-45w',
    deviceModelKey: 'samsung-galaxy-tab-s9-fe',
    status: CompatibilityStatus.CommunityReported,
    source: CompatibilitySource.Import,
    notes: 'Community submission; 45W PD profile covers the Tab S9 FE battery.',
  },
  {
    partSlug: 'anker-737-140w',
    deviceModelKey: 'acer-aspire-5-a515',
    status: CompatibilityStatus.Unknown,
    source: CompatibilitySource.Import,
    notes:
      'Unverified cross-model fit claim; requires bench testing before listing.',
  },
  {
    partSlug: 'ugreen-nexode-45w',
    deviceModelKey: 'xiaomi-pad-6',
    status: CompatibilityStatus.Unknown,
    source: CompatibilitySource.Import,
    notes:
      'Charger may support other USB-C tablets but has not been confirmed.',
  },
  {
    partSlug: 'spigen-strap-pro-ipad-10',
    deviceModelKey: 'apple-ipad-10',
    status: CompatibilityStatus.CommunityReported,
    source: CompatibilitySource.Import,
    notes: 'Exact-model Spigen case for iPad 10th Gen (A2696).',
  },
  ...generatedCatalogue.compatibilities,
  ...deviceIntelligenceCatalogue.compatibilities,
];
