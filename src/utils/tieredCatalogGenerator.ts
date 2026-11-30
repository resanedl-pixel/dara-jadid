import { CurrencyType, TierLevel, UnityAssetItem } from '../types/assets';

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function getTierForIndex(index1to50: number): TierLevel {
  if (index1to50 <= 10) return 1;
  if (index1to50 <= 20) return 2;
  if (index1to50 <= 30) return 3;
  if (index1to50 <= 40) return 4;
  return 5;
}

function getSteppedPrice(index1to50: number, baseScale = 1): { price: number; currency: CurrencyType } {
  if (index1to50 <= 22) {
    // 250 coins -> 18,000 coins
    const coinVal = Math.round((150 + Math.pow(index1to50, 2.25) * 16) * baseScale / 50) * 50;
    return { price: coinVal, currency: 'coin' };
  }
  // 120 gems -> 24,000 gems
  const step = index1to50 - 22; // 1..28
  const gemVal = Math.round((80 + Math.pow(step, 2.35) * 9) * baseScale / 10) * 10;
  return { price: gemVal, currency: 'gem' };
}

const FRAME_NAMES_50 = [
  'برنز کلاسیک', 'نقره‌ای ساده', 'مروارید صبح', 'فیروزه آرام', 'یاقوت ملایم',
  'کهربای گرم', 'لاجورد شب', 'زمرد بهاری', 'شفق بنفش', 'طلای مات',
  'برگ‌بو نقره‌ای', 'زمرد نگین‌دار', 'یاقوت کبود', 'آمتیست درخشان', 'مرجان دریایی',
  'جواهر فیروزه', 'ستاره نقره‌ای', 'شعله کهربا', 'تاجک برنزی', 'نگین آبی',
  'سلطنتی بنفش', 'شعله یاقوت', 'مهتاب الماس', 'زبرجد شاهانه', 'پرنیان طلایی',
  'شوالیه شب', 'نیلوفر آبی', 'تندیس زمرد', 'هاله جادویی', 'درخشش خورشید',
  'تاجدار طلایی', 'بال فرشته', 'اژدهای زمرد', 'فینیکس آتشین', 'تاج ملکه DARA',
  'شیر طلایی', 'کهکشان بنفش', 'برق الماس', 'سلطان نبرد', 'فرمانروای شب',
  'بال طلایی افسانه‌ای', 'تاج امپراتور', 'هاله کیهانی', 'الماس ابدی', 'اژدهای کیهان',
  'نگین سرنوشت', 'ققنوس جاویدان', 'تخت پادشاهی', 'نور الهی DARA', 'اسطوره جاودانه',
];

const DICE_NAMES_50 = [
  'عاج کلاسیک', 'چوب بلوط', 'مرمر سفید', 'برنز صیقلی', 'نقره مات',
  'فیروزه ساده', 'آبی اقیانوسی', 'سبز یشمی', 'بنفش مخملی', 'قرمز کلاسیک',
  'نئون آبی', 'نئون بنفش', 'نئون سبز', 'نئون طلایی', 'شفاف یخی',
  'مروارید سفید', 'کهربای شفاف', 'یاقوت سرخ', 'زمرد تراش‌خورده', 'کوارتز صورتی',
  'متالیک تیتانیوم', 'ابسیدین مشکی', 'طلای سلطنتی', 'کریستال الماس', 'آمیتیست جادو',
  'شعله آتش', 'رعد و برق', 'کهکشانی بنفش', 'آیینه نقره‌ای', 'شهاب سنگ',
  'تاجدار طلایی', 'اژدهای سرخ', 'یخ ابدی', 'جادوی شب', 'طلای ۲۴ عیار',
  'الماس سفید', 'ستاره قطبی', 'یاقوت کبود شاهانه', 'زمرد افسانه‌ای', 'سلطان تاس',
  'نگین کهکشان', 'ققنوس آتش', 'امپراتور طلایی', 'منشور رنگین‌کمان', 'قلب کیهان',
  'تاس نورانی VIP', 'چشم اژدها', 'تاج امپراتور', 'تاس اسطوره‌ای', 'تاس خدایان DARA',
];

