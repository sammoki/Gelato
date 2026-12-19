import cafeDessertCounterImg from '../assets/images/cafe_dessert_counter_1797599003704.jpg';
import cafeGelatoMomentImg from '../assets/images/cafe_gelato_moment_1797599005306.jpg';
import flavorPistachioImg from '../assets/images/flavor_pistachio_1797599001899.jpg';
import flavorChocolateImg from '../assets/images/flavor_belgian_chocolate_1797599002348.jpg';
import flavorCaramelImg from '../assets/images/flavor_salted_caramel_1797599004790.jpg';
import artisanStudioImg from '../assets/images/artisan_production_studio_1797599008712.jpg';

export type TubIdentityId = 'ivory' | 'lamiz' | 'sable' | 'verdant';
export type FlavorId = 'pistachio' | 'chocolate' | 'vanilla' | 'caramel' | 'hazelnut';

export interface IdentityConcept {
  id: Exclude<TubIdentityId, 'ivory'>;
  code: string;
  enTitle: string;
  faTitle: string;
  faSubtitle: string;
  palette: {
    surface: string;
    accent: string;
    text: string;
  };
  notes: string[];
  disclaimer: string;
}

export interface FlavorConcept {
  id: FlavorId;
  enName: string;
  faName: string;
  faNote: string;
  image?: string;
  swatchColors: {
    base: string;
    fleck: string;
    ribbon: string;
  };
}

export interface CustomizationLayer {
  index: string;
  enTitle: string;
  faTitle: string;
  faDetail: string;
}

export interface ProcessStep {
  step: string;
  enTitle: string;
  faTitle: string;
  faDescription: string;
}

export const IMAGES = {
  cafeDessertCounter: cafeDessertCounterImg,
  cafeGelatoMoment: cafeGelatoMomentImg,
  artisanStudio: artisanStudioImg,
};

export const NAV_ITEMS = [
  { id: 'scene-01', label: 'معرفی' },
  { id: 'scene-04', label: 'هویت‌ها' },
  { id: 'scene-05', label: 'شخصی‌سازی' },
  { id: 'scene-06', label: 'فرآیند' },
  { id: 'scene-07', label: 'مدل همکاری' },
];

export const PRODUCT_SPECS = [
  {
    en: '100g Net Weight',
    fa: 'وزن خالص ۱۰۰ گرم · سرو تک‌نفره استاندارد',
    position: 'top-right',
  },
  {
    en: 'Premium Paper Packaging',
    fa: 'بدنه کاغذی مات با لبه رول‌شده و درب هم‌تراز',
    position: 'top-left',
  },
  {
    en: 'Custom Brand Identity',
    fa: 'چاپ مستقیم و هویت گرافیکی اختصاصی هر کافه',
    position: 'bottom-right',
  },
  {
    en: 'Freezer-Compatible Design',
    fa: 'طراحی سازگار با زنجیره انجماد — منوط به تایید متریال',
    position: 'bottom-left',
  },
] as const;

export const IDENTITY_CONCEPTS: IdentityConcept[] = [
  {
    id: 'lamiz',
    code: 'IDENTITY A',
    enTitle: 'LAMIZ CONCEPT',
    faTitle: 'کانسپت بصری الف — فضای تیره و معمارانه',
    faSubtitle: 'هویت تیره و ممتاز با تایپوگرافی دقیق و گرافیک مینیمال و کنترل‌شده',
    palette: {
      surface: '#211B18',
      accent: '#C8B08A',
      text: '#F3EFE7',
    },
    notes: [
      'رنگ‌پردازی اسپرسو عمیق با خطوط طلایی شامپاینی',
      'تایپوگرافی کنترل‌شده مناسب فضاهای شهری مدرن',
      'انسجام کامل با لیوان‌ها و بسته‌بندی قهوه کافه',
    ],
    disclaimer: 'طراحی مفهومی پیشنهادی (نمونه کانسپت غیرقراردادی)',
  },
  {
    id: 'sable',
    code: 'IDENTITY B',
    enTitle: 'CAFE CONCEPT 02',
    faTitle: 'کانسپت بصری ب — گرمای خاکی و ادیتوریال',
    faSubtitle: 'پالت عاجی گرم و رنگ‌های خاکی با چیدمان مینیمال و تایپوگرافی لطیف',
    palette: {
      surface: '#EDE4D5',
      accent: '#8D6E58',
      text: '#30251F',
    },
    notes: [
      'کاغذ عاجی گرم با ترکیب رنگی خاکی و تاوپ',
      'گرید سوئیسی خوانا و طراحی کم‌حاشیه',
      'مناسب کافه‌های تخصصی و بوتیک‌های دسر',
    ],
    disclaimer: 'طراحی مفهومی پیشنهادی (نمونه کانسپت غیرقراردادی)',
  },
  {
    id: 'verdant',
    code: 'IDENTITY C',
    enTitle: 'CAFE CONCEPT 03',
    faTitle: 'کانسپت بصری ج — سبز جنگلی و متمایز',
    faSubtitle: 'سبز یشمی عمیق با تایپوگرافی متضاد روشن و نشان گرافیکی متمایز',
    palette: {
      surface: '#183026',
      accent: '#D9C7A7',
      text: '#F3EFE7',
    },
    notes: [
      'سطح سبز جنگلی عمیق با کنتراست استخوانی',
      'نشان‌واره گیاهی ظریف و خطوط حاشیه کلاسیک',
      'جلوه متمایز در ویترین دسر و سرو روی میز',
    ],
    disclaimer: 'طراحی مفهومی پیشنهادی (نمونه کانسپت غیرقراردادی)',
  },
];

