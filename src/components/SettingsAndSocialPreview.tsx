import {
  ArrowRight,
  Ban,
  Camera,
  Check,
  Copy,
  Crown,
  Edit3,
  Gift,
  Lock,
  Mail,
  Plus,
  Send,
  Settings,
  Shield,
  ShieldAlert,
  Sparkles,
  Trophy,
  Unlock,
  User,
  UserCheck,
  UserPlus,
  Users,
  Volume2,
} from 'lucide-react';
import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import { UNITY_ASSET_CATALOG } from '../utils/assetCatalog';

export type SocialSubTab = 'profile' | 'clans' | 'ranking' | 'pm' | 'settings' | 'followers';

export interface BlockedUserEntry {
  id: string;
  name: string;
  reason: string;
}

interface SettingsAndSocialPreviewProps {
  renderedUrls: Record<string, string>;
  selectedAssetId: string;
  onSelectAsset: (assetId: string) => void;
  onEnsureRendered: (ids: string[]) => void;
  onBack?: () => void;
  userLevel?: number;
  selectedAvatarId?: string;
  customAvatarDataUrl?: string | null;
  onSelectAvatarId?: (avatarId: string) => void;
  onUploadCustomAvatar?: (dataUrl: string | null) => void;
  blockedUsers?: BlockedUserEntry[];
  onBlockUser?: (name: string, reason: string) => void;
  onUnblockUser?: (id: string) => void;
  requestedSubTab?: { tab: SocialSubTab; dmTargetName?: string; ts: number } | null;
}

const FOLLOWER_USERS = [
  { id: 'u1', name: 'ملکه_الماس', levelFa: 'سطح ۴۲', statusFa: 'آنلاین در اتاق VIP', initialFollowing: true },
  { id: 'u2', name: 'امیر_سلطان', levelFa: 'سطح ۲۸', statusFa: 'در حال بازی منچ سرعتی', initialFollowing: false },
  { id: 'u3', name: 'نگین_تاج', levelFa: 'سطح ۱۹', statusFa: 'آنلاین · آماده دعوت', initialFollowing: true },
  { id: 'u4', name: 'آرش_تورنمنت', levelFa: 'سطح ۵۵', statusFa: 'آنلاین در اتاق موسیقی', initialFollowing: false },
];

const INITIAL_FRIEND_REQUESTS = [
  { id: 'fr1', name: 'ملیکا_VIP', levelFa: 'سطح ۸۸', note: 'در اتاق منچ با هم بازی کردیم' },
  { id: 'fr2', name: 'کیان_امپراتور', levelFa: 'سطح ۱۵۴', note: 'دعوت به اتحاد شوالیه‌های نور' },
];

const INITIAL_CLAN_MEMBERS = [
  { id: 'cm1', name: 'DARAQueen (شما)', role: 'رهبر', level: 24, pts: 14200 },
  { id: 'cm2', name: 'آرمان_سلطان', role: 'معاون', level: 112, pts: 11800 },
  { id: 'cm3', name: 'سارا_ستاره', role: 'عضو', level: 48, pts: 6400 },
  { id: 'cm4', name: 'پارسا_توربو', role: 'عضو', level: 35, pts: 4100 },
];

const INITIAL_DM_THREADS: Record<string, { fromMe: boolean; text: string; time: string }[]> = {
  سارا: [
    { fromMe: false, text: 'سلام! پایه یه دست منچ سرعتی هستی؟ 🎲', time: '۲۱:۱۴' },
    { fromMe: true, text: 'سلام سارا، حتما! الان میز می‌سازم', time: '۲۱:۱۵' },
  ],
  امیر_سلطان: [
    { fromMe: false, text: 'جایزه اتحاد امشب خیلی خفنه 🛡️', time: '۲۰:۴۰' },
  ],
  نازنین: [
    { fromMe: true, text: 'دمت گرم بابت هدیه الماسی توی اتاق صوتی 💎', time: '۱۹:۱۰' },
  ],
};

const GIFT_HISTORY_MOCK = [
  { id: 'gh1', dir: 'دریافتی', name: 'آرمان_سلطان', gift: 'تاج الماس امپراتور', xp: '+۴۲۰ XP 💎' },
  { id: 'gh2', dir: 'ارسالی', name: 'سارا', gift: 'رز سرخ سلطنتی', xp: '+۱۲۰ XP 💎' },
  { id: 'gh3', dir: 'دریافتی', name: 'نازنین', gift: 'اسب تک‌شاخ طلایی', xp: 'سکه' },
];

