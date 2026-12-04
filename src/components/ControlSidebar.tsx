import type {
  AppLang,
  ChapterId,
  Ch1State,
  Ch1Tab,
  Ch2State,
  Ch2Tab,
  Ch3State,
  Ch3Tab,
  Ch4State,
  Ch4Tab,
  Ch5State,
  Ch5Tab,
  ModuleTab,
} from '../types';
import { CHAPTERS, pickLang, TAB_LABELS, UI_TEXT } from '../i18n/strings';
import { Ch1Panel } from './panels/Ch1Panel';
import { Ch2Panel } from './panels/Ch2Panel';
import { Ch3Panel } from './panels/Ch3Panel';
import { Ch4Panel } from './panels/Ch4Panel';
import { Ch5Panel } from './panels/Ch5Panel';

const CHAPTER_TABS: Record<ChapterId, ModuleTab[]> = {
  1: ['coords_vec', 'arithmetic', 'dot_cosine_proj', 'cross_triple', 'lines_planes'] as Ch1Tab[],
  2: ['space_curves', 'deriv_motion', 'arc_length', 'tnb_curvature'] as Ch2Tab[],
  3: ['tangent_diff', 'dir_deriv_grad', 'grad_descent', 'jacobian_hessian'] as Ch3Tab[],
  4: ['scalar_ribbon', 'vector_work', 'path_indep', 'greens_thm'] as Ch4Tab[],
  5: ['param_surface', 'orientation_flux', 'curl_div_probe', 'stokes_div_thm'] as Ch5Tab[],
};

interface ControlSidebarProps {
  open: boolean;
  chapter: ChapterId;
  lang: AppLang;
  ch1: Ch1State;
  ch2: Ch2State;
  ch3: Ch3State;
  ch4: Ch4State;
  ch5: Ch5State;
  onChangeCh1: (patch: Partial<Ch1State>) => void;
  onChangeCh2: (patch: Partial<Ch2State>) => void;
  onChangeCh3: (patch: Partial<Ch3State>) => void;
  onChangeCh4: (patch: Partial<Ch4State>) => void;
  onChangeCh5: (patch: Partial<Ch5State>) => void;
  onSelectPreset: (ch: ChapterId, presetId: string) => void;
}

export function ControlSidebar({
  open,
  chapter,
  lang,
  ch1,
  ch2,
  ch3,
  ch4,
  ch5,
  onChangeCh1,
  onChangeCh2,
  onChangeCh3,
  onChangeCh4,
  onChangeCh5,
  onSelectPreset,
}: ControlSidebarProps) {
  if (!open) return null;

  const chMeta = CHAPTERS.find((c) => c.id === chapter)!;
  const tabs = CHAPTER_TABS[chapter];
  const activeTab: ModuleTab =
    chapter === 1
      ? ch1.tab
      : chapter === 2
        ? ch2.tab
        : chapter === 3
          ? ch3.tab
          : chapter === 4
            ? ch4.tab
            : ch5.tab;

  const handleTabClick = (tab: ModuleTab) => {
    if (chapter === 1) onChangeCh1({ tab: tab as Ch1Tab });
    else if (chapter === 2) onChangeCh2({ tab: tab as Ch2Tab });
    else if (chapter === 3) onChangeCh3({ tab: tab as Ch3Tab });
    else if (chapter === 4) onChangeCh4({ tab: tab as Ch4Tab });
    else onChangeCh5({ tab: tab as Ch5Tab });
  };

  return (
    <aside className="w-72 sm:w-80 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-full overflow-hidden z-30">
      <div className="px-3.5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            {lang === 'en' ? `${chMeta.shortEn} · ${chMeta.clo}` : `${chMeta.shortTh} · ${chMeta.clo}`}
          </span>
        </div>
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5 leading-snug">
          {lang === 'en' ? chMeta.titleEn : chMeta.titleTh}
        </h2>
      </div>

      {/* Sub-module Tabs */}
      <div className="grid grid-cols-2 gap-1 p-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900">
        {tabs.map((tab) => {
          const active = tab === activeTab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => handleTabClick(tab)}
              className={`px-2 py-1.5 rounded-lg text-[11px] font-bold text-left leading-tight transition ${
                active
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {pickLang(TAB_LABELS[tab], lang)}
            </button>
          );
        })}
      </div>

      {/* Active Chapter Panel */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-3">
        {chapter === 1 && (
          <Ch1Panel
            state={ch1}
            lang={lang}
            onChange={onChangeCh1}
            onSelectPreset={(id) => onSelectPreset(1, id)}
          />
        )}
        {chapter === 2 && (
          <Ch2Panel
            state={ch2}
            lang={lang}
            onChange={onChangeCh2}
            onSelectPreset={(id) => onSelectPreset(2, id)}
          />
        )}
        {chapter === 3 && (
          <Ch3Panel
            state={ch3}
            lang={lang}
            onChange={onChangeCh3}
            onSelectPreset={(id) => onSelectPreset(3, id)}
          />
        )}
        {chapter === 4 && (
          <Ch4Panel
            state={ch4}
            lang={lang}
            onChange={onChangeCh4}
            onSelectPreset={(id) => onSelectPreset(4, id)}
          />
        )}
        {chapter === 5 && (
          <Ch5Panel
            state={ch5}
            lang={lang}
            onChange={onChangeCh5}
            onSelectPreset={(id) => onSelectPreset(5, id)}
          />
        )}
      </div>

      <div className="px-3 py-2 border-t border-slate-200 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400">
        {pickLang(UI_TEXT.royalTermsNote, lang)}
      </div>
    </aside>
  );
}