const PAWN_NAMES_50 = [
  'مهره کلاسیک', 'مات پاستلی', 'چوبی دست‌ساز', 'برنزی ساده', 'نقره‌ای براق',
  'مرواریدی', 'شیشه‌ای شفاف', 'فیروزه‌ای', 'یاقوتی ساده', 'طلای روشن',
  'متالیک کروم', 'نئون درخشان', 'جواهری پایه', 'زمردی براق', 'بنفش سلطنتی',
  'کهربایی', 'صدفی لوکس', 'کریستال آبی', 'آتشین', 'آسمانی',
  'تاج‌دار برنزی', 'نگین‌دار نقره', 'آمیتیست شاهانه', 'سرباز زرین', 'شوالیه منچ',
  'بلورین الماس', 'جادویی شب', 'یاقوت سرخ', 'برگ‌بو طلایی', 'درخشان VIP',
  'سوارکار طلایی', 'فرمانده جواهر', 'اژدهای کوچک', 'ملکه زمرد', 'پادشاه یاقوت',
  'ست الماس آبی', 'بال فرشته', 'سپاه خورشید', 'طلسم بنفش', 'ارتش سلطنتی',
  'تندیس طلایی', 'جواهر ابدی', 'نگهبان کهکشان', 'امپراتور طلا', 'ققنوس منچ',
  'فرشتگان نور', 'تاج الماس', 'لشکر اسطوره‌ای', 'نشان پادشاهی', 'مهره‌های جاودانه',
];

const GIFT_NAMES_50 = [
  'فنجان قهوه', 'شاخه گل رز', 'قلب کوچک', 'شیرینی سلطنتی', 'کیک تولد',
  'بستنی خنک', 'ستاره آرزو', 'بادکنک جشن', 'نت موسیقی', 'شمع عاشقانه',
  'جعبه شکلات', 'دسته گل لاله', 'عطر لوکس', 'خرس عروسکی', 'میکروفون طلا',
  'ساعت شنی زرین', 'تاس خوش‌شانس', 'فانوس شب', 'طوطی سخنگو', 'تاج کوچک',
  'دسته گل رز سلطنتی', 'گیتار طلایی', 'کلاه جادوگر', 'شمشیر افسانه‌ای', 'پر طاووس',
  'چراغ جادوی طلایی', 'قلب یاقوتی بال‌دار', 'اسب تک‌شاخ رویایی', 'طبل شادی', 'پیانو لوکس',
  'انگشتر الماس', 'تاج پادشاهی', 'جام قهرمانی', 'عقاب طلایی', 'بال فرشته',
  'ماشین اسپرت طلایی', 'موتور سوپرلوکس', 'قایق تفریحی', 'بالون سلطنتی', 'صندوقچه گنج',
  'کالسکه پادشاهی', 'اژدهای طلایی', 'جت شخصی VIP', 'جزیره رویایی', 'ققنوس نورانی',
  'کاخ افسانه‌ای DARA', 'شهاب‌باران الماس', 'تخت امپراتوری', 'تاج کیهانی', 'هدیه جاودانه سلطان',
];

const BUBBLE_NAMES_50 = [
  'حباب ساده تیره', 'بنفش ملایم', 'سرمه‌ای کلاسیک', 'حاشیه نقره‌ای', 'حاشیه برنزی',
  'شیشه‌ای شفاف', 'آبی آسمانی', 'سبز نعنایی', 'رز ملایم', 'طلایی باریک',
  'نئون آبی', 'نئون بنفش', 'مخمل زرشکی', 'زمرد براق', 'کهربای گرم',
  'مروارید سفید', 'فریم فیروزه', 'کادر ستاره', 'حاشیه برگ‌بو', 'شب تاب',
  'سلطنتی بنفش', 'طلای کوبیده', 'الماس آبی', 'یاقوت سرخ', 'بال فرشته',
  'شعله آتش', 'جادوی شب', 'کادر قلبی', 'آذرخش', 'پری دریایی',
  'تاج‌دار طلایی', 'ابر کیهانی', 'نور ماه', 'فینیکس زرین', 'زمرد شاهانه',
  'جواهر آمیتیست', 'حباب فرمانده', 'تندیس VIP', 'شفق قطبی', 'کادر الماس',
  'امپراتور بنفش', 'بال طلایی VIP', 'کهکشان ابدی', 'نور خورشید', 'کاخ سلطنتی',
  'حباب اژدها', 'نگین سرنوشت', 'الماس کیهان', 'حباب پادشاه', 'حباب اسطوره‌ای DARA',
];