export const CUSTOMIZATION_LAYERS: CustomizationLayer[] = [
  {
    index: '01.',
    enTitle: 'Brand Identity',
    faTitle: 'هویت برند اختصاصی',
    faDetail: 'ترجمه شخصیت بصری کافه روی محصول نهایی بدون نشان کارخانه تولیدکننده.',
  },
  {
    index: '02.',
    enTitle: 'Packaging Design',
    faTitle: 'طراحی بسته‌بندی و چاپ',
    faDetail: 'اجرای دقیق رنگ سازمانی، تایپوگرافی و درب اختصاصی روی ظرف استاندارد ۱۰۰ گرمی.',
  },
  {
    index: '03.',
    enTitle: 'Flavor Development',
    faTitle: 'پورتفولیوی طعم منتخب',
    faDetail: 'انتخاب ترکیب طعم‌های متناسب با منوی قهوه و ذائقه مشتریان هر مجموعه.',
  },
  {
    index: '04.',
    enTitle: 'Product Quality',
    faTitle: 'ثبات کیفیت و استاندارد تولید',
    faDetail: 'بافت یکنواخت، ساختار حرفه‌ای و کنترل کیفیت مستمر در تمامی سری‌های تولید.',
  },
  {
    index: '05.',
    enTitle: 'Exclusive Presentation',
    faTitle: 'ارائه انحصاری در کافه',
    faDetail: 'تجربه‌ای آماده سرو که به عنوان محصول امضای کافه به مهمان تقدیم می‌شود.',
  },
];

export const FLAVOR_CONCEPTS: FlavorConcept[] = [
  {
    id: 'pistachio',
    enName: 'Pistachio',
    faName: 'پسته برشته',
    faNote: 'نت‌های مغز پسته رست‌شده با بافت مخملی و رنگ طبیعی ملایم',
    image: flavorPistachioImg,
    swatchColors: {
      base: '#9EA874',
      fleck: '#5C6B38',
      ribbon: '#B8C18D',
    },
  },
  {
    id: 'chocolate',
    enName: 'Belgian Chocolate',
    faName: 'شکلات بلژیکی',
    faNote: 'عطر کاکائوی تیره با غلظت متعادل و بافت ابریشمی',
    image: flavorChocolateImg,
    swatchColors: {
      base: '#3D251C',
      fleck: '#24140E',
      ribbon: '#543529',
    },
  },
  {
    id: 'vanilla',
    enName: 'Vanilla',
    faName: 'وانیل کلاسیک',
    faNote: 'پایه شیری لطیف با دانه‌های وانیل طبیعی و تعادل شیرینی آرام',
    swatchColors: {
      base: '#F1E7D2',
      fleck: '#463529',
      ribbon: '#FAF4E8',
    },
  },
  {
    id: 'caramel',
    enName: 'Salted Caramel',
    faName: 'کارامل نمکی',
    faNote: 'کارامل طلایی پخته‌شده با تعادل ظریف نمک دریایی',
    image: flavorCaramelImg,
    swatchColors: {
      base: '#C99663',
      fleck: '#8E5A2E',
      ribbon: '#DFAF7C',
    },
  },
  {
    id: 'hazelnut',
    enName: 'Hazelnut',
    faName: 'فندق برشته',
    faNote: 'طعم عمیق فندق کاراملی‌شده، هماهنگ با اسپرسو و نوشیدنی‌های گرم',
    swatchColors: {
      base: '#A98360',
      fleck: '#6A4B30',
      ribbon: '#C49F7C',
    },
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: 'STEP 01',
    enTitle: 'Brand Discovery',
    faTitle: 'شناخت برند و مخاطب کافه',
    faDescription: 'بررسی هویت بصری فعلی، فضای داخلی و پروفایل مشتریان کافه برای تعریف جهت طراحی.',
  },
  {
    step: 'STEP 02',
    enTitle: 'Product Development',
    faTitle: 'انتخاب طعم و ویژگی‌های محصول',
    faDescription: 'گزینش سبد طعم‌های متناسب با منوی نوشیدنی و تعیین جایگاه محصول در کافه.',
  },
  {
    step: 'STEP 03',
    enTitle: 'Packaging Design',
    faTitle: 'طراحی هویت بصری اختصاصی',
    faDescription: 'چیدمان گرافیک، رنگ و تایپوگرافی برند شما روی ساختار استاندارد ظرف ۱۰۰ گرمی.',
  },
  {
    step: 'STEP 04',
    enTitle: 'Production',
    faTitle: 'تولید استاندارد و کنترل کیفیت',
    faDescription: 'فرآوری بهداشتی و یکنواخت در کارگاه مرکزی با نظارت دقیق بر بافت و بسته‌بندی.',
  },
  {
    step: 'STEP 05',
    enTitle: 'Delivery',
    faTitle: 'تحویل محصول آماده سرو',
    faDescription: 'ارسال منظم در زنجیره سرد به کافه، آماده برای نگهداری در فریزر و سرو مستقیم.',
  },
];
