import { Pause, Play } from 'lucide-react';
import type { AppLang, Ch4State } from '../../types';
import { CH4_PRESETS } from '../../math/presets';
import { pickLang, UI_TEXT } from '../../i18n/strings';
import { SliderControl } from '../SliderControl';

interface Ch4PanelProps {
  state: Ch4State;
  lang: AppLang;
  onChange: (patch: Partial<Ch4State>) => void;
  onSelectPreset: (id: string) => void;
}

export function Ch4Panel({ state, lang, onChange, onSelectPreset }: Ch4PanelProps) {
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {pickLang(UI_TEXT.textbookPresets, lang)}
        </label>
        <div className="grid grid-cols-1 gap-1">
          {CH4_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectPreset(p.id)}
              className={`text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                state.presetId === p.id
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-200'
                  : 'border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {pickLang(p.label, lang)}
            </button>
          ))}
        </div>
      </div>

      {state.tab !== 'greens_thm' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 p-2.5 space-y-2.5 bg-slate-50/70 dark:bg-slate-800/40">
        {state.tab === 'scalar_ribbon' && (
          <SliderControl
            label={lang === 'en' ? 'Ribbon Strips n' : 'จำนวนแถบม่าน n'}
            value={state.nRibbon}
            min={8}
            max={64}
            step={2}
            onChange={(nRibbon) => onChange({ nRibbon })}
          />
        )}

        {state.tab === 'vector_work' && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {lang === 'en' ? 'Particle Progress' : 'ตำแหน่งอนุภาคบนวิถี'}
              </span>
              <button
                type="button"
                onClick={() => onChange({ playing: !state.playing })}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-600 text-white text-[11px] font-bold"
              >
                {state.playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{state.playing ? (lang === 'en' ? 'Pause' : 'หยุด') : (lang === 'en' ? 'Play' : 'เล่น')}</span>
              </button>
            </div>
            <SliderControl
              label="t / T"
              value={state.tProgress}
              min={0}
              max={1}
              step={0.02}
              onChange={(tProgress) => onChange({ tProgress })}
            />
            <SliderControl
              label={lang === 'en' ? 'Field Scale' : 'ขนาดลูกศรสนาม'}
              value={state.fieldScale}
              min={0.4}
              max={2}
              step={0.1}
              onChange={(fieldScale) => onChange({ fieldScale })}
            />
          </>
        )}

        {state.tab === 'path_indep' && (
          <>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={state.comparePaths}
                onChange={(e) => onChange({ comparePaths: e.target.checked })}
              />
              <span>{lang === 'en' ? 'Compare Path C₁ vs C₂' : 'เปรียบเทียบวิถี C₁ กับ C₂'}</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={state.showPotentialSurface}
                onChange={(e) => onChange({ showPotentialSurface: e.target.checked })}
              />
              <span>{lang === 'en' ? 'Show Potential Surface φ(x,y)' : 'แสดงพื้นผิวศักย์ φ(x,y)'}</span>
            </label>
          </>
        )}
        </div>
      )}
    </div>
  );
}
