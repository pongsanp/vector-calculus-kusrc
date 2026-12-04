import type { AppLang } from '../types';

declare const __APP_VERSION__: string;

export function VersionBadge({ lang }: { lang: AppLang }) {
  const version = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';
  return (
    <span
      title={
        lang === 'en'
          ? `Vector Calculus 3D Companion v${version}`
          : `Vector Calculus 3D Companion เวอร์ชัน ${version}`
      }
      className="px-2 py-0.5 rounded-full text-[11px] font-bold border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0"
    >
      v{version}
    </span>
  );
}
