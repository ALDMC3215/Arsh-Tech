import { normalizePersian } from '../lib/pricing';
import type {
  AddressItem,
  CartLine,
  CartMap,
  CategoryId,
  CategoryInfo,
  InfoTopic,
  Product,
  SortOrder,
} from '../types/store';

export const categories: readonly CategoryInfo[] = [
  {
    id: 'digital',
    name: 'کالای دیجیتال',
    shortName: 'دیجیتال',
    note: 'موبایل، لپ‌تاپ، صوتی و تبلت',
    sampleRange: 'قیمت نقدی و اقساطی در صفحه هر کالا',
  },
  {
    id: 'gold',
    name: 'طلا و سکه',
    shortName: 'طلا و سکه',
    note: 'پلاک پارسیان، ربع و سکه تمام',
    sampleRange: 'خرید نقدی با عیار و وزن مشخص',
  },
  {
    id: 'building',
    name: 'ساختمان و ابزار',
    shortName: 'ساختمان',
    note: 'ابزار برقی، تجهیزات و مصالح',
    sampleRange: 'تا سقف ۴ قسط نمونه برای ابزار',
  },
  {
    id: 'home',
    name: 'خانه و مبلمان',
    shortName: 'خانه',
    note: 'مبلمان، روشنایی و لوازم خانگی',
    sampleRange: 'شرایط اقساطی شفاف پیش از خرید',
  },
  {
    id: 'care',
    name: 'زیبایی و درمان',
    shortName: 'زیبایی و درمان',
    note: 'دستگاه‌های مراقبتی و خدمات کلینیک',
    sampleRange: 'پکیج‌های درمانی و زیبایی منتخب',
  },
];

