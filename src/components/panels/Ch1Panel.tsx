import type { AppLang, Ch1State } from '../../types';
import { CH1_PRESETS } from '../../math/presets';
import { pickLang, UI_TEXT } from '../../i18n/strings';
import { SliderControl } from '../SliderControl';
import { Vec3SliderGroup } from '../Vec3SliderGroup';

interface Ch1PanelProps {
  state: Ch1State;
  lang: AppLang;
  onChange: (patch: Partial<Ch1State>) => void;
  onSelectPreset: (id: string) => void;
}

export function Ch1Panel({ state, lang, onChange, onSelectPreset }: Ch1PanelProps) {
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {pickLang(UI_TEXT.textbookPresets, lang)}
        </label>
        <div className="grid grid-cols-1 gap-1">
          {CH1_PRESETS.map((p) => (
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

      {state.tab === 'coords_vec' && (
        <div className="space-y-2.5">
          <Vec3SliderGroup title="P1" value={state.p1} accentColor="#38bdf8" onChange={(p1) => onChange({ p1 })} />
          <Vec3SliderGroup title="P2" value={state.p2} accentColor="#f97316" onChange={(p2) => onChange({ p2 })} />
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={state.showOctantBox}
              onChange={(e) => onChange({ showOctantBox: e.target.checked })}
            />
            <span>{lang === 'en' ? 'Show Coordinate Boxes' : 'แสดงกล่องพิกัดฉาก'}</span>
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={state.showUnitVectors}
              onChange={(e) => onChange({ showUnitVectors: e.target.checked })}
            />
            <span>{lang === 'en' ? 'Show Unit Vector û' : 'แสดงเวกเตอร์หนึ่งหน่วย û'}</span>
          </label>
        </div>
      )}

      {state.tab === 'dot_cosine_proj' && (
        <div className="space-y-2.5">
          <Vec3SliderGroup
            title={state.presetId === 'ex1_5' ? 'Employee A (u)' : 'Vector u'}
            value={state.u}
            min={-5}
            max={9}
            accentColor="#38bdf8"
            onChange={(u) => onChange({ u })}
          />
          <Vec3SliderGroup
            title={state.presetId === 'ex1_5' ? 'Employee B (v)' : 'Vector v'}
            value={state.v}
            min={-5}
            max={9}
            accentColor="#f97316"
            onChange={(v) => onChange({ v })}
          />
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={state.showProjection}
              onChange={(e) => onChange({ showProjection: e.target.checked })}
            />
            <span>{lang === 'en' ? 'Show Orthogonal Projection Proj_v u' : 'แสดงภาพฉายเชิงตั้งฉาก Proj_v u'}</span>
          </label>
        </div>
      )}

      {state.tab === 'cross_triple' && (
        <div className="space-y-2.5">
          <Vec3SliderGroup title="Vector u" value={state.u} accentColor="#38bdf8" onChange={(u) => onChange({ u })} />
          <Vec3SliderGroup title="Vector v" value={state.v} accentColor="#f97316" onChange={(v) => onChange({ v })} />
          {state.showParallelepiped && (
            <Vec3SliderGroup title="Vector w" value={state.w} accentColor="#a855f7" onChange={(w) => onChange({ w })} />
          )}
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={state.showParallelogram}
              onChange={(e) => onChange({ showParallelogram: e.target.checked })}
            />
            <span>{lang === 'en' ? 'Show Area Parallelogram' : 'แสดงสี่เหลี่ยมด้านขนาน (พื้นที่)'}</span>
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={state.showParallelepiped}
              onChange={(e) => onChange({ showParallelepiped: e.target.checked })}
            />
            <span>{lang === 'en' ? 'Show Parallelepiped (Volume)' : 'แสดงทรงสี่เหลี่ยมด้านขนาน (ปริมาตร)'}</span>
          </label>
        </div>
      )}

      {state.tab === 'lines_planes' && (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onChange({ showSecondLine: true })}
              className={`px-2 py-1.5 rounded-lg text-xs font-bold border ${
                state.showSecondLine
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {lang === 'en' ? '2 Lines (Skew)' : 'เส้นตรง 2 เส้น'}
            </button>
            <button
              type="button"
              onClick={() => onChange({ showSecondLine: false })}
              className={`px-2 py-1.5 rounded-lg text-xs font-bold border ${
                !state.showSecondLine
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {lang === 'en' ? 'Plane & Distance' : 'ระนาบ & ระยะห่าง'}
            </button>
          </div>
          {state.showSecondLine ? (
            <>
              <SliderControl label="t (L1)" value={state.lineT} min={-2} max={2} step={0.1} onChange={(lineT) => onChange({ lineT })} />
              <Vec3SliderGroup title="L1 Direction" value={state.lineDir} accentColor="#38bdf8" onChange={(lineDir) => onChange({ lineDir })} />
              <Vec3SliderGroup title="L2 Direction" value={state.line2Dir} accentColor="#f97316" onChange={(line2Dir) => onChange({ line2Dir })} />
            </>
          ) : (
            <>
              <Vec3SliderGroup title="Normal n / w" value={state.planeNormal} accentColor="#22c55e" onChange={(planeNormal) => onChange({ planeNormal })} />
              <Vec3SliderGroup title="Test Point Q" value={state.testPoint} accentColor="#f97316" onChange={(testPoint) => onChange({ testPoint })} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
