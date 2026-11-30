import { Download, Loader2 } from 'lucide-react';
import { AssetCategoryId } from '../types/assets';

interface TopBarProps {
  activeCategory: AssetCategoryId;
  onSelectCategory: (cat: AssetCategoryId) => void;
  onDownloadAll: () => void;
  isExporting: boolean;
  exportProgress: string;
}

const NAV_LINKS: { id: AssetCategoryId; label: string }[] = [
  { id: 'all', label: 'همه لایه‌ها' },
  { id: 'shop_recommended', label: 'پیشنهادی ویژه' },
  { id: 'shop_frames', label: 'قاب آواتار (۵۰)' },
  { id: 'gifts', label: 'هدایا (۵۰)' },
  { id: 'voice_room', label: 'اتاق صوتی' },
];

export function TopBar({
  activeCategory,
  onSelectCategory,
  onDownloadAll,
  isExporting,
  exportProgress,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B0D14]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-3.5">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectCategory('all');
          }}
          className="font-display text-lg font-bold tracking-wide text-amber-400 whitespace-nowrap shrink-0"
        >
          DARA Unity Kit
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          {NAV_LINKS.map((link) => {
            const active = activeCategory === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onSelectCategory(link.id)}
                className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 pb-0.5 border-b-2 ${
                  active
                    ? 'border-amber-400 text-white'
                    : 'border-transparent text-slate-400 hover:text-white hover:border-white/25'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            disabled={isExporting}
            onClick={onDownloadAll}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 transition-colors duration-150 hover:bg-amber-400 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isExporting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{exportProgress || 'در حال آماده‌سازی...'}</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                <span>دانلود پکیج کامل (ZIP)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