export const products: readonly Product[] = [
  {
    id: 'galaxy',
    name: 'گوشی سامسونگ Galaxy A56',
    brand: 'Samsung',
    spec: '۲۵۶ گیگابایت · رم ۸ گیگابایت · مشکی گرافیتی',
    highlights: ['نمایشگر ۶.۷ اینچ Super AMOLED', 'باتری ۵۰۰۰ میلی‌آمپرساعت', 'گارانتی ۱۸ ماهه شرکتی (نمونه)'],
    description:
      'گوشی میان‌رده پرطرفدار سامسونگ با حافظه ۲۵۶ گیگابایت و نمایشگر پرنور برای استفاده روزمره، کار و عکاسی. در عرش تک می‌توانید پیش از افزودن به سبد، هزینه دقیق خرید نقدی و ۴ قسط نمونه را کنار هم مقایسه کنید.',
    category: 'digital',
    image: '/images/products/galaxy.jpg',
    price: 32900000,
    credit: true,
    available: true,
    offer: true,
    offerLabel: 'پیشنهاد ویژه اعتباری',
  },
  {
    id: 'ideapad',
    name: 'لپ‌تاپ لنوو IdeaPad Slim 5',
    brand: 'Lenovo',
    spec: 'رم ۱۶ گیگابایت · حافظه SSD ۵۱۲ · پردازنده Core i5',
    highlights: ['بدنه آلومینیومی سبک ۱.۴۶ کیلوگرم', 'نمایشگر مات ۱۵.۶ اینچ FHD', 'مناسب کار، برنامه‌نویسی و تحصیل'],
    description:
      'لپ‌تاپ باریک و خوش‌ساخت لنوو مناسب امور حرفه‌ای و دانشجویی با رم ۱۶ گیگابایت و حافظه پرسرعت SSD. قابل خرید به‌صورت نقدی یا در طرح اعتباری ۴ قسطه با پیش‌پرداخت ۲۵ درصد.',
    category: 'digital',
    image: '/images/products/ideapad.jpg',
    price: 48500000,
    credit: true,
    available: true,
  },
  {
    id: 'headphones',
    name: 'هدفون بی‌سیم Studio ANC',
    brand: 'Studio Audio',
    spec: 'بلوتوث ۵.۳ · حذف نویز فعال · خاکستری مات',
    highlights: ['تا ۴۰ ساعت پخش مداوم', 'شارژ سریع USB-C', 'بالشتک‌های نرم و ارگونومیک'],
    description:
      'هدفون دورگوشی بی‌سیم با حذف نویز فعال برای تمرکز در محیط کار و موسیقی باکیفیت. انتخابی سبک و قابل دسترس برای آزمودن خرید اعتباری در سبد.',
    category: 'digital',
    image: '/images/products/headphones.jpg',
    price: 3890000,
    credit: true,
    available: true,
  },
  {
    id: 'coin',
    name: 'پلاک طلای پارسیان ۱ گرمی',
    brand: 'زرین پارس (نمونه)',
    spec: 'طلای ۱۸ عیار (۷۵۰) · وزن ۱ گرم · وکیوم امنیتی',
    highlights: ['کد استاندارد و پلمپ وکیوم رسمی', 'قیمت لحظه‌ای و شفاف بدون کارمزد پنهان', 'عرضه صرفاً با پرداخت نقدی'],
    description:
      'پلاک طلای ۱۸ عیار در بسته‌بندی وکیوم معتبر. توجه: طبق مقررات بازار طلا، اقلام طلا و سکه در این پلتفرم صرفاً با روش نقدی عرضه می‌شوند و مشمول طرح اعتباری نیستند.',
    category: 'gold',
    image: '/images/products/coin.jpg',
    price: 12400000,
    credit: false,
    available: true,
  },
  {
    id: 'halfcoin',
    name: 'ربع سکه بهار آزادی (نمونه)',
    brand: 'ضرب بانکی (نمونه)',
    spec: 'طلای ۲۲ عیار (۹۰۰) · کپسول محافظ شفاف',
    highlights: ['اصالت سنجی‌شده و پلمپ محافظ', 'تحویل حضوری یا ارسال بیمه‌شده (نمونه)', 'عرضه فقط با تسویه نقدی'],
    description:
      'ربع سکه بهار آزادی با کپسول محافظ و بسته‌بندی معتبر. همانند سایر محصولات دسته طلا و سکه، این کالا مشمول تسهیلات اعتباری نبوده و تنها به‌صورت نقدی قابل سفارش است.',
    category: 'gold',
    image: '/images/products/halfcoin.jpg',
    price: 21800000,
    credit: false,
    available: true,
    offer: true,
    offerLabel: 'پیشنهاد ویژه نقدی',
  },
  {
    id: 'drill',
    name: 'دریل شارژی مدل Compact 18V',
    brand: 'BuildPro',
    spec: '۱۸ ولت · دو باتری لیتیومی · کیف حمل ابزار',
    highlights: ['موتور براشلس کم‌مصرف', 'گیربکس دو سرعته و سه‌نظام فلزی', 'مناسب کارگاه و پروژه‌های ساختمانی'],
    description:
      'دریل پیچ‌گوشتی شارژی قدرتمند با دو عدد باتری ۱۸ ولت و شارژر سریع. تجهیز شده برای پیمانکاران و مصارف فنی با امکان پرداخت اعتباری شفاف.',
    category: 'building',
    image: '/images/products/drill.jpg',
    price: 5650000,
    credit: true,
    available: true,
    offer: true,
    offerLabel: 'پیشنهاد ویژه کارگاهی',
  },
  {
    id: 'laser',
    name: 'تراز لیزری دوخط Professional',
    brand: 'BuildPro',
    spec: 'برد ۳۰ متر · پایه مگنتی · نور سبز خوانا',
    highlights: ['تراز خودکار با دقت ۲± میلی‌متر', 'مقاوم در برابر گردوغبار کارگاهی', 'کیف برزنتی و پایه تنظیم'],
    description:
      'تراز لیزری دوخط دقیق برای اجرای کاشی‌کاری، کناف و نصب تجهیزات ساختمانی، همراه با امکان مقایسه نقدی و اقساطی در لحظه انتخاب.',
    category: 'building',
    image: '/images/products/laser.jpg',
    price: 4200000,
    credit: true,
    available: true,
  },
  {
    id: 'ava',
    name: 'صندلی راحتی مدل آوا',
    brand: 'خانه مدرن',
    spec: 'پارچه بوکله کرم · پایه چوب راش طبیعی',
    highlights: ['فوم سرد با دوام بالا', 'اسکلت چوب راش گرید A', 'تحویل و مونتاژ رایگان در شهر (نمونه)'],
    description:
      'صندلی تک‌نفره مینیمال با روکش پارچه بوکله کرم و پایه‌های چوب طبیعی راش؛ طراحی‌شده برای نشیمن و فضای مطالعه با قابلیت پرداخت اقساطی.',
    category: 'home',
    image: '/images/products/ava.jpg',
    price: 10900000,
    credit: true,
    available: true,
  },
  {
    id: 'lamp',
    name: 'چراغ رومیزی مدل هاله',
    brand: 'نورآرا',
    spec: 'بدنه برنجی مات · حباب شیشه اوپال · نور گرم',
    highlights: ['کلید لمسی تنظیم شدت نور', 'پخش نور یکنواخت بدون خیرگی', 'کابل پارچه‌ای بافته‌شده'],
    description:
      'چراغ رومیزی معماری با پایه برنجی مات و حباب شیشه‌ای مات برای روشنایی ملایم میز کار و اتاق خواب.',
    category: 'home',
    image: '/images/products/lamp.jpg',
    price: 2750000,
    credit: true,
    available: true,
  },
  {
    id: 'laser-care',
    name: 'پکیج مراقبت و جوان‌سازی پوست',
    brand: 'کلینیک همکار آوا',
    spec: 'دستگاه خانگی LED + سرم تخصصی · ۳ ماه گارانتی',
    highlights: ['نوردرمانی سه‌طیفه غیرتهاجمی', 'سرم آبرسان کلینیکی همراه', 'امکان تسویه در ۴ قسط نمونه'],
    description:
      'پکیج ترکیبی مراقبت پوست شامل دستگاه نوردرمانی خانگی و محصولات مکمل کلینیکی، قابل تهیه با اعتبار خرید عرش تک.',
    category: 'care',
    image: '/images/products/laser-care.jpg',
    price: 6800000,
    credit: true,
    available: true,
  },
  {
    id: 'care',
    name: 'مشاوره و اسکن تخصصی پوست',
    brand: 'کلینیک همکار عرش تک',
    spec: 'نوبت حضوری کلینیک · آنالیز سه‌بعدی پوست',
    highlights: ['ارزیابی تخصصی پزشک پوست', 'تدوین برنامه مراقبتی اختصاصی', 'در حال حاضر ظرفیت نوبت تکمیل است'],
    description:
      'جلسه مشاوره و اسکن تخصصی پوست در کلینیک همکار. این خدمت در حال حاضر ناموجود است و برای نمایش حالت کالای ناموجود و غیرمشمول در کاتالوگ قرار دارد.',
    category: 'care',
    image: '/images/products/care.jpg',
    price: 1400000,
    credit: false,
    available: false,
  },
  {
    id: 'galaxy-128', name: 'گوشی سامسونگ Galaxy A56، نسخه ۱۲۸ گیگابایت', brand: 'Samsung', category: 'digital',
    image: '/images/products/galaxy.jpg', spec: 'حافظه ۱۲۸ گیگابایت · رم ۸ گیگابایت · مشکی گرافیتی', price: 29800000,
    credit: true, available: true,
    highlights: ['نمایشگر Super AMOLED', 'باتری ۵۰۰۰ میلی‌آمپرساعت', 'نسخه با حافظه ۱۲۸ گیگابایت'],
    description: 'نسخه ۱۲۸ گیگابایتی Galaxy A56 برای مقایسه قیمت و اقساط با نسخه ۲۵۶ گیگابایتی در فروشگاه نمونه.',
  },
  {
    id: 'studio-duo', name: 'بسته دو عددی هدفون Studio ANC', brand: 'Studio Audio', category: 'digital',
    image: '/images/products/headphones.jpg', spec: '۲ هدفون دورگوشی · حذف نویز فعال · خاکستری مات', price: 7290000,
    credit: true, available: true, offer: true, offerLabel: 'پیشنهاد بسته دو عددی',
    highlights: ['دو عدد هدفون هم‌مدل', 'بلوتوث ۵.۳', 'شارژ USB-C'],
    description: 'بسته دو عددی هدفون Studio ANC برای خرید مشترک. تصویر، مدل هدفون داخل بسته را نشان می‌دهد.',
  },
  {
    id: 'parsian-half-gram', name: 'پلاک طلای پارسیان نیم‌گرمی', brand: 'زرین پارس (نمونه)', category: 'gold',
    image: '/images/products/coin.jpg', spec: 'طلای ۱۸ عیار (۷۵۰) · وزن نیم گرم · وکیوم', price: 6380000,
    credit: false, available: true, offer: true, offerLabel: 'پیشنهاد ویژه نقدی',
    highlights: ['وزن ۰٫۵ گرم', 'طلای ۱۸ عیار', 'فقط پرداخت نقدی'],
    description: 'پلاک پارسیان سبک در بسته‌بندی وکیوم. تصویر، بسته‌بندی این سری از پلاک‌ها را نشان می‌دهد.',
  },
  {
    id: 'parsian-two-grams', name: 'پلاک طلای پارسیان ۲ گرمی', brand: 'زرین پارس (نمونه)', category: 'gold',
    image: '/images/products/coin.jpg', spec: 'طلای ۱۸ عیار (۷۵۰) · وزن ۲ گرم · وکیوم', price: 24600000,
    credit: false, available: true,
    highlights: ['وزن ۲ گرم', 'طلای ۱۸ عیار', 'فقط پرداخت نقدی'],
    description: 'پلاک دو گرمی برای مقایسه وزن و قیمت با نسخه‌های سبک‌تر. تصویر، بسته‌بندی این سری را نشان می‌دهد.',
  },
  {
    id: 'compact-drill-solo', name: 'دریل شارژی Compact 18V تک‌باتری', brand: 'BuildPro', category: 'building',
    image: '/images/products/drill.jpg', spec: '۱۸ ولت · یک باتری لیتیومی · کیف حمل', price: 4750000,
    credit: true, available: true,
    highlights: ['یک باتری ۱۸ ولت', 'گیربکس دو سرعته', 'کیف حمل همراه'],
    description: 'بسته تک‌باتری دریل Compact برای کارهای نصب و تعمیر سبک. تصویر، مدل دریل این بسته را نشان می‌دهد.',
  },
  {
    id: 'laser-kit', name: 'کیت تراز لیزری Professional با سه‌پایه', brand: 'BuildPro', category: 'building',
    image: '/images/products/laser.jpg', spec: 'تراز دوخط · برد ۳۰ متر · سه‌پایه تنظیم ارتفاع', price: 5480000,
    credit: true, available: true, offer: true, offerLabel: 'پیشنهاد ویژه کارگاهی',
    highlights: ['خط سبز دو محوره', 'سه‌پایه تنظیم ارتفاع', 'کیف نگهداری'],
    description: 'تراز لیزری Professional همراه سه‌پایه برای کارهایی که ارتفاع نصب در آن‌ها مرتب تغییر می‌کند.',
  },
  {
    id: 'ava-pair', name: 'ست دو نفره صندلی آوا', brand: 'خانه مدرن', category: 'home',
    image: '/images/products/ava.jpg', spec: '۲ صندلی تک‌نفره · بوکله کرم · پایه چوب راش', price: 20500000,
    credit: true, available: true,
    highlights: ['دو صندلی یکسان', 'اسکلت چوب راش', 'روکش بوکله کرم'],
    description: 'دو صندلی آوا برای چیدمان نشیمن یا فضای مطالعه. تصویر، یکی از صندلی‌های ست را نشان می‌دهد.',
  },
  {
    id: 'halo-pair', name: 'ست دو عددی چراغ رومیزی هاله', brand: 'نورآرا', category: 'home',
    image: '/images/products/lamp.jpg', spec: '۲ چراغ رومیزی · حباب اوپال · نور گرم', price: 5100000,
    credit: true, available: true, offer: true, offerLabel: 'پیشنهاد ویژه خانه',
    highlights: ['دو چراغ با طراحی یکسان', 'تنظیم شدت نور', 'حباب شیشه‌ای مات'],
    description: 'ست چراغ رومیزی هاله برای دو سوی تخت یا پخش نور در دو بخش اتاق. تصویر، یک چراغ از ست را نشان می‌دهد.',
  },
  {
    id: 'care-follow-up', name: 'پکیج مشاوره پوست و جلسه پیگیری', brand: 'کلینیک همکار عرش تک', category: 'care',
    image: '/images/products/care.jpg', spec: 'مشاوره حضوری · آنالیز اولیه · جلسه پیگیری', price: 2350000,
    credit: false, available: true,
    highlights: ['یک نوبت ارزیابی اولیه', 'یک نوبت پیگیری', 'زمان‌بندی نمونه در کلینیک'],
    description: 'پکیج نمونه خدمات کلینیکی شامل مشاوره اولیه و جلسه پیگیری. این خدمت فقط برای نمایش فرایند خرید در دمو است.',
  },
  {
    id: 'led-care-device', name: 'دستگاه خانگی مراقبت پوست LED', brand: 'کلینیک همکار آوا', category: 'care',
    image: '/images/products/laser-care.jpg', spec: 'دستگاه خانگی LED · کابل شارژ · دفترچه راهنما', price: 5700000,
    credit: true, available: true, offer: true, offerLabel: 'پیشنهاد ویژه مراقبت',
    highlights: ['دستگاه خانگی LED', 'کابل شارژ همراه', 'طرح آزمایشی چهار قسطه'],
    description: 'نسخه تک‌محصولی دستگاه خانگی LED که در پکیج مراقبت پوست هم عرضه می‌شود. تصویر، نمونه دستگاه این سری است.',
  },
];

