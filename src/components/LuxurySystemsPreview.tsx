import { ArrowRight, Check, Copy, Crown, Gem, Gift, Loader2, Sparkles, TrendingUp, UserCheck, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  DAILY_REWARDS_7,
  getLevelXpRequired,
  INVITE_MILESTONES_30,
  LOADING_TIPS_FA,
  ROOM_LEVEL_MILESTONES,
  ROOM_LEVELS_500,
  USER_LEVEL_MILESTONES,
  USER_LEVELS_500,
} from '../utils/luxurySystemsCatalog';

export type SystemsSubTab = 'loading' | 'room_level' | 'user_level' | 'invite' | 'daily';

interface LuxurySystemsPreviewProps {
  renderedUrls: Record<string, string>;
  selectedAssetId: string;
  onSelectAsset: (assetId: string) => void;
  onEnsureRendered: (ids: string[]) => void;
  initialSubTab?: SystemsSubTab;
  roomLevel?: number;
  roomXp?: number;
  onSetRoomLevel?: (lvl: number) => void;
  onGainRoomDiamondXp?: (xp: number) => void;
  userLevel?: number;
  userXp?: number;
  onSetUserLevel?: (lvl: number) => void;
  onGainUserDiamondXp?: (xp: number) => void;
  onBack?: () => void;
}