const VIP_NAMES_50 = [
  'نشان تازه‌وارد', 'نشان هم‌تیمی', 'نشان برنز I', 'نشان برنز II', 'نشان برنز III',
  'نشان نقره I', 'نشان نقره II', 'نشان نقره III', 'مدال فیروزه', 'مدال یاقوت',
  'VIP سطح ۱', 'VIP سطح ۲', 'VIP سطح ۳', 'VIP سطح ۴', 'VIP سطح ۵',
  'شوالیه منچ', 'قهرمان صدا', 'ستاره شب', 'دلاور زمرد', 'سفیر دوستی',
  'VIP سطح ۶', 'VIP سطح ۷', 'VIP سطح ۸', 'فرمانده کلن', 'نگهبان تخت',
  'شاهزاده بنفش', 'ملکه گفت‌وگو', 'جواهرنشان', 'جادوگر تاس', 'طلایی برتر',
  'VIP سطح ۹', 'VIP سطح ۱۰', 'استاد بزرگ', 'سلطان مسابقات', 'افسانه صدا',
  'شیر طلایی', 'عقاب شاهین', 'نگین الماس', 'تاجدار بزرگ', 'فینیکس آتش',
  'امپراتور DARA', 'اسطوره جاویدان', 'فرمانروای کهکشان', 'پادشاه مطلق', 'ملکه تاج‌دار',
  'تندیس الماس ابدی', 'نور بی‌نهایت', 'خدای تاس', 'رتبه اول سرور', 'نشان جاودانه DARA',
];

const ENTRANCE_NAMES_50 = [
  'ورود ساده بنفش', 'درخشش نقره‌ای', 'برگ‌های بهاری', 'جرقه طلایی', 'موج آبی',
  'رنگین‌کمان ملایم', 'ستاره دنباله‌دار', 'بادبان نقره‌ای', 'شکوفه رز', 'فانوس شب',
  'پرواز پروانه', 'شعله برنزی', 'موج زمردی', 'حلقه الماس', 'باران سکه',
  'تاج نوری', 'سوارکار باد', 'آذرخش بنفش', 'قالیچه پرنده', 'گردباد ستاره',
  'ورود VIP نقره‌ای', 'کالسکه نورانی', 'اژدهای یخی', 'بال‌های طلایی', 'فواره جواهر',
  'ورود شوالیه', 'شمشیر نورانی', 'جشن شبانه', 'چتر سلطنتی', 'طوفان الماس',
  'ورود VIP طلایی', 'عقاب زرین', 'اسب بال‌دار', 'قطار سلطنتی', 'آتش‌بازی کاخ',
  'ققنوس سرخ', 'شهاب کیهانی', 'دروازه بهشت', 'تخت روان شاه', 'هاله امپراتور',
  'اژدهای کهکشانی', 'کاخ پرنده DARA', 'سفینه الماس', 'نور جاودانگی', 'فرمانروای طوفان',
  'بزرگداشت سلطان', 'ملکه روشنایی', 'انفجار کهکشان', 'تاجگذاری زنده', 'ورود اسطوره‌ای DARA',
];

