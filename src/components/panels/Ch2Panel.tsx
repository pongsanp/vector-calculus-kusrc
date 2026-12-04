import { Pause, Play } from 'lucide-react';
import type { AppLang, Ch2State } from '../../types';
import { CH2_PRESETS } from '../../math/presets';
import { pickLang, UI_TEXT } from '../../i18n/strings';
import { SliderControl } from '../SliderControl';

interface Ch2PanelProps {
  state: Ch2State;
  lang: AppLang;
  onChange: (patch: Partial<Ch2State>) => void;
  onSelectPreset: (id: string) => void;
}

export function Ch2Panel({ state, lang, onChange, onSelectPreset }: Ch2PanelProps) {
  const preset = CH2_PRESETS.find((p) => p.id === state.presetId) ?? CH2_PRESETS[0];

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {pickLang(UI_TEXT.textbookPresets, lang)}
        </label>
        <div className="grid grid-cols-1 gap-1">
          {CH2_PRESETS.map((p) => (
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

      <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 p-2.5 space-y-2.5 bg-slate-50/70 dark:bg-slate-800/40">
        {state.tab !== 'arc_length' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {lang === 'en' ? 'Parameter t' : 'พารามิเตอร์ t'}
              </span>
              <button
                type="button"
                onClick={() => onChange({ playing: !state.playing })}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-600 text-white text-[11px] font-bold"
              >
                {state.playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{state.playing ? (lang === 'en' ? 'Pause' : 'หยุด') : (lang === 'en' ? 'Animate' : 'เล่น')}</span>
              </button>
            </div>
            <SliderControl
              label="t"
              value={state.t}
              min={preset.tRange[0]}
              max={preset.tRange[1]}
              step={0.05}
              onChange={(t) => onChange({ t })}
            />
          </div>
        )}

        <SliderControl label="a (Scale)" value={state.paramA} min={0.5} max={3.5} step={0.1} onChange={(paramA) => onChange({ paramA })} />
        <SliderControl label="b (Pitch)" value={state.paramB} min={0} max={2.5} step={0.05} onChange={(paramB) => onChange({ paramB })} />

        {state.tab === 'space_curves' && preset.hasIntersectionSurfaces && (
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={state.showIntersectionSurfaces}
              onChange={(e) => onChange({ showIntersectionSurfaces: e.target.checked })}
            />
            <span>{lang === 'en' ? 'Show Cylinder & Plane Surfaces' : 'แสดงพื้นผิวทรงกระบอกและระนาบ'}</span>
          </label>
        )}

        {state.tab === 'deriv_motion' && (
          <>
            <SliderControl
              label="h (Δt)"
              value={state.h}
              min={0.05}
              max={1.5}
              step={0.05}
              accentColor="#f97316"
              onChange={(h) => onChange({ h })}
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={state.showSecantScaled}
                onChange={(e) => onChange({ showSecantScaled: e.target.checked })}
              />
              <span>{lang === 'en' ? 'Show Scaled Secant (Δr/h)' : 'แสดงเวกเตอร์เซแคนต์หาร h'}</span>
            </label>
          </>
        )}

        {state.tab === 'arc_length' && (
          <SliderControl
            label={lang === 'en' ? 'Segments n' : 'จำนวนช่วงแบ่ง n'}
            value={state.nSegments}
            min={2}
            max={60}
            step={1}
            accentColor="#f97316"
            onChange={(nSegments) => onChange({ nSegments })}
          />
        )}

        {state.tab === 'tnb_curvature' && (
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={state.showFrenetFrame}
                onChange={(e) => onChange({ showFrenetFrame: e.target.checked })}
              />
              <span>{lang === 'en' ? 'Show Frenet Frame (T, N, B)' : 'แสดงเฟรม (T, N, B)'}</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={state.showOsculatingCircle}
                onChange={(e) => onChange({ showOsculatingCircle: e.target.checked })}
              />
              <span>{lang === 'en' ? 'Show Osculating Circle (ρ=1/κ)' : 'แสดงวงกลมประชิด (ρ=1/κ)'}</span>
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