const productSearchAliases: Record<string, string> = {
  galaxy: 'گلکسی گلکسی آ ۵۶ سامسونگ',
  'galaxy-128': 'گلکسی گلکسی آ ۵۶ سامسونگ',
  ideapad: 'آیدیاپد ایدیاپد لنوو لپتاپ',
  headphones: 'هدفون هدست استودیو',
  halfcoin: 'ربع سکه بهار آزادی',
  laser: 'تراز لیزری',
};

export function filterCatalogProducts(
  category: CategoryId | 'all',
  query: string,
  creditOnly: boolean,
  offersOnly: boolean,
  sort: SortOrder
): Product[] {
  const tokens = normalizePersian(query).split(' ').filter(Boolean);

  const matches = products.filter((product) => {
    const categoryName = categories.find((item) => item.id === product.category)?.name ?? '';
    const searchable = normalizePersian(
      [product.name, product.brand, product.spec, product.description, categoryName, productSearchAliases[product.id]].join(' ')
    );

    const matchesCategory = category === 'all' || product.category === category;
    const matchesCredit = !creditOnly || (product.credit && product.available);
    const matchesOffers = !offersOnly || Boolean(product.offer);
    const matchesQuery = tokens.every((token) => searchable.includes(token));

    return matchesCategory && matchesCredit && matchesOffers && matchesQuery;
  });

  if (sort === 'low') {
    return [...matches].sort((a, b) => a.price - b.price);
  }
  if (sort === 'high') {
    return [...matches].sort((a, b) => b.price - a.price);
  }
  if (sort === 'credit') {
    return [...matches].sort((a, b) => {
      const scoreA = (a.available ? 2 : 0) + (a.credit ? 1 : 0);
      const scoreB = (b.available ? 2 : 0) + (b.credit ? 1 : 0);
      return scoreB - scoreA;
    });
  }
  return matches;
}

