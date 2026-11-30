import JSZip from 'jszip';
import { Download, Film, Grid, Info, Pause, Play, Scissors, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LobbyTextConfig, UnityAssetItem } from '../types/assets';
import {
  canvasToPngBlob,
  renderAnimatedFramesList,
  renderAnimatedSpriteSheet,
  renderAssetToCanvas,
} from '../utils/assetRenderer';
import { triggerDownload } from '../utils/zipExporter';

interface AssetInspectorProps {
  asset: UnityAssetItem;
  previewUrl?: string;
  config: LobbyTextConfig;
}

type BackdropMode = 'checker-dark' | 'checker-light' | 'royal-purple';

export function AssetInspector({ asset, previewUrl, config }: AssetInspectorProps) {
  const [backdrop, setBackdrop] = useState<BackdropMode>('checker-dark');
  const [showNineSliceLines, setShowNineSliceLines] = useState(true);
  const [animateLive, setAnimateLive] = useState(true);
  const [downloading, setDownloading] = useState<'single' | 'sheet' | 'frames' | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isAnimating = Boolean(asset.isAnimated) && animateLive;

  useEffect(() => {
    if (!isAnimating) return;

    let cancelled = false;
    let rafId = 0;
    let rendering = false;
    let lastDraw = 0;
    const start = performance.now();

    const tick = async (now: number) => {
      if (cancelled) return;
      rafId = requestAnimationFrame(tick);

      // Smooth ~28fps cap keeps canvas silky without pegging CPU
      if (rendering || now - lastDraw < 34) return;
      rendering = true;
      lastDraw = now;

      try {
        const phase = ((now - start) / 2400) % 1;
        const frame = await renderAssetToCanvas(asset.id, config, phase);
        if (cancelled) return;
        const target = canvasRef.current;
        if (target) {
          if (target.width !== frame.width || target.height !== frame.height) {
            target.width = frame.width;
            target.height = frame.height;
          }
          const ctx = target.getContext('2d');
          if (ctx) {
            ctx.clearRect(0, 0, target.width, target.height);
            ctx.drawImage(frame, 0, 0);
          }
        }
      } finally {
        rendering = false;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [isAnimating, asset.id, config]);

  const handleDownloadSingle = async () => {
    setDownloading('single');
    try {
      const canvas = await renderAssetToCanvas(asset.id, config);
      const blob = await canvasToPngBlob(canvas);
      triggerDownload(blob, asset.fileName);
    } finally {
      setDownloading(null);
    }
  };

  const handleDownloadSpriteSheet = async () => {
    setDownloading('sheet');
    try {
      const { canvas } = await renderAnimatedSpriteSheet(asset.id, config, 8, 4);
      const blob = await canvasToPngBlob(canvas);
      const baseName = asset.fileName.replace(/\.png$/i, '');
      triggerDownload(blob, `${baseName}_spritesheet_4x2.png`);
    } finally {
      setDownloading(null);
    }
  };

  const handleDownloadFramesZip = async () => {
    setDownloading('frames');
    try {
      const frames = await renderAnimatedFramesList(asset.id, config, 8);
      const zip = new JSZip();
      const baseName = asset.fileName.replace(/\.png$/i, '');
      const folder = zip.folder(`${baseName}_Frames_8x`)!;
      for (const f of frames) {
        folder.file(f.name, f.blob);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      triggerDownload(blob, `${baseName}_frames_8x.zip`);
    } finally {
      setDownloading(null);
    }
  };

  const backdropClass =
    backdrop === 'checker-dark'
      ? 'alpha-checkerboard'
      : backdrop === 'checker-light'
      ? 'alpha-checkerboard-light'
      : 'bg-gradient-to-br from-[#2b0c50] to-[#13092b]';

  return (
    <div className="rounded-xl border border-white/10 bg-[#141722] p-5 flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="text-base font-bold text-white">{asset.titleFa}</h3>
            <span className="font-mono-tech text-xs text-amber-400" dir="ltr">
              {asset.fileName}
            </span>
          </div>
          <p className="text-xs text-slate-400">{asset.subtitleFa}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {asset.isAnimated && (
            <>
              <button
                type="button"
                disabled={downloading !== null}
                onClick={handleDownloadSpriteSheet}
                className="inline-flex items-center gap-1.5 rounded-lg border border-purple-400/50 bg-purple-600/25 px-3 py-2 text-xs font-bold text-purple-200 transition-colors hover:bg-purple-500 hover:text-white disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                <Film className="h-3.5 w-3.5" />
                <span>
                  {downloading === 'sheet'
                    ? 'در حال ساخت...'
                    : 'Sprite Sheet متحرک (۴×۲ PNG)'}
                </span>
              </button>

              <button
                type="button"
                disabled={downloading !== null}
                onClick={handleDownloadFramesZip}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-amber-400/60 hover:text-amber-300 disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                <span>{downloading === 'frames' ? 'بسته‌بندی...' : '۸ فریم جداگانه (ZIP)'}</span>
              </button>
            </>
          )}

          <button
            type="button"
            disabled={downloading !== null}
            onClick={handleDownloadSingle}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            <span>{downloading === 'single' ? 'در حال ساخت...' : 'دانلود این PNG'}</span>
          </button>
        </div>
      </div>

      {/* Preview Canvas Container */}
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBackdrop('checker-dark')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                backdrop === 'checker-dark'
                  ? 'bg-white/15 text-white font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Grid className="h-3.5 w-3.5" />
              <span>شطرنجی تیره</span>
            </button>
            <button
              type="button"
              onClick={() => setBackdrop('checker-light')}
              className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                backdrop === 'checker-light'
                  ? 'bg-white/15 text-white font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              شطرنجی روشن
            </button>
            <button
              type="button"
              onClick={() => setBackdrop('royal-purple')}
              className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                backdrop === 'royal-purple'
                  ? 'bg-white/15 text-white font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              زمینه بنفش بازی
            </button>
          </div>

          <div className="flex items-center gap-2">
            {asset.isAnimated && (
              <button
                type="button"
                onClick={() => setAnimateLive((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                  animateLive
                    ? 'bg-purple-500/25 text-purple-200 font-semibold border border-purple-400/40'
                    : 'text-slate-400 hover:text-white border border-white/10'
                }`}
              >
                {animateLive ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{animateLive ? 'جلوه متحرک زنده (روشن)' : 'پخش انیمیشن VFX'}</span>
              </button>
            )}

            {asset.isNineSlice && asset.nineSlice && (
              <button
                type="button"
                onClick={() => setShowNineSliceLines((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                  showNineSliceLines
                    ? 'bg-cyan-500/20 text-cyan-300 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Scissors className="h-3.5 w-3.5" />
                <span>خطوط 9-Slice یونیتی</span>
              </button>
            )}
          </div>
        </div>

        <div
          className={`relative flex min-h-[260px] max-h-[360px] items-center justify-center overflow-hidden rounded-lg border border-white/10 p-6 ${backdropClass}`}
        >
          {isAnimating ? (
            <div className="relative inline-block max-h-[300px] max-w-full">
              <canvas
                ref={canvasRef}
                className="max-h-[300px] max-w-full object-contain drop-shadow-xl"
              />
              {asset.isNineSlice && asset.nineSlice && showNineSliceLines && (
                <div className="pointer-events-none absolute inset-0">
                  <div
                    className="absolute inset-y-0 border-l border-dashed border-cyan-400/90"
                    style={{ left: `${(asset.nineSlice.left / asset.width) * 100}%` }}
                  />
                  <div
                    className="absolute inset-y-0 border-r border-dashed border-cyan-400/90"
                    style={{ right: `${(asset.nineSlice.right / asset.width) * 100}%` }}
                  />
                  <div
                    className="absolute inset-x-0 border-t border-dashed border-cyan-400/90"
                    style={{ top: `${(asset.nineSlice.top / asset.height) * 100}%` }}
                  />
                  <div
                    className="absolute inset-x-0 border-b border-dashed border-cyan-400/90"
                    style={{ bottom: `${(asset.nineSlice.bottom / asset.height) * 100}%` }}
                  />
                </div>
              )}
            </div>
          ) : previewUrl ? (
            <div className="relative inline-block max-h-[300px] max-w-full">
              <img
                src={previewUrl}
                alt={asset.titleFa}
                className="max-h-[300px] max-w-full object-contain drop-shadow-xl"
              />
              {asset.isNineSlice && asset.nineSlice && showNineSliceLines && (
                <div className="pointer-events-none absolute inset-0">
                  <div
                    className="absolute inset-y-0 border-l border-dashed border-cyan-400/90"
                    style={{ left: `${(asset.nineSlice.left / asset.width) * 100}%` }}
                  />
                  <div
                    className="absolute inset-y-0 border-r border-dashed border-cyan-400/90"
                    style={{ right: `${(asset.nineSlice.right / asset.width) * 100}%` }}
                  />
                  <div
                    className="absolute inset-x-0 border-t border-dashed border-cyan-400/90"
                    style={{ top: `${(asset.nineSlice.top / asset.height) * 100}%` }}
                  />
                  <div
                    className="absolute inset-x-0 border-b border-dashed border-cyan-400/90"
                    style={{ bottom: `${(asset.nineSlice.bottom / asset.height) * 100}%` }}
                  />
                </div>
              )}
            </div>
          ) : (
            <span className="text-xs text-slate-400">در حال رندر لایه PNG...</span>
          )}
        </div>
      </div>

      {/* Technical Unity Metadata (Clean inline unboxed typography with separators) */}
      <div className="flex flex-col gap-2 text-xs text-slate-300 pt-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tech text-slate-300" dir="ltr">
          <span>
            {asset.width} × {asset.height} px
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>{asset.hasAlpha ? 'RGBA Transparent PNG' : 'RGB Full Canvas PNG'}</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>Folder: {asset.folder}/</span>
          {asset.isAnimated && (
            <>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-purple-300">Animated VFX (4×2 SpriteSheet)</span>
            </>
          )}
          {asset.tier && (
            <>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-amber-300">
                سطح پلکانی {asset.tier} (#{asset.tierIndex})
              </span>
            </>
          )}
          {asset.price !== undefined && (
            <>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span
                className={
                  asset.currency === 'toman'
                    ? 'text-emerald-300'
                    : asset.currency === 'gem'
                    ? 'text-sky-300'
                    : 'text-amber-300'
                }
              >
                {asset.price.toLocaleString('en-US')}{' '}
                {asset.currency === 'toman'
                  ? 'Toman'
                  : asset.currency === 'gem'
                  ? 'Gems'
                  : 'Coins'}
              </span>
            </>
          )}
          {asset.isFreeUnlock && (
            <>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-emerald-300">
                آزادسازی رایگان {asset.unlockLevel ? `(سطح ${asset.unlockLevel} اتاق)` : ''}
              </span>
            </>
          )}
        </div>

        {asset.isNineSlice && asset.nineSlice && (
          <div className="flex items-center gap-2 text-cyan-300 font-mono-tech" dir="ltr">
            <Scissors className="h-3.5 w-3.5 shrink-0" />
            <span>
              Sprite Editor 9-Slice Border → L:{asset.nineSlice.left} · B:{asset.nineSlice.bottom} ·
              R:{asset.nineSlice.right} · T:{asset.nineSlice.top}
            </span>
          </div>
        )}

        <div className="flex items-start gap-2 text-slate-400 pt-1">
          <Info className="h-3.5 w-3.5 mt-0.5 shrink-0 text-amber-400" />
          <span>نحوه استفاده در یونیتی: {asset.unityUsage}</span>
        </div>
      </div>
    </div>
  );
}
