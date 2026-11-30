export type AssetCategoryId =
  | 'all'
  | 'mensch_modes'
  | 'room_leveling'
  | 'user_leveling'
  | 'voice_room'
  | 'gifts'
  | 'avatars'
  | 'clans_ranking'
  | 'settings_social'
  | 'toman_store'
  | 'boosters'
  | 'loading_ui'
  | 'invite_system'
  | 'daily_rewards'
  | 'shop_recommended'
  | 'shop_frames'
  | 'shop_dice'
  | 'shop_pawns'
  | 'chat_bubbles'
  | 'vip_badges'
  | 'entrance_banners'
  | 'shop_ui'
  | 'background'
  | 'logo'
  | 'hud'
  | 'hero'
  | 'cards'
  | 'icons'
  | 'bottom_nav';

export type PreviewScreenTab = 'lobby' | 'mensch' | 'shop' | 'voice' | 'social' | 'systems';
export type TierLevel = 1 | 2 | 3 | 4 | 5;
export type CurrencyType = 'coin' | 'gem' | 'toman';

export interface NineSliceBorder {
  left: number;
  bottom: number;
  right: number;
  top: number;
}

export interface UnityAssetItem {
  id: string;
  fileName: string;
  folder: string;
  titleFa: string;
  subtitleFa: string;
  category: Exclude<AssetCategoryId, 'all'>;
  width: number;
  height: number;
  hasAlpha: boolean;
  isNineSlice: boolean;
  nineSlice?: NineSliceBorder;
  unityUsage: string;
  tier?: TierLevel;
  tierIndex?: number; // 1..500
  price?: number;
  currency?: CurrencyType;
  isRecommended?: boolean;
  discountPercent?: number;
  isAnimated?: boolean;
  isFreeUnlock?: boolean;
  unlockLevel?: number;
  boosterHours?: number;
  boosterPerksFa?: string;
  previewHotspot?: {
    top: string;
    left: string;
    width: string;
    height: string;
  };
}

export interface LobbyTextConfig {
  gameTitle: string;
  slogan: string;
  playerName: string;
  levelText: string;
  starScore: string;
  coins: string;
  gems: string;
  notifCount: string;
  msgCount: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCta: string;
  cardVoiceTitle: string;
  cardVoiceSub: string;
  cardSocialTitle: string;
  cardSocialSub: string;
  cardShopTitle: string;
  cardShopSub: string;
  cardTourneyTitle: string;
  cardTourneySub: string;
  navHome: string;
  navGames: string;
  navRank: string;
  navMessages: string;
  navProfile: string;
  blankMode: boolean;
}

export const DEFAULT_LOBBY_CONFIG: LobbyTextConfig = {
  gameTitle: 'DARA',
  slogan: 'بازی کن، دوست پیدا کن، لذت ببر',
  playerName: 'DARAQueen',
  levelText: 'سطح ۱۲',
  starScore: '1250',
  coins: '48,750',
  gems: '2,350',
  notifCount: '3',
  msgCount: '5',
  heroTitle: 'بازی منچ',
  heroSubtitle: 'چهار حالت جذاب و هیجان‌انگیز',
  heroCta: 'شروع بازی',
  cardVoiceTitle: 'اتاق‌های صوتی',
  cardVoiceSub: 'گفت‌وگو و معاشرت',
  cardSocialTitle: 'شبکه اجتماعی',
  cardSocialSub: 'دوستان و دنبال‌کنندگان',
  cardShopTitle: 'فروشگاه',
  cardShopSub: 'قاب، تاس و آیتم‌ها',
  cardTourneyTitle: 'مسابقات و رویدادها',
  cardTourneySub: 'جوایز ارزشمند',
  navHome: 'خانه',
  navGames: 'بازی‌ها',
  navRank: 'رتبه‌بندی',
  navMessages: 'پیام‌ها',
  navProfile: 'پروفایل',
  blankMode: false,
};

export const TIER_LABELS: Record<TierLevel, string> = {
  1: 'سطح ۱ · پایه',
  2: 'سطح ۲ · نایاب',
  3: 'سطح ۳ · حماسی',
  4: 'سطح ۴ · افسانه‌ای',
  5: 'سطح ۵ · اسطوره‌ای',
};

export const ASSET_CATEGORIES: { id: AssetCategoryId; label: string }[] = [
  { id: 'all', label: 'همه لایه‌ها' },
  { id: 'mensch_modes', label: 'منچ (زیربخش‌ها، چت، ویس و تاس مجدد)' },
  { id: 'room_leveling', label: 'سطوح ۱ تا ۵۰۰ اتاق و قاب رایگان' },
  { id: 'user_leveling', label: 'سطوح ۱ تا ۵۰۰ کاربر و قاب رایگان' },
  { id: 'voice_room', label: 'اتاق صوتی، ساخت اتاق و تنظیمات' },
  { id: 'gifts', label: 'هدایا با طرح اختصاصی (۵۰)' },
  { id: 'avatars', label: 'آواتارهای پروفایل (۵۰)' },
  { id: 'clans_ranking', label: 'اتحادها، رتبه‌بندی و پیام خصوصی' },
  { id: 'settings_social', label: 'تنظیمات، پروفایل، مسدودسازی و صفحات' },
  { id: 'toman_store', label: 'فروش سکه و الماس (تومان)' },
  { id: 'boosters', label: 'شتاب‌دهنده منچ (تومان)' },
  { id: 'loading_ui', label: 'لودینگ و زیرنویس راهنما' },
  { id: 'invite_system', label: 'دعوت دوستان (۱ تا ۳۰)' },
  { id: 'daily_rewards', label: 'جایزه روزانه (۷ روزه)' },
  { id: 'background', label: 'پس‌زمینه‌ها (۱۲)' },
  { id: 'shop_recommended', label: 'پیشنهادی ویژه' },
  { id: 'shop_frames', label: 'قاب آواتار فروشگاه (۵۰)' },
  { id: 'shop_dice', label: 'تاس‌ها (۵۰)' },
  { id: 'shop_pawns', label: 'مهره‌های منچ (۵۰)' },
  { id: 'chat_bubbles', label: 'حباب چت (۵۰)' },
  { id: 'vip_badges', label: 'نشان VIP (۵۰)' },
  { id: 'entrance_banners', label: 'افکت ورود (۵۰)' },
  { id: 'shop_ui', label: 'کادر قیمت و رابط فروشگاه' },
  { id: 'logo', label: 'لوگو و تاج' },
  { id: 'hud', label: 'نوار بالا (HUD)' },
  { id: 'hero', label: 'بنر منچ' },
  { id: 'cards', label: 'کارت‌های منو' },
  { id: 'icons', label: 'آیکون‌های شفاف' },
  { id: 'bottom_nav', label: 'منوی پایین' },
];
