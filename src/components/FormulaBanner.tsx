import { useRef, useState } from 'react';
import { ChevronDown, ChevronUp, GripHorizontal } from 'lucide-react';
import type { AppLang } from '../types';
import { KaTeX } from './KaTeX';

interface FormulaBannerProps {
  title: string;
  latex: string;
  readout?: string;
  note?: string;
  lang: AppLang;
}

export function FormulaBanner({ title, latex, readout, note, lang }: FormulaBannerProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  return (
    <div
      data-banner-drag="true"
      style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
      className="pointer-events-auto max-w-[92vw] sm:max-w-xl rounded-2xl border border-slate-200/90 dark:border-slate-700/90 bg-white/88 dark:bg-slate-900/88 backdrop-blur-md shadow-lg px-3.5 py-2.5 text-slate-900 dark:text-slate-100"
    >
      <div
        className="flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing select-none"
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          dragRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            origX: offset.x,
            origY: offset.y,
          };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current) return;
          setOffset({
            x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
            y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
          });
        }}
        onPointerUp={() => {
          dragRef.current = null;
        }}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <GripHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="text-xs font-bold text-sky-700 dark:text-sky-300 truncate">{title}</span>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="p-1 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800 transition"
          aria-label={collapsed ? (lang === 'en' ? 'Expand' : 'ขยาย') : (lang === 'en' ? 'Collapse' : 'ย่อ')}
        >
          {collapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </button>
      </div>

      {!collapsed && (
        <div className="mt-1.5 space-y-1">
          <div className="overflow-x-auto overflow-y-hidden text-sm sm:text-base py-1.5">
            <KaTeX math={latex} />
          </div>
          {readout && (
            <div className="text-xs font-mono text-emerald-700 dark:text-emerald-300 bg-emerald-50/80 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-800/60 rounded-lg px-2 py-1">
              {readout}
            </div>
          )}
          {note && (
            <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">{note}</div>
          )}
        </div>
      )}
    </div>
  );
}
