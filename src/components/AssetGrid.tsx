import { Download, FolderArchive, Loader2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  ASSET_CATEGORIES,
  AssetCategoryId,
  LobbyTextConfig,
  TIER_LABELS,
  TierLevel,
  UnityAssetItem,
} from '../types/assets';
import { canvasToPngBlob, renderAssetToCanvas } from '../utils/assetRenderer';
import { exportAssetsZip, triggerDownload } from '../utils/zipExporter';

interface AssetGridProps {
  assets: UnityAssetItem[];
  activeCategory: AssetCategoryId;
  onSelectCategory: (cat: AssetCategoryId) => void;
  selectedAssetId: string;
  onSelectAsset: (assetId: string) => void;
  renderedUrls: Record<string, string>;
  config: LobbyTextConfig;
  onEnsureRendered: (ids: string[]) => void;
}

export function AssetGrid({
  assets,
  activeCategory,
  onSelectCategory,
  selectedAssetId,
  onSelectAsset,
  renderedUrls,
  config,
  onEnsureRendered,
}: AssetGridProps) {
  const [tierFilter, setTierFilter] = useState<TierLevel | 0>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(30);
  const [exportingCategory, setExportingCategory] = useState(false);

  const filtered = useMemo(() => {
    let base =
      activeCategory === 'all'
        ? assets
        : activeCategory === 'shop_recommended'
        ? assets.filter((a) => a.category === 'shop_recommended' || a.isRecommended)
        : assets.filter((a) => a.category === activeCategory);

    if (tierFilter !== 0) {
      base = base.filter((a) => a.tier === tierFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      base = base.filter(
        (a) =>
          a.titleFa.toLowerCase().includes(q) ||
          a.fileName.toLowerCase().includes(q) ||
          a.subtitleFa.toLowerCase().includes(q)
      );
    }
    return base;
  }, [assets, activeCategory, tierFilter, searchQuery]);

  // Reset limit when category changes
  useEffect(() => {
    setVisibleLimit(activeCategory === 'all' ? 30 : 54);
  }, [activeCategory, tierFilter]);

  const visibleItems = useMemo(() => filtered.slice(0, visibleLimit), [filtered, visibleLimit]);

  // Trigger on-demand rendering for visible items
  useEffect(() => {
    const missing = visibleItems.filter((i) => !renderedUrls[i.id]).map((i) => i.id);
    if (missing.length > 0) {
      onEnsureRendered(missing);
    }
  }, [visibleItems, renderedUrls, onEnsureRendered]);

  const handleQuickDownload = async (e: React.MouseEvent, item: UnityAssetItem) => {
    e.stopPropagation();
    const canvas = await renderAssetToCanvas(item.id, config);
    const blob = await canvasToPngBlob(canvas);
    triggerDownload(blob, item.fileName);
  };

  const handleDownloadCategoryZip = async () => {
    if (exportingCategory || filtered.length === 0) return;
    setExportingCategory(true);
    try {
      const catLabel = activeCategory === 'all' ? 'Filtered_Selection' : activeCategory;
      const blob = await exportAssetsZip(filtered, config, undefined, `DARA_${catLabel}`);
      triggerDownload(blob, `DARA_${catLabel}_PNGs.zip`);
    } finally {
      setExportingCategory(false);
    }
  };

  return (
    <section className="flex flex-col gap-4">
      {/* Header & Category Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-bold text-slate-200">
            لایه‌های PNG آماده یونیتی ({filtered.length} فایل)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو نام یا کد فایل..."
            className="rounded-lg border border-white/10 bg-[#141722] px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none w-44"
          />

          <button
            type="button"
            disabled={exportingCategory || filtered.length === 0}
            onClick={handleDownloadCategoryZip}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            {exportingCategory ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FolderArchive className="h-3.5 w-3.5" />
            )}
            <span>دانلود این دسته (ZIP)</span>
          </button>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#141722] p-2 border border-white/10">
        {ASSET_CATEGORIES.map((cat) => {
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Tier Progression Filter */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">فیلتر سطح پلکانی (قیمت و زیبایی):</span>
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#141722] p-1 border border-white/10">
          <button
            type="button"
            onClick={() => setTierFilter(0)}
            className={`rounded-md px-2.5 py-1 font-medium cursor-pointer transition-colors ${
              tierFilter === 0 ? 'bg-white/15 text-white font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            همه سطوح
          </button>
          {([1, 2, 3, 4, 5] as TierLevel[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTierFilter(t)}
              className={`rounded-md px-2.5 py-1 font-medium cursor-pointer transition-colors ${
                tierFilter === t
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {TIER_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      {/* Asset Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {visibleItems.map((item) => {
          const isSelected = item.id === selectedAssetId;
          const url = renderedUrls[item.id];
          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectAsset(item.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectAsset(item.id);
                }
              }}
              className={`group flex flex-col justify-between rounded-xl border p-3 transition-all duration-150 cursor-pointer ${
                isSelected
                  ? 'border-amber-400 bg-[#181C2A]'
                  : 'border-white/10 bg-[#141722] hover:border-white/25'
              }`}
            >
              {/* Thumbnail */}
              <div className="alpha-checkerboard mb-2.5 flex h-32 items-center justify-center overflow-hidden rounded-lg border border-white/5 p-3 relative">
                {item.isRecommended && (
                  <span className="absolute top-2 right-2 text-[10px] font-bold text-amber-300">
                    پیشنهادی ★
                  </span>
                )}
                {url ? (
                  <img
                    src={url}
                    alt={item.titleFa}
                    className="max-h-full max-w-full object-contain transition-transform duration-150 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="h-6 w-6 animate-pulse rounded-full bg-white/10" />
                )}
              </div>

              {/* Info & Direct Download */}
              <div className="flex items-end justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold text-slate-100">{item.titleFa}</div>
                  <div
                    className="mt-1 flex flex-wrap items-center gap-1.5 font-mono-tech text-[11px] text-slate-400"
                    dir="ltr"
                  >
                    <span>
                      {item.width}×{item.height}
                    </span>
                    {item.tier && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-300">سطح {item.tier}</span>
                      </>
                    )}
                    {item.isNineSlice && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-cyan-400">9-Slice</span>
                      </>
                    )}
                    {item.isAnimated && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-purple-300">VFX</span>
                      </>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  title={`دانلود ${item.fileName}`}
                  onClick={(e) => handleQuickDownload(e, item)}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-amber-400 transition-colors hover:bg-amber-500 hover:text-slate-950 hover:border-amber-500 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>

              {/* Dedicated Price Box Below Card (for Shoppable/Tiered Items or Free Level Unlock) */}
              {item.price !== undefined ? (
                <div className="mt-2.5 flex items-center justify-between rounded-lg border border-white/10 bg-[#0B0D14] px-3 py-1.5 text-xs">
                  <span className="text-slate-400">
                    {item.discountPercent
                      ? `تخفیف ${item.discountPercent}٪`
                      : item.currency === 'toman'
                      ? 'پرداخت مستقیم'
                      : 'قیمت فروشگاه'}
                  </span>
                  <span
                    className={`font-mono-tech font-bold ${
                      item.currency === 'toman'
                        ? 'text-emerald-300'
                        : item.currency === 'gem'
                        ? 'text-sky-300'
                        : 'text-amber-300'
                    }`}
                  >
                    {item.price.toLocaleString('en-US')}{' '}
                    {item.currency === 'toman'
                      ? 'تومان'
                      : item.currency === 'gem'
                      ? 'الماس'
                      : 'سکه'}
                  </span>
                </div>
              ) : item.isFreeUnlock ? (
                <div className="mt-2.5 flex items-center justify-between rounded-lg border border-emerald-400/30 bg-emerald-950/35 px-3 py-1.5 text-xs">
                  <span className="text-emerald-200">
                    {item.unlockLevel ? `سطح ${item.unlockLevel} اتاق` : 'پاداش ۳۰ دعوت'}
                  </span>
                  <span className="font-bold text-emerald-300">رایگان · هدیه</span>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Load More if paginated */}
      {visibleLimit < filtered.length && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleLimit((v) => v + 30)}
            className="rounded-lg border border-white/15 bg-[#141722] px-5 py-2 text-xs font-bold text-amber-300 hover:border-amber-400 cursor-pointer transition-colors"
          >
            نمایش موارد بیشتر ({filtered.length - visibleLimit} باقی‌مانده)
          </button>
        </div>
      )}
    </section>
  );
}
