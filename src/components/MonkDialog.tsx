import { useEffect, useState } from 'react';
import { ASSETS } from '../game/types';

interface MonkDialogProps {
  lines: string[];
  currentIndex: number;
  onNext: () => void;
  nextLabel?: string;
  compact?: boolean;
  tone?: 'gold' | 'moon';
}

export function MonkDialog({
  lines,
  currentIndex,
  onNext,
  nextLabel = 'Tiếp tục',
  compact = false,
  tone = 'gold',
}: MonkDialogProps) {
  const fullText = lines[Math.min(currentIndex, lines.length - 1)] ?? '';
  const [visibleChars, setVisibleChars] = useState(0);

  useEffect(() => {
    setVisibleChars(0);
    if (!fullText) return;
    const stepMs = 18;
    const timer = window.setInterval(() => {
      setVisibleChars((prev) => {
        if (prev >= fullText.length) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 2;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [fullText]);

  const isFinished = visibleChars >= fullText.length;

  const handleAction = () => {
    if (!isFinished) {
      setVisibleChars(fullText.length);
      return;
    }
    onNext();
  };

  const borderClass =
    tone === 'moon'
      ? 'border-violet-300/65 shadow-[0_12px_36px_rgba(15,10,45,0.72)]'
      : 'border-amber-400/75 shadow-[0_12px_36px_rgba(6,8,20,0.72)]';

  return (
    <div
      className={`flex flex-col sm:flex-row items-center gap-4 rounded-2xl border-2 bg-[#0B1026]/92 p-4 md:p-5 ${borderClass} ${
        compact ? 'max-w-4xl w-full' : 'max-w-5xl w-full'
      }`}
    >
      <div className="shrink-0 relative">
        <div
          className={`overflow-hidden rounded-full border-2 bg-[#0B1026] ${
            tone === 'moon' ? 'border-violet-300/80' : 'border-amber-300/85'
          } ${compact ? 'w-20 h-20 md:w-24 md:h-24' : 'w-28 h-28 md:w-36 md:h-36'}`}
        >
          <img
            src={ASSETS.masterMonk}
            alt="Sư Cụ dẫn chương trình"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <span
          className={`block mt-1.5 text-center text-xs font-bold tracking-wide ${
            tone === 'moon' ? 'text-violet-200' : 'text-amber-300'
          }`}
        >
          Sư Cụ dẫn truyện
        </span>
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-3">
        <p
          className={`text-amber-50 leading-relaxed font-medium ${
            compact ? 'text-lg md:text-xl min-h-[3.5rem]' : 'text-xl md:text-2xl min-h-[4.5rem]'
          }`}
        >
          “{fullText.slice(0, visibleChars)}
          {!isFinished && (
            <span className="inline-block w-2 h-5 ml-0.5 align-middle bg-amber-300" />
          )}
          ”
        </p>

        <div className="flex items-center justify-between gap-4 pt-1 border-t border-white/10">
          <span className="text-sm text-amber-200/80 tabular-nums">
            Lời dẫn {Math.min(currentIndex + 1, lines.length)}/{lines.length}
          </span>
          <button
            type="button"
            onClick={handleAction}
            className={`px-6 py-2.5 rounded-xl font-bold text-base md:text-lg whitespace-nowrap shrink-0 cursor-pointer transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
              tone === 'moon'
                ? 'bg-violet-300 text-slate-950 hover:bg-violet-200'
                : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
            }`}
          >
            {isFinished ? nextLabel : 'Hiện hết lời'}
          </button>
        </div>
      </div>
    </div>
  );
}