const AVATAR_NAMES_50 = [
  'بانوی زرین', 'شاهزاده آفتاب', 'شوالیه نقره‌ای', 'پری دریایی', 'جادوگر یاقوت',
  'سوارکار صحرا', 'ملکه نیلوفر', 'نگهبان جنگل', 'ستاره شب', 'سلطان برنز',
  'شهبانوی فیروزه', 'کماندار زمرد', 'فرمانده لاجورد', 'دختر ماه', 'پسر آذرخش',
  'تاجدار عقیق', 'سفیر صلح', 'ملکه گل سرخ', 'شوالیه یخ', 'قهرمان میدان',
  'شاهزاده آمیتیست', 'بانوی کهکشان', 'جنگجوی طلایی', 'صیاد طوفان', 'ملکه ابریشم',
  'دلاور یاقوتی', 'جادوگر ستاره', 'سلطان دریا', 'فرشته صبح', 'ناظر شب',
  'امیر الماس', 'شهبانوی تاجدار', 'سامورایی نور', 'نگهبان آتش', 'پادشاه برف',
  'ملکه ققنوس', 'سردار کیهان', 'الهه بهار', 'قهرمان افسانه‌ای', 'سلطان سایه',
  'تکاور خورشید', 'بانوی اسطوره', 'امپراتور زمرد', 'ملکه کیهانی', 'افسانه الماس',
  'فرمانروای DARA', 'شاه شاهان', 'ملکه جاویدان', 'نگهبان تاج ابدی', 'اسطوره شماره ۱',
];

function build50Series(
  prefix: string,
  names: string[],
  folder: string,
  category: UnityAssetItem['category'],
  width: number,
  height: number,
  baseScale: number,
  isNineSlice: boolean,
  nineSlice: UnityAssetItem['nineSlice'] | undefined,
  subtitleBuilder: (tier: TierLevel, idx: number) => string,
  unityUsage: string,
  recommendedIndices: number[]
): UnityAssetItem[] {
  return names.map((name, i) => {
    const idx = i + 1;
    const tier = getTierForIndex(idx);
    const { price, currency } = getSteppedPrice(idx, baseScale);
    const isRec = recommendedIndices.includes(idx);
    return {
      id: `${prefix}_${pad2(idx)}`,
      fileName: `${prefix}_${pad2(idx)}_tier${tier}.png`,
      folder,
      titleFa: `${name} (${pad2(idx)})`,
      subtitleFa: subtitleBuilder(tier, idx),
      category,
      width,
      height,
      hasAlpha: true,
      isNineSlice,
      nineSlice,
      unityUsage,
      tier,
      tierIndex: idx,
      price,
      currency,
      isRecommended: isRec,
      discountPercent: isRec ? (tier >= 4 ? 30 : 40) : undefined,
      isAnimated: true,
    };
  });
}

