import {
  ArrowRight,
  Ban,
  Check,
  Crown,
  Delete,
  Dices,
  Gem,
  Gift,
  Keyboard,
  Lock,
  Mail,
  MessageSquareText,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Star,
  Trophy,
  Unlock,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { UNITY_ASSET_CATALOG } from '../utils/assetCatalog';
import {
  MENSCH_ENTRY_TIERS,
  MENSCH_MODES,
  MENSCH_QUICK_CHAT_PHRASES,
  MenschEntryTier,
  MenschModeDef,
} from '../utils/menschAndSocialCatalog';

interface MenschArenaPreviewProps {
  renderedUrls: Record<string, string>;
  selectedAssetId: string;
  onSelectAsset: (assetId: string) => void;
  onEnsureRendered: (ids: string[]) => void;
  userLevel?: number;
  diamonds?: number;
  onSpendDiamonds?: (amount: number) => boolean;
  onSendUserDiamondGiftXp?: (xp: number) => void;
  initialModeId?: string;
  onBack?: () => void;
  userAvatarUrl?: string;
  blockedUserNames?: string[];
  onBlockUser?: (name: string, reason: string) => void;
  onOpenPm?: (name: string) => void;
}

const INVITE_FRIENDS_MOCK = [
  { id: 'f1', name: 'سارا سلطانی', levelFa: 'سطح ۱۸', online: true },
  { id: 'f2', name: 'امیرحسین کیانی', levelFa: 'سطح ۴۲', online: true },
  { id: 'f3', name: 'نازنین راد', levelFa: 'سطح ۱۲۰', online: true },
  { id: 'f4', name: 'پرهام شریفی', levelFa: 'سطح ۳۱۰', online: false },
];

const PERSIAN_KEYBOARD_ROWS: string[][] = [
  ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج'],
  ['ش', 'س', 'ی', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ک', 'گ'],
  ['ظ', 'ط', 'ز', 'ر', 'ذ', 'د', 'پ', 'و', 'چ', 'ژ'],
];

// 52-cell outer loop on 15x15 Ludo/Mensch board (row, col)
const OUTER_TRACK_52: [number, number][] = [
  // Blue starts at (13,6) moving up column 6
  [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
  // Left along row 8
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  // Up column 0
  [7, 0], [6, 0],
  // Right along row 6 (Red start at [6,1])
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  // Up column 6
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
  // Right along row 0
  [0, 7], [0, 8],
  // Down column 8 (Green start at [1,8])
  [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
  // Right along row 6
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
  // Down column 14
  [7, 14], [8, 14],
  // Left along row 8 (Yellow start at [8,13])
  [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
  // Down column 8
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
  // Left along row 14
  [14, 7], [14, 6],
];

// Star safe house indices along OUTER_TRACK_52
const SAFE_TRACK_INDICES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

type PlayerColor = 'blue' | 'red' | 'green' | 'yellow';

const PLAYER_CONFIG: Record<
  PlayerColor,
  {
    name: string;
    level: number;
    startTrackIdx: number;
    homeLane: [number, number][];
    yardCoords: [number, number][];
    bgClass: string;
    ringClass: string;
    dotClass: string;
    labelFa: string;
  }
> = {
  blue: {
    name: 'شما',
    level: 24,
    startTrackIdx: 0,
    homeLane: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7]],
    yardCoords: [[10.8, 1.8], [10.8, 3.6], [12.6, 1.8], [12.6, 3.6]],
    bgClass: 'bg-sky-500',
    ringClass: 'ring-sky-300',
    dotClass: 'bg-sky-400',
    labelFa: 'آبی (شما)',
  },
  red: {
    name: 'سارا',
    level: 18,
    startTrackIdx: 13,
    homeLane: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6]],
    yardCoords: [[1.8, 1.8], [1.8, 3.6], [3.6, 1.8], [3.6, 3.6]],
    bgClass: 'bg-rose-500',
    ringClass: 'ring-rose-300',
    dotClass: 'bg-rose-500',
    labelFa: 'قرمز',
  },
  green: {
    name: 'امیر',
    level: 42,
    startTrackIdx: 26,
    homeLane: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7]],
    yardCoords: [[1.8, 10.8], [1.8, 12.6], [3.6, 10.8], [3.6, 12.6]],
    bgClass: 'bg-emerald-500',
    ringClass: 'ring-emerald-300',
    dotClass: 'bg-emerald-500',
    labelFa: 'سبز',
  },
  yellow: {
    name: 'نازنین',
    level: 120,
    startTrackIdx: 39,
    homeLane: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 8]],
    yardCoords: [[10.8, 10.8], [10.8, 12.6], [12.6, 10.8], [12.6, 12.6]],
    bgClass: 'bg-amber-400',
    ringClass: 'ring-yellow-200',
    dotClass: 'bg-amber-400',
    labelFa: 'زرد',
  },
};

const TURN_ORDER: PlayerColor[] = ['blue', 'red', 'green', 'yellow'];

// Progress: -1 = in yard, 0..50 = outer track steps from startTrackIdx, 51..56 = home lane (56 = crown center finished)
type PawnsMap = Record<PlayerColor, [number, number, number, number]>;

function getInitialPawns(): PawnsMap {
  return {
    blue: [0, 8, -1, -1],
    red: [2, -1, -1, -1],
    green: [4, -1, -1, -1],
    yellow: [1, -1, -1, -1],
  };
}

function getPawnGridPos(color: PlayerColor, progress: number, pawnIdx: number): [number, number] {
  const cfg = PLAYER_CONFIG[color];
  if (progress < 0) return cfg.yardCoords[pawnIdx];
  if (progress <= 50) {
    const idx = (cfg.startTrackIdx + progress) % 52;
    return OUTER_TRACK_52[idx];
  }
  const laneIdx = Math.min(5, progress - 51);
  return cfg.homeLane[laneIdx];
}

function getGlobalTrackIndex(color: PlayerColor, progress: number): number | null {
  if (progress < 0 || progress > 50) return null;
  return (PLAYER_CONFIG[color].startTrackIdx + progress) % 52;
}

function canPawnMove(progress: number, roll: number): boolean {
  if (progress === 56) return false;
  if (progress === -1) return roll === 6;
  return progress + roll <= 56;
}

