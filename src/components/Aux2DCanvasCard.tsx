import { useEffect, useRef } from 'react';
import type { AppLang, Aux2DData } from '../types';

interface Aux2DCanvasCardProps {
  data: Aux2DData;
  darkMode: boolean;
  lang: AppLang;
}

export function Aux2DCanvasCard({ data, darkMode, lang }: Aux2DCanvasCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (data.kind === 'none') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = darkMode ? '#0f172a' : '#f8fafc';
    ctx.fillRect(0, 0, w, h);

    const axisCol = darkMode ? '#334155' : '#cbd5e1';
    const textCol = darkMode ? '#cbd5e1' : '#334155';

    ctx.strokeStyle = axisCol;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.stroke();

    if (data.kind === 'curvature') {
      const kappas = (data.payload.kappas as number[] | undefined) ?? [];
      const idx = (data.payload.currentIdx as number | undefined) ?? 0;
      if (kappas.length > 1) {
        const maxK = Math.max(0.5, ...kappas);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        kappas.forEach((k, i) => {
          const px = 12 + (i / (kappas.length - 1)) * (w - 24);
          const py = h - 14 - (k / maxK) * (h - 28);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();

        const cx = 12 + (idx / Math.max(1, kappas.length - 1)) * (w - 24);
        const cy = h - 14 - ((kappas[idx] ?? 0) / maxK) * (h - 28);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = textCol;
      ctx.font = '600 11px Sarabun, sans-serif';
      ctx.fillText('κ(t)', 8, 14);
      return;
    }

    if (data.kind === 'contour_gd') {
      const f = data.payload.f as ((x: number, y: number) => number) | undefined;
      const trail = (data.payload.trail as Array<[number, number]> | undefined) ?? [];
      const dom = (data.payload.domain as number | undefined) ?? 3;
      if (f) {
        const img = ctx.createImageData(w, h);
        for (let py = 0; py < h; py++) {
          const y = dom - (py / h) * 2 * dom;
          for (let px = 0; px < w; px++) {
            const x = -dom + (px / w) * 2 * dom;
            const z = f(x, y);
            const band = Math.abs(Math.sin(z * 2.2));
            const idx = (py * w + px) * 4;
            const v = Math.round(45 + 140 * Math.max(0, Math.min(1, 0.5 + z * 0.08)));
            const isLine = band < 0.09 ? 35 : 0;
            img.data[idx] = Math.min(255, (darkMode ? 20 : 120) + isLine);
            img.data[idx + 1] = Math.min(255, v + isLine);
            img.data[idx + 2] = Math.min(255, (darkMode ? 170 : 230) - Math.round(v * 0.25));
            img.data[idx + 3] = 220;
          }
        }
        ctx.putImageData(img, 0, 0);
      }
      if (trail.length > 0) {
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.beginPath();
        trail.forEach(([tx, ty], i) => {
          const px = ((tx + dom) / (2 * dom)) * w;
          const py = ((dom - ty) / (2 * dom)) * h;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
        const last = trail[trail.length - 1];
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(((last[0] + dom) / (2 * dom)) * w, ((dom - last[1]) / (2 * dom)) * h, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (data.kind === 'cosine_circle') {
      const sim = (data.payload.sim as number | undefined) ?? 0;
      const angle = Math.acos(Math.max(-1, Math.min(1, sim)));
      const cx = w / 2;
      const cy = h / 2;
      const r = Math.min(w, h) * 0.36;
      ctx.strokeStyle = axisCol;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Vector v along +x
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + r, cy);
      ctx.stroke();

      // Vector u at angle theta
      ctx.strokeStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + r * Math.cos(angle), cy - r * Math.sin(angle));
      ctx.stroke();

      ctx.fillStyle = textCol;
      ctx.font = '600 11px Sarabun, sans-serif';
      ctx.fillText(`cos θ = ${sim.toFixed(3)}`, 8, 15);
      return;
    }

    if (data.kind === 'uv_domain') {
      const uFrac = (data.payload.uFrac as number | undefined) ?? 0.5;
      const vFrac = (data.payload.vFrac as number | undefined) ?? 0.5;
      ctx.strokeStyle = '#38bdf8';
      ctx.strokeRect(20, 18, w - 40, h - 36);
      const px = 20 + uFrac * (w - 40);
      const py = h - 18 - vFrac * (h - 36);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = textCol;
      ctx.font = '600 11px Sarabun, sans-serif';
      ctx.fillText('(u₀, v₀)', Math.min(w - 48, px + 6), Math.max(14, py - 6));
    }
  }, [data, darkMode]);

  if (data.kind === 'none') return null;

  return (
    <div className="pointer-events-auto w-56 rounded-2xl border border-slate-200/90 dark:border-slate-700/90 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-lg p-2.5 hidden md:block">
      <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1 truncate">
        {lang === 'en' ? data.title.en : data.title.th}
      </div>
      <canvas ref={canvasRef} width={204} height={124} className="w-full h-[124px] rounded-xl border border-slate-200/70 dark:border-slate-700/70" />
      {data.subtitle && (
        <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 truncate">
          {lang === 'en' ? data.subtitle.en : data.subtitle.th}
        </div>
      )}
    </div>
  );
}
