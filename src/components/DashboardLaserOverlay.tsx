import { useCallback, useEffect, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import { X } from 'lucide-react';
import type { AppLang } from '../types';

const LASER_HOLD_MS = 900;
const LASER_FADE_MS = 650;

interface DashboardLaserOverlayProps {
  active: boolean;
  containerRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  lang: AppLang;
}

export function DashboardLaserOverlay({
  active,
  containerRef,
  onClose,
  lang,
}: DashboardLaserOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<Array<Array<[number, number]>>>([]);
  const activeStrokeRef = useRef<Array<[number, number]> | null>(null);
  const releasedAtRef = useRef<number | null>(null);
  const tipRef = useRef<{ x: number; y: number } | null>(null);
  const rafRef = useRef<number | null>(null);

  const ensureLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafRef.current = null;
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafRef.current = null;
        return;
      }
      const w = canvas.width;
      const h = canvas.height;
      const now = performance.now();
      ctx.clearRect(0, 0, w, h);

      let alpha = 0;
      if (strokesRef.current.length > 0) {
        if (releasedAtRef.current === null) alpha = 1;
        else {
          const dt = now - releasedAtRef.current;
          if (dt <= LASER_HOLD_MS) alpha = 1;
          else if (dt < LASER_HOLD_MS + LASER_FADE_MS) alpha = 1 - (dt - LASER_HOLD_MS) / LASER_FADE_MS;
          else {
            strokesRef.current = [];
            releasedAtRef.current = null;
          }
        }
      }

      if (alpha > 0) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const pts of strokesRef.current) {
          if (pts.length < 2) continue;
          ctx.beginPath();
          ctx.moveTo(pts[0][0] * w, pts[0][1] * h);
          for (let i = 1; i < pts.length; i++) {
            ctx.lineTo(pts[i][0] * w, pts[i][1] * h);
          }
          ctx.strokeStyle = `rgba(239, 68, 68, ${alpha * 0.45})`;
          ctx.lineWidth = 10;
          ctx.stroke();
          ctx.strokeStyle = `rgba(254, 226, 226, ${alpha * 0.95})`;
          ctx.lineWidth = 3.5;
          ctx.stroke();
        }
        ctx.restore();
      }

      if (tipRef.current) {
        const tx = tipRef.current.x * w;
        const ty = tipRef.current.y * h;
        ctx.save();
        ctx.beginPath();
        ctx.arc(tx, ty, 8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(239, 68, 68, 0.85)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(tx, ty, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.restore();
      }

      if (strokesRef.current.length > 0 || tipRef.current) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const syncSize = () => {
      const c = canvasRef.current;
      const host = containerRef.current;
      if (!c || !host) return;
      const rect = host.getBoundingClientRect();
      c.width = Math.max(1, Math.round(rect.width));
      c.height = Math.max(1, Math.round(rect.height));
    };
    syncSize();
    window.addEventListener('resize', syncSize);
    return () => {
      window.removeEventListener('resize', syncSize);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [containerRef, active]);

  if (!active) return null;

  const toNorm = (e: ReactPointerEvent<HTMLCanvasElement>): [number, number] => {
    const rect = e.currentTarget.getBoundingClientRect();
    return [(e.clientX - rect.left) / Math.max(1, rect.width), (e.clientY - rect.top) / Math.max(1, rect.height)];
  };

  return (
    <div className="absolute inset-0 z-30 pointer-events-auto">
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-crosshair touch-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const pt = toNorm(e);
          releasedAtRef.current = null;
          tipRef.current = { x: pt[0], y: pt[1] };
          const stroke: Array<[number, number]> = [pt];
          activeStrokeRef.current = stroke;
          strokesRef.current.push(stroke);
          ensureLoop();
        }}
        onPointerMove={(e) => {
          const pt = toNorm(e);
          tipRef.current = { x: pt[0], y: pt[1] };
          if (activeStrokeRef.current) {
            activeStrokeRef.current.push(pt);
          }
          ensureLoop();
        }}
        onPointerUp={() => {
          activeStrokeRef.current = null;
          tipRef.current = null;
          releasedAtRef.current = performance.now();
          ensureLoop();
        }}
        onPointerCancel={() => {
          activeStrokeRef.current = null;
          tipRef.current = null;
          releasedAtRef.current = performance.now();
        }}
      />
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-600/95 text-white text-xs font-bold shadow-lg">
        <span>{lang === 'en' ? 'Red Laser Active — Drag to point' : 'โหมดเลเซอร์ชี้สอน — ลากเพื่อชี้บนจอ'}</span>
        <button
          type="button"
          onClick={onClose}
          className="p-0.5 rounded-full hover:bg-white/20 transition"
          aria-label="Close laser"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