export function LuxurySystemsPreview({
  renderedUrls,
  selectedAssetId,
  onSelectAsset,
  onEnsureRendered,
  initialSubTab = 'loading',
  roomLevel: propRoomLevel,
  roomXp: propRoomXp,
  onSetRoomLevel,
  onGainRoomDiamondXp,
  userLevel: propUserLevel,
  userXp: propUserXp,
  onSetUserLevel,
  onGainUserDiamondXp,
  onBack,
}: LuxurySystemsPreviewProps) {
  const [subTab, setSubTab] = useState<SystemsSubTab>(initialSubTab);

  // 1. Loading Screen Animated Tips State
  const [tipIndex, setTipIndex] = useState(0);
  const [tipVisible, setTipVisible] = useState(true);
  const [loadPct, setLoadPct] = useState(68);

  // 2. Local fallbacks when rendered standalone
  const [localRoomLevel, setLocalRoomLevel] = useState(18);
  const [localRoomXp, setLocalRoomXp] = useState(420);
  const [localUserLevel, setLocalUserLevel] = useState(24);
  const [localUserXp, setLocalUserXp] = useState(640);
  const [justLeveledUp, setJustLeveledUp] = useState<'room' | 'user' | null>(null);

  const roomLevel = propRoomLevel ?? localRoomLevel;
  const roomXp = propRoomXp ?? localRoomXp;
  const userLevel = propUserLevel ?? localUserLevel;
  const userXp = propUserXp ?? localUserXp;

  // 3. Invite Friends (1..30) State
  const [inviteCount, setInviteCount] = useState(12);
  const [copiedCode, setCopiedCode] = useState(false);

  // 4. Daily Rewards (7-Day) State
  const [currentDay, setCurrentDay] = useState(3);
  const [claimedDays, setClaimedDays] = useState<number[]>([1, 2]);
  const [claimBurstActive, setClaimBurstActive] = useState(false);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const activeRoomMilestone = ROOM_LEVELS_500[Math.max(0, Math.min(499, roomLevel - 1))];
  const activeUserMilestone = USER_LEVELS_500[Math.max(0, Math.min(499, userLevel - 1))];

  // Ensure system assets for active subTab are rendered (lazy-load only active room & user frames of 500)
  useEffect(() => {
    const needed = [
      'loading_screen_bg_royal',
      'loading_progress_track_9slice',
      'loading_progress_fill_9slice',
      'loading_tip_banner_9slice',
      'loading_emblem_spinner',
      'room_level_badge_crest',
      'room_levelup_modal_9slice',
      'user_level_badge_crest',
      'user_levelup_modal_9slice',
      'invite_frame_exclusive_30',
      'daily_claim_burst_vfx',
      'daily_day7_grand_card_9slice',
      'icon_coin_gold',
      'icon_diamond_blue',
      'booster_2h_royal',
      'hud_avatar_portrait',
      activeRoomMilestone.frameId,
      activeUserMilestone.frameId,
    ];
    const missing = needed.filter((id) => !renderedUrls[id]);
    if (missing.length > 0) onEnsureRendered(missing);
  }, [renderedUrls, onEnsureRendered, activeRoomMilestone.frameId, activeUserMilestone.frameId]);

  // Sync slider when a specific room_lvl_frame_XXX or user_lvl_frame_XXX is selected in inspector
  useEffect(() => {
    const rm = /^room_lvl_frame_(\d{2,3})$/.exec(selectedAssetId);
    if (rm) {
      const lvl = Math.max(1, Math.min(500, parseInt(rm[1], 10)));
      setSubTab('room_level');
      if (onSetRoomLevel) onSetRoomLevel(lvl);
      else setLocalRoomLevel(lvl);
      return;
    }
    const um = /^user_lvl_frame_(\d{2,3})$/.exec(selectedAssetId);
    if (um) {
      const lvl = Math.max(1, Math.min(500, parseInt(um[1], 10)));
      setSubTab('user_level');
      if (onSetUserLevel) onSetUserLevel(lvl);
      else setLocalUserLevel(lvl);
    }
  }, [selectedAssetId, onSetRoomLevel, onSetUserLevel]);

  // Cycling loading guide tips
  useEffect(() => {
    if (subTab !== 'loading') return;
    const interval = setInterval(() => {
      setTipVisible(false);
      setTimeout(() => {
        setTipIndex((i) => (i + 1) % LOADING_TIPS_FA.length);
        setTipVisible(true);
      }, 280);
    }, 3200);
    return () => clearInterval(interval);
  }, [subTab]);

  // Subtle loading progress loop
  useEffect(() => {
    if (subTab !== 'loading') return;
    const t = setInterval(() => {
      setLoadPct((p) => (p >= 98 ? 24 : p + 3));
    }, 240);
    return () => clearInterval(t);
  }, [subTab]);

  const handleSetRoom = (lvl: number) => {
    if (onSetRoomLevel) onSetRoomLevel(lvl);
    else setLocalRoomLevel(lvl);
  };

  const handleSetUser = (lvl: number) => {
    if (onSetUserLevel) onSetUserLevel(lvl);
    else setLocalUserLevel(lvl);
  };

  const handleGiftRoomDiamond = () => {
    const xpGain = Math.max(120, Math.round(activeRoomMilestone.xpRequired * 0.45));
    if (onGainRoomDiamondXp) {
      onGainRoomDiamondXp(xpGain);
    } else {
      const req = getLevelXpRequired(roomLevel);
      if (localRoomXp + xpGain >= req) {
        setLocalRoomXp((localRoomXp + xpGain) - req);
        setLocalRoomLevel((l) => Math.min(500, l + 1));
      } else {
        setLocalRoomXp((x) => x + xpGain);
      }
    }
    setJustLeveledUp('room');
    setTimeout(() => setJustLeveledUp(null), 2200);
  };

  const handleGiftUserDiamond = () => {
    const xpGain = Math.max(120, Math.round(activeUserMilestone.xpRequired * 0.45));
    if (onGainUserDiamondXp) {
      onGainUserDiamondXp(xpGain);
    } else {
      const req = getLevelXpRequired(userLevel);
      if (localUserXp + xpGain >= req) {
        setLocalUserXp((localUserXp + xpGain) - req);
        setLocalUserLevel((l) => Math.min(500, l + 1));
      } else {
        setLocalUserXp((x) => x + xpGain);
      }
    }
    setJustLeveledUp('user');
    setTimeout(() => setJustLeveledUp(null), 2200);
  };

  const handleClaimToday = () => {
    if (claimedDays.includes(currentDay)) return;
    setClaimBurstActive(true);
    setClaimedDays((prev) => [...prev, currentDay]);
    setTimeout(() => {
      setClaimBurstActive(false);
      setCurrentDay((d) => (d >= 7 ? 1 : d + 1));
      if (currentDay >= 7) {
        setClaimedDays([]);
      }
    }, 1500);
  };

  const roomXpPct = Math.min(100, Math.round((roomXp / Math.max(1, activeRoomMilestone.xpRequired)) * 100));
  const userXpPct = Math.min(100, Math.round((userXp / Math.max(1, activeUserMilestone.xpRequired)) * 100));

  return (
    <div className="relative h-full w-full flex flex-col bg-[#120929] overflow-hidden select-none">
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
        <span className="text-[10px] font-extrabold text-amber-300">سیستم سطوح ۵۰۰، دعوت و جوایز</span>
        <span className="w-10" />
      </div>

      {/* Sub-Tabs Strip (5 Tabs) */}
      <div className="relative z-20 grid grid-cols-5 gap-1 bg-[#0b061a]/90 p-1.5 border-b border-amber-400/25 shrink-0">
        {[
          { id: 'loading' as const, label: 'لودینگ', icon: Loader2 },
          { id: 'room_level' as const, label: 'اتاق ۵۰۰', icon: Crown },
          { id: 'user_level' as const, label: 'کاربر ۵۰۰', icon: UserCheck },
          { id: 'invite' as const, label: 'دعوت ۳۰', icon: Users },
          { id: 'daily' as const, label: 'روزانه ۷', icon: Gift },
        ].map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`flex items-center justify-center gap-0.5 rounded-md py-1 text-[9px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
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

      {/* 1. LOADING SCREEN + CYCLING PERSIAN TIPS */}
      {subTab === 'loading' && (
        <div className="relative flex-1 flex flex-col justify-between p-3 overflow-hidden">
          {renderedUrls['loading_screen_bg_royal'] && (
            <img
              src={renderedUrls['loading_screen_bg_royal']}
              alt="پس‌زمینه لودینگ"
              onClick={() => onSelectAsset('loading_screen_bg_royal')}
              className="absolute inset-0 h-full w-full object-cover cursor-pointer"
            />
          )}

          <div className="relative z-10 flex flex-col items-center pt-4">
            {renderedUrls['logo_dara_full'] && (
              <img
                src={renderedUrls['logo_dara_full']}
                alt="لوگوی DARA"
                onClick={() => onSelectAsset('logo_dara_full')}
                className="w-[74%] h-auto cursor-pointer drop-shadow-2xl"
              />
            )}
          </div>

          <div className="relative z-10 flex flex-col items-center gap-2.5 pb-2">
            <button
              type="button"
              onClick={() => {
                onSelectAsset('loading_tip_banner_9slice');
                setTipIndex((i) => (i + 1) % LOADING_TIPS_FA.length);
              }}
              className={`w-full rounded-xl border px-3 py-2.5 bg-[#1b0b38]/88 backdrop-blur-sm transition-all cursor-pointer ${
                selectedAssetId === 'loading_tip_banner_9slice'
                  ? 'border-amber-300 ring-2 ring-amber-400/50'
                  : 'border-amber-400/55 hover:border-amber-300'
              }`}
            >
              <div className="flex items-center justify-center gap-1 text-[9px] text-amber-300 font-bold mb-1">
                <Sparkles className="h-2.5 w-2.5" />
                <span>راهنمای بازی ({tipIndex + 1}/{LOADING_TIPS_FA.length})</span>
              </div>
              <p
                className={`text-[10.5px] leading-relaxed text-white font-semibold text-center transition-all duration-300 ${
                  tipVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1.5'
                }`}
              >
                {LOADING_TIPS_FA[tipIndex]}
              </p>
            </button>

            <div
              onClick={() => onSelectAsset('loading_progress_track_9slice')}
              className="w-full flex flex-col gap-1 cursor-pointer"
            >
              <div className="relative h-5 w-full rounded-full border-2 border-amber-400 bg-[#0d061e]/95 p-0.5 overflow-hidden shadow-lg">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-100 transition-all duration-200"
                  style={{ width: `${loadPct}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-center text-[9px] font-black text-white drop-shadow">
                  در حال بارگذاری کاخ... {loadPct}٪
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. ROOM LEVEL-UP (1..500 — DIAMOND GIFTS ONLY) */}
      {subTab === 'room_level' && (
        <div className="relative flex-1 flex flex-col justify-between p-2.5 overflow-y-auto gap-2 bg-gradient-to-b from-[#2e1065] via-[#1b0b38] to-[#0e061e]">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/40 bg-[#14092a]/90 p-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => onSelectAsset('room_level_badge_crest')}
                className="h-11 w-11 shrink-0 cursor-pointer relative flex items-center justify-center"
              >
                {renderedUrls['room_level_badge_crest'] && (
                  <img
                    src={renderedUrls['room_level_badge_crest']}
                    alt="نشان سطح اتاق"
                    className="h-full w-full object-contain"
                  />
                )}
              </button>
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] font-extrabold text-amber-300 truncate">
                  سطح {activeRoomMilestone.level} اتاق · {activeRoomMilestone.rankNameFa}
                </span>
                <span className="text-[9px] text-sky-200 font-semibold truncate">
                  فقط با هدایای الماسی 💎 · نیاز: {activeRoomMilestone.xpRequired.toLocaleString('en-US')} XP
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGiftRoomDiamond}
              className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-b from-sky-300 to-blue-600 px-2 py-1.5 text-[9.5px] font-black text-slate-950 shadow cursor-pointer hover:brightness-110 shrink-0"
            >
              <Gem className="h-3 w-3" />
              <span>هدیه الماسی +XP</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSelectAsset('room_level_xp_bar_bg_9slice')}
            className="flex flex-col gap-1 rounded-lg border border-sky-400/25 bg-[#120726] p-2 cursor-pointer text-right"
          >
            <div className="flex justify-between text-[9px] text-amber-200 font-semibold">
              <span>XP هدایای الماسی اتاق تا سطح بعدی</span>
              <span className="font-mono-tech">
                {roomXp.toLocaleString('en-US')} / {activeRoomMilestone.xpRequired.toLocaleString('en-US')}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-[#090414] border border-amber-400/50 overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 via-amber-400 to-yellow-200 transition-all duration-300"
                style={{ width: `${roomXpPct}%` }}
              />
            </div>
          </button>

          <div
            onClick={() => onSelectAsset(activeRoomMilestone.frameId)}
            className={`relative flex flex-col items-center rounded-2xl border p-2.5 cursor-pointer transition-all ${
              justLeveledUp === 'room'
                ? 'border-yellow-300 bg-purple-800/80 ring-2 ring-amber-400 scale-[1.01]'
                : 'border-amber-400/50 bg-[#210d47]/85 hover:border-amber-300'
            }`}
          >
            <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-[9px] font-black text-slate-950 mb-1 shadow">
              {justLeveledUp === 'room'
                ? '★ XP الماسی اتاق افزایش یافت ★'
                : `قاب رایگان اتاق سطح ${activeRoomMilestone.level} (۱ تا ۵۰۰)`}
            </span>

            <div className="relative flex h-24 w-24 items-center justify-center my-1">
              {renderedUrls['hud_avatar_portrait'] && (
                <img
                  src={renderedUrls['hud_avatar_portrait']}
                  alt=""
                  className="h-14 w-14 rounded-full object-cover"
                />
              )}
              {renderedUrls[activeRoomMilestone.frameId] && (
                <img
                  src={renderedUrls[activeRoomMilestone.frameId]}
                  alt={activeRoomMilestone.frameTitleFa}
                  className="absolute inset-0 h-full w-full object-contain"
                />
              )}
            </div>

            <span className="text-[11px] font-extrabold text-white text-center">
              {activeRoomMilestone.frameTitleFa}
            </span>
            <span className="text-[9px] text-amber-200/90 mt-0.5 text-center leading-tight">
              {activeRoomMilestone.perksFa}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#120726] px-2.5 py-1.5">
              <span className="text-[9.5px] font-bold text-amber-300 shrink-0">
                سطح اتاق (۱ تا ۵۰۰):
              </span>
              <input
                type="range"
                min={1}
                max={500}
                value={roomLevel}
                onChange={(e) => {
                  const lvl = Number(e.target.value);
                  handleSetRoom(lvl);
                  onSelectAsset(ROOM_LEVELS_500[lvl - 1].frameId);
                }}
                className="flex-1 accent-amber-400 cursor-pointer"
              />
              <span className="text-[10px] font-bold text-white w-12 text-center shrink-0">
                سطح {roomLevel}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-1">
              {ROOM_LEVEL_MILESTONES.map((m) => {
                const active = m.level === roomLevel;
                return (
                  <button
                    key={m.level}
                    type="button"
                    onClick={() => {
                      handleSetRoom(m.level);
                      onSelectAsset(m.frameId);
                    }}
                    className={`rounded-lg border py-1 text-[8.5px] font-bold cursor-pointer transition-colors ${
                      active
                        ? 'border-amber-300 bg-amber-500 text-slate-950'
                        : 'border-white/10 bg-purple-950/60 text-slate-200 hover:border-amber-400/60'
                    }`}
                  >
                    سطح {m.level}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3. USER LEVEL-UP (1..500 — DIAMOND GIFTS ONLY + MENSCH UNLOCKS) */}
      {subTab === 'user_level' && (
        <div className="relative flex-1 flex flex-col justify-between p-2.5 overflow-y-auto gap-2 bg-gradient-to-b from-[#0c4a6e] via-[#172554] to-[#09061a]">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-sky-400/45 bg-[#0f172a]/90 p-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => onSelectAsset('user_level_badge_crest')}
                className="h-11 w-11 shrink-0 cursor-pointer relative flex items-center justify-center"
              >
                {renderedUrls['user_level_badge_crest'] && (
                  <img
                    src={renderedUrls['user_level_badge_crest']}
                    alt="نشان سطح کاربر"
                    className="h-full w-full object-contain"
                  />
                )}
              </button>
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] font-extrabold text-sky-200 truncate">
                  سطح {activeUserMilestone.level} کاربر · {activeUserMilestone.rankNameFa}
                </span>
                <span className="text-[9px] text-amber-200 font-semibold truncate">
                  ارتقا فقط با هدیه الماسی 💎 · بازکننده میزهای منچ
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGiftUserDiamond}
              className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 px-2 py-1.5 text-[9.5px] font-black text-slate-950 shadow cursor-pointer hover:brightness-110 shrink-0"
            >
              <TrendingUp className="h-3 w-3" />
              <span>هدیه الماسی +XP</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSelectAsset('user_level_xp_bar_bg_9slice')}
            className="flex flex-col gap-1 rounded-lg border border-sky-400/35 bg-[#0b1530] p-2 cursor-pointer text-right"
          >
            <div className="flex justify-between text-[9px] text-sky-200 font-semibold">
              <span>XP هدایای الماسی کاربر (هدیه سکه‌ای XP ندارد)</span>
              <span className="font-mono-tech">
                {userXp.toLocaleString('en-US')} / {activeUserMilestone.xpRequired.toLocaleString('en-US')}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-[#060b1c] border border-sky-400/50 overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-300 transition-all duration-300"
                style={{ width: `${userXpPct}%` }}
              />
            </div>
          </button>

          <div
            onClick={() => onSelectAsset(activeUserMilestone.frameId)}
            className={`relative flex flex-col items-center rounded-2xl border p-2.5 cursor-pointer transition-all ${
              justLeveledUp === 'user'
                ? 'border-sky-300 bg-sky-900/75 ring-2 ring-sky-400 scale-[1.01]'
                : 'border-sky-400/50 bg-[#0f1f44]/85 hover:border-sky-300'
            }`}
          >
            <span className="rounded-full bg-gradient-to-r from-sky-400 to-cyan-300 px-2.5 py-0.5 text-[9px] font-black text-slate-950 mb-1 shadow">
              {justLeveledUp === 'user'
                ? '💎 سطح کاربر بالا رفت · میز جدید باز شد'
                : `قاب اختصاصی کاربر سطح ${activeUserMilestone.level} (۱ تا ۵۰۰)`}
            </span>

            <div className="relative flex h-24 w-24 items-center justify-center my-1">
              {renderedUrls['hud_avatar_portrait'] && (
                <img
                  src={renderedUrls['hud_avatar_portrait']}
                  alt=""
                  className="h-14 w-14 rounded-full object-cover"
                />
              )}
              {renderedUrls[activeUserMilestone.frameId] && (
                <img
                  src={renderedUrls[activeUserMilestone.frameId]}
                  alt={activeUserMilestone.frameTitleFa}
                  className="absolute inset-0 h-full w-full object-contain"
                />
              )}
            </div>

            <span className="text-[11px] font-extrabold text-white text-center">
              {activeUserMilestone.frameTitleFa}
            </span>
            <span className="text-[9px] text-sky-200/90 mt-0.5 text-center leading-tight">
              {activeUserMilestone.perksFa}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0b1530] px-2.5 py-1.5">
              <span className="text-[9.5px] font-bold text-sky-300 shrink-0">
                سطح کاربر (۱ تا ۵۰۰):
              </span>
              <input
                type="range"
                min={1}
                max={500}
                value={userLevel}
                onChange={(e) => {
                  const lvl = Number(e.target.value);
                  handleSetUser(lvl);
                  onSelectAsset(USER_LEVELS_500[lvl - 1].frameId);
                }}
                className="flex-1 accent-sky-400 cursor-pointer"
              />
              <span className="text-[10px] font-bold text-white w-12 text-center shrink-0">
                سطح {userLevel}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-1">
              {USER_LEVEL_MILESTONES.map((m) => {
                const active = m.level === userLevel;
                return (
                  <button
                    key={m.level}
                    type="button"
                    onClick={() => {
                      handleSetUser(m.level);
                      onSelectAsset(m.frameId);
                    }}
                    className={`rounded-lg border py-1 text-[8.5px] font-bold cursor-pointer transition-colors ${
                      active
                        ? 'border-sky-300 bg-sky-400 text-slate-950'
                        : 'border-white/10 bg-slate-900/70 text-slate-200 hover:border-sky-400/60'
                    }`}
                  >
                    سطح {m.level}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 4. INVITE FRIENDS (1 TO 30 MILESTONES) */}
      {subTab === 'invite' && (
        <div className="relative flex-1 flex flex-col p-2.5 gap-2 overflow-y-auto bg-gradient-to-b from-[#3b0764] via-[#1b0b38] to-[#0d061c]">
          <button
            type="button"
            onClick={() => onSelectAsset('invite_header_banner_9slice')}
            className="rounded-xl border border-amber-400/50 bg-gradient-to-r from-purple-900 to-indigo-950 p-2.5 text-right cursor-pointer hover:border-amber-300"
          >
            <div className="text-xs font-black text-amber-300">دعوت از ۱ تا ۳۰ دوست · جوایز سلطنتی</div>
            <div className="text-[9.5px] text-purple-200 mt-0.5">
              دعوت‌های فعلی: <span className="font-mono-tech font-bold text-white">{inviteCount} / 30</span> نفر
            </div>
            <div className="mt-1.5 h-2.5 w-full rounded-full bg-[#0d051a] border border-purple-400/50 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-200 transition-all duration-300"
                style={{ width: `${(inviteCount / 30) * 100}%` }}
              />
            </div>
          </button>

          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#120726] px-2.5 py-1.5">
            <span className="text-[9.5px] text-slate-300 shrink-0">شبیه‌ساز دعوت:</span>
            <input
              type="range"
              min={0}
              max={30}
              value={inviteCount}
              onChange={(e) => setInviteCount(Number(e.target.value))}
              className="flex-1 accent-amber-400 cursor-pointer"
            />
            <span className="text-[10px] font-mono-tech font-bold text-amber-300 w-8 text-center">
              {inviteCount}
            </span>
          </div>

          <div
            onClick={() => onSelectAsset('invite_code_box_9slice')}
            className="flex items-center justify-between rounded-lg border border-amber-400/50 bg-[#14092a] px-2.5 py-1.5 cursor-pointer"
          >
            <span className="font-mono-tech text-xs font-extrabold text-amber-300">DARA-7788</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCopiedCode(true);
                setTimeout(() => setCopiedCode(false), 1500);
              }}
              className="inline-flex items-center gap-1 rounded bg-amber-500 px-2 py-0.5 text-[9.5px] font-black text-slate-950 cursor-pointer"
            >
              {copiedCode ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              <span>{copiedCode ? 'کپی شد' : 'کپی کد'}</span>
            </button>
          </div>

          <div className="flex flex-col gap-1.5 pb-1">
            {INVITE_MILESTONES_30.map((m) => {
              const unlocked = inviteCount >= m.invites;
              return (
                <button
                  key={m.invites}
                  type="button"
                  onClick={() =>
                    onSelectAsset(
                      m.invites === 30 ? 'invite_frame_exclusive_30' : 'invite_milestone_card_9slice'
                    )
                  }
                  className={`flex items-center justify-between rounded-xl border px-2.5 py-1.5 text-right cursor-pointer transition-all ${
                    unlocked
                      ? 'border-emerald-400/60 bg-emerald-950/35'
                      : 'border-white/10 bg-[#1a0b34]/80 opacity-85'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500 text-[10px] font-black text-slate-950">
                      {m.invites}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] font-bold text-white truncate">
                        دعوت {m.invites} نفر
                      </span>
                      <span className="text-[9px] text-amber-200 truncate">{m.rewardTextFa}</span>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 text-[9px] font-extrabold ${
                      unlocked
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-white/10 text-slate-400'
                    }`}
                  >
                    {unlocked ? 'باز شد ✓' : 'قفل'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. DAILY REWARDS (7 DAYS WITH CLAIM CELEBRATION) */}
      {subTab === 'daily' && (
        <div className="relative flex-1 flex flex-col justify-between p-2.5 overflow-y-auto bg-gradient-to-b from-[#4c1d95] via-[#1b0b38] to-[#0c051a]">
          {claimBurstActive && (
            <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/55 backdrop-blur-[1px]">
              {renderedUrls['daily_claim_burst_vfx'] && (
                <img
                  src={renderedUrls['daily_claim_burst_vfx']}
                  alt="جشن دریافت جایزه"
                  className="h-44 w-44 object-contain animate-spin"
                  style={{ animationDuration: '2.5s' }}
                />
              )}
              <span className="rounded-full bg-gradient-to-r from-amber-300 to-yellow-500 px-4 py-1 text-xs font-black text-slate-950 shadow-xl animate-bounce">
                جایزه روز {currentDay} دریافت شد!
              </span>
            </div>
          )}

          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-black text-amber-300">تقویم جوایز ۷ روزه</span>
            <button
              type="button"
              onClick={() => onSelectAsset('daily_reward_modal_bg_9slice')}
              className="text-[9px] text-cyan-300 hover:underline cursor-pointer"
            >
              قالب ۹-Slice پنل
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {DAILY_REWARDS_7.slice(0, 6).map((d) => {
              const isClaimed = claimedDays.includes(d.day);
              const isToday = currentDay === d.day;
              const assetRef = isClaimed
                ? 'daily_day_card_claimed_9slice'
                : isToday
                ? 'daily_day_card_active_9slice'
                : 'daily_day_card_normal_9slice';

              return (
                <button
                  key={d.day}
                  type="button"
                  onClick={() => onSelectAsset(assetRef)}
                  className={`relative flex flex-col items-center justify-between rounded-xl border p-1.5 cursor-pointer transition-all ${
                    isToday
                      ? 'border-yellow-300 bg-purple-700/80 ring-2 ring-amber-400/70'
                      : isClaimed
                      ? 'border-emerald-400/60 bg-emerald-950/50'
                      : 'border-amber-400/30 bg-[#220d46]/85'
                  }`}
                >
                  <span className="text-[9px] font-bold text-amber-200">{d.titleFa}</span>
                  <div className="h-9 w-9 flex items-center justify-center my-0.5">
                    {d.type === 'gem' && renderedUrls['icon_diamond_blue'] ? (
                      <img src={renderedUrls['icon_diamond_blue']} alt="" className="h-8 w-8" />
                    ) : d.type === 'booster' && renderedUrls['booster_2h_royal'] ? (
                      <img src={renderedUrls['booster_2h_royal']} alt="" className="h-9 w-9" />
                    ) : (
                      renderedUrls['icon_coin_gold'] && (
                        <img src={renderedUrls['icon_coin_gold']} alt="" className="h-8 w-8" />
                      )
                    )}
                  </div>
                  <span className="text-[8.5px] font-extrabold text-white text-center leading-tight">
                    {isClaimed ? 'دریافت شد ✓' : d.rewardFa}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onSelectAsset('daily_day7_grand_card_9slice')}
            className={`mt-2 flex items-center justify-between rounded-2xl border p-2.5 text-right cursor-pointer transition-all ${
              currentDay === 7
                ? 'border-yellow-300 bg-gradient-to-r from-rose-900 to-purple-900 ring-2 ring-amber-400'
                : 'border-amber-400/50 bg-gradient-to-r from-rose-950/85 to-purple-950/85'
            }`}
          >
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-black text-amber-300">
                {DAILY_REWARDS_7[6].titleFa} ★
              </span>
              <span className="text-[9.5px] text-pink-100 font-semibold">
                {DAILY_REWARDS_7[6].rewardFa}
              </span>
            </div>
            {renderedUrls['shop_bundle_chest'] && (
              <img src={renderedUrls['shop_bundle_chest']} alt="گنج روز هفتم" className="h-12 w-12 object-contain" />
            )}
          </button>

          <button
            type="button"
            onClick={handleClaimToday}
            className="mt-2 w-full rounded-xl bg-gradient-to-b from-yellow-300 via-amber-400 to-amber-600 py-2 text-xs font-black text-slate-950 shadow-lg hover:brightness-110 cursor-pointer"
          >
            {claimedDays.includes(currentDay)
              ? 'دریافت شده ✓'
              : `دریافت جایزه روز ${currentDay} (با افکت ویژه)`}
          </button>
        </div>
      )}
    </div>
  );
}