export function getCartLines(cart: CartMap): CartLine[] {
  return products
    .filter((product) => product.available && (cart[product.id] ?? 0) > 0)
    .map((product) => ({ product, quantity: cart[product.id] }));
}

const CART_STORAGE_KEY = 'arsh-demo-cart-v3';

export function readStoredCart(): CartMap {
  try {
    const raw =
      localStorage.getItem(CART_STORAGE_KEY) ??
      localStorage.getItem('arsh-demo-cart-v2') ??
      localStorage.getItem('arsh-demo-cart');
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const entries = Object.entries(parsed).filter(
      ([id, qty]) =>
        products.some((item) => item.id === id && item.available) &&
        typeof qty === 'number' &&
        Number.isSafeInteger(qty) &&
        qty > 0
    );
    return Object.fromEntries(entries.map(([id, qty]) => [id, Math.min(qty as number, 99)]));
  } catch {
    return {};
  }
}

export function writeStoredCart(cart: CartMap): void {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignore storage quota errors in restricted preview modes.
  }
}

export const defaultDemoAddresses: AddressItem[] = [
  {
    id: 'addr-1',
    label: 'نشانی نمونه منزل',
    city: 'تهران',
    line: 'خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۱۲۴، واحد ۵ (نمونه)',
    postalCode: '1511912345',
  },
];

