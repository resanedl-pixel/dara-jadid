import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AssetGrid } from './components/AssetGrid';
import { AssetInspector } from './components/AssetInspector';
import { SystemsSubTab } from './components/LuxurySystemsPreview';
import { PhoneLobbyPreview } from './components/PhoneLobbyPreview';
import { SocialSubTab } from './components/SettingsAndSocialPreview';
import { TextCustomizerPanel } from './components/TextCustomizerPanel';
import { TopBar } from './components/TopBar';
import {
  AssetCategoryId,
  DEFAULT_LOBBY_CONFIG,
  LobbyTextConfig,
  PreviewScreenTab,
} from './types/assets';
import { UNITY_ASSET_CATALOG } from './utils/assetCatalog';
import { canvasToPngBlob, renderAssetToCanvas } from './utils/assetRenderer';
import { exportAssetsZip, triggerDownload } from './utils/zipExporter';

const INITIAL_PRIORITY_IDS = [
  'bg_palace_lobby',
  'bg_sunset_palace',
  'bg_emerald_garden',
  'bg_ruby_throne',
  'bg_crystal_citadel',
  'bg_cosmic_arena',
  'hud_avatar_portrait',
  'hud_avatar_full',
  'hud_nameplate_panel',
  'hud_coin_bar',
  'hud_gem_bar',
  'btn_circle_bell',
  'btn_circle_gear',
  'logo_dara_full',
  'banner_mensch_full',
  'card_voice_full',
  'card_social_full',
  'card_shop_full',
  'card_tournaments_full',
  'nav_dock_full',
  'icon_coin_gold',
  'icon_diamond_blue',
  'shop_header_bar',
  'shop_recommended_banner_9slice',
  'shop_royal_pass_banner',
  'shop_price_box_coin_9slice',
  'shop_price_box_gem_9slice',
  'shop_price_box_vip_9slice',
  'shop_bundle_chest',
  'shop_bundle_starter',
  'shop_bundle_mega_gems',
  'btn_buy_emerald_9slice',
  'badge_discount_tag',
  'voice_room_bg',
  'voice_top_room_header',
  'voice_category_tabs_bar',
  'voice_seat_speaking',
  'voice_seat_empty',
  'voice_seat_locked',
  'voice_chat_bubble_9slice',
  'voice_bottom_toolbar',
  'voice_gift_drawer_9slice',
  'booster_2h_royal',
  'booster_4h_royal',
  'booster_6h_royal',
  'booster_10h_mythic',
  'shop_price_box_toman_9slice',
  'toman_gem_pack_01',
  'toman_gem_pack_03',
  'toman_gem_pack_05',
  'toman_coin_pack_01',
  'toman_coin_pack_03',
  'toman_coin_pack_06',
  'room_level_badge_crest',
  'room_lvl_frame_001',
  'room_lvl_frame_012',
  'room_lvl_frame_050',
  'room_lvl_frame_100',
  'room_lvl_frame_500',
  'user_levelup_modal_9slice',
  'user_level_badge_crest',
  'user_lvl_frame_001',
  'user_lvl_frame_050',
  'user_lvl_frame_500',
  'loading_screen_bg_royal',
  'loading_tip_banner_9slice',
  'invite_frame_exclusive_30',
  'daily_claim_burst_vfx',
  'mensch_lobby_header_9slice',
  'mensch_mode_classic',
  'mensch_mode_speed',
  'mensch_mode_team_speed',
  'mensch_entry_coin_box_9slice',
  'mensch_subtable_unlocked_9slice',
  'mensch_subtable_locked_9slice',
  'mensch_chat_input_bar_9slice',
  'mensch_voice_mic_btn',
  'mensch_reroll_diamond_btn_9slice',
  'mensch_invite_modal_9slice',
  'mensch_gift_drawer_9slice',
  'mensch_quick_chat_panel_9slice',
  'voice_hot_section_banner_9slice',
  'voice_hot_room_card_9slice',
  'voice_hot_badge_flame',
  'voice_boost_modal_9slice',
  'voice_custom_title_modal_9slice',
  'voice_mensch_invite_card_9slice',
  'voice_btn_invite_mensch',
  'settings_modal_9slice',
  'social_followers_modal_9slice',
  'profile_card_modal_9slice',
  'btn_back_royal',
  'mensch_board_2d_full',
  'mensch_board_bg_arena',
  'mensch_dice_roll_arrow_vfx',
  'voice_create_room_modal_9slice',
  'voice_room_settings_modal_9slice',
  'clan_hall_modal_9slice',
  'clan_emblem_crest',
  'rank_podium_top3',
  'pm_chat_modal_9slice',
  'avatar_01',
  'avatar_12',
  'avatar_25',
  'avatar_38',
  'avatar_50',
  ...UNITY_ASSET_CATALOG.filter((a) => a.isRecommended).map((a) => a.id),
  'frame_01', 'frame_04', 'frame_07', 'frame_10', 'frame_13', 'frame_16',
  'frame_19', 'frame_22', 'frame_25', 'frame_28', 'frame_31', 'frame_34',
  'frame_37', 'frame_40', 'frame_43', 'frame_46', 'frame_47', 'frame_48', 'frame_49', 'frame_50',
  'gift_01', 'gift_02', 'gift_05', 'gift_10', 'gift_15', 'gift_20', 'gift_21', 'gift_25',
  'gift_28', 'gift_30', 'gift_36', 'gift_42', 'gift_45', 'gift_50',
];

