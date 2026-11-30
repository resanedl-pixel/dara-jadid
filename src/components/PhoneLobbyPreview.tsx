import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Crown,
  Dices,
  Edit3,
  Eye,
  Flame,
  Gem,
  Gift,
  Home,
  Image as ImageIcon,
  Lock,
  Mic,
  Plus,
  Settings,
  Shield,
  ShoppingBag,
  Sparkles,
  Users,
} from 'lucide-react';
import { PreviewScreenTab, TierLevel, UnityAssetItem } from '../types/assets';
import { UNITY_ASSET_CATALOG } from '../utils/assetCatalog';
import { getLevelXpRequired } from '../utils/luxurySystemsCatalog';
import {
  MENSCH_MODES,
  VOICE_HOT_BOOST_TIERS,
  VOICE_ROOM_CATEGORIES,
} from '../utils/menschAndSocialCatalog';
import { LuxurySystemsPreview, SystemsSubTab } from './LuxurySystemsPreview';
import { MenschArenaPreview } from './MenschArenaPreview';
import {
  BlockedUserEntry,
  SettingsAndSocialPreview,
  SocialSubTab,
} from './SettingsAndSocialPreview';

interface PhoneLobbyPreviewProps {
  renderedUrls: Record<string, string>;
  selectedAssetId: string;
  onSelectAsset: (assetId: string) => void;
  activeScreen: PreviewScreenTab;
  onChangeScreen: (screen: PreviewScreenTab) => void;
  onEnsureRendered: (ids: string[]) => void;
  systemsSubTab?: SystemsSubTab;
  requestedSocialSubTab?: { tab: SocialSubTab; dmTargetName?: string; ts: number } | null;
}

interface HotspotDef {
  assetId: string;
  label: string;
  style: string;
}

const LOBBY_HOTSPOTS: HotspotDef[] = [
  { assetId: 'hud_avatar_full', label: 'آواتار', style: 'top-[1.5%] left-[2.5%] w-[18%] h-[10.5%]' },
  { assetId: 'hud_nameplate_panel', label: 'نام بازیکن', style: 'top-[2%] left-[20%] w-[27%] h-[6.2%]' },
  { assetId: 'hud_coin_bar', label: 'سکه', style: 'top-[1.5%] left-[50%] w-[31%] h-[4.5%]' },
  { assetId: 'hud_gem_bar', label: 'الماس', style: 'top-[6.2%] left-[50%] w-[31%] h-[4.5%]' },
  { assetId: 'btn_circle_bell', label: 'اعلان‌ها', style: 'top-[1.5%] left-[84%] w-[13.5%] h-[7%]' },
  { assetId: 'btn_circle_gear', label: 'تنظیمات', style: 'top-[9%] left-[84%] w-[13.5%] h-[7%]' },
  { assetId: 'logo_dara_full', label: 'لوگوی DARA', style: 'top-[12%] left-[12%] w-[76%] h-[25%]' },
  { assetId: 'banner_mensch_full', label: 'بنر بازی منچ', style: 'top-[40.5%] left-[3%] w-[94%] h-[20%]' },
  { assetId: 'card_voice_full', label: 'اتاق‌های صوتی', style: 'top-[62.2%] left-[3%] w-[45.5%] h-[12.2%]' },
  { assetId: 'card_social_full', label: 'شبکه اجتماعی', style: 'top-[62.2%] left-[51.5%] w-[45.5%] h-[12.2%]' },
  { assetId: 'card_shop_full', label: 'فروشگاه', style: 'top-[75.8%] left-[3%] w-[45.5%] h-[12.2%]' },
  { assetId: 'card_tournaments_full', label: 'مسابقات', style: 'top-[75.8%] left-[51.5%] w-[45.5%] h-[12.2%]' },
  { assetId: 'nav_dock_full', label: 'منوی پایین', style: 'bottom-[0%] left-[0%] w-[100%] h-[11%]' },
];

type ShopSubCategory =
  | 'toman_store'
  | 'boosters'
  | 'recommended'
  | 'shop_frames'
  | 'shop_dice'
  | 'shop_pawns'
  | 'gifts'
  | 'chat_bubbles'
  | 'vip_badges'
  | 'entrance_banners';

const SHOP_TABS: { id: ShopSubCategory; label: string }[] = [
  { id: 'toman_store', label: 'سکه و الماس (تومان)' },
  { id: 'boosters', label: 'شتاب‌دهنده منچ (تومان)' },
  { id: 'recommended', label: 'پیشنهادی' },
  { id: 'shop_frames', label: 'قاب‌ها (۵۰)' },
  { id: 'shop_dice', label: 'تاس‌ها (۵۰)' },
  { id: 'shop_pawns', label: 'مهره‌ها (۵۰)' },
  { id: 'gifts', label: 'هدایا (۵۰)' },
  { id: 'chat_bubbles', label: 'حباب چت (۵۰)' },
  { id: 'vip_badges', label: 'VIP (۵۰)' },
  { id: 'entrance_banners', label: 'ورود (۵۰)' },
];