export const infoTopics: Record<InfoTopic, { title: string; subtitle: string; body: string[]; note: string }> = {
  about: {
    title: 'درباره عرش تک',
    subtitle: 'فروشگاه و پلتفرم هوشمند اعتباردهی خرید',
    body: [
      'عرش تک با همکاری بانک‌ها و اعتباردهندگان همکار، امکان استفاده شفاف از اعتبار خرید را در ۵ حوزه کالای دیجیتال، طلا و سکه، تجهیزات و مصالح ساختمانی، خانه و مبلمان، و خدمات زیبایی و درمانی فراهم می‌کند.',
      'هدف اصلی ما ساده‌سازی دسترسی به قدرت خرید و نمایش بدون ابهام قیمت نقدی در برابر شرایط اقساطی پیش از تصمیم خرید است.',
    ],
    note: 'این محیط یک نسخه نمایشی تعاملی برای بررسی تجربه کاربری (www.arshtech.org) است.',
  },
  support: {
    title: 'پشتیبانی و راه‌های ارتباطی',
    subtitle: 'پاسخ‌گویی به پرسش‌های خرید نقدی، اعتباری و وضعیت سفارش',
    body: [
      'در نسخه نهایی محصول، تیکت پشتیبانی آنلاین، تماس تلفنی و پیگیری وضعیت اعتبار از همین بخش در دسترس خواهد بود.',
      'برای تست مسیر سفارش و اعتبار در این دمو می‌توانید از شماره آزمایشی ۰۹۱۲۳۴۵۶۷۸۹ و کد تأیید ۱۲۳۴ استفاده کنید.',
    ],
    note: 'راه‌های ارتباطی رسمی پس از تایید نهایی برند عرش تک در این بخش قرار می‌گیرند.',
  },
  shipping: {
    title: 'شرایط ارسال، پرداخت و مرجوعی',
    subtitle: 'شفافیت کامل در تسویه و تحویل سفارش',
    body: [
      'سفارش‌های نقدی و اعتباری پس از تایید نهایی از طریق سامانه ارسال پیگیری می‌شوند و پیش‌فاکتور آزمایشی در بخش حساب کاربری قابل مشاهده است.',
      'اقلام طلا و سکه طبق ضوابط صنفی صرفاً به‌صورت نقدی و با بسته‌بندی پلمپ عرضه می‌شوند.',
    ],
    note: 'در این دمو هیچ تراکنش بانکی یا ارسال واقعی انجام نمی‌شود.',
  },
  rules: {
    title: 'قوانین و مقررات استفاده از اعتبار',
    subtitle: 'ضوابط شفاف خرید اعتباری عرش تک',
    body: [
      'استفاده از پرداخت اعتباری در سبد خرید منوط به این است که تمام کالاهای موجود در سبد مشمول طرح اعتباری باشند.',
      'پیش‌پرداخت، مبلغ هر قسط، هزینه کل اعتباری و تفاوت با خرید نقدی پیش از افزودن به سبد و پیش از ثبت نهایی سفارش به کاربر نمایش داده می‌شود.',
    ],
    note: 'اعداد و نرخ تسهیلات نمایش‌داده‌شده در دمو صرفاً نمونه آزمایشی هستند و شرایط نهایی توسط اعتباردهنده تعیین می‌شود.',
  },
  social: {
    title: 'شبکه‌های اجتماعی عرش تک',
    subtitle: 'همراهی با تازه‌ترین کالاها و طرح‌های اعتباری',
    body: [
      'کانال‌های رسمی عرش تک در تلگرام، اینستاگرام و لینکدین پس از انتشار نسخه تولیدی در این بخش متصل خواهند شد.',
    ],
    note: 'پیوندهای خارجی در نسخه دمو غیرفعال نگه داشته شده‌اند.',
  },
};
