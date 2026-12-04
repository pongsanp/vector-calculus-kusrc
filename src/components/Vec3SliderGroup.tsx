import type { Vec3Tuple } from '../types';
import { SliderControl } from './SliderControl';

interface Vec3SliderGroupProps {
  title: string;
  value: Vec3Tuple;
  min?: number;
  max?: number;
  step?: number;
  accentColor?: string;
  onChange: (next: Vec3Tuple) => void;
}

export function Vec3SliderGroup({
  title,
  value,
  min = -5,
  max = 5,
  step = 0.5,
  accentColor = '#0284c7',
  onChange,
}: Vec3SliderGroupProps) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/50 p-2.5 space-y-2">
      <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: accentColor }} />
        <span>{title}</span>
      </div>
      <div className="grid grid-cols-1 gap-1.5">
        <SliderControl
          label="x"
          value={value[0]}
          min={min}
          max={max}
          step={step}
          onChange={(x) => onChange([x, value[1], value[2]])}
        />
        <SliderControl
          label="y"
          value={value[1]}
          min={min}
          max={max}
          step={step}
          onChange={(y) => onChange([value[0], y, value[2]])}
        />
        <SliderControl
          label="z"
          value={value[2]}
          min={min}
          max={max}
          step={step}
          onChange={(z) => onChange([value[0], value[1], z])}
        />
      </div>
    </div>
  );
}