export function PhoneLobbyPreview({
  renderedUrls,
  selectedAssetId,
  onSelectAsset,
  activeScreen,
  onChangeScreen,
  onEnsureRendered,
  systemsSubTab = 'loading',
  requestedSocialSubTab: externalSocialRequest,
}: PhoneLobbyPreviewProps) {
  const [showReference, setShowReference] = useState(false);
  const [showSliceBoxes, setShowSliceBoxes] = useState(true);
  const [showGiftDrawer, setShowGiftDrawer] = useState(true);
  const [voiceViewMode, setVoiceViewMode] = useState<'stage' | 'hot_list'>('hot_list');
  const [userRoomPinnedRow1, setUserRoomPinnedRow1] = useState(true);
  const [boostModalOpen, setBoostModalOpen] = useState(false);
  const [selectedBoostId, setSelectedBoostId] = useState(VOICE_HOT_BOOST_TIERS[1].id);
  const [shopTab, setShopTab] = useState<ShopSubCategory>('shop_frames');
  const [shopTierFilter, setShopTierFilter] = useState<TierLevel | 0>(0);
  const [activeBgId, setActiveBgId] = useState<string>('bg_palace_lobby');

  // Shared Avatar + Blocklist + Social Routing
  const [selectedAvatarId, setSelectedAvatarId] = useState<string>('avatar_01');
  const [customAvatarDataUrl, setCustomAvatarDataUrl] = useState<string | null>(null);
  const [blockedUsers, setBlockedUsers] = useState<BlockedUserEntry[]>([
    { id: 'b1', name: 'کاربر_ناشناس۹۹', reason: 'ارسال اسپم در چت' },
  ]);
  const [internalSocialRequest, setInternalSocialRequest] = useState<{
    tab: SocialSubTab;
    dmTargetName?: string;
    ts: number;
  } | null>(null);

  // Shared 1..500 Room & User XP Progression (Diamond Gifts Only!) + Currency
  const [userLevel, setUserLevel] = useState<number>(24);
  const [userXp, setUserXp] = useState<number>(480);
  const [roomLevel, setRoomLevel] = useState<number>(18);
  const [roomXp, setRoomXp] = useState<number>(320);
  const [diamonds, setDiamonds] = useState<number>(2350);

  // Voice Room Creation, Full Host Settings, Custom Title, Categories & Mensch Invite
  const [customRoomTitle, setCustomRoomTitle] = useState<string>('شب‌نشینی کاخ DARAQueen');
  const [customTitleModalOpen, setCustomTitleModalOpen] = useState<boolean>(false);
  const [draftRoomTitle, setDraftRoomTitle] = useState<string>('شب‌نشینی کاخ DARAQueen');
  const [activeVoiceCategory, setActiveVoiceCategory] = useState<string>('hot_suggested');
  const [voiceMenschInviteOpen, setVoiceMenschInviteOpen] = useState<boolean>(false);
  const [invitedMenschModeId, setInvitedMenschModeId] = useState<string | undefined>(undefined);
  const [giftXpTarget, setGiftXpTarget] = useState<'room' | 'user'>('room');
  const [voiceGiftFeedback, setVoiceGiftFeedback] = useState<string | null>(null);

  // Voice Room Create & Settings State
  const [voiceCreateModalOpen, setVoiceCreateModalOpen] = useState<boolean>(false);
  const [voiceSettingsModalOpen, setVoiceSettingsModalOpen] = useState<boolean>(false);
  const [roomSeatCount, setRoomSeatCount] = useState<4 | 8 | 12 | 16>(8);
  const [roomPassword, setRoomPassword] = useState<string>('');
  const [roomWelcomeRule, setRoomWelcomeRule] = useState<string>('خوش اومدید! احترام متقابل یادتون نره 👑');
  const [roomFreeMic, setRoomFreeMic] = useState<boolean>(true);
  const [roomSlowChat, setRoomSlowChat] = useState<boolean>(false);
  const [roomAllowMenschInvite, setRoomAllowMenschInvite] = useState<boolean>(true);
  const [roomAdmins, setRoomAdmins] = useState<string[]>(['آرمان_سلطان']);
  const [draftCreateName, setDraftCreateName] = useState<string>('تالار جدید من');
  const [draftCreateCat, setDraftCreateCat] = useState<string>('social_chat');
  const [draftCreateSeats, setDraftCreateSeats] = useState<4 | 8 | 12 | 16>(8);
  const [draftCreatePass, setDraftCreatePass] = useState<string>('');

  const advanceXp = (level: number, xp: number, gain: number): { level: number; xp: number } => {
    let nextLvl = Math.min(500, Math.max(1, level));
    let nextXp = Math.max(0, xp) + Math.max(0, gain);
    while (nextLvl < 500) {
      const req = getLevelXpRequired(nextLvl);
      if (nextXp >= req) {
        nextXp -= req;
        nextLvl += 1;
      } else {
        break;
      }
    }
    if (nextLvl >= 500) {
      nextLvl = 500;
      nextXp = Math.min(nextXp, getLevelXpRequired(500));
    }
    return { level: nextLvl, xp: nextXp };
  };

  const handleGainDiamondXp = (target: 'room' | 'user', xpGain: number) => {
    if (xpGain <= 0) return;
    if (target === 'room') {
      const next = advanceXp(roomLevel, roomXp, xpGain);
      setRoomLevel(next.level);
      setRoomXp(next.xp);
    } else {
      const next = advanceXp(userLevel, userXp, xpGain);
      setUserLevel(next.level);
      setUserXp(next.xp);
    }
  };

  const handleSpendDiamonds = (cost: number): boolean => {
    if (diamonds < cost) return false;
    setDiamonds((d) => d - cost);
    return true;
  };

  const backgroundOptions = useMemo(
    () => UNITY_ASSET_CATALOG.filter((a) => a.category === 'background'),
    []
  );

  useEffect(() => {
    if (selectedAssetId.startsWith('bg_')) {
      setActiveBgId(selectedAssetId);
    } else if (
      selectedAssetId === 'voice_hot_section_banner_9slice' ||
      selectedAssetId === 'voice_hot_room_card_9slice' ||
      selectedAssetId === 'voice_hot_badge_flame' ||
      selectedAssetId === 'voice_boost_modal_9slice' ||
      selectedAssetId === 'voice_boost_diamond_btn_9slice' ||
      selectedAssetId === 'voice_room_list_card' ||
      selectedAssetId === 'voice_custom_title_modal_9slice' ||
      selectedAssetId === 'voice_title_input_9slice' ||
      selectedAssetId === 'voice_create_room_modal_9slice'
    ) {
      setVoiceViewMode('hot_list');
      if (selectedAssetId === 'voice_boost_modal_9slice' || selectedAssetId === 'voice_boost_diamond_btn_9slice') {
        setBoostModalOpen(true);
      }
      if (selectedAssetId === 'voice_custom_title_modal_9slice' || selectedAssetId === 'voice_title_input_9slice') {
        setDraftRoomTitle(customRoomTitle);
        setCustomTitleModalOpen(true);
      }
      if (selectedAssetId === 'voice_create_room_modal_9slice') {
        setVoiceCreateModalOpen(true);
      }
    } else if (
      selectedAssetId === 'voice_mensch_invite_card_9slice' ||
      selectedAssetId === 'voice_btn_invite_mensch' ||
      selectedAssetId === 'voice_diamond_xp_meter_9slice' ||
      selectedAssetId === 'voice_room_settings_modal_9slice' ||
      selectedAssetId === 'voice_room_admin_panel_9slice'
    ) {
      setVoiceViewMode('stage');
      if (selectedAssetId === 'voice_mensch_invite_card_9slice') {
        setVoiceMenschInviteOpen(true);
      }
      if (selectedAssetId === 'voice_room_settings_modal_9slice' || selectedAssetId === 'voice_room_admin_panel_9slice') {
        setVoiceSettingsModalOpen(true);
      }
    }
  }, [selectedAssetId, customRoomTitle]);

  const activeUserAvatarUrl = customAvatarDataUrl || renderedUrls[selectedAvatarId] || renderedUrls['hud_avatar_portrait'];
  const activeSocialReq = internalSocialRequest || externalSocialRequest || null;

  const handleBlockUserGlobal = (name: string, reason: string) => {
    setBlockedUsers((prev) =>
      prev.some((b) => b.name === name) ? prev : [...prev, { id: `b_${Date.now()}`, name, reason }]
    );
  };

  const handleUnblockUserGlobal = (id: string) => {
    setBlockedUsers((prev) => prev.filter((b) => b.id !== id));
  };

  useEffect(() => {
    if (!renderedUrls[activeBgId]) {
      onEnsureRendered([activeBgId]);
    }
  }, [activeBgId, renderedUrls, onEnsureRendered]);

  const shopDisplayItems: UnityAssetItem[] = useMemo(() => {
    if (shopTab === 'recommended') {
      return UNITY_ASSET_CATALOG.filter((a) => a.isRecommended).slice(0, 12);
    }
    if (shopTab === 'boosters') {
      return UNITY_ASSET_CATALOG.filter((a) => a.category === 'boosters' && a.price !== undefined);
    }
    if (shopTab === 'toman_store') {
      return UNITY_ASSET_CATALOG.filter((a) => a.category === 'toman_store' && a.price !== undefined);
    }
    const items = UNITY_ASSET_CATALOG.filter((a) => a.category === shopTab);
    if (shopTierFilter === 0) {
      return items.filter((_, idx) => idx % 3 === 0 || idx >= 45).slice(0, 12);
    }
    return items.filter((a) => a.tier === shopTierFilter);
  }, [shopTab, shopTierFilter]);

  useEffect(() => {
    if (selectedAssetId.startsWith('booster_')) setShopTab('boosters');
    else if (selectedAssetId.startsWith('toman_')) setShopTab('toman_store');
  }, [selectedAssetId]);

  const voiceGiftSamples = useMemo(
    () =>
      UNITY_ASSET_CATALOG.filter(
        (a) =>
          a.category === 'gifts' &&
          a.tierIndex &&
          [1, 2, 5, 10, 21, 28, 36, 45].includes(a.tierIndex)
      ),
    []
  );

  useEffect(() => {
    if (activeScreen === 'shop') {
      const missing = shopDisplayItems.filter((i) => !renderedUrls[i.id]).map((i) => i.id);
      if (missing.length > 0) onEnsureRendered(missing);
    } else if (activeScreen === 'voice') {
      const voiceIds = [
        'voice_hot_section_banner_9slice',
        'voice_hot_room_card_9slice',
        'voice_hot_badge_flame',
        'voice_boost_modal_9slice',
        'voice_boost_diamond_btn_9slice',
        'voice_room_list_card',
        'voice_custom_title_modal_9slice',
        'voice_title_input_9slice',
        'voice_mensch_invite_card_9slice',
        'voice_btn_invite_mensch',
        'voice_diamond_xp_meter_9slice',
        'voice_category_tabs_bar',
        ...voiceGiftSamples.map((g) => g.id),
      ];
      const missing = voiceIds.filter((id) => !renderedUrls[id]);
      if (missing.length > 0) onEnsureRendered(missing);
    }
  }, [activeScreen, shopDisplayItems, voiceGiftSamples, renderedUrls, onEnsureRendered]);

  const renderClickableLayer = (
    assetId: string,
    label: string,
    className: string,
    children: React.ReactNode
  ) => {
    const selected = selectedAssetId === assetId;
    return (
      <button
        type="button"
        title={label}
        onClick={() => onSelectAsset(assetId)}
        className={`cursor-pointer transition-all duration-150 ${className} ${
          showSliceBoxes
            ? selected
              ? 'ring-2 ring-amber-400 bg-amber-400/15 rounded-lg'
              : 'hover:ring-1 hover:ring-amber-300/70 rounded-lg'
            : ''
        }`}
      >
        {children}
      </button>
    );
  };

  const formatPrice = (item: UnityAssetItem) => {
    if (!item.price) return 'ویژه';
    return item.price.toLocaleString('en-US');
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Screen Switcher */}
      <div className="flex flex-col gap-1.5">
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#0B0D14] p-1 border border-white/10">
          {[
            { id: 'lobby' as const, label: 'لابی', icon: Home },
            { id: 'mensch' as const, label: 'منچ و چت', icon: Dices },
            { id: 'shop' as const, label: 'فروشگاه', icon: ShoppingBag },
            { id: 'voice' as const, label: 'اتاق و داغ', icon: Mic },
            { id: 'social' as const, label: 'تنظیمات/فالو', icon: Users },
            { id: 'systems' as const, label: 'سطوح ۵۰۰', icon: Crown },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = !showReference && activeScreen === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setShowReference(false);
                  onChangeScreen(tab.id);
                }}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="h-3 w-3 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowReference((v) => !v)}
          className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap border ${
            showReference
              ? 'border-amber-400 bg-amber-500/20 text-amber-300'
              : 'border-white/10 bg-[#0B0D14] text-slate-400 hover:text-white'
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          <span>{showReference ? 'بستن تصویر مرجع لابی' : 'مشاهده تصویر مرجع اصلی DARA'}</span>
        </button>
      </div>

      {/* 9:16 Phone Viewport */}
      <div className="relative mx-auto w-full max-w-[360px] aspect-[9/16] overflow-hidden rounded-[28px] border-[3px] border-white/15 bg-[#120929] shadow-2xl">
        {showReference ? (
          <img
            src="/assets/aistudio/____________________DARA_1f09ec4b.png"
            alt="طرح مرجع اصلی لابی بازی DARA"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        ) : activeScreen === 'mensch' ? (
          <MenschArenaPreview
            renderedUrls={renderedUrls}
            selectedAssetId={selectedAssetId}
            onSelectAsset={onSelectAsset}
            onEnsureRendered={onEnsureRendered}
            userLevel={userLevel}
            diamonds={diamonds}
            onSpendDiamonds={handleSpendDiamonds}
            onSendUserDiamondGiftXp={(xp) => handleGainDiamondXp('user', xp)}
            initialModeId={invitedMenschModeId}
            onBack={() => onChangeScreen('lobby')}
            userAvatarUrl={activeUserAvatarUrl}
            blockedUserNames={blockedUsers.map((b) => b.name)}
            onBlockUser={handleBlockUserGlobal}
            onOpenPm={(partnerName) => {
              setInternalSocialRequest({ tab: 'pm', dmTargetName: partnerName, ts: Date.now() });
              onChangeScreen('social');
            }}
          />
        ) : activeScreen === 'social' ? (
          <SettingsAndSocialPreview
            renderedUrls={renderedUrls}
            selectedAssetId={selectedAssetId}
            onSelectAsset={onSelectAsset}
            onEnsureRendered={onEnsureRendered}
            onBack={() => onChangeScreen('lobby')}
            userLevel={userLevel}
            selectedAvatarId={selectedAvatarId}
            customAvatarDataUrl={customAvatarDataUrl}
            onSelectAvatarId={setSelectedAvatarId}
            onUploadCustomAvatar={setCustomAvatarDataUrl}
            blockedUsers={blockedUsers}
            onBlockUser={handleBlockUserGlobal}
            onUnblockUser={handleUnblockUserGlobal}
            requestedSubTab={activeSocialReq}
          />
        ) : activeScreen === 'systems' ? (
          <LuxurySystemsPreview
            renderedUrls={renderedUrls}
            selectedAssetId={selectedAssetId}
            onSelectAsset={onSelectAsset}
            onEnsureRendered={onEnsureRendered}
            initialSubTab={systemsSubTab}
            roomLevel={roomLevel}
            roomXp={roomXp}
            onSetRoomLevel={setRoomLevel}
            onGainRoomDiamondXp={(xp) => handleGainDiamondXp('room', xp)}
            userLevel={userLevel}
            userXp={userXp}
            onSetUserLevel={setUserLevel}
            onGainUserDiamondXp={(xp) => handleGainDiamondXp('user', xp)}
            onBack={() => onChangeScreen('lobby')}
          />
        ) : activeScreen === 'lobby' ? (
          <div className="relative h-full w-full select-none" dir="ltr">
            {(renderedUrls[activeBgId] || renderedUrls['bg_palace_lobby']) && (
              <img
                src={renderedUrls[activeBgId] || renderedUrls['bg_palace_lobby']}
                alt="پس‌زمینه کاخ"
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
            {renderedUrls['hud_avatar_full'] && (
              <img
                src={renderedUrls['hud_avatar_full']}
                alt="آواتار"
                className="absolute top-[1.2%] left-[2.5%] w-[17.5%] h-auto pointer-events-none"
              />
            )}
            {(customAvatarDataUrl || selectedAvatarId !== 'avatar_01') && activeUserAvatarUrl && (
              <img
                src={activeUserAvatarUrl}
                alt="آواتار انتخابی"
                className="absolute top-[2.5%] left-[5.4%] w-[11.5%] aspect-square rounded-full object-cover pointer-events-none border border-amber-300"
              />
            )}
            {renderedUrls['hud_nameplate_panel'] && (
              <img
                src={renderedUrls['hud_nameplate_panel']}
                alt="نام بازیکن"
                className="absolute top-[2.2%] left-[19.5%] w-[27.5%] h-auto pointer-events-none"
              />
            )}
            {renderedUrls['hud_coin_bar'] && (
              <img
                src={renderedUrls['hud_coin_bar']}
                alt="سکه"
                className="absolute top-[1.6%] left-[50%] w-[31%] h-auto pointer-events-none"
              />
            )}
            {renderedUrls['hud_gem_bar'] && (
              <img
                src={renderedUrls['hud_gem_bar']}
                alt="الماس"
                className="absolute top-[6.2%] left-[50%] w-[31%] h-auto pointer-events-none"
              />
            )}
            {renderedUrls['btn_circle_bell'] && (
              <img
                src={renderedUrls['btn_circle_bell']}
                alt="اعلان"
                className="absolute top-[1.5%] left-[84%] w-[13.5%] h-auto pointer-events-none"
              />
            )}
            {renderedUrls['btn_circle_gear'] && (
              <img
                src={renderedUrls['btn_circle_gear']}
                alt="تنظیمات"
                className="absolute top-[9%] left-[84%] w-[13.5%] h-auto pointer-events-none"
              />
            )}
            {renderedUrls['logo_dara_full'] && (
              <img
                src={renderedUrls['logo_dara_full']}
                alt="لوگوی DARA"
                className="absolute top-[11.5%] left-[11%] w-[78%] h-auto pointer-events-none"
              />
            )}
            {renderedUrls['banner_mensch_full'] && (
              <img
                src={renderedUrls['banner_mensch_full']}
                alt="بنر منچ"
                className="absolute top-[40.5%] left-[3%] w-[94%] h-auto pointer-events-none"
              />
            )}
            {renderedUrls['card_voice_full'] && (
              <img
                src={renderedUrls['card_voice_full']}
                alt="اتاق‌های صوتی"
                className="absolute top-[62.4%] left-[3%] w-[45.5%] h-auto pointer-events-none"
              />
            )}
            {renderedUrls['card_social_full'] && (
              <img
                src={renderedUrls['card_social_full']}
                alt="شبکه اجتماعی"
                className="absolute top-[62.4%] left-[51.5%] w-[45.5%] h-auto pointer-events-none"
              />
            )}
            {renderedUrls['card_shop_full'] && (
              <img
                src={renderedUrls['card_shop_full']}
                alt="فروشگاه"
                className="absolute top-[75.8%] left-[3%] w-[45.5%] h-auto pointer-events-none"
              />
            )}
            {renderedUrls['card_tournaments_full'] && (
              <img
                src={renderedUrls['card_tournaments_full']}
                alt="مسابقات"
                className="absolute top-[75.8%] left-[51.5%] w-[45.5%] h-auto pointer-events-none"
              />
            )}
            {renderedUrls['nav_dock_full'] && (
              <img
                src={renderedUrls['nav_dock_full']}
                alt="منوی پایین"
                className="absolute bottom-0 left-0 w-full h-auto pointer-events-none"
              />
            )}

            {showSliceBoxes &&
              LOBBY_HOTSPOTS.map((spot) => {
                const isSelected = selectedAssetId === spot.assetId;
                return (
                  <button
                    key={spot.assetId}
                    type="button"
                    title={spot.label}
                    onClick={() => onSelectAsset(spot.assetId)}
                    className={`absolute rounded-md transition-all duration-150 cursor-pointer ${spot.style} ${
                      isSelected
                        ? 'border-2 border-amber-400 bg-amber-400/15'
                        : 'border border-transparent hover:border-amber-300/70 hover:bg-amber-300/10'
                    }`}
                  >
                    <span className="sr-only">{spot.label}</span>
                  </button>
                );
              })}
          </div>
        ) : activeScreen === 'shop' ? (
          /* ---------- SHOP SCREEN WITH SEPARATE CATEGORIES, RECOMMENDED HERO & UNDER-CARD PRICE BOXES ---------- */
          <div className="relative h-full w-full select-none flex flex-col justify-between overflow-hidden">
            {(renderedUrls[activeBgId] || renderedUrls['bg_palace_lobby']) && (
              <img
                src={renderedUrls[activeBgId] || renderedUrls['bg_palace_lobby']}
                alt="پس‌زمینه"
                className="absolute inset-0 h-full w-full object-cover opacity-35 blur-[2px]"
              />
            )}
            <div className="relative z-10 flex flex-col h-full">
              {/* Shop Header with Back Button */}
              <div className="relative w-full shrink-0">
                {renderClickableLayer(
                  'shop_header_bar',
                  'هدر فروشگاه',
                  'w-full block shrink-0',
                  renderedUrls['shop_header_bar'] && (
                    <img src={renderedUrls['shop_header_bar']} alt="هدر فروشگاه" className="w-full h-auto" />
                  )
                )}
                <button
                  type="button"
                  onClick={() => {
                    onSelectAsset('btn_back_royal');
                    onChangeScreen('lobby');
                  }}
                  className="absolute top-2 right-2 z-20 inline-flex items-center gap-0.5 rounded-full bg-black/60 border border-amber-400/60 px-2 py-0.5 text-[9px] font-bold text-amber-200 hover:bg-black/80 cursor-pointer"
                >
                  <ArrowRight className="h-3 w-3" />
                  <span>بازگشت</span>
                </button>
              </div>

              {/* Separate Scrollable Shop Categories */}
              <div className="flex items-center gap-1 overflow-x-auto px-2 py-1.5 border-b border-amber-400/20 bg-[#140a2d]/80 shrink-0">
                {SHOP_TABS.map((tab) => {
                  const active = shopTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setShopTab(tab.id)}
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-gradient-to-b from-yellow-300 to-amber-500 text-slate-950 shadow'
                          : 'bg-purple-950/70 text-slate-200 border border-purple-400/30 hover:border-amber-400/60'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Scrollable Shop Content */}
              <div className="flex-1 overflow-y-auto px-2 py-2 flex flex-col gap-2">
                {/* Recommended Special Offer Banner */}
                <button
                  type="button"
                  onClick={() => onSelectAsset('shop_recommended_banner_9slice')}
                  className="relative w-full rounded-xl overflow-hidden cursor-pointer hover:ring-1 hover:ring-amber-300 shrink-0"
                >
                  {renderedUrls['shop_recommended_banner_9slice'] ? (
                    <img
                      src={renderedUrls['shop_recommended_banner_9slice']}
                      alt="پیشنهادی ویژه"
                      className="w-full h-auto"
                    />
                  ) : (
                    <div className="h-16 bg-purple-900/60 rounded-xl flex items-center justify-center text-[10px] text-amber-300">
                      پیشنهادی ویژه فروشگاه
                    </div>
                  )}
                </button>

                {/* Progressive Tier Selector (1..5) */}
                {shopTab !== 'recommended' && (
                  <div className="flex items-center justify-between gap-1 px-0.5">
                    <span className="text-[9px] text-amber-300 font-semibold flex items-center gap-1">
                      <Sparkles className="h-2.5 w-2.5" />
                      سطح پلکانی:
                    </span>
                    <div className="flex items-center gap-1">
                      {[0, 1, 2, 3, 4, 5].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setShopTierFilter(t as TierLevel | 0)}
                          className={`rounded px-1.5 py-0.5 text-[9px] font-bold cursor-pointer ${
                            shopTierFilter === t
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-white/10 text-slate-300 hover:bg-white/20'
                          }`}
                        >
                          {t === 0 ? 'همه' : `T${t}`}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Shop Grid with Dedicated Price Box Underneath Every Card */}
                <div className={`grid ${shopTab === 'boosters' ? 'grid-cols-2' : 'grid-cols-3'} gap-2 pb-2`}>
                  {shopDisplayItems.map((item) => {
                    const isFrame = item.category === 'shop_frames';
                    const isSelected = selectedAssetId === item.id;
                    const priceBoxId =
                      item.currency === 'toman'
                        ? 'shop_price_box_toman_9slice'
                        : item.isRecommended
                        ? 'shop_price_box_vip_9slice'
                        : item.currency === 'gem'
                        ? 'shop_price_box_gem_9slice'
                        : 'shop_price_box_coin_9slice';

                    return (
                      <div key={item.id} className="flex flex-col gap-1">
                        {/* Upper Item Card */}
                        <button
                          type="button"
                          onClick={() => onSelectAsset(item.id)}
                          className={`relative flex flex-col items-center justify-between rounded-xl p-1.5 cursor-pointer transition-all border ${
                            isSelected
                              ? 'border-amber-400 bg-purple-900/85 ring-1 ring-amber-400'
                              : 'border-amber-400/35 bg-[#230e49]/85 hover:border-amber-300'
                          }`}
                        >
                          {item.isRecommended && (
                            <span className="absolute -top-1.5 -right-1 rounded bg-amber-400 px-1 py-0.2 text-[7px] font-black text-slate-950 shadow">
                              پیشنهادی
                            </span>
                          )}
                          {item.boosterHours && (
                            <span className="self-start text-[7.5px] font-bold text-cyan-300">
                              {item.boosterHours} ساعته منچ
                            </span>
                          )}
                          {!item.boosterHours && item.tier && (
                            <span className="self-start text-[7px] font-mono-tech text-amber-200/80">
                              T{item.tier}
                            </span>
                          )}

                          <div className="relative flex h-12 w-full items-center justify-center my-0.5">
                            {isFrame && renderedUrls['hud_avatar_portrait'] && (
                              <img
                                src={renderedUrls['hud_avatar_portrait']}
                                alt=""
                                className="absolute h-8 w-8 rounded-full object-cover opacity-85"
                              />
                            )}
                            {renderedUrls[item.id] ? (
                              <img
                                src={renderedUrls[item.id]}
                                alt={item.titleFa}
                                className="relative z-10 max-h-12 max-w-full object-contain"
                              />
                            ) : (
                              <div className="h-8 w-8 rounded-full bg-white/10 animate-pulse" />
                            )}
                          </div>

                          <span className="text-[8px] font-bold text-slate-100 truncate max-w-full">
                            {item.titleFa}
                          </span>
                          {item.boosterPerksFa && (
                            <span className="text-[7.5px] font-semibold text-amber-300 truncate max-w-full">
                              {item.boosterPerksFa}
                            </span>
                          )}
                        </button>

                        {/* Dedicated Price Box Underneath Card */}
                        <button
                          type="button"
                          title="کلیک برای انتخاب PNG کادر قیمت"
                          onClick={() => onSelectAsset(priceBoxId)}
                          className={`relative h-5 w-full rounded-md border flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                            item.currency === 'toman'
                              ? 'bg-gradient-to-b from-emerald-600 to-emerald-900 border-amber-300 text-amber-100'
                              : item.isRecommended
                              ? 'bg-gradient-to-b from-amber-300 to-amber-500 border-yellow-100 text-slate-950'
                              : item.currency === 'gem'
                              ? 'bg-[#172554] border-sky-400/70 text-sky-200'
                              : 'bg-[#2e1065] border-amber-400/70 text-amber-200'
                          }`}
                        >
                          {item.currency === 'gem' && renderedUrls['icon_diamond_blue'] && (
                            <img src={renderedUrls['icon_diamond_blue']} alt="" className="h-3 w-3" />
                          )}
                          {item.currency === 'coin' && renderedUrls['icon_coin_gold'] && (
                            <img src={renderedUrls['icon_coin_gold']} alt="" className="h-3 w-3" />
                          )}
                          <span className="text-[8px] font-extrabold font-mono-tech">
                            {formatPrice(item)}
                            {item.currency === 'toman' ? ' ت' : ''}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Nav */}
              {renderClickableLayer(
                'nav_dock_full',
                'منوی پایین',
                'w-full block shrink-0',
                renderedUrls['nav_dock_full'] && (
                  <img src={renderedUrls['nav_dock_full']} alt="منوی پایین" className="w-full h-auto" />
                )
              )}
            </div>
          </div>
        ) : (
          /* ---------- VOICE ROOM: HOT SECTION (DIAMOND ROW-1 BOOST) + LIVE STAGE & 50 EXACT GIFTS ---------- */
          <div className="relative h-full w-full select-none flex flex-col justify-between overflow-hidden">
            {(renderedUrls[activeBgId === 'bg_palace_lobby' ? 'voice_room_bg' : activeBgId] ||
              renderedUrls['voice_room_bg']) && (
              <img
                src={
                  renderedUrls[activeBgId === 'bg_palace_lobby' ? 'voice_room_bg' : activeBgId] ||
                  renderedUrls['voice_room_bg']
                }
                alt="پس‌زمینه اتاق صوتی"
                onClick={() =>
                  onSelectAsset(activeBgId === 'bg_palace_lobby' ? 'voice_room_bg' : activeBgId)
                }
                className="absolute inset-0 h-full w-full object-cover cursor-pointer"
              />
            )}

            {/* Universal Back + Sub-View Switcher inside Voice Room */}
            <div className="relative z-20 flex items-center gap-1 bg-[#0b061a]/95 p-1.5 border-b border-amber-400/25 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onSelectAsset('btn_back_royal');
                  if (voiceViewMode === 'stage') setVoiceViewMode('hot_list');
                  else onChangeScreen('lobby');
                }}
                className="inline-flex items-center gap-0.5 rounded-md bg-white/10 hover:bg-white/20 px-1.5 py-1 text-[9px] font-bold text-amber-200 cursor-pointer shrink-0"
              >
                <ArrowRight className="h-3 w-3" />
                <span>بازگشت</span>
              </button>
              <div className="grid grid-cols-2 gap-1 flex-1">
                <button
                  type="button"
                  onClick={() => setVoiceViewMode('hot_list')}
                  className={`flex items-center justify-center gap-1 rounded-md py-1 text-[9.5px] font-bold cursor-pointer whitespace-nowrap ${
                    voiceViewMode === 'hot_list'
                      ? 'bg-gradient-to-b from-orange-400 to-rose-600 text-white shadow'
                      : 'bg-purple-950/60 text-slate-300 hover:text-white'
                  }`}
                >
                  <Flame className="h-3 w-3" />
                  <span>بخش داغ و ساخت اتاق</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVoiceViewMode('stage')}
                  className={`flex items-center justify-center gap-1 rounded-md py-1 text-[9.5px] font-bold cursor-pointer whitespace-nowrap ${
                    voiceViewMode === 'stage'
                      ? 'bg-gradient-to-b from-yellow-300 to-amber-500 text-slate-950'
                      : 'bg-purple-950/60 text-slate-300 hover:text-white'
                  }`}
                >
                  <Mic className="h-3 w-3" />
                  <span>داخل اتاق و تنظیمات</span>
                </button>
              </div>
            </div>

            {voiceViewMode === 'hot_list' ? (
              <div className="relative z-10 flex-1 flex flex-col p-2.5 gap-2 overflow-y-auto">
                {/* Stylish Row-1 Hot Section Banner */}
                <button
                  type="button"
                  onClick={() => onSelectAsset('voice_hot_section_banner_9slice')}
                  className="w-full rounded-xl overflow-hidden border border-orange-400/60 cursor-pointer shrink-0 hover:border-amber-300"
                >
                  {renderedUrls['voice_hot_section_banner_9slice'] ? (
                    <img
                      src={renderedUrls['voice_hot_section_banner_9slice']}
                      alt="تالار طلایی اتاق‌های داغ · صدرنشینان سطر اول"
                      className="w-full h-auto"
                    />
                  ) : (
                    <div className="py-2 text-center text-xs font-black text-amber-300 bg-rose-950">
                      تالار طلایی اتاق‌های داغ · صدرنشینان سطر اول
                    </div>
                  )}
                </button>

                {/* Live Room & User 1..500 XP Pill + Create Voice Room CTA + Custom Room Naming */}
                <div className="flex items-center justify-between gap-1 rounded-xl border border-amber-400/40 bg-[#140a2d]/95 px-2 py-1.5 shrink-0">
                  <div className="flex items-center gap-1 min-w-0">
                    <span className="rounded bg-purple-800/90 border border-amber-400/40 px-1.5 py-0.5 text-[8px] font-black text-amber-200 whitespace-nowrap">
                      اتاق Lv.{roomLevel}
                    </span>
                    <span className="rounded bg-sky-900/70 border border-sky-400/40 px-1.5 py-0.5 text-[8px] font-black text-sky-200 whitespace-nowrap">
                      کاربر Lv.{userLevel}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setVoiceCreateModalOpen(true);
                        onSelectAsset('voice_create_room_modal_9slice');
                      }}
                      className="inline-flex items-center gap-0.5 rounded-lg bg-gradient-to-b from-emerald-400 to-emerald-600 px-2 py-0.5 text-[8.5px] font-black text-slate-950 shadow cursor-pointer"
                    >
                      <Plus className="h-2.5 w-2.5" />
                      <span>ساخت اتاق</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDraftRoomTitle(customRoomTitle);
                        setCustomTitleModalOpen(true);
                        onSelectAsset('voice_custom_title_modal_9slice');
                      }}
                      className="inline-flex items-center gap-0.5 rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 px-2 py-0.5 text-[8.5px] font-black text-slate-950 shadow cursor-pointer"
                    >
                      <Edit3 className="h-2.5 w-2.5" />
                      <span>نام اتاق</span>
                    </button>
                  </div>
                </div>

                {/* Enriched & Suggested Voice Room Categories Strip */}
                <div className="flex items-center gap-1 overflow-x-auto pb-0.5 shrink-0">
                  {VOICE_ROOM_CATEGORIES.map((cat) => {
                    const active = activeVoiceCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setActiveVoiceCategory(cat.id);
                          onSelectAsset('voice_category_tabs_bar');
                        }}
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[8.5px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'border-amber-300 bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 shadow'
                            : cat.isSuggested
                            ? 'border-rose-400/50 bg-rose-950/75 text-amber-200 hover:border-amber-300'
                            : 'border-purple-400/35 bg-[#1b0b38]/90 text-slate-200 hover:border-amber-300'
                        }`}
                      >
                        {cat.labelFa}
                      </button>
                    );
                  })}
                </div>

                {/* Boost Room CTA */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-sky-400/50 bg-[#140a2d]/90 px-2.5 py-1.5 shrink-0">
                  <div className="flex flex-col">
                    <span className="text-[9.5px] font-extrabold text-sky-200">
                      درخشش اتاق در صدر سطر اول تالار داغ
                    </span>
                    <span className="text-[8px] text-amber-200">
                      با الماس زدن، نام اتاقت در ویترین نخست می‌درخشد
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setBoostModalOpen(true);
                      onSelectAsset('voice_boost_modal_9slice');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-b from-sky-300 to-blue-600 px-2 py-1 text-[9px] font-black text-slate-950 shadow cursor-pointer shrink-0"
                  >
                    <Gem className="h-3 w-3" />
                    <span>بوست الماس</span>
                  </button>
                </div>

                {/* Hot Pinned Row 1 Room (Displays Custom Room Title) */}
                {userRoomPinnedRow1 && (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectAsset('voice_hot_room_card_9slice')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectAsset('voice_hot_room_card_9slice');
                      }
                    }}
                    className="relative w-full rounded-xl overflow-hidden border-2 border-amber-400 shadow-lg cursor-pointer shrink-0 hover:brightness-105"
                  >
                    {renderedUrls['voice_hot_room_card_9slice'] ? (
                      <img
                        src={renderedUrls['voice_hot_room_card_9slice']}
                        alt="اتاق داغ سطر اول"
                        className="w-full h-auto"
                      />
                    ) : (
                      <div className="p-3 bg-rose-950 text-xs font-bold text-amber-200">
                        سطر اول: {customRoomTitle} (بوست الماس فعال)
                      </div>
                    )}
                    <div className="px-2.5 py-1 bg-[#1e0a36]/95 border-t border-amber-400/40 flex items-center justify-between gap-2">
                      <span className="text-[9.5px] font-black text-amber-200 truncate">
                        👑 {customRoomTitle}
                      </span>
                      <span className="text-[8px] font-bold text-sky-300 shrink-0">
                        سطح {roomLevel} · {roomXp}/{getLevelXpRequired(roomLevel)} XP
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectAsset('voice_hot_badge_flame');
                      }}
                      className="absolute top-1.5 left-1.5 rounded-full bg-gradient-to-r from-orange-500 to-rose-600 px-2 py-0.5 text-[8px] font-black text-white shadow cursor-pointer"
                    >
                      صدرنشین سطر اول 🔥
                    </button>
                  </div>
                )}

                {/* Other Filtered Rooms */}
                {[
                  { title: 'تورنمنت منچ الماسی VIP', cat: 'mensch_tourney', sub: 'سطح ۱۴۵ اتاق · ۹۸ نفر آنلاین' },
                  { title: 'چالش الماس شبانه کاخ DARA', cat: 'diamond_challenge', sub: 'سطح ۲۲۰ اتاق · ۱۲۴ نفر آنلاین' },
                  { title: 'کافه‌شبانه و گپ دوستانه', cat: 'night_cafe', sub: 'سطح ۶۴ اتاق · ۶۴ نفر آنلاین' },
                ]
                  .filter(
                    (r) =>
                      activeVoiceCategory === 'all' ||
                      activeVoiceCategory === 'hot_suggested' ||
                      r.cat === activeVoiceCategory
                  )
                  .map((r, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        onSelectAsset('voice_room_list_card');
                        setVoiceViewMode('stage');
                      }}
                      className="flex items-center justify-between rounded-xl border border-purple-400/40 bg-[#1e0b3b]/90 px-3 py-2 text-right cursor-pointer hover:border-amber-300"
                    >
                      <div className="flex flex-col">
                        <span className="text-[10.5px] font-extrabold text-white">{r.title}</span>
                        <span className="text-[9px] text-purple-200">{r.sub}</span>
                      </div>
                      <span className="rounded-md bg-purple-800 px-2 py-0.5 text-[9px] font-bold text-amber-200">
                        ورود
                      </span>
                    </button>
                  ))}

                {/* Diamond Boost Modal Overlay */}
                {boostModalOpen && (
                  <div className="absolute inset-0 z-30 flex flex-col justify-center bg-black/75 backdrop-blur-[2px] p-3">
                    <div className="flex flex-col gap-2 rounded-2xl border-2 border-sky-400 bg-gradient-to-b from-[#2e1065] to-[#0f0824] p-3 shadow-2xl">
                      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                        <span className="text-xs font-black text-amber-300">
                          انتقال اتاق به سطر اول (بخش داغ)
                        </span>
                        <button
                          type="button"
                          onClick={() => setBoostModalOpen(false)}
                          className="rounded bg-white/10 px-2 py-0.5 text-[9.5px] text-white cursor-pointer"
                        >
                          بستن
                        </button>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        {VOICE_HOT_BOOST_TIERS.map((bt) => {
                          const active = selectedBoostId === bt.id;
                          return (
                            <button
                              key={bt.id}
                              type="button"
                              onClick={() => setSelectedBoostId(bt.id)}
                              className={`flex items-center justify-between rounded-xl border px-2.5 py-2 text-right cursor-pointer ${
                                active
                                  ? 'border-sky-300 bg-sky-900/45 ring-1 ring-sky-400'
                                  : 'border-white/10 bg-purple-950/60'
                              }`}
                            >
                              <div className="flex flex-col">
                                <span className="text-[10px] font-bold text-white">{bt.titleFa}</span>
                                <span className="text-[8.5px] text-amber-200">{bt.durationFa}</span>
                              </div>
                              <span className="inline-flex items-center gap-1 rounded-md bg-sky-500/20 border border-sky-400/50 px-2 py-0.5 text-[9.5px] font-black text-sky-200">
                                {bt.diamonds} الماس 💎
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const chosen = VOICE_HOT_BOOST_TIERS.find((b) => b.id === selectedBoostId);
                          if (chosen) handleSpendDiamonds(chosen.diamonds);
                          setUserRoomPinnedRow1(true);
                          setBoostModalOpen(false);
                          onSelectAsset('voice_boost_diamond_btn_9slice');
                        }}
                        className="mt-1 w-full rounded-xl bg-gradient-to-b from-sky-300 via-sky-400 to-blue-600 py-2 text-xs font-black text-slate-950 shadow-lg hover:brightness-110 cursor-pointer"
                      >
                        زدن الماس و صعود به سطر اول بخش داغ 🔥
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="relative z-10 flex flex-col flex-1 justify-between overflow-hidden">
                {/* Top Room Header (Custom Room Name + Room Level Diamond XP + Invite Mensch CTA) */}
                <div className="flex flex-col gap-1 pt-1 px-1.5">
                  <div className="flex items-center justify-between gap-1 rounded-xl border border-amber-400/50 bg-[#170930]/95 px-2 py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setDraftRoomTitle(customRoomTitle);
                        setCustomTitleModalOpen(true);
                        onSelectAsset('voice_top_room_header');
                      }}
                      className="flex flex-col text-right min-w-0 cursor-pointer"
                    >
                      <span className="text-[9.5px] font-black text-amber-200 truncate">
                        {roomPassword ? '🔐 ' : '🎙️ '}
                        {customRoomTitle} ✎
                      </span>
                      <span className="text-[8px] font-bold text-sky-300">
                        سطح {roomLevel} اتاق · {roomSeatCount} صندلی · {roomXp}/{getLevelXpRequired(roomLevel)} XP
                      </span>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        title="تنظیمات کامل و مدیریت اتاق"
                        onClick={() => {
                          setVoiceSettingsModalOpen(true);
                          onSelectAsset('voice_room_settings_modal_9slice');
                        }}
                        className="rounded-lg bg-white/10 hover:bg-white/20 p-1 text-amber-200 cursor-pointer"
                      >
                        <Settings className="h-3 w-3" />
                      </button>
                      {roomAllowMenschInvite && (
                        <button
                          type="button"
                          onClick={() => {
                            setVoiceMenschInviteOpen(true);
                            onSelectAsset('voice_btn_invite_mensch');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 px-2 py-1 text-[8.5px] font-black text-slate-950 shadow cursor-pointer"
                        >
                          <Dices className="h-3 w-3" />
                          <span>دعوت منچ</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Diamond XP Meter PNG Layer */}
                  {renderClickableLayer(
                    'voice_diamond_xp_meter_9slice',
                    'نوار XP الماسی سطح اتاق',
                    'w-full block',
                    <div className="w-full rounded-lg border border-sky-400/40 bg-[#120726]/90 px-2 py-1 flex items-center justify-between gap-2">
                      <span className="text-[8px] font-bold text-sky-200">
                        نوار XP الماسی اتاق (۱ تا ۵۰۰)
                      </span>
                      <div className="flex-1 h-1.5 rounded-full bg-slate-900 overflow-hidden border border-sky-400/30">
                        <div
                          className="h-full bg-gradient-to-r from-sky-400 to-amber-400 transition-all duration-300"
                          style={{
                            width: `${Math.min(100, Math.round((roomXp / getLevelXpRequired(roomLevel)) * 100))}%`,
                          }}
                        />
                      </div>
                      <span className="text-[8px] font-mono-tech text-amber-300">
                        💎 {diamonds.toLocaleString('en-US')}
                      </span>
                    </div>
                  )}

                  {renderClickableLayer(
                    'voice_category_tabs_bar',
                    '۱۲ دسته‌بندی اتاق صوتی',
                    'w-full block',
                    renderedUrls['voice_category_tabs_bar'] && (
                      <img
                        src={renderedUrls['voice_category_tabs_bar']}
                        alt="دسته‌بندی‌ها"
                        className="w-full h-auto"
                      />
                    )
                  )}
                </div>

                {/* Dynamic Mic Seats Grid (4 / 8 / 12 / 16) */}
                <div className="grid grid-cols-4 gap-1 px-3 py-0.5 max-h-[120px] overflow-y-auto">
                  {Array.from({ length: roomSeatCount }).map((_, idx) => {
                    const seatId =
                      idx === 0
                        ? 'voice_seat_speaking'
                        : idx === 3 || idx === 7 || idx >= 12
                        ? 'voice_seat_locked'
                        : 'voice_seat_empty';
                    return (
                      <button
                        key={`${seatId}_${idx}`}
                        type="button"
                        onClick={() => onSelectAsset(seatId)}
                        className={`cursor-pointer rounded-lg transition-all ${
                          selectedAssetId === seatId ? 'ring-1 ring-amber-400' : 'hover:bg-white/5'
                        }`}
                      >
                        {renderedUrls[seatId] && (
                          <img src={renderedUrls[seatId]} alt={seatId} className="w-full h-auto" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Chat Bubble + Live Gift XP Feedback */}
                <div className="px-3 flex flex-col gap-1">
                  {voiceGiftFeedback && (
                    <div className="rounded-lg border border-sky-400/60 bg-sky-950/90 px-2 py-0.5 text-[8.5px] font-bold text-amber-200 text-center">
                      {voiceGiftFeedback}
                    </div>
                  )}
                  {renderClickableLayer(
                    'voice_chat_bubble_9slice',
                    'حباب پیام اتاق صوتی',
                    'w-[78%] block',
                    renderedUrls['voice_chat_bubble_9slice'] && (
                      <img
                        src={renderedUrls['voice_chat_bubble_9slice']}
                        alt="چت"
                        className="w-full h-auto"
                      />
                    )
                  )}
                </div>

                {/* Gift Drawer Overlay with Diamond-Only XP Upgrade Target */}
                {showGiftDrawer && (
                  <div className="relative mx-1.5 rounded-2xl overflow-hidden border border-amber-400/50 bg-[#1e0b3a]/95 p-2 shadow-2xl">
                    <div className="flex items-center justify-between mb-1 px-0.5 gap-1">
                      <span className="text-[9.5px] font-bold text-amber-300 truncate">
                        هدایای الماسی = ارتقای XP
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setGiftXpTarget('room')}
                          className={`rounded px-1.5 py-0.5 text-[8px] font-bold cursor-pointer ${
                            giftXpTarget === 'room'
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-white/10 text-slate-300'
                          }`}
                        >
                          به اتاق
                        </button>
                        <button
                          type="button"
                          onClick={() => setGiftXpTarget('user')}
                          className={`rounded px-1.5 py-0.5 text-[8px] font-bold cursor-pointer ${
                            giftXpTarget === 'user'
                              ? 'bg-sky-400 text-slate-950'
                              : 'bg-white/10 text-slate-300'
                          }`}
                        >
                          به کاربر
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {voiceGiftSamples.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => {
                            onSelectAsset(g.id);
                            if (g.currency === 'gem') {
                              const cost = g.price ?? 100;
                              if (handleSpendDiamonds(cost)) {
                                const xpGain = Math.max(40, Math.round(cost * 1.5));
                                handleGainDiamondXp(giftXpTarget, xpGain);
                                setVoiceGiftFeedback(
                                  `💎 هدیه الماسی ${g.titleFa} ارسال شد · +${xpGain} XP به سطح ${
                                    giftXpTarget === 'room' ? 'اتاق' : 'کاربر'
                                  }`
                                );
                              } else {
                                setVoiceGiftFeedback('الماس کافی برای ارسال این هدیه نیست!');
                              }
                            } else {
                              setVoiceGiftFeedback(
                                `🪙 هدیه سکه‌ای ${g.titleFa} ارسال شد (۰ XP — ارتقا فقط با الماس)`
                              );
                            }
                          }}
                          className={`flex flex-col items-center rounded-lg p-1 cursor-pointer transition-all ${
                            selectedAssetId === g.id
                              ? 'ring-2 ring-amber-400 bg-amber-400/15'
                              : 'bg-white/5 hover:bg-white/10'
                          }`}
                        >
                          {renderedUrls[g.id] && (
                            <img
                              src={renderedUrls[g.id]}
                              alt={g.titleFa}
                              className="h-8 w-8 object-contain"
                            />
                          )}
                          <span className="text-[7.5px] font-semibold text-white truncate max-w-full">
                            {g.titleFa}
                          </span>
                          <span
                            className={`text-[7px] font-mono-tech font-bold ${
                              g.currency === 'gem' ? 'text-sky-300' : 'text-amber-300'
                            }`}
                          >
                            {formatPrice(g)} {g.currency === 'gem' ? 'الماس' : 'سکه'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Voice-to-Mensch Invitation Modal */}
                {voiceMenschInviteOpen && (
                  <div className="absolute inset-0 z-30 flex flex-col justify-center bg-black/75 backdrop-blur-[2px] p-3">
                    <div className="flex flex-col gap-2 rounded-2xl border-2 border-amber-400 bg-gradient-to-b from-[#2e1065] to-[#0f0824] p-3 shadow-2xl">
                      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                        <span className="text-xs font-black text-amber-300">
                          دعوت به منچ از اتاق صوتی 🎲
                        </span>
                        <button
                          type="button"
                          onClick={() => setVoiceMenschInviteOpen(false)}
                          className="rounded bg-white/10 px-2 py-0.5 text-[9.5px] text-white cursor-pointer"
                        >
                          بستن
                        </button>
                      </div>
                      <span className="text-[9px] text-purple-200">
                        میز منچ را انتخاب کنید تا دعوت‌نامه مستقیم داخل اتاق «{customRoomTitle}» ارسال شود:
                      </span>
                      <div className="flex flex-col gap-1.5 max-h-[190px] overflow-y-auto">
                        {MENSCH_MODES.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              setInvitedMenschModeId(m.id);
                              setVoiceMenschInviteOpen(false);
                              onSelectAsset('voice_mensch_invite_card_9slice');
                              onChangeScreen('mensch');
                            }}
                            className="flex items-center justify-between rounded-xl border border-amber-400/40 bg-[#1a0b38] px-2.5 py-1.5 text-right hover:border-amber-300 cursor-pointer"
                          >
                            <div className="flex flex-col">
                              <span className="text-[10px] font-black text-white">{m.titleFa}</span>
                              <span className="text-[8px] text-amber-200">{m.playersFa}</span>
                            </div>
                            <span className="rounded-lg bg-gradient-to-b from-emerald-400 to-emerald-600 px-2 py-0.5 text-[8.5px] font-black text-slate-950">
                              دعوت و ورود
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Bottom Voice Toolbar */}
                <div className="px-1 pb-1 flex flex-col gap-1">
                  {renderClickableLayer(
                    'voice_bottom_toolbar',
                    'نوار ابزار اتاق صوتی',
                    'w-full block',
                    renderedUrls['voice_bottom_toolbar'] && (
                      <img
                        src={renderedUrls['voice_bottom_toolbar']}
                        alt="نوار ابزار صوتی"
                        className="w-full h-auto"
                      />
                    )
                  )}
                </div>
              </div>
            )}

            {/* Shared Custom Room Title Editor Modal (Works from Hot List & Stage Header) */}
            {customTitleModalOpen && (
              <div className="absolute inset-0 z-30 flex flex-col justify-center bg-black/75 backdrop-blur-[2px] p-3">
                <div className="flex flex-col gap-2 rounded-2xl border-2 border-amber-400 bg-gradient-to-b from-[#2e1065] to-[#0f0824] p-3 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                    <span className="text-xs font-black text-amber-300">
                      نام‌گذاری دلخواه اتاق صوتی
                    </span>
                    <button
                      type="button"
                      onClick={() => setCustomTitleModalOpen(false)}
                      className="rounded bg-white/10 px-2 py-0.5 text-[9.5px] text-white cursor-pointer"
                    >
                      بستن
                    </button>
                  </div>
                  <span className="text-[9px] text-slate-300">
                    نام دلخواه اتاق خود را بنویسید (نمایش در صدر سطر اول و داخل اتاق):
                  </span>
                  <input
                    type="text"
                    value={draftRoomTitle}
                    onFocus={() => onSelectAsset('voice_title_input_9slice')}
                    onChange={(e) => setDraftRoomTitle(e.target.value)}
                    placeholder="مثلا: کاخ موسیقی و منچ شبانه..."
                    className="w-full rounded-xl border border-amber-400/70 bg-[#140826] px-2.5 py-2 text-xs font-bold text-white focus:border-amber-300 focus:outline-none"
                  />
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {['کافه VIP شبانه ☕', 'دورهمی منچ بازان 🎲', 'شب شعر و موسیقی 🎵'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setDraftRoomTitle(preset)}
                        className="rounded-md bg-white/10 hover:bg-white/20 px-2 py-0.5 text-[8.5px] text-amber-200 cursor-pointer"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (draftRoomTitle.trim()) {
                        setCustomRoomTitle(draftRoomTitle.trim());
                      }
                      setCustomTitleModalOpen(false);
                      onSelectAsset('voice_custom_title_modal_9slice');
                    }}
                    className="mt-1 inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 py-1.5 text-xs font-black text-slate-950 shadow cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>ثبت نام اتاق</span>
                  </button>
                </div>
              </div>
            )}

            {/* Create Voice Room Modal */}
            {voiceCreateModalOpen && (
              <div className="absolute inset-0 z-30 flex flex-col justify-center bg-black/80 backdrop-blur-[2px] p-2.5">
                <div className="flex flex-col gap-1.5 rounded-2xl border-2 border-emerald-400 bg-gradient-to-b from-[#3b0764] to-[#0f0824] p-3 shadow-2xl max-h-[92%] overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                    <span className="text-xs font-black text-amber-300">ساخت اتاق صوتی جدید 🎙️</span>
                    <button
                      type="button"
                      onClick={() => setVoiceCreateModalOpen(false)}
                      className="rounded bg-white/10 px-2 py-0.5 text-[9px] text-white cursor-pointer"
                    >
                      بستن
                    </button>
                  </div>

                  <label className="text-[9px] font-bold text-amber-200">نام اتاق صوتی:</label>
                  <input
                    type="text"
                    value={draftCreateName}
                    onChange={(e) => setDraftCreateName(e.target.value)}
                    placeholder="نام دلخواه اتاق..."
                    className="rounded-xl border border-amber-400/60 bg-[#140826] px-2.5 py-1.5 text-[10px] font-bold text-white focus:outline-none"
                  />

                  <label className="text-[9px] font-bold text-amber-200">دسته‌بندی اتاق:</label>
                  <select
                    value={draftCreateCat}
                    onChange={(e) => setDraftCreateCat(e.target.value)}
                    className="rounded-xl border border-purple-400/50 bg-[#140826] px-2 py-1.5 text-[9.5px] text-white"
                  >
                    {VOICE_ROOM_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.labelFa}
                      </option>
                    ))}
                  </select>

                  <label className="text-[9px] font-bold text-amber-200">تعداد صندلی میکروفون:</label>
                  <div className="grid grid-cols-4 gap-1">
                    {([4, 8, 12, 16] as const).map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => {
                          setDraftCreateSeats(cnt);
                          onSelectAsset('voice_room_mic_count_chip_9slice');
                        }}
                        className={`rounded-lg py-1 text-[9px] font-black cursor-pointer ${
                          draftCreateSeats === cnt
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-white/10 text-slate-200'
                        }`}
                      >
                        {cnt} نفر
                      </button>
                    ))}
                  </div>

                  <label className="text-[9px] font-bold text-amber-200">رمز عبور اتاق (اختیاری):</label>
                  <input
                    type="text"
                    value={draftCreatePass}
                    onFocus={() => onSelectAsset('voice_room_password_box_9slice')}
                    onChange={(e) => setDraftCreatePass(e.target.value)}
                    placeholder="خالی = اتاق عمومی بدون رمز"
                    className="rounded-xl border border-purple-400/50 bg-[#140826] px-2.5 py-1 text-[9.5px] text-white"
                  />

                  <label className="text-[9px] font-bold text-amber-200">قوانین و پیام خوش‌آمدگویی:</label>
                  <input
                    type="text"
                    value={roomWelcomeRule}
                    onChange={(e) => setRoomWelcomeRule(e.target.value)}
                    className="rounded-xl border border-purple-400/50 bg-[#140826] px-2.5 py-1 text-[9.5px] text-white"
                  />

                  <button
                    type="button"
                    onClick={() => {
                      if (draftCreateName.trim()) setCustomRoomTitle(draftCreateName.trim());
                      setActiveVoiceCategory(draftCreateCat);
                      setRoomSeatCount(draftCreateSeats);
                      setRoomPassword(draftCreatePass.trim());
                      setVoiceCreateModalOpen(false);
                      setVoiceViewMode('stage');
                      onSelectAsset('voice_create_room_modal_9slice');
                    }}
                    className="mt-1 rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 py-2 text-xs font-black text-slate-950 shadow cursor-pointer"
                  >
                    تایید و ساخت اتاق صوتی 🎙️
                  </button>
                </div>
              </div>
            )}

            {/* Full In-Room Host Settings & Admin Management Modal */}
            {voiceSettingsModalOpen && (
              <div className="absolute inset-0 z-30 flex flex-col justify-center bg-black/80 backdrop-blur-[2px] p-2.5">
                <div className="flex flex-col gap-1.5 rounded-2xl border-2 border-amber-400 bg-gradient-to-b from-[#312E81] to-[#0f0824] p-3 shadow-2xl max-h-[92%] overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                    <span className="text-xs font-black text-amber-300">تنظیمات کامل اتاق و مدیران ⚙️</span>
                    <button
                      type="button"
                      onClick={() => setVoiceSettingsModalOpen(false)}
                      className="rounded bg-white/10 px-2 py-0.5 text-[9px] text-white cursor-pointer"
                    >
                      بستن
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-[9px] text-white bg-black/30 rounded-lg px-2 py-1">
                    <span className="inline-flex items-center gap-1">
                      <Lock className="h-3 w-3 text-amber-300" />
                      <span>قفل و رمز اتاق:</span>
                    </span>
                    <input
                      type="text"
                      value={roomPassword}
                      onChange={(e) => setRoomPassword(e.target.value)}
                      placeholder="بدون رمز"
                      className="w-24 rounded border border-purple-400/50 bg-[#140826] px-1.5 py-0.5 text-[9px] text-white text-center"
                    />
                  </div>

                  <div className="grid grid-cols-4 gap-1">
                    {([4, 8, 12, 16] as const).map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setRoomSeatCount(cnt)}
                        className={`rounded-lg py-1 text-[8.5px] font-bold cursor-pointer ${
                          roomSeatCount === cnt ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-200'
                        }`}
                      >
                        {cnt} صندلی
                      </button>
                    ))}
                  </div>

                  {[
                    { label: 'میکروفون آزاد برای مهمانان', val: roomFreeMic, set: setRoomFreeMic },
                    { label: 'حالت چت آهسته (ضد اسپم)', val: roomSlowChat, set: setRoomSlowChat },
                    { label: 'نمایش دکمه دعوت منچ در اتاق', val: roomAllowMenschInvite, set: setRoomAllowMenschInvite },
                  ].map((opt) => (
                    <div key={opt.label} className="flex items-center justify-between rounded-lg bg-white/5 px-2 py-1 text-[9px] text-white">
                      <span>{opt.label}</span>
                      <button
                        type="button"
                        onClick={() => opt.set(!opt.val)}
                        className={`rounded-full px-2 py-0.5 text-[8px] font-black cursor-pointer ${
                          opt.val ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {opt.val ? 'فعال' : 'غیرفعال'}
                      </button>
                    </div>
                  ))}

                  {/* Room Background Picker */}
                  <div
                    onClick={() => onSelectAsset('voice_room_bg_picker_9slice')}
                    className="rounded-lg border border-purple-400/40 bg-black/30 p-1.5 cursor-pointer"
                  >
                    <div className="text-[8.5px] font-bold text-amber-200 mb-1">انتخاب پس‌زمینه اتاق:</div>
                    <div className="grid grid-cols-3 gap-1">
                      {[
                        { id: 'bg_voice_terrace', label: 'تراس شبانه' },
                        { id: 'bg_royal_throne', label: 'تخت یاقوت' },
                        { id: 'bg_cosmic_arena', label: 'آرنا کیهانی' },
                      ].map((bg) => (
                        <button
                          key={bg.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveBgId(bg.id === 'bg_royal_throne' ? 'bg_ruby_throne' : bg.id);
                          }}
                          className="rounded bg-purple-900/70 py-1 text-[8px] font-bold text-white hover:bg-purple-700 cursor-pointer"
                        >
                          {bg.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Co-Host Admin Panel */}
                  <div
                    onClick={() => onSelectAsset('voice_room_admin_panel_9slice')}
                    className="rounded-lg border border-sky-400/35 bg-black/30 p-1.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-[8.5px] font-bold text-sky-200 mb-1">
                      <span className="inline-flex items-center gap-1">
                        <Shield className="h-2.5 w-2.5" />
                        <span>مدیران اتاق ({roomAdmins.length}):</span>
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!roomAdmins.includes('سارا')) setRoomAdmins((a) => [...a, 'سارا']);
                        }}
                        className="rounded bg-sky-500/25 px-1.5 py-0.2 text-[8px] text-sky-200 cursor-pointer"
                      >
                        + افزودن مدیر
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {roomAdmins.map((ad) => (
                        <span key={ad} className="rounded bg-purple-800 px-1.5 py-0.5 text-[8px] text-amber-200">
                          {ad} 👑
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setVoiceSettingsModalOpen(false)}
                    className="rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 py-1.5 text-xs font-black text-slate-950 cursor-pointer"
                  >
                    ذخیره تنظیمات اتاق
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Background Switcher (12 Palace & Arena Themes) */}
      <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0B0D14] px-2.5 py-1.5 text-xs">
        <span className="inline-flex items-center gap-1.5 text-slate-300 font-medium shrink-0">
          <ImageIcon className="h-3.5 w-3.5 text-amber-400" />
          <span>پس‌زمینه ({backgroundOptions.length}):</span>
        </span>
        <select
          value={activeBgId}
          onChange={(e) => {
            const bgId = e.target.value;
            setActiveBgId(bgId);
            onSelectAsset(bgId);
          }}
          className="flex-1 min-w-0 rounded border border-white/10 bg-[#141722] px-2 py-1 text-[11px] text-amber-200 focus:border-amber-400 focus:outline-none cursor-pointer"
        >
          {backgroundOptions.map((bg) => (
            <option key={bg.id} value={bg.id}>
              {bg.titleFa}
            </option>
          ))}
        </select>
      </div>

      {/* Preview Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 px-1">
        {activeScreen === 'voice' && !showReference ? (
          <button
            type="button"
            onClick={() => setShowGiftDrawer((v) => !v)}
            className="inline-flex items-center gap-1 text-amber-400 hover:text-amber-300 font-medium cursor-pointer"
          >
            <Gift className="h-3.5 w-3.5" />
            <span>{showGiftDrawer ? 'بستن پنل هدایا' : 'نمایش پنل هدایا'}</span>
          </button>
        ) : (
          <span>برای انتخاب و دانلود هر بخش، روی آن کلیک کنید</span>
        )}

        <button
          type="button"
          onClick={() => setShowSliceBoxes((v) => !v)}
          className="text-amber-400 hover:text-amber-300 font-medium cursor-pointer"
        >
          {showSliceBoxes ? 'مخفی کردن کادر برش' : 'نمایش کادر برش'}
        </button>
      </div>
    </div>
  );
}
