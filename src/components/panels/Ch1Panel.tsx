import { Pause, Play } from 'lucide-react';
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
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onChange({ coordSubMode: 'single_point' })}
              className={`px-2 py-1.5 rounded-lg text-xs font-bold border ${
                state.coordSubMode === 'single_point'
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {lang === 'en' ? 'Plot Point Step' : 'ลงจุดทีละแกน'}
            </button>
            <button
              type="button"
              onClick={() => onChange({ coordSubMode: 'vector' })}
              className={`px-2 py-1.5 rounded-lg text-xs font-bold border ${
                state.coordSubMode === 'vector'
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {lang === 'en' ? 'Vector P1 → P2' : 'เวกเตอร์ P1 → P2'}
            </button>
          </div>

          {state.coordSubMode === 'single_point' ? (
            <>
              <div className="grid grid-cols-3 gap-1">
                {([1, 2, 3] as const).map((step) => (
                  <button
                    key={step}
                    type="button"
                    onClick={() => onChange({ plotStep: step })}
                    className={`py-1 rounded-lg text-[11px] font-bold border ${
                      state.plotStep === step
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {step === 1 ? '1. X' : step === 2 ? '2. X→Y' : '3. X→Y→Z'}
                  </button>
                ))}
              </div>
              <Vec3SliderGroup title="Point P(x,y,z)" value={state.p2} accentColor="#f59e0b" onChange={(p2) => onChange({ p2 })} />
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                <input type="checkbox" checked={state.highlightOctant} onChange={(e) => onChange({ highlightOctant: e.target.checked })} />
                <span>{lang === 'en' ? 'Highlight Octant' : 'ไฮไลต์อัฐภาค (Octant)'}</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                <input type="checkbox" checked={state.showCoordPlanes} onChange={(e) => onChange({ showCoordPlanes: e.target.checked })} />
                <span>{lang === 'en' ? 'Show xy, xz, yz Planes' : 'แสดงระนาบพิกัด xy, xz, yz'}</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                <input type="checkbox" checked={state.showPlaneProjections} onChange={(e) => onChange({ showPlaneProjections: e.target.checked })} />
                <span>{lang === 'en' ? 'Show Plane Projections' : 'แสดงจุดฉายบนระนาบ'}</span>
              </label>
            </>
          ) : (
            <>
              <Vec3SliderGroup title="P1" value={state.p1} accentColor="#38bdf8" onChange={(p1) => onChange({ p1 })} />
              <Vec3SliderGroup title="P2" value={state.p2} accentColor="#f97316" onChange={(p2) => onChange({ p2 })} />
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                <input type="checkbox" checked={state.showOctantBox} onChange={(e) => onChange({ showOctantBox: e.target.checked })} />
                <span>{lang === 'en' ? 'Show Coordinate Boxes' : 'แสดงกล่องพิกัดฉาก'}</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                <input type="checkbox" checked={state.showUnitVectors} onChange={(e) => onChange({ showUnitVectors: e.target.checked })} />
                <span>{lang === 'en' ? 'Show Unit Vector û' : 'แสดงเวกเตอร์หนึ่งหน่วย û'}</span>
              </label>
            </>
          )}
        </div>
      )}

      {state.tab === 'arithmetic' && (
        <div className="space-y-2.5">
          <div className="grid grid-cols-3 gap-1">
            {(['add', 'sub', 'scale'] as const).map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => onChange({ arithmeticOp: op })}
                className={`py-1.5 rounded-lg text-xs font-bold border ${
                  state.arithmeticOp === op
                    ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {op === 'add' ? 'u + v' : op === 'sub' ? 'u - v' : 'k · u'}
              </button>
            ))}
          </div>
          {state.arithmeticOp === 'scale' ? (
            <SliderControl label="Scalar k" value={state.scalarK} min={-2} max={2.5} step={0.1} onChange={(scalarK) => onChange({ scalarK })} />
          ) : (
            <SliderControl
              label={lang === 'en' ? 'Tip-to-Tail Slide' : 'เลื่อนหัวต่อหาง'}
              value={state.slideProgress}
              min={0}
              max={1}
              step={0.05}
              accentColor="#a855f7"
              onChange={(slideProgress) => onChange({ slideProgress })}
            />
          )}
          <Vec3SliderGroup title="Vector u" value={state.u} accentColor="#38bdf8" onChange={(u) => onChange({ u })} />
          {state.arithmeticOp !== 'scale' && (
            <>
              <Vec3SliderGroup title="Vector v" value={state.v} accentColor="#f97316" onChange={(v) => onChange({ v })} />
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                <input type="checkbox" checked={state.showArithParallelogram} onChange={(e) => onChange({ showArithParallelogram: e.target.checked })} />
                <span>{lang === 'en' ? 'Show Parallelogram Rule' : 'แสดงกฎสี่เหลี่ยมด้านขนาน'}</span>
              </label>
            </>
          )}
        </div>
      )}

      {state.tab === 'dot_cosine_proj' && (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onChange({ dotSubMode: 'dot_proj' })}
              className={`px-2 py-1.5 rounded-lg text-xs font-bold border ${
                state.dotSubMode === 'dot_proj'
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {lang === 'en' ? 'Dot & Cosine Sim' : 'Dot & Cosine Sim'}
            </button>
            <button
              type="button"
              onClick={() => onChange({ dotSubMode: 'dir_angles' })}
              className={`px-2 py-1.5 rounded-lg text-xs font-bold border ${
                state.dotSubMode === 'dir_angles'
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {lang === 'en' ? 'Dir Angles α,β,γ' : 'มุมแสดงทิศ α,β,γ'}
            </button>
          </div>
          <Vec3SliderGroup
            title={state.presetId === 'ex1_5' ? 'Employee A (u)' : 'Vector u'}
            value={state.u}
            min={-5}
            max={9}
            accentColor="#38bdf8"
            onChange={(u) => onChange({ u })}
          />
          {state.dotSubMode === 'dot_proj' && (
            <>
              <Vec3SliderGroup
                title={state.presetId === 'ex1_5' ? 'Employee B (v)' : 'Vector v'}
                value={state.v}
                min={-5}
                max={9}
                accentColor="#f97316"
                onChange={(v) => onChange({ v })}
              />
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                <input type="checkbox" checked={state.showAngleArc} onChange={(e) => onChange({ showAngleArc: e.target.checked })} />
                <span>{lang === 'en' ? 'Show Angle Arc θ' : 'แสดงเสี้ยววงกลมมุม θ'}</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                <input type="checkbox" checked={state.showProjection} onChange={(e) => onChange({ showProjection: e.target.checked })} />
                <span>{lang === 'en' ? 'Show Orthogonal Projection Proj_v u' : 'แสดงภาพฉายเชิงตั้งฉาก Proj_v u'}</span>
              </label>
            </>
          )}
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
            <input type="checkbox" checked={state.reverseCrossOrder} onChange={(e) => onChange({ reverseCrossOrder: e.target.checked })} />
            <span>{lang === 'en' ? 'Flip Order (v × u = -(u × v))' : 'สลับลำดับ (v × u = -(u × v))'}</span>
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input type="checkbox" checked={state.showParallelogram} onChange={(e) => onChange({ showParallelogram: e.target.checked })} />
            <span>{lang === 'en' ? 'Show Area Parallelogram' : 'แสดงสี่เหลี่ยมด้านขนาน (พื้นที่)'}</span>
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input type="checkbox" checked={state.showTriangleArea} onChange={(e) => onChange({ showTriangleArea: e.target.checked })} />
            <span>{lang === 'en' ? 'Show Triangle Area (½‖u×v‖)' : 'แสดงพื้นที่สามเหลี่ยม (½‖u×v‖)'}</span>
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input type="checkbox" checked={state.showParallelepiped} onChange={(e) => onChange({ showParallelepiped: e.target.checked })} />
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
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onChange({ lineInputMode: 'point_dir' })}
                  className={`py-1 rounded-lg text-[11px] font-bold border ${
                    state.lineInputMode === 'point_dir'
                      ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-200'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {lang === 'en' ? 'Point + Dir' : 'จุด + ทิศทาง'}
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ lineInputMode: 'two_points' })}
                  className={`py-1 rounded-lg text-[11px] font-bold border ${
                    state.lineInputMode === 'two_points'
                      ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-200'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {lang === 'en' ? 'Two Points' : 'จุด 2 จุด'}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">t (L1)</span>
                <button
                  type="button"
                  onClick={() => onChange({ isAnimatingT: !state.isAnimatingT })}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-600 text-white text-[11px] font-bold"
                >
                  {state.isAnimatingT ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span>{state.isAnimatingT ? (lang === 'en' ? 'Pause' : 'หยุด') : (lang === 'en' ? 'Animate' : 'เล่น')}</span>
                </button>
              </div>
              <SliderControl label="t" value={state.lineT} min={-2} max={2} step={0.1} onChange={(lineT) => onChange({ lineT })} />
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                <input type="checkbox" checked={state.showPositionVectors} onChange={(e) => onChange({ showPositionVectors: e.target.checked })} />
                <span>{lang === 'en' ? 'Show Position Vectors r₀, r(t)' : 'แสดงเวกเตอร์ตำแหน่ง r₀, r(t)'}</span>
              </label>
              {state.lineInputMode === 'two_points' ? (
                <Vec3SliderGroup title="Point P2 (L1)" value={state.lineP2} accentColor="#38bdf8" onChange={(lineP2) => onChange({ lineP2 })} />
              ) : (
                <Vec3SliderGroup title="L1 Direction" value={state.lineDir} accentColor="#38bdf8" onChange={(lineDir) => onChange({ lineDir })} />
              )}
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