export function SettingsAndSocialPreview({
  renderedUrls,
  selectedAssetId,
  onSelectAsset,
  onEnsureRendered,
  onBack,
  userLevel = 24,
  selectedAvatarId = 'avatar_01',
  customAvatarDataUrl = null,
  onSelectAvatarId,
  onUploadCustomAvatar,
  blockedUsers: propBlockedUsers,
  onBlockUser,
  onUnblockUser,
  requestedSubTab,
}: SettingsAndSocialPreviewProps) {
  const [subTab, setSubTab] = useState<SocialSubTab>('profile');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Profile State
  const [bioText, setBioText] = useState('عاشق رقابت‌های حرفه‌ای منچ و دورهمی‌های شبانه کاخ DARA 👑');
  const [editingBio, setEditingBio] = useState(false);
  const [moodTag, setMoodTag] = useState('آماده بازی منچ 🎲');
  const [onlineStatus, setOnlineStatus] = useState<'online' | 'invisible'>('online');
  const [copiedId, setCopiedId] = useState(false);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const [giftHistoryOpen, setGiftHistoryOpen] = useState(false);

  // Clans / Alliances State
  const [clanName, setClanName] = useState('شوالیه‌های کاخ DARA');
  const [clanTag, setClanTag] = useState('DARA');
  const [clanNotice, setClanNotice] = useState('هر شب ساعت ۲۲ نبرد اتحادها در میز منچ تیمی!');
  const [clanMinLevel, setClanMinLevel] = useState(15);
  const [clanJoinPolicy, setClanJoinPolicy] = useState<'open' | 'approval'>('approval');
  const [clanMembers, setClanMembers] = useState(INITIAL_CLAN_MEMBERS);
  const [clanTreasury, setClanTreasury] = useState(24800);
  const [clanCreateOpen, setClanCreateOpen] = useState(false);
  const [clanSettingsOpen, setClanSettingsOpen] = useState(false);
  const [newClanDraftName, setNewClanDraftName] = useState('');
  const [newClanDraftTag, setNewClanDraftTag] = useState('');

  // Leaderboard State
  const [rankCategory, setRankCategory] = useState<'mensch' | 'gifts' | 'rooms' | 'clans'>('mensch');
  const [rankTimeframe, setRankTimeframe] = useState<'daily' | 'weekly' | 'all'>('weekly');

  // Private Messaging State
  const [dmThreads, setDmThreads] = useState(INITIAL_DM_THREADS);
  const [activeDmPartner, setActiveDmPartner] = useState<string | null>('سارا');
  const [dmDraft, setDmDraft] = useState('');
  const [dmPrivacy, setDmPrivacy] = useState<'all' | 'friends' | 'none'>('friends');

  // Settings State
  const [sfxVol, setSfxVol] = useState(82);
  const [musicVol, setMusicVol] = useState(64);
  const [toggles, setToggles] = useState<Record<string, boolean>>({
    notif: true,
    vibrate: true,
    quickchat: true,
    gifts: true,
  });

  // Social / Follow / Friend Requests / Block State
  const [socialListTab, setSocialListTab] = useState<'followers' | 'following' | 'requests' | 'blocked'>('followers');
  const [followingMap, setFollowingMap] = useState<Record<string, boolean>>({
    u1: true,
    u2: false,
    u3: true,
    u4: false,
  });
  const [friendRequests, setFriendRequests] = useState(INITIAL_FRIEND_REQUESTS);
  const [localBlocked, setLocalBlocked] = useState<BlockedUserEntry[]>([
    { id: 'b1', name: 'کاربر_ناشناس۹۹', reason: 'ارسال اسپم در چت' },
  ]);
  const [blockConfirmTarget, setBlockConfirmTarget] = useState<string | null>(null);
  const [blockReason, setBlockReason] = useState('مزاحمت و اسپم');

  const blockedUsers = propBlockedUsers ?? localBlocked;
  const blockedNamesSet = useMemo(() => new Set(blockedUsers.map((b) => b.name)), [blockedUsers]);

  const avatarCatalog = useMemo(
    () => UNITY_ASSET_CATALOG.filter((a) => a.category === 'avatars'),
    []
  );

  useEffect(() => {
    if (requestedSubTab) {
      setSubTab(requestedSubTab.tab);
      if (requestedSubTab.dmTargetName) {
        setActiveDmPartner(requestedSubTab.dmTargetName);
      }
    }
  }, [requestedSubTab]);

  useEffect(() => {
    const needed = [
      'btn_back_royal',
      'profile_card_modal_9slice',
      'profile_avatar_upload_btn',
      'profile_cover_banner_9slice',
      'profile_bio_box_9slice',
      'profile_stats_card_9slice',
      'clan_hall_modal_9slice',
      'clan_create_modal_9slice',
      'clan_emblem_crest',
      'clan_war_banner_9slice',
      'clan_member_row_9slice',
      'clan_settings_modal_9slice',
      'rank_podium_top3',
      'rank_row_card_9slice',
      'rank_tabs_bar_9slice',
      'pm_chat_modal_9slice',
      'pm_bubble_mine_9slice',
      'pm_bubble_theirs_9slice',
      'pm_input_bar_9slice',
      'block_user_modal_9slice',
      'blocked_list_modal_9slice',
      'btn_block_report',
      'privacy_dm_policy_card_9slice',
      'gift_log_history_modal_9slice',
      'friend_request_card_9slice',
      'settings_modal_9slice',
      'settings_row_card_9slice',
      'settings_toggle_on',
      'settings_toggle_off',
      'settings_slider_track_9slice',
      'settings_slider_knob',
      'settings_btn_action_9slice',
      'social_followers_modal_9slice',
      'social_tabs_bar_9slice',
      'social_user_card_9slice',
      'social_btn_follow',
      'social_btn_following',
      'hud_avatar_portrait',
      selectedAvatarId,
      ...(avatarPickerOpen ? avatarCatalog.map((a) => a.id) : avatarCatalog.slice(0, 12).map((a) => a.id)),
    ];
    const missing = needed.filter((id) => !renderedUrls[id]);
    if (missing.length > 0) onEnsureRendered(missing);
  }, [renderedUrls, onEnsureRendered, selectedAvatarId, avatarPickerOpen, avatarCatalog]);

  useEffect(() => {
    if (selectedAssetId.startsWith('avatar_') || selectedAssetId.startsWith('profile_')) {
      setSubTab('profile');
      if (selectedAssetId.startsWith('avatar_')) {
        onSelectAvatarId?.(selectedAssetId);
        setAvatarPickerOpen(true);
      }
    } else if (selectedAssetId.startsWith('clan_')) {
      setSubTab('clans');
      if (selectedAssetId === 'clan_create_modal_9slice') setClanCreateOpen(true);
      if (selectedAssetId === 'clan_settings_modal_9slice') setClanSettingsOpen(true);
    } else if (selectedAssetId.startsWith('rank_') || selectedAssetId === 'leaderboard_modal_9slice') {
      setSubTab('ranking');
    } else if (selectedAssetId.startsWith('pm_') || selectedAssetId === 'messages_modal_9slice') {
      setSubTab('pm');
    } else if (selectedAssetId.startsWith('settings_') || selectedAssetId === 'privacy_dm_policy_card_9slice') {
      setSubTab('settings');
    } else if (
      selectedAssetId.startsWith('social_') ||
      selectedAssetId.startsWith('block') ||
      selectedAssetId === 'btn_block_report' ||
      selectedAssetId === 'friend_request_card_9slice'
    ) {
      setSubTab('followers');
      if (selectedAssetId === 'blocked_list_modal_9slice') setSocialListTab('blocked');
      if (selectedAssetId === 'friend_request_card_9slice') setSocialListTab('requests');
    } else if (selectedAssetId === 'gift_log_history_modal_9slice') {
      setSubTab('profile');
      setGiftHistoryOpen(true);
    }
  }, [selectedAssetId, onSelectAvatarId]);

  const activeAvatarSrc = customAvatarDataUrl || renderedUrls[selectedAvatarId] || renderedUrls['hud_avatar_portrait'];

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadCustomAvatar?.(reader.result);
        onSelectAsset('profile_avatar_upload_btn');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleToggleSetting = (key: string) => {
    setToggles((prev) => {
      const next = !prev[key];
      onSelectAsset(next ? 'settings_toggle_on' : 'settings_toggle_off');
      return { ...prev, [key]: next };
    });
  };

  const handleToggleFollow = (uid: string) => {
    setFollowingMap((prev) => {
      const next = !prev[uid];
      onSelectAsset(next ? 'social_btn_following' : 'social_btn_follow');
      return { ...prev, [uid]: next };
    });
  };

  const handleConfirmBlock = (name: string) => {
    onSelectAsset('block_user_modal_9slice');
    if (onBlockUser) {
      onBlockUser(name, blockReason);
    } else {
      setLocalBlocked((prev) =>
        prev.some((b) => b.name === name) ? prev : [...prev, { id: `b_${Date.now()}`, name, reason: blockReason }]
      );
    }
    setBlockConfirmTarget(null);
    if (activeDmPartner === name) setActiveDmPartner(null);
  };

  const handleUnblock = (id: string) => {
    onSelectAsset('blocked_list_modal_9slice');
    if (onUnblockUser) {
      onUnblockUser(id);
    } else {
      setLocalBlocked((prev) => prev.filter((b) => b.id !== id));
    }
  };

  const handleSendDm = () => {
    const txt = dmDraft.trim();
    if (!txt || !activeDmPartner) return;
    onSelectAsset('pm_bubble_mine_9slice');
    setDmThreads((prev) => ({
      ...prev,
      [activeDmPartner]: [
        ...(prev[activeDmPartner] ?? []),
        { fromMe: true, text: txt, time: 'الان' },
      ],
    }));
    setDmDraft('');
  };

  const rankEntries = useMemo(() => {
    const mult = rankTimeframe === 'daily' ? 1 : rankTimeframe === 'weekly' ? 4 : 18;
    const data: Record<typeof rankCategory, { name: string; score: number; badge: string }[]> = {
      mensch: [
        { name: 'DARAQueen (شما)', score: 2450 * mult, badge: `Lv.${userLevel}` },
        { name: 'آرمان_سلطان', score: 2180 * mult, badge: 'Lv.112' },
        { name: 'پارسا_توربو', score: 1940 * mult, badge: 'Lv.85' },
        { name: 'ملکه_الماس', score: 1720 * mult, badge: 'Lv.64' },
        { name: 'نازنین_راد', score: 1510 * mult, badge: 'Lv.120' },
      ],
      gifts: [
        { name: 'آرمان_سلطان', score: 18500 * mult, badge: '💎' },
        { name: 'DARAQueen (شما)', score: 15200 * mult, badge: '💎' },
        { name: 'نازنین_راد', score: 12400 * mult, badge: '💎' },
        { name: 'امیر_سلطان', score: 9800 * mult, badge: '💎' },
      ],
      rooms: [
        { name: 'کاخ موسیقی و منچ', score: 42000 * mult, badge: 'Lv.145' },
        { name: 'کافه شبانه DARA', score: 35600 * mult, badge: 'Lv.92' },
        { name: 'چالش الماسی VIP', score: 29100 * mult, badge: 'Lv.220' },
        { name: 'دورهمی شعر و ادب', score: 18400 * mult, badge: 'Lv.60' },
      ],
      clans: [
        { name: clanName, score: clanTreasury * (rankTimeframe === 'daily' ? 1 : 2), badge: `[${clanTag}]` },
        { name: 'امپراتوری یاقوت', score: 22100 * mult, badge: '[RUBY]' },
        { name: 'تاجداران شمال', score: 18700 * mult, badge: '[CROWN]' },
        { name: 'ستارگان منچ', score: 14200 * mult, badge: '[STAR]' },
      ],
    };
    return data[rankCategory];
  }, [rankCategory, rankTimeframe, userLevel, clanName, clanTag, clanTreasury]);

  return (
    <div className="relative h-full w-full flex flex-col bg-gradient-to-b from-[#291057] via-[#15082e] to-[#0a0518] overflow-hidden select-none">
      {/* Universal Back Header */}
      <div className="relative z-20 flex items-center justify-between bg-[#090516] px-2 py-1 border-b border-amber-400/20 shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectAsset('btn_back_royal');
            onBack?.();
          }}
          className="inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2 py-0.5 text-[9.5px] font-bold text-amber-200 cursor-pointer"
        >
          <ArrowRight className="h-3 w-3" />
          <span>بازگشت</span>
        </button>
        <span className="text-[10px] font-extrabold text-amber-300">پروفایل، اتحادها، رتبه‌بندی و پیام‌ها</span>
        <span className="text-[8.5px] font-bold text-emerald-300">
          {onlineStatus === 'online' ? '● آنلاین' : '○ مخفی'}
        </span>
      </div>

      {/* 6 Sub-Tabs (2 clean rows of 3) */}
      <div className="relative z-20 grid grid-cols-3 gap-1 bg-[#0b061a]/95 p-1.5 border-b border-amber-400/25 shrink-0">
        {[
          { id: 'profile' as const, label: 'پروفایل و عکس', icon: User },
          { id: 'clans' as const, label: 'اتحادها 🛡️', icon: Shield },
          { id: 'ranking' as const, label: 'رتبه‌بندی 🏆', icon: Trophy },
          { id: 'pm' as const, label: 'پیام خصوصی', icon: Mail },
          { id: 'settings' as const, label: 'تنظیمات', icon: Settings },
          { id: 'followers' as const, label: 'فالو / مسدود', icon: Users },
        ].map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`flex items-center justify-center gap-1 rounded-md py-1 text-[9.5px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
                active
                  ? 'bg-gradient-to-b from-yellow-300 to-amber-500 text-slate-950'
                  : 'bg-purple-950/60 text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="h-2.5 w-2.5 shrink-0" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. PROFILE + CUSTOM PHOTO UPLOAD + 50 AVATARS + BIO + GIFT HISTORY */}
      {subTab === 'profile' && (
        <div className="flex-1 overflow-y-auto p-2.5 flex flex-col gap-2">
          {/* Cover & Avatar Header */}
          <div
            onClick={() => onSelectAsset('profile_cover_banner_9slice')}
            className="relative rounded-2xl border border-amber-400/50 bg-gradient-to-br from-purple-900 via-[#2a1154] to-[#120726] p-2.5 cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative h-14 w-14 rounded-full border-2 border-amber-300 overflow-hidden bg-slate-900 shrink-0 shadow-lg">
                  {activeAvatarSrc && (
                    <img src={activeAvatarSrc} alt="آواتار کاربر" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-black text-amber-200 truncate">DARAQueen</span>
                    <span className="rounded bg-amber-400 px-1 py-0.2 text-[8px] font-black text-slate-950">
                      سطح {userLevel}
                    </span>
                  </div>
                  <span className="text-[9px] text-emerald-300 font-semibold mt-0.5">{moodTag}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCopiedId(true);
                      setTimeout(() => setCopiedId(false), 1500);
                    }}
                    className="mt-1 inline-flex items-center gap-1 text-[8.5px] font-mono-tech text-sky-200 hover:text-white cursor-pointer"
                  >
                    <Copy className="h-2.5 w-2.5" />
                    <span>{copiedId ? 'کپی شد ✓' : 'ID: DARA-9042'}</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOnlineStatus((s) => (s === 'online' ? 'invisible' : 'online'));
                }}
                className={`rounded-full px-2 py-0.5 text-[8.5px] font-bold border cursor-pointer shrink-0 ${
                  onlineStatus === 'online'
                    ? 'border-emerald-400 bg-emerald-950/70 text-emerald-200'
                    : 'border-slate-500 bg-slate-800 text-slate-300'
                }`}
              >
                {onlineStatus === 'online' ? 'آنلاین ●' : 'حالت مخفی ○'}
              </button>
            </div>

            {/* Custom Photo Upload + 50 Avatar Picker Buttons */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-sky-400/60 bg-sky-950/75 py-1.5 text-[9.5px] font-black text-sky-200 hover:border-amber-300 cursor-pointer"
              >
                <Camera className="h-3 w-3" />
                <span>آپلود عکس دلخواه 📷</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setAvatarPickerOpen((o) => !o);
                }}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-amber-400/60 bg-purple-900/75 py-1.5 text-[9.5px] font-black text-amber-200 hover:border-amber-300 cursor-pointer"
              >
                <Sparkles className="h-3 w-3" />
                <span>انتخاب از ۵۰ آواتار</span>
              </button>
            </div>
            {customAvatarDataUrl && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUploadCustomAvatar?.(null);
                }}
                className="mt-1 w-full rounded bg-white/10 py-0.5 text-[8.5px] text-slate-200 cursor-pointer"
              >
                بازگشت به آواتار بازی ({selectedAvatarId})
              </button>
            )}
          </div>

          {/* 50 Avatar Picker Grid */}
          {avatarPickerOpen && (
            <div className="rounded-xl border border-amber-400/50 bg-[#14082b] p-2 flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[9px] font-bold text-amber-300">
                <span>انتخاب آواتار پروفایل (۵۰ طرح متفاوت)</span>
                <button
                  type="button"
                  onClick={() => setAvatarPickerOpen(false)}
                  className="rounded bg-white/10 px-1.5 py-0.5 text-[8px] text-white cursor-pointer"
                >
                  بستن
                </button>
              </div>
              <div className="grid grid-cols-5 gap-1.5 max-h-[150px] overflow-y-auto pr-0.5">
                {avatarCatalog.map((av) => {
                  const active = !customAvatarDataUrl && selectedAvatarId === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      title={av.titleFa}
                      onClick={() => {
                        onUploadCustomAvatar?.(null);
                        onSelectAvatarId?.(av.id);
                        onSelectAsset(av.id);
                      }}
                      className={`aspect-square rounded-full border p-0.5 cursor-pointer transition-all ${
                        active ? 'border-amber-300 ring-2 ring-amber-400 bg-amber-400/20' : 'border-white/15 hover:border-amber-300'
                      }`}
                    >
                      {renderedUrls[av.id] ? (
                        <img src={renderedUrls[av.id]} alt={av.titleFa} className="h-full w-full rounded-full object-cover" />
                      ) : (
                        <div className="h-full w-full rounded-full bg-purple-900/60 animate-pulse" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Editable Bio & Mood */}
          <div
            onClick={() => onSelectAsset('profile_bio_box_9slice')}
            className="rounded-xl border border-purple-400/40 bg-[#1a0a36]/90 p-2 flex flex-col gap-1.5 cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[9.5px] font-black text-amber-300">درباره من (Bio) و حال‌وهوا</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingBio((v) => !v);
                }}
                className="inline-flex items-center gap-0.5 rounded bg-white/10 px-1.5 py-0.5 text-[8.5px] text-sky-200 cursor-pointer"
              >
                <Edit3 className="h-2.5 w-2.5" />
                <span>{editingBio ? 'ذخیره' : 'ویرایش'}</span>
              </button>
            </div>
            {editingBio ? (
              <div className="flex flex-col gap-1" onClick={(e) => e.stopPropagation()}>
                <textarea
                  value={bioText}
                  onChange={(e) => setBioText(e.target.value)}
                  rows={2}
                  className="w-full rounded-lg border border-amber-400/50 bg-[#0f0620] p-1.5 text-[9.5px] text-white focus:outline-none"
                />
                <div className="flex items-center gap-1 flex-wrap">
                  {['آماده بازی منچ 🎲', 'در اتاق صوتی 🎙️', 'دنبال اتحاد قوی 🛡️'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMoodTag(m)}
                      className={`rounded px-1.5 py-0.5 text-[8px] cursor-pointer ${
                        moodTag === m ? 'bg-amber-400 text-slate-950 font-bold' : 'bg-white/10 text-slate-200'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-[9.5px] text-slate-200 leading-relaxed">{bioText}</p>
            )}
          </div>

          {/* Profile Stats & Gift History CTA */}
          <div
            onClick={() => onSelectAsset('profile_stats_card_9slice')}
            className="grid grid-cols-3 gap-1.5 rounded-xl border border-amber-400/35 bg-[#120726] p-2 text-center cursor-pointer"
          >
            <div>
              <div className="text-xs font-black text-amber-300">۱,۴۲۰</div>
              <div className="text-[8.5px] text-slate-300">فالوورها</div>
            </div>
            <div>
              <div className="text-xs font-black text-emerald-300">۱۲۸</div>
              <div className="text-[8.5px] text-slate-300">برد منچ</div>
            </div>
            <div>
              <div className="text-xs font-black text-sky-300">۴,۸۵۰</div>
              <div className="text-[8.5px] text-slate-300">هدایای 💎</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setGiftHistoryOpen((o) => !o);
              onSelectAsset('gift_log_history_modal_9slice');
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-400/50 bg-purple-950/75 py-1.5 text-[9.5px] font-bold text-amber-200 cursor-pointer hover:border-amber-300"
          >
            <Gift className="h-3.5 w-3.5" />
            <span>{giftHistoryOpen ? 'بستن تاریخچه هدایا' : 'مشاهده تاریخچه هدایای دریافتی و ارسالی'}</span>
          </button>

          {giftHistoryOpen && (
            <div className="rounded-xl border border-amber-400/40 bg-[#14082b] p-2 flex flex-col gap-1">
              {GIFT_HISTORY_MOCK.map((gh) => (
                <div key={gh.id} className="flex items-center justify-between rounded-lg bg-white/5 px-2 py-1 text-[8.5px]">
                  <span className="text-white font-bold">
                    {gh.dir} · {gh.gift} ({gh.name})
                  </span>
                  <span className="text-sky-300 font-bold">{gh.xp}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. ALLIANCES / CLANS + CREATE & SETTINGS */}
      {subTab === 'clans' && (
        <div className="flex-1 overflow-y-auto p-2.5 flex flex-col gap-2">
          {/* Clan Banner Card */}
          <div
            onClick={() => onSelectAsset('clan_hall_modal_9slice')}
            className="rounded-2xl border border-rose-400/55 bg-gradient-to-br from-rose-950 via-[#2a0c38] to-[#120726] p-2.5 cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectAsset('clan_emblem_crest');
                  }}
                  className="h-11 w-11 shrink-0 cursor-pointer"
                >
                  {renderedUrls['clan_emblem_crest'] && (
                    <img src={renderedUrls['clan_emblem_crest']} alt="نشان اتحاد" className="h-full w-full object-contain" />
                  )}
                </button>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-black text-amber-300 truncate">
                    [{clanTag}] {clanName}
                  </span>
                  <span className="text-[8.5px] text-rose-200">
                    سطح ۸ اتحاد · {clanMembers.length}/۳۰ عضو · ورود: {clanJoinPolicy === 'open' ? 'آزاد' : `تایید + سطح ${clanMinLevel}`}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setClanSettingsOpen(true);
                  onSelectAsset('clan_settings_modal_9slice');
                }}
                className="rounded-lg bg-white/10 p-1.5 text-amber-200 hover:bg-white/20 cursor-pointer shrink-0"
                title="تنظیمات اتحاد"
              >
                <Settings className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-1.5 rounded-lg bg-black/35 px-2 py-1 text-[8.5px] text-amber-100">{clanNotice}</p>
          </div>

          {/* Clan War & Treasury */}
          <div
            onClick={() => onSelectAsset('clan_war_banner_9slice')}
            className="flex items-center justify-between rounded-xl border border-amber-400/45 bg-[#1b0a38] px-2.5 py-2 cursor-pointer"
          >
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-amber-300">نبرد هفتگی اتحادها 🛡️</span>
              <span className="text-[8.5px] text-sky-200">
                صندوق اتحاد: <strong className="font-mono-tech">{clanTreasury.toLocaleString('en-US')}</strong> امتیاز
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setClanTreasury((t) => t + 500);
                }}
                className="rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 px-2 py-1 text-[8.5px] font-black text-slate-950 cursor-pointer"
              >
                حمایت +۵۰۰
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setClanCreateOpen(true);
                  onSelectAsset('clan_create_modal_9slice');
                }}
                className="inline-flex items-center gap-0.5 rounded-lg bg-purple-700 px-2 py-1 text-[8.5px] font-bold text-white cursor-pointer"
              >
                <Plus className="h-2.5 w-2.5" />
                <span>ساخت اتحاد</span>
              </button>
            </div>
          </div>

          {/* Clan Roster */}
          <div className="flex flex-col gap-1.5">
            {clanMembers.map((cm) => (
              <div
                key={cm.id}
                onClick={() => onSelectAsset('clan_member_row_9slice')}
                className="flex items-center justify-between rounded-xl border border-purple-400/35 bg-[#160830] px-2.5 py-1.5 cursor-pointer"
              >
                <div className="flex flex-col">
                  <span className="text-[9.5px] font-bold text-white">
                    {cm.name} <span className="text-amber-300">({cm.role})</span>
                  </span>
                  <span className="text-[8px] text-slate-300">
                    سطح {cm.level} · مشارکت: {cm.pts.toLocaleString('en-US')}
                  </span>
                </div>
                {cm.role !== 'رهبر' && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setClanMembers((prev) =>
                        prev.map((m) =>
                          m.id === cm.id ? { ...m, role: m.role === 'عضو' ? 'معاون' : 'عضو' } : m
                        )
                      );
                    }}
                    className="rounded bg-white/10 px-1.5 py-0.5 text-[8px] font-bold text-amber-200 hover:bg-white/20 cursor-pointer"
                  >
                    {cm.role === 'عضو' ? 'ارتقا به معاون' : 'تغییر نقش'}
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Create Clan Modal */}
          {clanCreateOpen && (
            <div className="absolute inset-0 z-30 flex flex-col justify-center bg-black/75 backdrop-blur-[2px] p-3">
              <div className="flex flex-col gap-2 rounded-2xl border-2 border-amber-400 bg-gradient-to-b from-[#4c1d95] to-[#120726] p-3 shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                  <span className="text-xs font-black text-amber-300">ساخت اتحاد جدید 🛡️</span>
                  <button
                    type="button"
                    onClick={() => setClanCreateOpen(false)}
                    className="rounded bg-white/10 px-2 py-0.5 text-[9px] text-white cursor-pointer"
                  >
                    بستن
                  </button>
                </div>
                <input
                  type="text"
                  value={newClanDraftName}
                  onChange={(e) => setNewClanDraftName(e.target.value)}
                  placeholder="نام اتحاد جدید..."
                  className="rounded-xl border border-amber-400/50 bg-[#0e0620] px-2.5 py-1.5 text-[10px] text-white focus:outline-none"
                />
                <input
                  type="text"
                  value={newClanDraftTag}
                  onChange={(e) => setNewClanDraftTag(e.target.value.toUpperCase().slice(0, 5))}
                  placeholder="تگ اتحاد (مثلا: KING)"
                  className="rounded-xl border border-amber-400/50 bg-[#0e0620] px-2.5 py-1.5 text-[10px] text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newClanDraftName.trim()) setClanName(newClanDraftName.trim());
                    if (newClanDraftTag.trim()) setClanTag(newClanDraftTag.trim());
                    setClanCreateOpen(false);
                  }}
                  className="rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 py-1.5 text-xs font-black text-slate-950 cursor-pointer"
                >
                  تایید و تاسیس اتحاد (۵۰۰ الماس 💎)
                </button>
              </div>
            </div>
          )}

          {/* Clan Settings Modal */}
          {clanSettingsOpen && (
            <div className="absolute inset-0 z-30 flex flex-col justify-center bg-black/75 backdrop-blur-[2px] p-3">
              <div className="flex flex-col gap-2 rounded-2xl border-2 border-amber-400 bg-gradient-to-b from-[#3b0764] to-[#120726] p-3 shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                  <span className="text-xs font-black text-amber-300">تنظیمات کامل اتحاد</span>
                  <button
                    type="button"
                    onClick={() => setClanSettingsOpen(false)}
                    className="rounded bg-white/10 px-2 py-0.5 text-[9px] text-white cursor-pointer"
                  >
                    بستن
                  </button>
                </div>
                <label className="text-[9px] text-amber-200 font-bold">اعلان اتحاد:</label>
                <input
                  type="text"
                  value={clanNotice}
                  onChange={(e) => setClanNotice(e.target.value)}
                  className="rounded-lg border border-white/15 bg-[#0e0620] px-2 py-1 text-[9.5px] text-white"
                />
                <div className="flex items-center justify-between text-[9.5px] text-white">
                  <span>حداقل سطح ورود: {clanMinLevel}</span>
                  <input
                    type="range"
                    min={1}
                    max={200}
                    value={clanMinLevel}
                    onChange={(e) => setClanMinLevel(Number(e.target.value))}
                    className="w-28 accent-amber-400"
                  />
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setClanJoinPolicy('open')}
                    className={`rounded-lg py-1 text-[9px] font-bold cursor-pointer ${
                      clanJoinPolicy === 'open' ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    عضویت آزاد
                  </button>
                  <button
                    type="button"
                    onClick={() => setClanJoinPolicy('approval')}
                    className={`rounded-lg py-1 text-[9px] font-bold cursor-pointer ${
                      clanJoinPolicy === 'approval' ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    با تایید رهبر/معاون
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setClanSettingsOpen(false)}
                  className="rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 py-1.5 text-xs font-black text-slate-950 cursor-pointer"
                >
                  ذخیره تنظیمات اتحاد
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. MULTI-CATEGORY LEADERBOARD & TOP-3 PODIUM */}
      {subTab === 'ranking' && (
        <div className="flex-1 overflow-y-auto p-2.5 flex flex-col gap-2">
          <div
            onClick={() => onSelectAsset('rank_tabs_bar_9slice')}
            className="grid grid-cols-4 gap-1 rounded-xl border border-amber-400/40 bg-[#120726] p-1 cursor-pointer"
          >
            {[
              { id: 'mensch' as const, label: 'منچ 🎲' },
              { id: 'gifts' as const, label: 'هدایا 💎' },
              { id: 'rooms' as const, label: 'اتاق‌ها 🎙️' },
              { id: 'clans' as const, label: 'اتحادها 🛡️' },
            ].map((tb) => (
              <button
                key={tb.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setRankCategory(tb.id);
                }}
                className={`rounded-lg py-1 text-[9px] font-bold cursor-pointer ${
                  rankCategory === tb.id
                    ? 'bg-gradient-to-b from-yellow-300 to-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tb.label}
              </button>
            ))}
          </div>

          {/* Timeframe Filter */}
          <div className="grid grid-cols-3 gap-1">
            {[
              { id: 'daily' as const, label: 'روزانه' },
              { id: 'weekly' as const, label: 'هفتگی' },
              { id: 'all' as const, label: 'کل زمان' },
            ].map((tf) => (
              <button
                key={tf.id}
                type="button"
                onClick={() => setRankTimeframe(tf.id)}
                className={`rounded-lg border py-0.5 text-[8.5px] font-bold cursor-pointer ${
                  rankTimeframe === tf.id
                    ? 'border-sky-300 bg-sky-500/25 text-sky-200'
                    : 'border-white/10 bg-white/5 text-slate-400'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>

          {/* Top 3 Royal Podium */}
          <div
            onClick={() => onSelectAsset('rank_podium_top3')}
            className="grid grid-cols-3 items-end gap-1.5 rounded-2xl border border-amber-400/45 bg-gradient-to-b from-purple-950/90 to-[#120726] p-2.5 pt-4 cursor-pointer"
          >
            {/* #2 */}
            <div className="flex flex-col items-center rounded-xl bg-slate-400/20 border border-slate-300/50 p-1.5">
              <span className="text-[10px] font-black text-slate-200">🥈 ۲</span>
              <span className="text-[8.5px] font-bold text-white truncate max-w-full">{rankEntries[1]?.name}</span>
              <span className="text-[8px] font-mono-tech text-slate-300">
                {rankEntries[1]?.score.toLocaleString('en-US')}
              </span>
            </div>
            {/* #1 */}
            <div className="flex flex-col items-center rounded-xl bg-amber-400/25 border-2 border-amber-300 p-2 shadow-lg">
              <Crown className="h-4 w-4 text-amber-300 mb-0.5" />
              <span className="text-[10px] font-black text-amber-200">🥇 ۱</span>
              <span className="text-[9px] font-black text-white truncate max-w-full">{rankEntries[0]?.name}</span>
              <span className="text-[8.5px] font-mono-tech text-amber-300 font-bold">
                {rankEntries[0]?.score.toLocaleString('en-US')}
              </span>
            </div>
            {/* #3 */}
            <div className="flex flex-col items-center rounded-xl bg-amber-700/25 border border-amber-500/50 p-1.5">
              <span className="text-[10px] font-black text-amber-300">🥉 ۳</span>
              <span className="text-[8.5px] font-bold text-white truncate max-w-full">{rankEntries[2]?.name}</span>
              <span className="text-[8px] font-mono-tech text-amber-200">
                {rankEntries[2]?.score.toLocaleString('en-US')}
              </span>
            </div>
          </div>

          {/* Remaining Ranked Rows */}
          <div className="flex flex-col gap-1.5">
            {rankEntries.map((entry, idx) => (
              <div
                key={entry.name + idx}
                onClick={() => onSelectAsset('rank_row_card_9slice')}
                className="flex items-center justify-between rounded-xl border border-purple-400/35 bg-[#160830] px-2.5 py-1.5 cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-400/20 text-[9px] font-black text-amber-300">
                    {idx + 1}
                  </span>
                  <span className="text-[9.5px] font-bold text-white">{entry.name}</span>
                  <span className="rounded bg-purple-800 px-1 py-0.2 text-[8px] text-amber-200">{entry.badge}</span>
                </div>
                <span className="text-[9.5px] font-mono-tech font-extrabold text-amber-300">
                  {entry.score.toLocaleString('en-US')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. PRIVATE MESSAGING (DM INBOX + LIVE CHAT THREAD + BLOCK/GIFT IN DM) */}
      {subTab === 'pm' && (
        <div className="flex-1 overflow-hidden p-2.5 flex flex-col gap-2">
          {!activeDmPartner ? (
            <div className="flex-1 overflow-y-auto flex flex-col gap-1.5">
              <div className="flex items-center justify-between rounded-xl border border-sky-400/40 bg-[#120726] px-2.5 py-1.5">
                <span className="text-[10px] font-black text-amber-300">پیام‌های خصوصی امن</span>
                <span className="text-[8.5px] text-sky-200">حریم: {dmPrivacy === 'all' ? 'همه' : dmPrivacy === 'friends' ? 'فقط دوستان' : 'بسته'}</span>
              </div>
              {Object.keys(dmThreads)
                .filter((partner) => !blockedNamesSet.has(partner))
                .map((partner) => {
                  const msgs = dmThreads[partner];
                  const last = msgs[msgs.length - 1];
                  return (
                    <button
                      key={partner}
                      type="button"
                      onClick={() => {
                        setActiveDmPartner(partner);
                        onSelectAsset('pm_chat_modal_9slice');
                      }}
                      className="flex items-center justify-between rounded-xl border border-purple-400/35 bg-[#1b0b38] px-2.5 py-2 text-right cursor-pointer hover:border-amber-300"
                    >
                      <div className="flex flex-col min-w-0">
                        <span className="text-[10.5px] font-black text-white">{partner}</span>
                        <span className="text-[8.5px] text-slate-300 truncate">{last?.text}</span>
                      </div>
                      <span className="text-[8px] text-amber-300 shrink-0">{last?.time}</span>
                    </button>
                  );
                })}
            </div>
          ) : (
            <div className="flex-1 flex flex-col gap-1.5 overflow-hidden">
              {/* Active DM Header */}
              <div className="flex items-center justify-between rounded-xl border border-amber-400/45 bg-[#160830] px-2 py-1.5 shrink-0">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveDmPartner(null)}
                    className="rounded bg-white/10 px-1.5 py-0.5 text-[8.5px] font-bold text-amber-200 cursor-pointer"
                  >
                    لیست پیام‌ها
                  </button>
                  <span className="text-[10.5px] font-black text-white">{activeDmPartner}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setBlockConfirmTarget(activeDmPartner)}
                  className="inline-flex items-center gap-0.5 rounded bg-rose-600/85 px-1.5 py-0.5 text-[8px] font-bold text-white cursor-pointer"
                >
                  <Ban className="h-2.5 w-2.5" />
                  <span>مسدود</span>
                </button>
              </div>

              {/* Messages Thread */}
              <div className="flex-1 overflow-y-auto rounded-xl border border-white/10 bg-[#0e0620]/85 p-2 flex flex-col gap-1.5">
                {(dmThreads[activeDmPartner] ?? []).map((m, i) => (
                  <div
                    key={i}
                    onClick={() => onSelectAsset(m.fromMe ? 'pm_bubble_mine_9slice' : 'pm_bubble_theirs_9slice')}
                    className={`max-w-[82%] rounded-xl px-2.5 py-1.5 text-[9.5px] cursor-pointer ${
                      m.fromMe
                        ? 'self-start bg-gradient-to-r from-purple-700 to-indigo-800 text-white border border-amber-400/40'
                        : 'self-end bg-slate-800 text-slate-100 border border-sky-400/30'
                    }`}
                  >
                    <div>{m.text}</div>
                    <div className="text-[7px] text-amber-200/75 mt-0.5 text-left">{m.time}</div>
                  </div>
                ))}
              </div>

              {/* DM Input Bar */}
              <div className="flex items-center gap-1 shrink-0">
                <input
                  type="text"
                  value={dmDraft}
                  onFocus={() => onSelectAsset('pm_input_bar_9slice')}
                  onChange={(e) => setDmDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendDm();
                  }}
                  placeholder={`پیام خصوصی به ${activeDmPartner}...`}
                  className="flex-1 rounded-full border border-sky-400/60 bg-[#120726] px-2.5 py-1 text-[9.5px] text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSendDm}
                  className="rounded-full bg-gradient-to-b from-amber-300 to-amber-500 p-1.5 text-slate-950 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. SETTINGS + DM PRIVACY + BLOCKED LIST ENTRY */}
      {subTab === 'settings' && (
        <div className="flex-1 overflow-y-auto p-2.5 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => onSelectAsset('settings_modal_9slice')}
            className="flex items-center justify-between rounded-xl border border-amber-400/50 bg-[#1a0a36] px-3 py-1.5 cursor-pointer hover:border-amber-300"
          >
            <span className="text-xs font-black text-amber-300">تنظیمات صدا، حریم خصوصی و حساب</span>
            <span className="text-[9px] text-cyan-300">قالب PNG</span>
          </button>

          {/* Sliders */}
          <div
            onClick={() => onSelectAsset('settings_slider_track_9slice')}
            className="flex flex-col gap-1.5 rounded-xl border border-purple-400/35 bg-[#1b0b38]/90 p-2 cursor-pointer"
          >
            <div className="flex flex-col gap-0.5">
              <div className="flex justify-between text-[9.5px] font-bold text-slate-100">
                <span className="inline-flex items-center gap-1">
                  <Volume2 className="h-3 w-3 text-amber-300" />
                  <span>صدای افکت و تاس</span>
                </span>
                <span className="font-mono-tech text-amber-300">{sfxVol}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={sfxVol}
                onChange={(e) => {
                  setSfxVol(Number(e.target.value));
                  onSelectAsset('settings_slider_knob');
                }}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            <div className="flex flex-col gap-0.5">
              <div className="flex justify-between text-[9.5px] font-bold text-slate-100">
                <span>موسیقی پس‌زمینه کاخ</span>
                <span className="font-mono-tech text-amber-300">{musicVol}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={musicVol}
                onChange={(e) => {
                  setMusicVol(Number(e.target.value));
                  onSelectAsset('settings_slider_knob');
                }}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>
          </div>

          {/* DM Privacy Selector */}
          <div
            onClick={() => onSelectAsset('privacy_dm_policy_card_9slice')}
            className="rounded-xl border border-sky-400/40 bg-[#14082b] p-2 flex flex-col gap-1.5 cursor-pointer"
          >
            <div className="flex items-center justify-between text-[9.5px] font-bold text-sky-200">
              <span className="inline-flex items-center gap-1">
                <Lock className="h-3 w-3 text-amber-300" />
                <span>دریافت پیام خصوصی از:</span>
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {[
                { id: 'all' as const, label: 'همه' },
                { id: 'friends' as const, label: 'فقط دوستان' },
                { id: 'none' as const, label: 'هیچ‌کس' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDmPrivacy(opt.id);
                  }}
                  className={`rounded-lg py-1 text-[8.5px] font-bold cursor-pointer ${
                    dmPrivacy === opt.id ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Toggle Rows */}
          {[
            { key: 'notif', label: 'اعلان‌های دعوت به بازی منچ' },
            { key: 'vibrate', label: 'لرزش گوشی هنگام آوردن تاس ۶' },
            { key: 'quickchat', label: 'نمایش سریع متن آماده در بازی' },
            { key: 'gifts', label: 'دریافت هدایا از همه کاربران' },
          ].map((row) => {
            const on = toggles[row.key];
            return (
              <div
                key={row.key}
                onClick={() => onSelectAsset('settings_row_card_9slice')}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#1a0a36]/85 px-2.5 py-1.5 cursor-pointer hover:border-amber-400/50"
              >
                <span className="text-[9.5px] font-semibold text-white">{row.label}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleSetting(row.key);
                  }}
                  className="h-5 w-10 shrink-0 cursor-pointer"
                >
                  {renderedUrls[on ? 'settings_toggle_on' : 'settings_toggle_off'] ? (
                    <img
                      src={renderedUrls[on ? 'settings_toggle_on' : 'settings_toggle_off']}
                      alt={on ? 'روشن' : 'خاموش'}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <span className={`block rounded-full px-1.5 py-0.5 text-[8px] font-bold ${on ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-slate-300'}`}>
                      {on ? 'ON' : 'OFF'}
                    </span>
                  )}
                </button>
              </div>
            );
          })}

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSubTab('followers');
                setSocialListTab('blocked');
                onSelectAsset('blocked_list_modal_9slice');
              }}
              className="rounded-xl border border-rose-400/55 bg-rose-950/75 py-1.5 text-[9.5px] font-bold text-rose-200 cursor-pointer"
            >
              مدیریت مسدودشده‌ها ({blockedUsers.length})
            </button>
            <button
              type="button"
              onClick={() => onSelectAsset('settings_btn_action_9slice')}
              className="rounded-xl border border-amber-400/45 bg-gradient-to-b from-purple-800 to-indigo-950 py-1.5 text-[9.5px] font-bold text-amber-200 cursor-pointer"
            >
              پشتیبانی و قوانین DARA
            </button>
          </div>
        </div>
      )}

      {/* 6. FOLLOWERS + FRIEND REQUESTS + BLOCKING & REPORT MANAGEMENT */}
      {subTab === 'followers' && (
        <div className="flex-1 overflow-y-auto p-2.5 flex flex-col gap-2">
          <div
            onClick={() => onSelectAsset('social_tabs_bar_9slice')}
            className="grid grid-cols-4 gap-1 rounded-xl border border-purple-400/40 bg-[#120726] p-1 cursor-pointer"
          >
            {[
              { id: 'followers' as const, label: 'فالوور' },
              { id: 'following' as const, label: 'فالووینگ' },
              { id: 'requests' as const, label: `درخواست (${friendRequests.length})` },
              { id: 'blocked' as const, label: `مسدود (${blockedUsers.length})` },
            ].map((tb) => (
              <button
                key={tb.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSocialListTab(tb.id);
                }}
                className={`rounded-lg py-1 text-[8.5px] font-bold cursor-pointer whitespace-nowrap ${
                  socialListTab === tb.id
                    ? 'bg-gradient-to-b from-yellow-300 to-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tb.label}
              </button>
            ))}
          </div>

          {socialListTab === 'requests' ? (
            <div className="flex flex-col gap-1.5">
              {friendRequests.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center text-[9.5px] text-slate-300">
                  همه درخواست‌های دوستی بررسی شدند ✓
                </div>
              ) : (
                friendRequests.map((fr) => (
                  <div
                    key={fr.id}
                    onClick={() => onSelectAsset('friend_request_card_9slice')}
                    className="flex items-center justify-between rounded-xl border border-amber-400/40 bg-[#1b0b38] px-2.5 py-2 cursor-pointer"
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] font-black text-white">
                        {fr.name} <span className="text-amber-300">({fr.levelFa})</span>
                      </span>
                      <span className="text-[8px] text-sky-200 truncate">{fr.note}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFriendRequests((prev) => prev.filter((x) => x.id !== fr.id));
                        }}
                        className="rounded-lg bg-emerald-500 px-2 py-1 text-[8.5px] font-black text-slate-950 cursor-pointer"
                      >
                        تایید
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFriendRequests((prev) => prev.filter((x) => x.id !== fr.id));
                        }}
                        className="rounded-lg bg-rose-600/80 px-2 py-1 text-[8.5px] font-bold text-white cursor-pointer"
                      >
                        رد
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : socialListTab === 'blocked' ? (
            <div className="flex flex-col gap-1.5">
              {blockedUsers.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center text-[9.5px] text-slate-300">
                  لیست مسدودشده‌ها خالی است
                </div>
              ) : (
                blockedUsers.map((bu) => (
                  <div
                    key={bu.id}
                    onClick={() => onSelectAsset('blocked_list_modal_9slice')}
                    className="flex items-center justify-between rounded-xl border border-rose-400/45 bg-rose-950/35 px-2.5 py-2 cursor-pointer"
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] font-black text-white">{bu.name}</span>
                      <span className="text-[8px] text-rose-200 truncate">دلیل: {bu.reason}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUnblock(bu.id);
                      }}
                      className="inline-flex items-center gap-0.5 rounded-lg bg-emerald-500 px-2 py-1 text-[8.5px] font-black text-slate-950 cursor-pointer"
                    >
                      <Unlock className="h-2.5 w-2.5" />
                      <span>رفع مسدودیت</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              {FOLLOWER_USERS.filter((u) => !blockedNamesSet.has(u.name)).map((u) => {
                const isFollowing = followingMap[u.id];
                return (
                  <div
                    key={u.id}
                    onClick={() => onSelectAsset('social_user_card_9slice')}
                    className="flex items-center justify-between rounded-xl border border-purple-400/35 bg-[#1b0b38]/90 px-2 py-1.5 cursor-pointer hover:border-amber-400/60"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="h-7 w-7 rounded-full border border-amber-400 overflow-hidden shrink-0">
                        {renderedUrls['hud_avatar_portrait'] && (
                          <img src={renderedUrls['hud_avatar_portrait']} alt="" className="h-full w-full object-cover" />
                        )}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[10px] font-extrabold text-white truncate">
                          {u.name} <span className="text-amber-300">· {u.levelFa}</span>
                        </span>
                        <span className="text-[8px] text-emerald-300 truncate">{u.statusFa}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        title="پیام خصوصی"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveDmPartner(u.name);
                          setSubTab('pm');
                        }}
                        className="rounded-lg bg-sky-600/80 p-1 text-white cursor-pointer"
                      >
                        <Mail className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        title="مسدود / گزارش"
                        onClick={(e) => {
                          e.stopPropagation();
                          setBlockConfirmTarget(u.name);
                          onSelectAsset('btn_block_report');
                        }}
                        className="rounded-lg bg-rose-600/80 p-1 text-white cursor-pointer"
                      >
                        <Ban className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleFollow(u.id);
                        }}
                        className={`inline-flex items-center gap-0.5 rounded-lg px-1.5 py-1 text-[8.5px] font-black cursor-pointer ${
                          isFollowing
                            ? 'border border-emerald-400/70 bg-emerald-950/60 text-emerald-300'
                            : 'bg-gradient-to-b from-yellow-300 to-amber-500 text-slate-950'
                        }`}
                      >
                        {isFollowing ? <Check className="h-2.5 w-2.5" /> : <UserPlus className="h-2.5 w-2.5" />}
                        <span>{isFollowing ? 'دنبال شده' : 'دنبال'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Block & Report Confirmation Modal */}
      {blockConfirmTarget && (
        <div className="absolute inset-0 z-30 flex flex-col justify-center bg-black/75 backdrop-blur-[2px] p-3">
          <div className="flex flex-col gap-2 rounded-2xl border-2 border-rose-400 bg-gradient-to-b from-[#450a0a] to-[#14082b] p-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
              <span className="inline-flex items-center gap-1 text-xs font-black text-rose-200">
                <ShieldAlert className="h-4 w-4 text-rose-400" />
                <span>مسدودسازی و گزارش «{blockConfirmTarget}»</span>
              </span>
              <button
                type="button"
                onClick={() => setBlockConfirmTarget(null)}
                className="rounded bg-white/10 px-2 py-0.5 text-[9px] text-white cursor-pointer"
              >
                انصراف
              </button>
            </div>
            <p className="text-[9px] text-slate-200">
              پس از مسدودسازی، این کاربر دیگر نمی‌تواند پیام خصوصی بفرستد، شما را به منچ دعوت کند یا وارد اتاق شما شود.
            </p>
            <div className="flex flex-wrap gap-1">
              {['مزاحمت و اسپم', 'توهین در اتاق صوتی', 'تقلب در منچ'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setBlockReason(r)}
                  className={`rounded-md px-2 py-0.5 text-[8.5px] font-bold cursor-pointer ${
                    blockReason === r ? 'bg-rose-500 text-white' : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => handleConfirmBlock(blockConfirmTarget)}
              className="mt-1 rounded-xl bg-gradient-to-b from-rose-500 to-rose-700 py-1.5 text-xs font-black text-white cursor-pointer"
            >
              تایید مسدودسازی 🚫
            </button>
          </div>
        </div>
      )}

      {/* Unused icon safeguard */}
      <span className="hidden">
        <UserCheck />
      </span>
    </div>
  );
}
