import type { AppLang, Ch5State } from '../../types';
import { CH5_PRESETS } from '../../math/presets';
import { pickLang, UI_TEXT } from '../../i18n/strings';
import { SliderControl } from '../SliderControl';
import { Vec3SliderGroup } from '../Vec3SliderGroup';

interface Ch5PanelProps {
  state: Ch5State;
  lang: AppLang;
  onChange: (patch: Partial<Ch5State>) => void;
  onSelectPreset: (id: string) => void;
}

export function Ch5Panel({ state, lang, onChange, onSelectPreset }: Ch5PanelProps) {
  const preset = CH5_PRESETS.find((p) => p.id === state.presetId) ?? CH5_PRESETS[0];

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {pickLang(UI_TEXT.textbookPresets, lang)}
        </label>
        <div className="grid grid-cols-1 gap-1">
          {CH5_PRESETS.map((p) => (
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
        {state.tab === 'param_surface' && (
          <>
            <SliderControl
              label="u₀"
              value={state.u0}
              min={preset.uRange[0]}
              max={preset.uRange[1]}
              step={0.05}
              onChange={(u0) => onChange({ u0 })}
            />
            <SliderControl
              label="v₀"
              value={state.v0}
              min={preset.vRange[0]}
              max={preset.vRange[1]}
              step={0.05}
              onChange={(v0) => onChange({ v0 })}
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={state.showProjectionR}
                onChange={(e) => onChange({ showProjectionR: e.target.checked })}
              />
              <span>{lang === 'en' ? 'Show xy-Projection R' : 'แสดงภาพฉาย R บนระนาบ xy'}</span>
            </label>
          </>
        )}

        {(state.tab === 'orientation_flux' || state.tab === 'stokes_div_thm') && (
          <>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onChange({ orientation: 'up' })}
                className={`px-2 py-1.5 rounded-lg text-xs font-bold border ${
                  state.orientation === 'up'
                    ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {lang === 'en' ? 'Normal n₁ (+Out/Up)' : 'n₁ (พุ่งออก/ขึ้น)'}
              </button>
              <button
                type="button"
                onClick={() => onChange({ orientation: 'down' })}
                className={`px-2 py-1.5 rounded-lg text-xs font-bold border ${
                  state.orientation === 'down'
                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {lang === 'en' ? 'Normal n₂ (-In/Down)' : 'n₂ (พุ่งเข้า/ลง)'}
              </button>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={state.showVectorField}
                onChange={(e) => onChange({ showVectorField: e.target.checked })}
              />
              <span>{lang === 'en' ? 'Show 3D Vector Field F' : 'แสดงสนามเวกเตอร์ 3 มิติ F'}</span>
            </label>
          </>
        )}

        {state.tab === 'stokes_div_thm' && preset.rCap && (
          <SliderControl
            label={lang === 'en' ? 'Explode Cap' : 'แยกฝาปิดบน'}
            value={state.explodeFaces}
            min={0}
            max={1.5}
            step={0.05}
            onChange={(explodeFaces) => onChange({ explodeFaces })}
          />
        )}

        {state.tab === 'curl_div_probe' && (
          <Vec3SliderGroup
            title={lang === 'en' ? '3D Probe Position' : 'ตำแหน่งหัววัด (x,y,z)'}
            value={state.probePoint}
            min={-2.5}
            max={2.5}
            step={0.25}
            accentColor="#facc15"
            onChange={(probePoint) => onChange({ probePoint })}
          />
        )}
      </div>
    </div>
  );
}