export default function App() {
  const [activeCategory, setActiveCategory] = useState<AssetCategoryId>('shop_frames');
  const [activeScreen, setActiveScreen] = useState<PreviewScreenTab>('shop');
  const [systemsSubTab, setSystemsSubTab] = useState<SystemsSubTab>('loading');
  const [requestedSocialSubTab, setRequestedSocialSubTab] = useState<{
    tab: SocialSubTab;
    dmTargetName?: string;
    ts: number;
  } | null>(null);
  const [selectedAssetId, setSelectedAssetId] = useState<string>('frame_50');
  const [config, setConfig] = useState<LobbyTextConfig>(DEFAULT_LOBBY_CONFIG);
  const [renderedUrls, setRenderedUrls] = useState<Record<string, string>>({});
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState('');

  const urlsRef = useRef<Record<string, string>>({});
  const inFlightRef = useRef<Set<string>>(new Set());
  const configGenRef = useRef<number>(0);

  const renderBatch = useCallback(
    async (ids: string[], activeGen: number, activeConfig: LobbyTextConfig) => {
      const toRender = ids.filter(
        (id) => !urlsRef.current[id] && !inFlightRef.current.has(id)
      );
      if (toRender.length === 0) return;

      toRender.forEach((id) => inFlightRef.current.add(id));

      const batchUpdates: Record<string, string> = {};
      let count = 0;

      for (const id of toRender) {
        if (configGenRef.current !== activeGen) {
          inFlightRef.current.delete(id);
          return;
        }
        try {
          const canvas = await renderAssetToCanvas(id, activeConfig);
          const blob = await canvasToPngBlob(canvas);
          if (configGenRef.current !== activeGen) {
            inFlightRef.current.delete(id);
            return;
          }
          const url = URL.createObjectURL(blob);
          urlsRef.current[id] = url;
          batchUpdates[id] = url;
          count++;

          if (count % 8 === 0 || count === toRender.length) {
            setRenderedUrls((prev) => ({ ...prev, ...batchUpdates }));
          }
        } catch (err) {
          console.error(`Failed rendering ${id}:`, err);
        } finally {
          inFlightRef.current.delete(id);
        }
      }

      if (configGenRef.current === activeGen && Object.keys(batchUpdates).length > 0) {
        setRenderedUrls((prev) => ({ ...prev, ...batchUpdates }));
      }
    },
    []
  );

  // Re-render priority assets whenever config changes
  useEffect(() => {
    const nextGen = configGenRef.current + 1;
    configGenRef.current = nextGen;
    inFlightRef.current.clear();

    const oldUrls = urlsRef.current;
    urlsRef.current = {};
    setRenderedUrls({});
    Object.values(oldUrls).forEach((u) => URL.revokeObjectURL(u));

    const timer = setTimeout(() => {
      const uniqueIds = Array.from(new Set([...INITIAL_PRIORITY_IDS, selectedAssetId]));
      renderBatch(uniqueIds, nextGen, config);
    }, 60);

    return () => clearTimeout(timer);
  }, [config, renderBatch]);

  useEffect(() => {
    return () => {
      Object.values(urlsRef.current).forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const handleEnsureRendered = useCallback(
    (ids: string[]) => {
      renderBatch(ids, configGenRef.current, config);
    },
    [config, renderBatch]
  );

  const handleSelectAsset = useCallback(
    (id: string) => {
      setSelectedAssetId(id);
      if (!urlsRef.current[id]) {
        renderBatch([id], configGenRef.current, config);
      }
    },
    [config, renderBatch]
  );

  const handleSelectCategory = (cat: AssetCategoryId) => {
    setActiveCategory(cat);
    if (
      cat === 'toman_store' ||
      cat === 'boosters' ||
      cat === 'shop_recommended' ||
      cat === 'shop_frames' ||
      cat === 'shop_dice' ||
      cat === 'shop_pawns' ||
      cat === 'shop_ui' ||
      cat === 'chat_bubbles' ||
      cat === 'vip_badges' ||
      cat === 'entrance_banners'
    ) {
      setActiveScreen('shop');
      const firstMatch =
        cat === 'shop_recommended'
          ? UNITY_ASSET_CATALOG.find((a) => a.category === 'shop_recommended' || a.isRecommended)
          : UNITY_ASSET_CATALOG.find((a) => a.category === cat);
      if (firstMatch) handleSelectAsset(firstMatch.id);
    } else if (
      cat === 'room_leveling' ||
      cat === 'user_leveling' ||
      cat === 'loading_ui' ||
      cat === 'invite_system' ||
      cat === 'daily_rewards'
    ) {
      setActiveScreen('systems');
      setSystemsSubTab(
        cat === 'room_leveling'
          ? 'room_level'
          : cat === 'user_leveling'
          ? 'user_level'
          : cat === 'invite_system'
          ? 'invite'
          : cat === 'daily_rewards'
          ? 'daily'
          : 'loading'
      );
      const firstMatch = UNITY_ASSET_CATALOG.find((a) => a.category === cat);
      if (firstMatch) handleSelectAsset(firstMatch.id);
    } else if (cat === 'mensch_modes') {
      setActiveScreen('mensch');
      const firstMatch = UNITY_ASSET_CATALOG.find((a) => a.category === cat);
      if (firstMatch) handleSelectAsset(firstMatch.id);
    } else if (cat === 'settings_social' || cat === 'avatars' || cat === 'clans_ranking') {
      setActiveScreen('social');
      setRequestedSocialSubTab({
        tab: cat === 'avatars' ? 'profile' : cat === 'clans_ranking' ? 'clans' : 'settings',
        ts: Date.now(),
      });
      const firstMatch = UNITY_ASSET_CATALOG.find((a) => a.category === cat);
      if (firstMatch) handleSelectAsset(firstMatch.id);
    } else if (cat === 'gifts' || cat === 'voice_room') {
      setActiveScreen('voice');
      const firstMatch = UNITY_ASSET_CATALOG.find((a) => a.category === cat);
      if (firstMatch) handleSelectAsset(firstMatch.id);
    } else if (cat !== 'all') {
      setActiveScreen('lobby');
      const firstMatch = UNITY_ASSET_CATALOG.find((a) => a.category === cat);
      if (firstMatch) handleSelectAsset(firstMatch.id);
    }
  };

  const selectedAsset = useMemo(
    () =>
      UNITY_ASSET_CATALOG.find((a) => a.id === selectedAssetId) ?? UNITY_ASSET_CATALOG[0],
    [selectedAssetId]
  );

  const handleDownloadAllZip = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setExportProgress('شروع بسته‌بندی...');
    try {
      const zipBlob = await exportAssetsZip(
        UNITY_ASSET_CATALOG,
        config,
        (current, total) => {
          setExportProgress(`${current} / ${total}`);
        }
      );
      const suffix = config.blankMode ? 'Blank_9Slice' : 'Persian_Full';
      triggerDownload(zipBlob, `DARA_Unity_UI_PNGs_${suffix}.zip`);
    } finally {
      setIsExporting(false);
      setExportProgress('');
    }
  };

  return (
    <div id="top" className="min-h-screen bg-[#0B0D14] text-slate-100 flex flex-col">
      <TopBar
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        onDownloadAll={handleDownloadAllZip}
        isExporting={isExporting}
        exportProgress={exportProgress}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-6 py-6">
        {/* Compact Studio Header */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex flex-col gap-1.5 max-w-2xl">
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              خروجی PNG تمام بخش‌های بازی DARA (سطوح ۱ تا ۵۰۰ اتاق و کاربر، منچ، هدایا و بخش داغ) برای یونیتی
            </h1>
            <p className="text-sm text-slate-400">
              شامل ۵۰۰ قاب سطح اتاق و ۵۰۰ قاب سطح کاربر با ارتقای XP فقط با هدایای الماسی، منچ با زیربخش ورودی سکه و قفل سطح، میکروفون و کیبورد فارسی، تاس مجدد با الماس، نام‌گذاری دلخواه اتاق صوتی و دعوت منچ از اتاق.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-400 font-mono-tech" dir="ltr">
            <span>{UNITY_ASSET_CATALOG.length} PNG Assets</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>Room &amp; User Lv. 1-500 (FA)</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>4×2 Animated VFX</span>
          </div>
        </div>

        {/* Two-Column Studio Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sticky Interactive Phone Preview */}
          <aside className="lg:col-span-4 lg:sticky lg:top-20 rounded-xl border border-white/10 bg-[#141722] p-4">
            <PhoneLobbyPreview
              renderedUrls={renderedUrls}
              selectedAssetId={selectedAssetId}
              onSelectAsset={handleSelectAsset}
              activeScreen={activeScreen}
              onChangeScreen={setActiveScreen}
              onEnsureRendered={handleEnsureRendered}
              systemsSubTab={systemsSubTab}
              requestedSocialSubTab={requestedSocialSubTab}
            />
          </aside>

          {/* Inspector + Text Customizer + Asset Grid */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <TextCustomizerPanel config={config} onChange={setConfig} />

            <AssetInspector
              asset={selectedAsset}
              previewUrl={renderedUrls[selectedAsset.id]}
              config={config}
            />

            <AssetGrid
              assets={UNITY_ASSET_CATALOG}
              activeCategory={activeCategory}
              onSelectCategory={handleSelectCategory}
              selectedAssetId={selectedAssetId}
              onSelectAsset={handleSelectAsset}
              renderedUrls={renderedUrls}
              config={config}
              onEnsureRendered={handleEnsureRendered}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