export function MenschArenaPreview({
  renderedUrls,
  selectedAssetId,
  onSelectAsset,
  onEnsureRendered,
  userLevel = 24,
  diamonds = 2350,
  onSpendDiamonds,
  onSendUserDiamondGiftXp,
  initialModeId,
  onBack,
  userAvatarUrl,
  blockedUserNames = [],
  onBlockUser,
  onOpenPm,
}: MenschArenaPreviewProps) {
  const [viewMode, setViewMode] = useState<'modes' | 'subtables' | 'board'>('modes');
  const [selectedMode, setSelectedMode] = useState<MenschModeDef>(MENSCH_MODES[0]);
  const [selectedEntryTier, setSelectedEntryTier] = useState<MenschEntryTier>(MENSCH_ENTRY_TIERS[0]);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [invitedFriendIds, setInvitedFriendIds] = useState<string[]>([]);
  const [lockToast, setLockToast] = useState<string | null>(null);

  // Full 2D Mensch Gameplay State
  const [pawns, setPawns] = useState<PawnsMap>(getInitialPawns);
  const [activeTurn, setActiveTurn] = useState<PlayerColor>('blue');
  const [turnPhase, setTurnPhase] = useState<'ROLL' | 'MOVE' | 'VICTORY'>('ROLL');
  const [diceVal, setDiceVal] = useState(6);
  const [isRollingDice, setIsRollingDice] = useState(false);
  const [rerollUsed, setRerollUsed] = useState(false);
  const [winnerColor, setWinnerColor] = useState<PlayerColor | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [boardNotice, setBoardNotice] = useState<string>('نوبت شماست! روی تاس زیر فلش طلایی بزنید');

  // Social / HUD interactions inside 2D Mensch
  const [selectedPlayerPopover, setSelectedPlayerPopover] = useState<PlayerColor | null>(null);
  const [micActive, setMicActive] = useState(true);
  const [activeBoardDrawer, setActiveBoardDrawer] = useState<'none' | 'gifts' | 'quick_chat'>('none');
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [giftFilter, setGiftFilter] = useState<'all' | 'coin' | 'gem'>('all');
  const [giftTargetSeat, setGiftTargetSeat] = useState('سارا');
  const [activeBubbleText, setActiveBubbleText] = useState<string | null>('سلام به همه! بازی خوبی داشته باشیم 👋');
  const [sentGiftNotice, setSentGiftNotice] = useState<{
    titleFa: string;
    id: string;
    to: string;
    cost: string;
    xpNote?: string;
  } | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const playChime = useCallback(
    (freq: number, duration = 0.09) => {
      if (!soundEnabled || typeof window === 'undefined') return;
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
        const ctx = audioCtxRef.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch {
        // Ignore audio restrictions in sandboxed iframes
      }
    },
    [soundEnabled]
  );

  useEffect(() => {
    if (initialModeId) {
      const found = MENSCH_MODES.find((m) => m.id === initialModeId);
      if (found) {
        setSelectedMode(found);
        setViewMode('subtables');
      }
    }
  }, [initialModeId]);

  const menschGiftList = useMemo(() => {
    const pickIndices = [1, 2, 5, 10, 15, 20, 21, 25, 28, 30, 36, 42, 45, 50];
    const allGifts = UNITY_ASSET_CATALOG.filter(
      (a) => a.category === 'gifts' && a.tierIndex && pickIndices.includes(a.tierIndex)
    );
    if (giftFilter === 'coin') return allGifts.filter((g) => g.currency === 'coin');
    if (giftFilter === 'gem') return allGifts.filter((g) => g.currency === 'gem');
    return allGifts;
  }, [giftFilter]);

  useEffect(() => {
    const needed = [
      'mensch_lobby_header_9slice',
      'mensch_entry_coin_box_9slice',
      'mensch_subtable_unlocked_9slice',
      'mensch_subtable_locked_9slice',
      'mensch_lock_crest_icon',
      'mensch_invite_modal_9slice',
      'mensch_invite_friend_row_9slice',
      'mensch_invite_send_btn_9slice',
      'mensch_gift_drawer_9slice',
      'mensch_quick_chat_panel_9slice',
      'mensch_quick_chat_pill_9slice',
      'mensch_chat_input_bar_9slice',
      'mensch_voice_mic_btn',
      'mensch_reroll_diamond_btn_9slice',
      'mensch_reroll_popup_9slice',
      'mensch_board_2d_full',
      'mensch_board_bg_arena',
      'mensch_safe_tile_star',
      'mensch_pawn_2d_set',
      'mensch_dice_roll_arrow_vfx',
      'mensch_player_hud_corner_9slice',
      'mensch_turn_timer_ring',
      'mensch_win_victory_modal_9slice',
      'btn_back_royal',
      'icon_coin_gold',
      'icon_diamond_blue',
      'hud_avatar_portrait',
      ...MENSCH_MODES.map((m) => m.id),
      ...menschGiftList.map((g) => g.id),
    ];
    const missing = needed.filter((id) => !renderedUrls[id]);
    if (missing.length > 0) onEnsureRendered(missing);
  }, [renderedUrls, onEnsureRendered, menschGiftList]);

  useEffect(() => {
    if (
      selectedAssetId === 'mensch_gift_drawer_9slice' ||
      selectedAssetId === 'mensch_quick_chat_panel_9slice' ||
      selectedAssetId === 'mensch_quick_chat_pill_9slice' ||
      selectedAssetId === 'mensch_reroll_diamond_btn_9slice' ||
      selectedAssetId === 'mensch_reroll_popup_9slice' ||
      selectedAssetId === 'mensch_voice_mic_btn' ||
      selectedAssetId === 'mensch_board_2d_full' ||
      selectedAssetId === 'mensch_board_bg_arena' ||
      selectedAssetId === 'mensch_safe_tile_star' ||
      selectedAssetId === 'mensch_pawn_2d_set' ||
      selectedAssetId === 'mensch_dice_roll_arrow_vfx' ||
      selectedAssetId === 'mensch_player_hud_corner_9slice' ||
      selectedAssetId === 'mensch_turn_timer_ring' ||
      selectedAssetId === 'mensch_win_victory_modal_9slice'
    ) {
      setViewMode('board');
      if (selectedAssetId === 'mensch_gift_drawer_9slice') setActiveBoardDrawer('gifts');
      else if (selectedAssetId.startsWith('mensch_quick_chat')) setActiveBoardDrawer('quick_chat');
    } else if (selectedAssetId === 'mensch_chat_input_bar_9slice') {
      setViewMode('board');
      setKeyboardOpen(true);
    } else if (
      selectedAssetId === 'mensch_subtable_unlocked_9slice' ||
      selectedAssetId === 'mensch_subtable_locked_9slice' ||
      selectedAssetId === 'mensch_lock_crest_icon'
    ) {
      setViewMode('subtables');
    } else if (selectedAssetId === 'mensch_invite_modal_9slice') {
      setViewMode('subtables');
      setInviteModalOpen(true);
    }
  }, [selectedAssetId]);

  const advanceNextTurn = useCallback((current: PlayerColor) => {
    const idx = TURN_ORDER.indexOf(current);
    const next = TURN_ORDER[(idx + 1) % TURN_ORDER.length];
    setActiveTurn(next);
    setTurnPhase('ROLL');
    setBoardNotice(
      next === 'blue'
        ? 'نوبت شماست! روی تاس زیر فلش طلایی بزنید'
        : `نوبت ${PLAYER_CONFIG[next].name} است...`
    );
  }, []);

  const executePawnMove = useCallback(
    (color: PlayerColor, pawnIdx: number, roll: number) => {
      let capturedName: string | null = null;
      let wonNow = false;
      let nextPawnsSnapshot: PawnsMap | null = null;

      setPawns((prev) => {
        const curProg = prev[color][pawnIdx];
        if (!canPawnMove(curProg, roll)) return prev;
        const newProg = curProg === -1 ? 0 : curProg + roll;
        const next: PawnsMap = {
          blue: [...prev.blue] as [number, number, number, number],
          red: [...prev.red] as [number, number, number, number],
          green: [...prev.green] as [number, number, number, number],
          yellow: [...prev.yellow] as [number, number, number, number],
        };
        next[color][pawnIdx] = newProg;

        // Check capture on non-safe outer track tiles
        const landedGlobal = getGlobalTrackIndex(color, newProg);
        if (landedGlobal !== null && !SAFE_TRACK_INDICES.has(landedGlobal)) {
          TURN_ORDER.forEach((otherCol) => {
            if (otherCol === color) return;
            next[otherCol].forEach((otherProg, oIdx) => {
              const otherGlobal = getGlobalTrackIndex(otherCol, otherProg);
              if (otherGlobal === landedGlobal) {
                next[otherCol][oIdx] = -1;
                capturedName = PLAYER_CONFIG[otherCol].name;
              }
            });
          });
        }

        if (next[color].every((p) => p === 56)) {
          wonNow = true;
        }
        nextPawnsSnapshot = next;
        return next;
      });

      void nextPawnsSnapshot;
      if (wonNow) {
        setWinnerColor(color);
        setTurnPhase('VICTORY');
        setBoardNotice(`🏆 ${PLAYER_CONFIG[color].name} برنده بازی شد!`);
        playChime(780, 0.25);
        return;
      }

      if (capturedName) {
        playChime(660, 0.14);
        setBoardNotice(`💥 مهره ${capturedName} زده شد! جایزه حرکت مجدد`);
        setTurnPhase('ROLL');
        return;
      }

      playChime(520, 0.08);
      if (roll === 6) {
        setTurnPhase('ROLL');
        setBoardNotice(
          color === 'blue'
            ? 'آفرین ۶ آوردید! یک تاس جایزه دیگر بیندازید 🎲'
            : `${PLAYER_CONFIG[color].name} ۶ آورد و دوباره تاس می‌اندازد`
        );
      } else {
        advanceNextTurn(color);
      }
    },
    [advanceNextTurn, playChime]
  );

  // Automatic AI Opponent Turn Loop with proper cleanup
  useEffect(() => {
    if (viewMode !== 'board' || turnPhase === 'VICTORY' || activeTurn === 'blue') return;

    const rollTimer = setTimeout(() => {
      const roll = Math.floor(Math.random() * 6) + 1;
      setDiceVal(roll);
      playChime(390, 0.07);
      const movable = pawns[activeTurn]
        .map((prog, idx) => (canPawnMove(prog, roll) ? idx : -1))
        .filter((i) => i !== -1);

      if (movable.length === 0) {
        setBoardNotice(`${PLAYER_CONFIG[activeTurn].name} عدد ${roll} آورد (حرکتی ندارد)`);
        setTimeout(() => advanceNextTurn(activeTurn), 450);
      } else {
        setTurnPhase('MOVE');
        // Prefer furthest active pawn or bringing a pawn out on 6
        const chosenIdx = movable.sort((a, b) => pawns[activeTurn][b] - pawns[activeTurn][a])[0];
        setTimeout(() => executePawnMove(activeTurn, chosenIdx, roll), 480);
      }
    }, 680);

    return () => clearTimeout(rollTimer);
  }, [viewMode, turnPhase, activeTurn, pawns, advanceNextTurn, executePawnMove, playChime]);

  const handleUserRollDice = () => {
    if (activeTurn !== 'blue' || turnPhase !== 'ROLL' || isRollingDice) return;
    onSelectAsset('mensch_dice_roll_arrow_vfx');
    setIsRollingDice(true);
    playChime(440, 0.08);

    setTimeout(() => {
      const roll = Math.floor(Math.random() * 6) + 1;
      setDiceVal(roll);
      setIsRollingDice(false);
      const movable = pawns.blue
        .map((prog, idx) => (canPawnMove(prog, roll) ? idx : -1))
        .filter((i) => i !== -1);

      if (movable.length === 0) {
        setBoardNotice(`عدد ${roll} آمد · حرکتی نیست (می‌توانید با الماس تاس مجدد بزنید!)`);
        setTimeout(() => advanceNextTurn('blue'), 950);
      } else {
        setTurnPhase('MOVE');
        setBoardNotice(`عدد ${roll} آمد! روی مهره چشمک‌زن آبی بزنید تا حرکت کند`);
      }
    }, 340);
  };

  const handleDiamondReroll = () => {
    onSelectAsset('mensch_reroll_diamond_btn_9slice');
    const ok = onSpendDiamonds ? onSpendDiamonds(20) : diamonds >= 20;
    if (!ok) {
      setActiveBubbleText('الماس کافی برای تاس مجدد ندارید!');
      return;
    }
    const nextRoll = Math.floor(Math.random() * 6) + 1;
    setDiceVal(nextRoll);
    setRerollUsed(true);
    setActiveTurn('blue');
    const movable = pawns.blue.some((prog) => canPawnMove(prog, nextRoll));
    setTurnPhase(movable ? 'MOVE' : 'ROLL');
    setBoardNotice(`🎲💎 تاس مجدد با ۲۰ الماس! عدد جدید: ${nextRoll}`);
    setActiveBubbleText(`🎲💎 تاس مجدد با ۲۰ الماس! عدد جدید: ${nextRoll}`);
    playChime(640, 0.12);
    setTimeout(() => setRerollUsed(false), 1800);
  };

  const handleResetMatch = () => {
    setPawns(getInitialPawns());
    setActiveTurn('blue');
    setTurnPhase('ROLL');
    setWinnerColor(null);
    setDiceVal(6);
    setBoardNotice('بازی جدید آغاز شد! روی تاس زیر فلش طلایی بزنید');
  };

  const handleChooseMode = (mode: MenschModeDef) => {
    setSelectedMode(mode);
    onSelectAsset(mode.id);
    setViewMode('subtables');
  };

  const handleChooseSubTable = (tierDef: MenschEntryTier) => {
    if (userLevel < tierDef.requiredLevel) {
      onSelectAsset('mensch_subtable_locked_9slice');
      setLockToast(`این میز برای سطح ${tierDef.requiredLevel} به بالا باز می‌شود (سطح فعلی شما: ${userLevel})`);
      setTimeout(() => setLockToast(null), 2600);
      return;
    }
    onSelectAsset('mensch_subtable_unlocked_9slice');
    setSelectedEntryTier(tierDef);
    setInviteModalOpen(true);
  };

  const handleSendInvite = (friendId: string) => {
    onSelectAsset('mensch_invite_send_btn_9slice');
    setInvitedFriendIds((prev) => (prev.includes(friendId) ? prev : [...prev, friendId]));
  };

  const handleSendGift = (gId: string, titleFa: string, price?: number, currency?: string) => {
    onSelectAsset(gId);
    const isGem = currency === 'gem';
    const costVal = price ?? 100;
    const curLabel = isGem ? 'الماس' : 'سکه';
    let xpNote: string | undefined;

    if (isGem) {
      const ok = onSpendDiamonds ? onSpendDiamonds(costVal) : true;
      if (!ok) {
        setActiveBubbleText('موجودی الماس کافی نیست!');
        return;
      }
      const gainedXp = Math.max(40, Math.round(costVal * 1.4));
      onSendUserDiamondGiftXp?.(gainedXp);
      xpNote = `+${gainedXp} XP سطح کاربر 💎`;
    }

    setSentGiftNotice({
      id: gId,
      titleFa,
      to: giftTargetSeat,
      cost: `${costVal.toLocaleString('en-US')} ${curLabel}`,
      xpNote,
    });
    setTimeout(() => setSentGiftNotice(null), 2400);
  };

  const handleSendQuickPhrase = (phrase: string) => {
    onSelectAsset('mensch_quick_chat_pill_9slice');
    setActiveBubbleText(phrase);
    setActiveBoardDrawer('none');
  };

  const handleSendTypedChat = () => {
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    setActiveBubbleText(trimmed);
    setChatInput('');
    setKeyboardOpen(false);
  };

  const handleBackNavigation = () => {
    onSelectAsset('btn_back_royal');
    if (viewMode === 'board') {
      setViewMode('subtables');
    } else if (viewMode === 'subtables') {
      setViewMode('modes');
    } else {
      onBack?.();
    }
  };

  const movableBluePawns = useMemo(() => {
    if (activeTurn !== 'blue' || turnPhase !== 'MOVE') return new Set<number>();
    const set = new Set<number>();
    pawns.blue.forEach((prog, idx) => {
      if (canPawnMove(prog, diceVal)) set.add(idx);
    });
    return set;
  }, [activeTurn, turnPhase, pawns.blue, diceVal]);

  return (
    <div className="relative h-full w-full flex flex-col bg-gradient-to-b from-[#230c4a] via-[#14082c] to-[#0a0518] overflow-hidden select-none">
      {/* Top Universal Back + Sub-view Switcher */}
      <div className="relative z-20 flex items-center gap-1 bg-[#0b061a]/95 p-1.5 border-b border-amber-400/25 shrink-0">
        <button
          type="button"
          onClick={handleBackNavigation}
          title="بازگشت"
          className="inline-flex items-center gap-0.5 rounded-md bg-white/10 hover:bg-white/20 px-1.5 py-1 text-[9px] font-bold text-amber-200 cursor-pointer shrink-0"
        >
          <ArrowRight className="h-3 w-3" />
          <span>بازگشت</span>
        </button>

        <div className="grid grid-cols-3 gap-1 flex-1">
          <button
            type="button"
            onClick={() => setViewMode('modes')}
            className={`flex items-center justify-center gap-0.5 rounded-md py-1 text-[9px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'modes'
                ? 'bg-gradient-to-b from-yellow-300 to-amber-500 text-slate-950'
                : 'bg-purple-950/60 text-slate-300 hover:text-white'
            }`}
          >
            <Trophy className="h-2.5 w-2.5 shrink-0" />
            <span>دسته‌ها</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('subtables')}
            className={`flex items-center justify-center gap-0.5 rounded-md py-1 text-[9px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'subtables'
                ? 'bg-gradient-to-b from-yellow-300 to-amber-500 text-slate-950'
                : 'bg-purple-950/60 text-slate-300 hover:text-white'
            }`}
          >
            <Lock className="h-2.5 w-2.5 shrink-0" />
            <span>میزها</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('board')}
            className={`flex items-center justify-center gap-0.5 rounded-md py-1 text-[9px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'board'
                ? 'bg-gradient-to-b from-yellow-300 to-amber-500 text-slate-950'
                : 'bg-purple-950/60 text-slate-300 hover:text-white'
            }`}
          >
            <Dices className="h-2.5 w-2.5 shrink-0" />
            <span>صفحه ۲بعدی</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: MENSCH MODES */}
      {viewMode === 'modes' && (
        <div className="relative flex-1 flex flex-col p-2.5 gap-2 overflow-y-auto">
          <button
            type="button"
            onClick={() => onSelectAsset('mensch_lobby_header_9slice')}
            className="w-full rounded-xl overflow-hidden border border-amber-400/40 bg-[#1a0b36] cursor-pointer hover:border-amber-300 shrink-0"
          >
            {renderedUrls['mensch_lobby_header_9slice'] ? (
              <img src={renderedUrls['mensch_lobby_header_9slice']} alt="هدر حالت‌های منچ" className="w-full h-auto" />
            ) : (
              <div className="py-2 text-center text-xs font-bold text-amber-300">انتخاب حالت بازی منچ</div>
            )}
          </button>

          <div className="text-[9.5px] text-purple-200 text-center bg-purple-950/60 border border-purple-400/30 rounded-lg py-1 px-2">
            روی هر دسته بزنید تا میزهای ورودی سکه، قفل سطح و تخته دوبعدی منچ باز شود
          </div>

          <div className="grid grid-cols-2 gap-2 pb-2">
            {MENSCH_MODES.map((m) => {
              const isSel = selectedAssetId === m.id || selectedMode.id === m.id;
              return (
                <div key={m.id} className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => handleChooseMode(m)}
                    className={`relative rounded-xl overflow-hidden border transition-all cursor-pointer ${
                      isSel
                        ? 'border-amber-300 ring-2 ring-amber-400/50 scale-[1.01]'
                        : 'border-amber-400/35 hover:border-amber-300'
                    }`}
                  >
                    {renderedUrls[m.id] ? (
                      <img src={renderedUrls[m.id]} alt={m.titleFa} className="w-full h-auto block" />
                    ) : (
                      <div className="h-24 bg-purple-950/70 flex flex-col items-center justify-center p-2 text-center">
                        <span className="text-[11px] font-black text-amber-300">{m.titleFa}</span>
                        <span className="text-[9px] text-slate-300">{m.playersFa}</span>
                      </div>
                    )}
                  </button>

                  <button
                    type="button"
                    title="انتخاب کادر ورودی سکه"
                    onClick={() => onSelectAsset('mensch_entry_coin_box_9slice')}
                    className="flex items-center justify-between rounded-lg border border-amber-400/55 bg-[#120726] px-2 py-1 text-[9px] cursor-pointer hover:border-amber-300"
                  >
                    <span className="text-slate-300 font-semibold">شروع از:</span>
                    <span className="inline-flex items-center gap-1 font-mono-tech font-extrabold text-amber-300">
                      {renderedUrls['icon_coin_gold'] && (
                        <img src={renderedUrls['icon_coin_gold']} alt="" className="h-3 w-3" />
                      )}
                      {m.entryCoins.toLocaleString('en-US')} سکه
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 2: SUB-TABLES INSIDE SELECTED CATEGORY */}
      {viewMode === 'subtables' && (
        <div className="relative flex-1 flex flex-col p-2.5 gap-2 overflow-y-auto">
          <div className="flex items-center justify-between rounded-xl border border-amber-400/45 bg-[#180a35] px-2.5 py-2 shrink-0">
            <div className="flex flex-col">
              <span className="text-xs font-black text-amber-300">{selectedMode.titleFa} · انتخاب میز ورودی</span>
              <span className="text-[9px] text-sky-200">
                سطح فعلی شما: <strong className="text-white">سطح {userLevel}</strong> · میزهای بالاتر با ارتقای سطح باز می‌شوند
              </span>
            </div>
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-b from-emerald-400 to-emerald-600 px-2 py-1 text-[9.5px] font-black text-slate-950 cursor-pointer shrink-0"
            >
              <Dices className="h-3 w-3" />
              <span>ورود به میز</span>
            </button>
          </div>

          {lockToast && (
            <div className="rounded-lg border border-rose-400/70 bg-rose-950/90 px-2.5 py-1.5 text-[9.5px] font-bold text-rose-200 text-center">
              🔒 {lockToast}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 pb-2">
            {MENSCH_ENTRY_TIERS.map((tierDef) => {
              const locked = userLevel < tierDef.requiredLevel;
              return (
                <button
                  key={tierDef.id}
                  type="button"
                  onClick={() => handleChooseSubTable(tierDef)}
                  className={`relative flex flex-col justify-between rounded-xl border p-2 text-right cursor-pointer transition-all ${
                    locked
                      ? 'border-slate-500/60 bg-slate-900/80 opacity-85 hover:border-rose-400/70'
                      : 'border-emerald-400/70 bg-gradient-to-b from-emerald-950/85 to-[#120726] hover:border-amber-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span
                      className={`text-[9.5px] font-black truncate ${
                        locked ? 'text-slate-300' : 'text-amber-300'
                      }`}
                    >
                      {tierDef.titleFa}
                    </span>
                    <span
                      className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[8px] font-black shrink-0 ${
                        locked ? 'bg-rose-500/25 text-rose-200 border border-rose-400/50' : 'bg-emerald-500 text-slate-950'
                      }`}
                    >
                      {locked ? <Lock className="h-2.5 w-2.5" /> : <Unlock className="h-2.5 w-2.5" />}
                      {locked ? `سطح ${tierDef.requiredLevel}` : 'باز'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[9px] text-slate-200 my-0.5">
                    <span>ورودی:</span>
                    <span className="inline-flex items-center gap-1 font-mono-tech font-extrabold text-amber-300">
                      {renderedUrls['icon_coin_gold'] && (
                        <img src={renderedUrls['icon_coin_gold']} alt="" className="h-3 w-3" />
                      )}
                      {tierDef.entryCoins.toLocaleString('en-US')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[8.5px] text-emerald-300">
                    <span>جایزه برد:</span>
                    <span className="font-mono-tech font-bold">
                      {tierDef.prizeCoins.toLocaleString('en-US')} سکه
                    </span>
                  </div>

                  {locked && (
                    <div className="mt-1.5 rounded bg-black/55 py-0.5 text-center text-[8px] font-bold text-rose-300 border border-rose-400/30">
                      قفل 🔒 · نیاز به سطح {tierDef.requiredLevel} کاربر
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Invite Friend Modal Overlay */}
          {inviteModalOpen && (
            <div className="absolute inset-0 z-30 flex flex-col justify-center bg-black/70 backdrop-blur-[2px] p-3">
              <div className="relative flex flex-col gap-2 rounded-2xl border-2 border-amber-400 bg-gradient-to-b from-[#3b0764] via-[#1c093b] to-[#0f0620] p-3 shadow-2xl">
                <div className="flex items-center justify-between border-b border-amber-400/30 pb-2">
                  <button
                    type="button"
                    onClick={() => onSelectAsset('mensch_invite_modal_9slice')}
                    className="flex flex-col text-right cursor-pointer"
                  >
                    <span className="text-xs font-black text-amber-300">
                      دعوت به {selectedMode.titleFa} ({selectedEntryTier.titleFa})
                    </span>
                    <span className="text-[9px] text-purple-200">
                      ورودی: {selectedEntryTier.entryCoins.toLocaleString('en-US')} سکه · {selectedMode.playersFa}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInviteModalOpen(false)}
                    className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-200 hover:bg-white/20 cursor-pointer"
                  >
                    بستن
                  </button>
                </div>

                <div className="flex flex-col gap-1.5 max-h-[200px] overflow-y-auto">
                  {INVITE_FRIENDS_MOCK.map((fr) => {
                    const invited = invitedFriendIds.includes(fr.id);
                    return (
                      <div
                        key={fr.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => onSelectAsset('mensch_invite_friend_row_9slice')}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectAsset('mensch_invite_friend_row_9slice');
                          }
                        }}
                        className="flex items-center justify-between rounded-xl border border-purple-400/35 bg-[#15082e]/90 px-2.5 py-1.5 cursor-pointer hover:border-amber-400/60"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="relative h-7 w-7 rounded-full border border-amber-400 overflow-hidden shrink-0">
                            {renderedUrls['hud_avatar_portrait'] && (
                              <img src={renderedUrls['hud_avatar_portrait']} alt="" className="h-full w-full object-cover" />
                            )}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-[10px] font-bold text-white truncate">{fr.name}</span>
                            <span className="text-[8.5px] text-amber-300">{fr.levelFa} · {fr.online ? 'آنلاین' : 'در حال بازی'}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSendInvite(fr.id);
                          }}
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[9px] font-black cursor-pointer transition-colors ${
                            invited
                              ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200'
                              : 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-slate-950'
                          }`}
                        >
                          {invited ? <Check className="h-2.5 w-2.5" /> : <UserPlus className="h-2.5 w-2.5" />}
                          <span>{invited ? 'دعوت شد' : 'دعوت به بازی'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setInviteModalOpen(false);
                    setViewMode('board');
                  }}
                  className="mt-1 w-full rounded-xl bg-gradient-to-b from-yellow-300 via-amber-400 to-amber-600 py-2 text-xs font-black text-slate-950 shadow-lg hover:brightness-110 cursor-pointer"
                >
                  شروع بازی ({selectedEntryTier.entryCoins.toLocaleString('en-US')} سکه)
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW 3: FULL 2D MENSCH BOARD SCREEN WITH SAFE HOUSES, ANIMATED DICE ARROW, PLAYER HUDS & CHAT */}
      {viewMode === 'board' && (
        <div className="relative flex-1 flex flex-col justify-between p-1.5 overflow-hidden">
          {/* Mensch Arena Background Layer */}
          {renderedUrls['mensch_board_bg_arena'] && (
            <img
              src={renderedUrls['mensch_board_bg_arena']}
              alt="پس‌زمینه منچ"
              onClick={() => onSelectAsset('mensch_board_bg_arena')}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
            />
          )}

          {/* Top Match Status Bar */}
          <div className="relative z-10 flex items-center justify-between rounded-xl border border-amber-400/40 bg-[#15082e]/90 px-2 py-1 text-[9px] shrink-0">
            <div className="flex items-center gap-1 min-w-0">
              <span className="font-black text-amber-300 truncate">{selectedMode.titleFa}</span>
              <span className="text-emerald-300 font-bold truncate">
                ({selectedEntryTier.prizeCoins.toLocaleString('en-US')} سکه)
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                title={soundEnabled ? 'قطع صدا' : 'روشن کردن صدا'}
                onClick={() => setSoundEnabled((s) => !s)}
                className="rounded bg-white/10 p-0.5 text-amber-200 hover:bg-white/20 cursor-pointer"
              >
                {soundEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3 text-rose-300" />}
              </button>
              <button
                type="button"
                title="شروع مجدد بازی"
                onClick={handleResetMatch}
                className="rounded bg-white/10 p-0.5 text-sky-200 hover:bg-white/20 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
              <span className="inline-flex items-center gap-0.5 rounded bg-sky-950/90 border border-sky-400/40 px-1.5 py-0.5 text-[8.5px] font-bold text-sky-200">
                <Gem className="h-2.5 w-2.5" />
                {diamonds.toLocaleString('en-US')}
              </span>
              <button
                type="button"
                onClick={() => {
                  setViewMode('subtables');
                  setInviteModalOpen(true);
                }}
                className="inline-flex items-center gap-0.5 rounded bg-purple-800/80 border border-amber-400/40 px-1.5 py-0.5 text-[8.5px] font-bold text-amber-200 cursor-pointer"
              >
                <Users className="h-2.5 w-2.5" />
                <span>دعوت</span>
              </button>
            </div>
          </div>

          {/* 4-Corner HUD + Full 15x15 2D Mensch Board */}
          <div className="relative z-10 flex-1 my-1 flex flex-col justify-between gap-1 overflow-hidden">
            {/* Top 2 Corner Player HUDs (Red & Green) */}
            <div className="flex items-center justify-between gap-1 shrink-0">
              {(['red', 'green'] as PlayerColor[]).map((c) => {
                const cfg = PLAYER_CONFIG[c];
                const isTurn = activeTurn === c;
                const isBlocked = blockedUserNames.includes(cfg.name);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      onSelectAsset('mensch_player_hud_corner_9slice');
                      setSelectedPlayerPopover(c);
                    }}
                    className={`flex items-center gap-1 rounded-xl border px-1.5 py-0.5 text-right cursor-pointer transition-all ${
                      isTurn
                        ? 'border-amber-300 bg-[#2a1257]/95 ring-1 ring-amber-400 shadow-lg'
                        : 'border-white/15 bg-[#120726]/85 hover:border-amber-400/50'
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${cfg.dotClass} shrink-0 ${isTurn ? 'animate-ping' : ''}`} />
                    <span className="text-[8.5px] font-extrabold text-white">
                      {cfg.name} {isBlocked ? '🚫' : ''}
                    </span>
                    <span className="text-[7.5px] text-amber-300 font-mono-tech">Lv.{cfg.level}</span>
                  </button>
                );
              })}
            </div>

            {/* Live Turn Status Strip */}
            <div className="rounded-lg border border-amber-400/40 bg-black/55 px-2 py-0.5 text-center text-[8.5px] font-bold text-amber-200 truncate shrink-0">
              {boardNotice}
            </div>

            {/* Full 15x15 Playable 2D Mensch Cross Board */}
            <div className="relative mx-auto aspect-square w-full max-w-[238px] rounded-2xl border-2 border-amber-400 bg-[#14082c]/95 p-1 shadow-2xl shrink-0">
              {/* Optional PNG Board Backing */}
              <div
                onClick={() => onSelectAsset('mensch_board_2d_full')}
                className="relative h-full w-full rounded-xl overflow-hidden bg-[#1e1042] cursor-pointer"
                dir="ltr"
              >
                {/* 4 Colored Home Yards */}
                <div className="absolute top-0 left-0 w-[40%] h-[40%] bg-gradient-to-br from-rose-600 to-rose-900 border border-amber-300/60 p-1.5 rounded-tl-xl">
                  <div className="h-full w-full rounded-lg bg-white/90 grid grid-cols-2 place-items-center p-1">
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className="h-3 w-3 rounded-full bg-rose-500/35 border border-rose-500" />
                    ))}
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-[40%] h-[40%] bg-gradient-to-br from-emerald-600 to-emerald-900 border border-amber-300/60 p-1.5 rounded-tr-xl">
                  <div className="h-full w-full rounded-lg bg-white/90 grid grid-cols-2 place-items-center p-1">
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className="h-3 w-3 rounded-full bg-emerald-500/35 border border-emerald-500" />
                    ))}
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 w-[40%] h-[40%] bg-gradient-to-br from-sky-600 to-blue-900 border border-amber-300/60 p-1.5 rounded-bl-xl">
                  <div className="h-full w-full rounded-lg bg-white/90 grid grid-cols-2 place-items-center p-1">
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className="h-3 w-3 rounded-full bg-sky-500/35 border border-sky-500" />
                    ))}
                  </div>
                </div>
                <div className="absolute bottom-0 right-0 w-[40%] h-[40%] bg-gradient-to-br from-amber-500 to-yellow-800 border border-amber-300/60 p-1.5 rounded-br-xl">
                  <div className="h-full w-full rounded-lg bg-white/90 grid grid-cols-2 place-items-center p-1">
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className="h-3 w-3 rounded-full bg-amber-500/35 border border-amber-600" />
                    ))}
                  </div>
                </div>

                {/* Center Crown Victory Zone */}
                <div className="absolute top-[40%] left-[40%] w-[20%] h-[20%] bg-gradient-to-br from-purple-900 to-indigo-950 border-2 border-amber-300 flex items-center justify-center z-10">
                  <Crown className="h-5 w-5 text-amber-300 drop-shadow" />
                </div>

                {/* 52 Outer Track Cells + Home Lanes + Safe Stars */}
                {OUTER_TRACK_52.map(([r, c], idx) => {
                  const isSafe = SAFE_TRACK_INDICES.has(idx);
                  let tileBg = 'bg-slate-100 border-slate-400';
                  if (idx === 0) tileBg = 'bg-sky-500 border-amber-200';
                  else if (idx === 13) tileBg = 'bg-rose-500 border-amber-200';
                  else if (idx === 26) tileBg = 'bg-emerald-500 border-amber-200';
                  else if (idx === 39) tileBg = 'bg-amber-400 border-yellow-100';
                  return (
                    <div
                      key={`t_${idx}`}
                      style={{
                        top: `${(r * 100) / 15}%`,
                        left: `${(c * 100) / 15}%`,
                        width: `${100 / 15}%`,
                        height: `${100 / 15}%`,
                      }}
                      className={`absolute border-[0.5px] flex items-center justify-center ${tileBg}`}
                    >
                      {isSafe && (
                        <Star
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectAsset('mensch_safe_tile_star');
                          }}
                          className="h-2.5 w-2.5 text-amber-600 fill-amber-300"
                        />
                      )}
                    </div>
                  );
                })}

                {/* Colored Home Columns */}
                {TURN_ORDER.map((color) =>
                  PLAYER_CONFIG[color].homeLane.slice(0, 5).map(([r, c], i) => (
                    <div
                      key={`hl_${color}_${i}`}
                      style={{
                        top: `${(r * 100) / 15}%`,
                        left: `${(c * 100) / 15}%`,
                        width: `${100 / 15}%`,
                        height: `${100 / 15}%`,
                      }}
                      className={`absolute border-[0.5px] border-white/50 ${PLAYER_CONFIG[color].bgClass}`}
                    />
                  ))
                )}

                {/* 16 Interactive 2D Pawns */}
                {TURN_ORDER.map((color) =>
                  pawns[color].map((prog, pIdx) => {
                    const [pr, pc] = getPawnGridPos(color, prog, pIdx);
                    const isBlueMovable = color === 'blue' && movableBluePawns.has(pIdx);
                    return (
                      <button
                        key={`pawn_${color}_${pIdx}`}
                        type="button"
                        disabled={!isBlueMovable}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isBlueMovable) {
                            executePawnMove('blue', pIdx, diceVal);
                          } else {
                            onSelectAsset('mensch_pawn_2d_set');
                          }
                        }}
                        style={{
                          top: `${((pr + 0.5) * 100) / 15}%`,
                          left: `${((pc + 0.5) * 100) / 15}%`,
                          transform: 'translate(-50%, -50%)',
                        }}
                        className={`absolute z-20 h-3.5 w-3.5 rounded-full border-2 border-white shadow-md transition-all duration-200 ${
                          PLAYER_CONFIG[color].bgClass
                        } ${
                          isBlueMovable
                            ? 'ring-2 ring-yellow-300 scale-125 animate-bounce cursor-pointer'
                            : 'cursor-default'
                        }`}
                        title={`${PLAYER_CONFIG[color].labelFa} · مهره ${pIdx + 1}`}
                      />
                    );
                  })
                )}
              </div>

              {/* Victory Modal Overlay inside Board */}
              {turnPhase === 'VICTORY' && winnerColor && (
                <div className="absolute inset-0 z-30 flex flex-col items-center justify-center rounded-2xl bg-black/80 backdrop-blur-[2px] p-3 text-center">
                  <Trophy className="h-10 w-10 text-amber-300 animate-bounce mb-1" />
                  <span className="text-sm font-black text-amber-300">
                    🏆 {PLAYER_CONFIG[winnerColor].name} برنده میز شد!
                  </span>
                  <span className="text-[10px] text-emerald-300 font-bold mt-0.5">
                    جایزه: +{selectedEntryTier.prizeCoins.toLocaleString('en-US')} سکه
                  </span>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleResetMatch}
                      className="rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 px-3 py-1 text-[10px] font-black text-slate-950 cursor-pointer"
                    >
                      بازی مجدد
                    </button>
                    <button
                      type="button"
                      onClick={handleBackNavigation}
                      className="rounded-lg bg-white/15 px-3 py-1 text-[10px] font-bold text-white cursor-pointer"
                    >
                      بازگشت
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom 2 Corner HUDs + Animated Arrow-on-Dice + Diamond Reroll */}
            <div className="flex items-center justify-between gap-1 shrink-0">
              {/* User Blue Corner HUD */}
              <div className="flex items-center gap-1 rounded-xl border border-amber-400/70 bg-black/65 px-1.5 py-0.5">
                <div className="h-4 w-4 rounded-full border border-amber-300 overflow-hidden shrink-0">
                  {(userAvatarUrl || renderedUrls['hud_avatar_portrait']) && (
                    <img
                      src={userAvatarUrl || renderedUrls['hud_avatar_portrait']}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <span className="text-[8.5px] font-extrabold text-amber-200">
                  شما Lv.{userLevel}
                </span>
              </div>

              {/* Center Interactive Dice + Bouncing Golden Arrow ("تاس بیندازید!") + Diamond Reroll */}
              <div className="relative flex items-center gap-1.5">
                {activeTurn === 'blue' && turnPhase === 'ROLL' && (
                  <button
                    type="button"
                    onClick={() => onSelectAsset('mensch_dice_roll_arrow_vfx')}
                    className="pointer-events-none absolute -top-6 right-2 z-20 flex flex-col items-center animate-bounce"
                  >
                    <span className="rounded-full bg-amber-400 px-1.5 py-0.2 text-[7.5px] font-black text-slate-950 shadow whitespace-nowrap">
                      تاس بیندازید! ⬇️
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleUserRollDice}
                  disabled={activeTurn !== 'blue' || turnPhase !== 'ROLL'}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[9.5px] font-black shadow cursor-pointer transition-all ${
                    activeTurn === 'blue' && turnPhase === 'ROLL'
                      ? 'bg-gradient-to-b from-yellow-300 to-amber-500 text-slate-950 ring-2 ring-yellow-200 animate-pulse'
                      : 'bg-slate-800 text-slate-300 border border-white/15'
                  }`}
                >
                  <Dices className={`h-3.5 w-3.5 ${isRollingDice ? 'animate-spin' : ''}`} />
                  <span>تاس: {diceVal}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDiamondReroll}
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[8.5px] font-black shadow cursor-pointer transition-all ${
                    rerollUsed
                      ? 'border-emerald-300 bg-emerald-500 text-slate-950 scale-105'
                      : 'border-sky-300 bg-gradient-to-b from-sky-400 to-blue-700 text-white hover:brightness-110'
                  }`}
                >
                  <Gem className="h-2.5 w-2.5" />
                  <span>تاس مجدد (۲۰ 💎)</span>
                </button>
              </div>

              {/* Yellow Corner HUD */}
              <button
                type="button"
                onClick={() => setSelectedPlayerPopover('yellow')}
                className="flex items-center gap-1 rounded-xl border border-amber-400/50 bg-black/55 px-1.5 py-0.5 cursor-pointer"
              >
                <span className={`h-2 w-2 rounded-full bg-amber-400 ${activeTurn === 'yellow' ? 'animate-ping' : ''}`} />
                <span className="text-[8.5px] font-bold text-white">نازنین</span>
              </button>
            </div>

            {/* Active Bubble */}
            {activeBubbleText && (
              <div className="mx-auto rounded-xl border border-amber-300/70 bg-[#1f0d42]/95 px-2.5 py-0.5 text-[8.5px] font-bold text-amber-100 shadow max-w-[96%] truncate text-center shrink-0">
                شما: {activeBubbleText}
              </div>
            )}
          </div>

          {/* Opponent Quick Actions Popover (Profile / DM / Gift / Block) */}
          {selectedPlayerPopover && selectedPlayerPopover !== 'blue' && (
            <div className="absolute inset-x-4 top-16 z-30 rounded-2xl border-2 border-amber-400 bg-[#1a0a36]/98 p-2.5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-1.5 mb-2">
                <span className="text-xs font-black text-amber-300">
                  بازیکن {PLAYER_CONFIG[selectedPlayerPopover].name} (سطح {PLAYER_CONFIG[selectedPlayerPopover].level})
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedPlayerPopover(null)}
                  className="rounded bg-white/10 px-2 py-0.5 text-[9px] text-white cursor-pointer"
                >
                  بستن
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const pName = PLAYER_CONFIG[selectedPlayerPopover].name;
                    setSelectedPlayerPopover(null);
                    onOpenPm?.(pName);
                  }}
                  className="flex items-center justify-center gap-1 rounded-lg bg-sky-600 py-1.5 text-[9px] font-bold text-white cursor-pointer"
                >
                  <Mail className="h-3 w-3" />
                  <span>پیام خصوصی</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGiftTargetSeat(PLAYER_CONFIG[selectedPlayerPopover].name);
                    setActiveBoardDrawer('gifts');
                    setSelectedPlayerPopover(null);
                  }}
                  className="flex items-center justify-center gap-1 rounded-lg bg-amber-500 py-1.5 text-[9px] font-black text-slate-950 cursor-pointer"
                >
                  <Gift className="h-3 w-3" />
                  <span>ارسال هدیه</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const pName = PLAYER_CONFIG[selectedPlayerPopover].name;
                    onSelectAsset('btn_block_report');
                    onBlockUser?.(pName, 'مزاحمت در میز منچ');
                    setBoardNotice(`🚫 کاربر ${pName} مسدود شد`);
                    setSelectedPlayerPopover(null);
                  }}
                  className="flex items-center justify-center gap-1 rounded-lg bg-rose-600 py-1.5 text-[9px] font-bold text-white cursor-pointer"
                >
                  <Ban className="h-3 w-3" />
                  <span>مسدود</span>
                </button>
              </div>
            </div>
          )}

          {/* Sent Gift Overlay */}
          {sentGiftNotice && (
            <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/55 backdrop-blur-[1px]">
              {renderedUrls[sentGiftNotice.id] && (
                <img
                  src={renderedUrls[sentGiftNotice.id]}
                  alt={sentGiftNotice.titleFa}
                  className="h-14 w-14 object-contain animate-bounce"
                />
              )}
              <span className="rounded-full bg-gradient-to-r from-amber-300 to-yellow-500 px-3 py-0.5 text-[9px] font-black text-slate-950 shadow-xl">
                هدیه «{sentGiftNotice.titleFa}» به {sentGiftNotice.to} ({sentGiftNotice.cost})
              </span>
              {sentGiftNotice.xpNote && (
                <span className="mt-1 rounded-full bg-sky-500 px-2.5 py-0.5 text-[8.5px] font-black text-slate-950">
                  {sentGiftNotice.xpNote}
                </span>
              )}
            </div>
          )}

          {/* DRAWER: MENSCH GIFTS OR QUICK CHAT */}
          {activeBoardDrawer === 'gifts' && (
            <div className="relative z-20 rounded-xl border border-amber-400/55 bg-[#1b0a38]/95 p-1.5 flex flex-col gap-1 shrink-0 max-h-[128px]">
              <div className="flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => onSelectAsset('mensch_gift_drawer_9slice')}
                  className="text-[8.5px] font-extrabold text-amber-300 hover:underline cursor-pointer"
                >
                  هدایا (الماسی = +XP سطح کاربر)
                </button>
                <div className="flex items-center gap-1 text-[8px]">
                  {[
                    { id: 'all' as const, label: 'همه' },
                    { id: 'coin' as const, label: 'سکه‌ای' },
                    { id: 'gem' as const, label: 'الماسی 💎' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setGiftFilter(f.id)}
                      className={`rounded px-1.5 py-0.5 font-bold cursor-pointer ${
                        giftFilter === f.id ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1 text-[8px] text-slate-300">
                <span>به:</span>
                {['سارا', 'امیر', 'نازنین'].map((pName) => (
                  <button
                    key={pName}
                    type="button"
                    onClick={() => setGiftTargetSeat(pName)}
                    className={`rounded px-1.5 py-0.5 font-bold cursor-pointer ${
                      giftTargetSeat === pName ? 'bg-purple-600 text-amber-200 border border-amber-400/50' : 'bg-white/5 text-slate-400'
                    }`}
                  >
                    {pName}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-4 gap-1 overflow-y-auto pr-0.5">
                {menschGiftList.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => handleSendGift(g.id, g.titleFa, g.price, g.currency)}
                    className={`flex flex-col items-center rounded-lg border p-1 cursor-pointer transition-all ${
                      selectedAssetId === g.id
                        ? 'border-amber-300 bg-amber-400/15'
                        : 'border-white/10 bg-white/5 hover:border-amber-400/50'
                    }`}
                  >
                    {renderedUrls[g.id] && (
                      <img src={renderedUrls[g.id]} alt={g.titleFa} className="h-6 w-6 object-contain" />
                    )}
                    <span className="text-[7px] font-bold text-white truncate max-w-full">{g.titleFa}</span>
                    <span
                      className={`text-[7px] font-mono-tech font-bold ${
                        g.currency === 'gem' ? 'text-sky-300' : 'text-amber-300'
                      }`}
                    >
                      {(g.price ?? 0).toLocaleString('en-US')} {g.currency === 'gem' ? 'الماس' : 'سکه'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeBoardDrawer === 'quick_chat' && (
            <div className="relative z-20 rounded-xl border border-amber-400/55 bg-[#1b0a38]/95 p-1.5 flex flex-col gap-1 shrink-0 max-h-[128px]">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onSelectAsset('mensch_quick_chat_panel_9slice')}
                  className="text-[9px] font-extrabold text-amber-300 hover:underline cursor-pointer"
                >
                  متن آماده سریع منچ (قالب PNG)
                </button>
                <span className="text-[8px] text-cyan-300">کلیک = ارسال فوری</span>
              </div>
              <div className="flex flex-col gap-1 overflow-y-auto">
                {MENSCH_QUICK_CHAT_PHRASES.map((phrase, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendQuickPhrase(phrase)}
                    className="flex items-center justify-between rounded-lg border border-purple-400/40 bg-purple-950/70 px-2 py-1 text-right text-[9px] font-semibold text-white hover:border-amber-300 cursor-pointer"
                  >
                    <span className="truncate">{phrase}</span>
                    <Send className="h-2.5 w-2.5 text-amber-300 shrink-0 mr-1" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons Strip */}
          <div className="relative z-10 mt-1 grid grid-cols-5 gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveBoardDrawer((d) => (d === 'gifts' ? 'none' : 'gifts'));
                onSelectAsset('mensch_gift_drawer_9slice');
              }}
              className={`col-span-2 flex items-center justify-center gap-1 rounded-xl border py-1 text-[9px] font-black cursor-pointer transition-colors ${
                activeBoardDrawer === 'gifts'
                  ? 'border-yellow-200 bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950'
                  : 'border-amber-400/50 bg-purple-950/80 text-amber-200'
              }`}
            >
              <Gift className="h-3 w-3" />
              <span>هدایای سکه/الماس</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveBoardDrawer((d) => (d === 'quick_chat' ? 'none' : 'quick_chat'));
                onSelectAsset('mensch_quick_chat_panel_9slice');
              }}
              className={`col-span-2 flex items-center justify-center gap-1 rounded-xl border py-1 text-[9px] font-black cursor-pointer transition-colors ${
                activeBoardDrawer === 'quick_chat'
                  ? 'border-cyan-200 bg-gradient-to-b from-sky-300 to-blue-500 text-slate-950'
                  : 'border-sky-400/50 bg-purple-950/80 text-sky-200'
              }`}
            >
              <MessageSquareText className="h-3 w-3" />
              <span>متن آماده</span>
              <Sparkles className="h-2.5 w-2.5" />
            </button>
            <button
              type="button"
              title="میکروفون صحبت کاربران در منچ"
              onClick={() => {
                setMicActive((m) => !m);
                onSelectAsset('mensch_voice_mic_btn');
              }}
              className={`col-span-1 flex items-center justify-center gap-0.5 rounded-xl border py-1 text-[9px] font-black cursor-pointer transition-colors ${
                micActive
                  ? 'border-emerald-300 bg-gradient-to-b from-emerald-400 to-emerald-600 text-slate-950'
                  : 'border-rose-400/60 bg-rose-950/70 text-rose-200'
              }`}
            >
              {micActive ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
              <span>ویس</span>
            </button>
          </div>

          {/* Dedicated Message Input Box BELOW Actions — Tap to Open Persian Keyboard */}
          <div className="relative z-10 mt-1 flex items-center gap-1 shrink-0">
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                setKeyboardOpen(true);
                setActiveBoardDrawer('none');
                onSelectAsset('mensch_chat_input_bar_9slice');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setKeyboardOpen(true);
                  onSelectAsset('mensch_chat_input_bar_9slice');
                }
              }}
              className="flex-1 flex items-center gap-1.5 rounded-full border border-amber-400/65 bg-[#120726] px-2.5 py-1 cursor-text"
            >
              <Keyboard className="h-3.5 w-3.5 text-amber-300 shrink-0" />
              <input
                type="text"
                value={chatInput}
                onFocus={() => {
                  setKeyboardOpen(true);
                  setActiveBoardDrawer('none');
                  onSelectAsset('mensch_chat_input_bar_9slice');
                }}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendTypedChat();
                }}
                placeholder="اینجا بزنید تا کیبورد باز شود و پیام بنویسید..."
                className="w-full bg-transparent text-[9px] text-white placeholder:text-slate-400 focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleSendTypedChat}
              className="rounded-full bg-gradient-to-b from-yellow-300 to-amber-500 px-2.5 py-1 text-[9px] font-black text-slate-950 shadow cursor-pointer shrink-0"
            >
              ارسال
            </button>
          </div>

          {/* Interactive On-Screen Persian Virtual Keyboard */}
          {keyboardOpen && (
            <div className="relative z-20 mt-1 rounded-xl border border-amber-400/50 bg-[#0d081c]/98 p-1.5 flex flex-col gap-1 shrink-0 shadow-2xl">
              <div className="flex items-center justify-between px-1 text-[8.5px] text-amber-300">
                <span>کیبورد پیام منچ (فارسی)</span>
                <button
                  type="button"
                  onClick={() => setKeyboardOpen(false)}
                  className="rounded bg-white/10 px-1.5 py-0.5 text-[8px] text-slate-200 cursor-pointer"
                >
                  بستن کیبورد
                </button>
              </div>
              {PERSIAN_KEYBOARD_ROWS.map((row, rIdx) => (
                <div key={rIdx} className="flex items-center justify-center gap-0.5" dir="rtl">
                  {row.map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setChatInput((prev) => prev + ch)}
                      className="h-5 min-w-[20px] flex-1 rounded bg-[#231545] hover:bg-purple-700 text-[9px] font-bold text-white border border-white/10 cursor-pointer"
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              ))}
              <div className="flex items-center gap-1" dir="rtl">
                <button
                  type="button"
                  onClick={() => setChatInput((prev) => prev + ' ')}
                  className="h-5 flex-1 rounded bg-[#231545] hover:bg-purple-700 text-[8.5px] font-bold text-slate-200 border border-white/10 cursor-pointer"
                >
                  فاصله (Space)
                </button>
                <button
                  type="button"
                  onClick={() => setChatInput((prev) => prev.slice(0, -1))}
                  className="h-5 px-2.5 rounded bg-rose-950 hover:bg-rose-800 text-[8.5px] font-bold text-rose-200 border border-rose-400/30 inline-flex items-center gap-0.5 cursor-pointer"
                >
                  <Delete className="h-3 w-3" />
                  <span>حذف</span>
                </button>
                <button
                  type="button"
                  onClick={handleSendTypedChat}
                  className="h-5 px-3 rounded bg-gradient-to-b from-emerald-400 to-emerald-600 text-[8.5px] font-black text-slate-950 cursor-pointer"
                >
                  ارسال پیام ⏎
                </button>
              </div>
            </div>
          )}

          {/* Unused icon import safeguard */}
          <span className="hidden">
            <ShieldAlert />
          </span>
        </div>
      )}
    </div>
  );
}
