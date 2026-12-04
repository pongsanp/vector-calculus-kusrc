import type { AppLang, Ch3State } from '../../types';
import { CH3_PRESETS } from '../../math/presets';
import { pickLang, UI_TEXT } from '../../i18n/strings';
import { SliderControl } from '../SliderControl';

interface Ch3PanelProps {
  state: Ch3State;
  lang: AppLang;
  onChange: (patch: Partial<Ch3State>) => void;
  onSelectPreset: (id: string) => void;
}

export function Ch3Panel({ state, lang, onChange, onSelectPreset }: Ch3PanelProps) {
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {pickLang(UI_TEXT.textbookPresets, lang)}
        </label>
        <div className="grid grid-cols-1 gap-1">
          {CH3_PRESETS.map((p) => (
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
        <SliderControl label="x₀" value={state.x0} min={-2.5} max={2.5} step={0.1} onChange={(x0) => onChange({ x0 })} />
        <SliderControl label="y₀" value={state.y0} min={-2.5} max={2.5} step={0.1} onChange={(y0) => onChange({ y0 })} />

        {state.tab === 'tangent_diff' && (
          <>
            <SliderControl label="Δx" value={state.dx} min={-1} max={1} step={0.05} accentColor="#22c55e" onChange={(dx) => onChange({ dx })} />
            <SliderControl label="Δy" value={state.dy} min={-1} max={1} step={0.05} accentColor="#22c55e" onChange={(dy) => onChange({ dy })} />
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={state.showTangentPlane}
                onChange={(e) => onChange({ showTangentPlane: e.target.checked })}
              />
              <span>{lang === 'en' ? 'Show Tangent Plane' : 'แสดงระนาบสัมผัส'}</span>
            </label>
          </>
        )}

        {state.tab === 'dir_deriv_grad' && (
          <>
            <SliderControl
              label="θ (Direction u)"
              value={state.thetaDeg}
              min={0}
              max={360}
              step={5}
              accentColor="#22c55e"
              onChange={(thetaDeg) => onChange({ thetaDeg })}
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={state.showLevelSlice}
                onChange={(e) => onChange({ showLevelSlice: e.target.checked })}
              />
              <span>{lang === 'en' ? 'Show Vertical Slice C' : 'แสดงระนาบตัดแนวตั้ง C'}</span>
            </label>
          </>
        )}

        {state.tab === 'grad_descent' && (
          <>
            <SliderControl
              label="Learning Rate η"
              value={state.eta}
              min={0.05}
              max={0.95}
              step={0.05}
              accentColor="#facc15"
              onChange={(eta) => onChange({ eta })}
            />
            <SliderControl
              label={lang === 'en' ? 'Iterations k' : 'จำนวนก้าว k'}
              value={state.gdSteps}
              min={1}
              max={25}
              step={1}
              onChange={(gdSteps) => onChange({ gdSteps })}
            />
          </>
        )}
      </div>
    </div>
  );
}
