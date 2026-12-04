import {
  Box,
  Camera,
  Check,
  Crosshair,
  Languages,
  Link2,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Presentation,
  RotateCw,
  Sun,
  Eye,
} from 'lucide-react';
import type { AppLang, CameraPreset, ChapterId, ViewerSettings } from '../types';
import { CHAPTERS, pickLang, UI_TEXT } from '../i18n/strings';
import { VersionBadge } from './VersionBadge';

interface TopToolbarProps {
  chapter: ChapterId;
  onChangeChapter: (ch: ChapterId) => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  viewer: ViewerSettings;
  onUpdateViewer: (patch: Partial<ViewerSettings>) => void;
  onCameraPreset: (preset: CameraPreset) => void;
  laserActive: boolean;
  onToggleLaser: () => void;
  presentationMode: boolean;
  onTogglePresentation: () => void;
  onCapturePng: () => void;
  copiedLink: boolean;
  onCopyLink: () => void;
}

export function TopToolbar({
  chapter,
  onChangeChapter,
  sidebarOpen,
  onToggleSidebar,
  viewer,
  onUpdateViewer,
  onCameraPreset,
  laserActive,
  onToggleLaser,
  presentationMode,
  onTogglePresentation,
  onCapturePng,
  copiedLink,
  onCopyLink,
}: TopToolbarProps) {
  const lang: AppLang = viewer.lang;
  const IconWireframe = Box;

  return (
    <header className="shrink-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-2.5 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition"
          title={sidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'}
        >
          {sidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-0.5 rounded-lg bg-sky-600 text-white text-xs font-extrabold tracking-wide shrink-0">
            {UI_TEXT.courseCode}
          </span>
          <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 truncate">
            {pickLang(UI_TEXT.courseTitle, lang)}
          </span>
          <VersionBadge lang={lang} />
        </div>
      </div>

      {/* Chapter Switcher */}
      <nav className="flex items-center gap-1 overflow-x-auto py-0.5">
        {CHAPTERS.map((c) => {
          const active = c.id === chapter;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onChangeChapter(c.id)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                active
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
              title={lang === 'en' ? c.titleEn : c.titleTh}
            >
              {lang === 'en' ? c.shortEn : c.shortTh}
            </button>
          );
        })}
      </nav>

      {/* Right Tools */}
      <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
        {(['iso', 'top', 'front', 'side'] as CameraPreset[]).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onCameraPreset(p)}
            className="hidden lg:inline-flex px-2 py-1 rounded-lg text-[11px] font-bold uppercase border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onUpdateViewer({ wireframe: !viewer.wireframe })}
          className={`p-1.5 rounded-xl border text-xs transition ${
            viewer.wireframe
              ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300'
              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title={pickLang(UI_TEXT.wireframe, lang)}
        >
          <IconWireframe className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onUpdateViewer({ transparent: !viewer.transparent })}
          className={`p-1.5 rounded-xl border text-xs transition ${
            viewer.transparent
              ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300'
              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title={pickLang(UI_TEXT.transparent, lang)}
        >
          <Eye className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onUpdateViewer({ autoRotate: !viewer.autoRotate })}
          className={`p-1.5 rounded-xl border text-xs transition ${
            viewer.autoRotate
              ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300'
              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title={pickLang(UI_TEXT.autoRotate, lang)}
        >
          <RotateCw className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onToggleLaser}
          className={`p-1.5 rounded-xl border text-xs transition ${
            laserActive
              ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300'
              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title={pickLang(UI_TEXT.laser, lang)}
        >
          <Crosshair className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onCapturePng}
          className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          title={pickLang(UI_TEXT.snapshot, lang)}
        >
          <Camera className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onCopyLink}
          className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-xl border text-xs font-bold transition ${
            copiedLink
              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
              : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title={pickLang(UI_TEXT.copyLink, lang)}
        >
          {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
          <span className="hidden xl:inline">
            {copiedLink ? pickLang(UI_TEXT.copied, lang) : pickLang(UI_TEXT.copyLink, lang)}
          </span>
        </button>

        <button
          type="button"
          onClick={onTogglePresentation}
          className={`p-1.5 rounded-xl border text-xs transition ${
            presentationMode
              ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title={pickLang(UI_TEXT.presentation, lang)}
        >
          <Presentation className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onUpdateViewer({ lang: lang === 'th' ? 'en' : 'th' })}
          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          title="Switch TH / EN"
        >
          <Languages className="w-3.5 h-3.5" />
          <span>{lang.toUpperCase()}</span>
        </button>

        <button
          type="button"
          onClick={() => onUpdateViewer({ darkMode: !viewer.darkMode })}
          className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          title="Dark / Light Mode"
        >
          {viewer.darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}