export function generateTieredCatalogAssets(): UnityAssetItem[] {
  const frames50 = build50Series(
    'frame',
    FRAME_NAMES_50,
    '09_Shop_Frames_50',
    'shop_frames',
    340,
    340,
    1.2,
    false,
    undefined,
    (t, idx) => `قاب آواتار شفاف سطح ${t} · طراحی پلکانی شماره ${idx}`,
    'Avatar Frame Overlay روی تصویر دایره‌ای کاربر (مرکز کاملاً شفاف)',
    [10, 22, 35, 45, 50]
  );

  const dice50 = build50Series(
    'dice',
    DICE_NAMES_50,
    '10_Shop_Dice_50',
    'shop_dice',
    256,
    256,
    0.9,
    false,
    undefined,
    (t, idx) => `اسکین تاس سه‌بعدی سطح ${t} · مدل شماره ${idx}`,
    'Shop Dice Skin & Board Dice Sprite',
    [12, 24, 36, 44, 50]
  );

  const pawns50 = build50Series(
    'pawn',
    PAWN_NAMES_50,
    '11_Shop_Pawns_50',
    'shop_pawns',
    380,
    240,
    1.0,
    false,
    undefined,
    (t, idx) => `ست ۴ مهره منچ سطح ${t} · مجموعه شماره ${idx}`,
    'Mensch Board Pawn Set Preview & Shop Item',
    [15, 28, 38, 46, 50]
  );

  const gifts50 = build50Series(
    'gift',
    GIFT_NAMES_50,
    '12_Gifts_50',
    'gifts',
    320,
    320,
    1.15,
    false,
    undefined,
    (t, idx) => `هدیه اختصاصی اتاق صوتی و منچ (${idx <= 22 ? 'سکه‌ای' : 'الماسی'}) · سطح ${t}`,
    'Voice Room & Mensch In-Match Virtual Gift Sprite',
    [14, 26, 28, 31, 40, 50]
  );

  const bubbles50 = build50Series(
    'bubble',
    BUBBLE_NAMES_50,
    '13_Chat_Bubbles_50',
    'chat_bubbles',
    520,
    130,
    0.85,
    true,
    { left: 48, bottom: 26, right: 48, top: 26 },
    (t, idx) => `حباب چت اختصاصی 9-Slice سطح ${t} · مدل ${idx}`,
    'Image Type: Sliced برای پیام‌های چت اتاق صوتی و لابی',
    [11, 25, 34, 47, 50]
  );

  const vip50 = build50Series(
    'vip',
    VIP_NAMES_50,
    '14_VIP_Badges_50',
    'vip_badges',
    240,
    240,
    1.35,
    false,
    undefined,
    (t, idx) => `مدال و نشان پروفایل سطح ${t} · رتبه ${idx}`,
    'Profile & Voice Seat Prestige Medal Sprite',
    [13, 21, 32, 42, 50]
  );

  const entrance50 = build50Series(
    'entrance',
    ENTRANCE_NAMES_50,
    '15_Entrance_Banners_50',
    'entrance_banners',
    840,
    170,
    1.45,
    true,
    { left: 110, bottom: 32, right: 110, top: 32 },
    (t, idx) => `بنر افکت ورود به اتاق سطح ${t} · طرح ${idx}`,
    'VIP Room Entrance Notification Banner (Image Type: Sliced)',
    [19, 29, 39, 48, 50]
  );

  const avatars50 = build50Series(
    'avatar',
    AVATAR_NAMES_50,
    '21_Profile_Avatars_50',
    'avatars',
    256,
    256,
    1.1,
    false,
    undefined,
    (t, idx) => `آواتار اختصاصی پروفایل و اتاق صوتی · طرح شماره ${idx} (سطح ${t})`,
    'Circular Player Avatar Portrait Sprite (256x256 RGBA)',
    [7, 18, 29, 41, 50]
  );

  const shopUiAndBundles: UnityAssetItem[] = [
    {
      id: 'shop_price_box_coin_9slice',
      fileName: 'shop_price_box_coin_9slice.png',
      folder: '16_Shop_UI_And_PriceBoxes',
      titleFa: 'کادر قیمت سکه زیر کارت (9-Slice)',
      subtitleFa: 'کادر اختصاصی زیر هر آیتم برای نمایش قیمت سکه',
      category: 'shop_ui',
      width: 300,
      height: 76,
      hasAlpha: true,
      isNineSlice: true,
      nineSlice: { left: 32, bottom: 18, right: 32, top: 18 },
      unityUsage: 'کادر مجزای قیمت در پایین کارت فروشگاه (Image Type: Sliced)',
    },
    {
      id: 'shop_price_box_gem_9slice',
      fileName: 'shop_price_box_gem_9slice.png',
      folder: '16_Shop_UI_And_PriceBoxes',
      titleFa: 'کادر قیمت الماس زیر کارت (9-Slice)',
      subtitleFa: 'کادر بنفش-آبی زیر کارت آیتم‌های ویژه با آیکون الماس',
      category: 'shop_ui',
      width: 300,
      height: 76,
      hasAlpha: true,
      isNineSlice: true,
      nineSlice: { left: 32, bottom: 18, right: 32, top: 18 },
      unityUsage: 'کادر مجزای قیمت الماسی در پایین کارت فروشگاه',
    },
    {
      id: 'shop_price_box_vip_9slice',
      fileName: 'shop_price_box_vip_9slice.png',
      folder: '16_Shop_UI_And_PriceBoxes',
      titleFa: 'کادر قیمت طلایی پیشنهادی (9-Slice)',
      subtitleFa: 'کادر طلایی براق برای قیمت‌های تخفیف‌خورده و پیشنهادی',
      category: 'shop_ui',
      width: 300,
      height: 76,
      hasAlpha: true,
      isNineSlice: true,
      nineSlice: { left: 32, bottom: 18, right: 32, top: 18 },
      unityUsage: 'کادر قیمت آیتم‌های پیشنهادی ویژه',
    },
    {
      id: 'shop_recommended_banner_9slice',
      fileName: 'shop_recommended_banner_9slice.png',
      folder: '16_Shop_UI_And_PriceBoxes',
      titleFa: 'بنر پیشنهادی ویژه فروشگاه',
      subtitleFa: 'کادر عریض «پیشنهادی امروز» با صندوقچه گنج و تخفیف ویژه',
      category: 'shop_recommended',
      width: 980,
      height: 280,
      hasAlpha: true,
      isNineSlice: true,
      nineSlice: { left: 56, bottom: 48, right: 56, top: 48 },
      unityUsage: 'Shop Featured / Recommended Offer Banner',
      isRecommended: true,
      discountPercent: 50,
      isAnimated: true,
    },
    {
      id: 'shop_royal_pass_banner',
      fileName: 'shop_royal_pass_banner.png',
      folder: '16_Shop_UI_And_PriceBoxes',
      titleFa: 'بنر رویال پس ماهانه (Royal Pass)',
      subtitleFa: 'پیشنهاد اشتراک VIP با جوایز پلکانی و تاج طلایی',
      category: 'shop_recommended',
      width: 980,
      height: 260,
      hasAlpha: true,
      isNineSlice: true,
      nineSlice: { left: 56, bottom: 48, right: 56, top: 48 },
      unityUsage: 'Season Pass / VIP Subscription Banner',
      isRecommended: true,
      price: 4900,
      currency: 'gem',
      discountPercent: 40,
      isAnimated: true,
    },
    {
      id: 'shop_bundle_starter',
      fileName: 'shop_bundle_starter.png',
      folder: '16_Shop_UI_And_PriceBoxes',
      titleFa: 'پکیج پیشنهادی شروع سریع',
      subtitleFa: '۱۰,۰۰۰ سکه + ۵۰۰ الماس + قاب طلایی هدیه',
      category: 'shop_recommended',
      width: 360,
      height: 360,
      hasAlpha: true,
      isNineSlice: false,
      unityUsage: 'Starter Bundle Shop Card',
      isRecommended: true,
      price: 290,
      currency: 'gem',
      discountPercent: 60,
      isAnimated: true,
    },
    {
      id: 'shop_bundle_mega_gems',
      fileName: 'shop_bundle_mega_gems.png',
      folder: '16_Shop_UI_And_PriceBoxes',
      titleFa: 'پکیج پیشنهادی گنج الماس',
      subtitleFa: 'کیسه و صندوق الماس‌های درخشان فروشگاه',
      category: 'shop_recommended',
      width: 360,
      height: 360,
      hasAlpha: true,
      isNineSlice: false,
      unityUsage: 'Mega Gem Pack Shop Icon',
      isRecommended: true,
      price: 15000,
      currency: 'coin',
      discountPercent: 35,
      isAnimated: true,
    },
    {
      id: 'badge_recommended_ribbon',
      fileName: 'badge_recommended_ribbon.png',
      folder: '16_Shop_UI_And_PriceBoxes',
      titleFa: 'برچسب طلایی «پیشنهادی»',
      subtitleFa: 'نوار روبان گوشه کارت برای آیتم‌های پیشنهادی',
      category: 'shop_ui',
      width: 170,
      height: 68,
      hasAlpha: true,
      isNineSlice: true,
      nineSlice: { left: 24, bottom: 16, right: 24, top: 16 },
      unityUsage: 'Recommended Corner Tag',
    },
    {
      id: 'shop_category_strip_all',
      fileName: 'shop_category_strip_all.png',
      folder: '16_Shop_UI_And_PriceBoxes',
      titleFa: 'نوار دسته‌بندی کامل فروشگاه (۹ تب)',
      subtitleFa: 'پیشنهادی، قاب، تاس، مهره، هدیه، حباب چت، VIP، افکت ورود، سکه',
      category: 'shop_ui',
      width: 1040,
      height: 110,
      hasAlpha: true,
      isNineSlice: false,
      unityUsage: 'Horizontal ScrollRect Shop Tabs',
    },
  ];

  return [
    ...shopUiAndBundles,
    ...frames50,
    ...dice50,
    ...pawns50,
    ...gifts50,
    ...bubbles50,
    ...vip50,
    ...entrance50,
    ...avatars50,
  ];
}
