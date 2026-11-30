import { RotateCcw, SlidersHorizontal, Type } from 'lucide-react';
import { useState } from 'react';
import { DEFAULT_LOBBY_CONFIG, LobbyTextConfig } from '../types/assets';

interface TextCustomizerPanelProps {
  config: LobbyTextConfig;
  onChange: (next: LobbyTextConfig) => void;
}

export function TextCustomizerPanel({ config, onChange }: TextCustomizerPanelProps) {
  const [expanded, setExpanded] = useState(false);

  const updateField = <K extends keyof LobbyTextConfig>(key: K, value: LobbyTextConfig[K]) => {
    onChange({ ...config, [key]: value });
  };

  return (
    <div className="rounded-xl border border-white/10 bg-[#141722] p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => updateField('blankMode', !config.blankMode)}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              config.blankMode
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-white/10 text-slate-200 hover:bg-white/15'
            }`}
          >
            <Type className="h-4 w-4" />
            <span>
              {config.blankMode
                ? 'حالت خروجی خام (بدون متن برای TextMeshPro)'
                : 'خروجی با متن کامل فارسی (کلیک برای حالت خام)'}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:border-white/25 transition-colors cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{expanded ? 'بستن ویرایش متن‌ها' : 'ویرایش متن‌ها و مقادیر'}</span>
          </button>
        </div>
      </div>

      {expanded && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 border-t border-white/10 pt-3">
          <label className="flex flex-col gap-1 text-xs text-slate-400">
            <span>نام بازی (لوگو)</span>
            <input
              type="text"
              dir="ltr"
              value={config.gameTitle}
              onChange={(e) => updateField('gameTitle', e.target.value)}
              className="rounded-lg border border-white/10 bg-[#0B0D14] px-3 py-1.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-slate-400">
            <span>شعار زیر لوگو</span>
            <input
              type="text"
              value={config.slogan}
              onChange={(e) => updateField('slogan', e.target.value)}
              className="rounded-lg border border-white/10 bg-[#0B0D14] px-3 py-1.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-slate-400">
            <span>نام بازیکن</span>
            <input
              type="text"
              dir="ltr"
              value={config.playerName}
              onChange={(e) => updateField('playerName', e.target.value)}
              className="rounded-lg border border-white/10 bg-[#0B0D14] px-3 py-1.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-slate-400">
            <span>عنوان بنر اصلی</span>
            <input
              type="text"
              value={config.heroTitle}
              onChange={(e) => updateField('heroTitle', e.target.value)}
              className="rounded-lg border border-white/10 bg-[#0B0D14] px-3 py-1.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-slate-400">
            <span>زیرعنوان بنر اصلی</span>
            <input
              type="text"
              value={config.heroSubtitle}
              onChange={(e) => updateField('heroSubtitle', e.target.value)}
              className="rounded-lg border border-white/10 bg-[#0B0D14] px-3 py-1.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-slate-400">
            <span>متن دکمه طلایی</span>
            <input
              type="text"
              value={config.heroCta}
              onChange={(e) => updateField('heroCta', e.target.value)}
              className="rounded-lg border border-white/10 bg-[#0B0D14] px-3 py-1.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-slate-400">
            <span>مقدار سکه</span>
            <input
              type="text"
              dir="ltr"
              value={config.coins}
              onChange={(e) => updateField('coins', e.target.value)}
              className="rounded-lg border border-white/10 bg-[#0B0D14] px-3 py-1.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-slate-400">
            <span>مقدار الماس</span>
            <input
              type="text"
              dir="ltr"
              value={config.gems}
              onChange={(e) => updateField('gems', e.target.value)}
              className="rounded-lg border border-white/10 bg-[#0B0D14] px-3 py-1.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </label>

          <div className="flex items-end">
            <button
              type="button"
              onClick={() => onChange(DEFAULT_LOBBY_CONFIG)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:text-white hover:border-white/25 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>بازگردانی پیش‌فرض</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
