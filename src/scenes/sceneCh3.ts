import * as THREE from 'three';
import type { Ch3State, Vec3Tuple, ViewerSettings } from '../types';
import { numericalGrad2D, numericalJacobian2D } from '../math/calculus';
import { CH3_PRESETS } from '../math/presets';
import {
  addAxesSet,
  addLabeledSphere,
  addPlanePatch,
  addPolyline,
  addScalarSurface,
  addSolidVectorArrow,
  addThickCurve,
  BOX_LIMIT,
} from './sceneHelpers';

export function computeGradientDescentPath(
  f: (x: number, y: number) => number,
  x0: number,
  y0: number,
  eta: number,
  steps: number,
): Vec3Tuple[] {
  const path: Vec3Tuple[] = [];
  let x = x0;
  let y = y0;
  for (let i = 0; i <= steps; i++) {
    const z = f(x, y);
    if (!Number.isFinite(z) || Math.abs(x) > 8 || Math.abs(y) > 8 || Math.abs(z) > 12) break;
    path.push([x, y, z]);
    const [gx, gy] = numericalGrad2D(f, x, y);
    x -= eta * gx;
    y -= eta * gy;
  }
  return path;
}

export function buildCh3Scene(
  group: THREE.Group,
  state: Ch3State,
  viewer: ViewerSettings,
): void {
  const preset = CH3_PRESETS.find((p) => p.id === state.presetId) ?? CH3_PRESETS[0];
  const limit = BOX_LIMIT;
  addAxesSet(group, limit, viewer.darkMode, viewer.showGrid);

  // Jacobian 2D Warp mode renders transformed grid in xy-plane + height z = det
  if (state.tab === 'jacobian_hessian' && state.subMode === 'jacobian' && preset.F) {
    const F = preset.F;
    const gridN = 8;
    const span = 1.6;
    // Original grid (faint blue) & Warped grid (bright orange)
    for (let i = -gridN; i <= gridN; i += 2) {
      const val = (i / gridN) * span;
      const origLineX: Vec3Tuple[] = [];
      const warpLineX: Vec3Tuple[] = [];
      const origLineY: Vec3Tuple[] = [];
      const warpLineY: Vec3Tuple[] = [];
      for (let j = -16; j <= 16; j++) {
        const s = (j / 16) * span;
        origLineX.push([val, s, 0]);
        const fx = F(val, s);
        warpLineX.push([fx[0], fx[1], 0.04]);

        origLineY.push([s, val, 0]);
        const fy = F(s, val);
        warpLineY.push([fy[0], fy[1], 0.04]);
      }
      addPolyline(group, origLineX, 0x38bdf8, 0.35);
      addPolyline(group, origLineY, 0x38bdf8, 0.35);
      addPolyline(group, warpLineX, 0xf97316, 0.92);
      addPolyline(group, warpLineY, 0xfacc15, 0.92);
    }

    // Local tangent patch at (x0, y0)
    const jac = numericalJacobian2D(F, state.x0, state.y0);
    const f0 = F(state.x0, state.y0);
    const p0: Vec3Tuple = [f0[0], f0[1], 0.08];
    addLabeledSphere(group, [state.x0, state.y0, 0], 0x38bdf8, 0.1, 'p0');
    addLabeledSphere(group, p0, 0x22c55e, 0.11, 'F(p0)');
    addSolidVectorArrow(group, p0, [p0[0] + jac.a * 0.5, p0[1] + jac.c * 0.5, 0.08], 0xef4444, 0.035, 0.09, 0.2);
    addSolidVectorArrow(group, p0, [p0[0] + jac.b * 0.5, p0[1] + jac.d * 0.5, 0.08], 0x22c55e, 0.035, 0.09, 0.2);
    return;
  }

  // Main surface z = f(x, y)
  addScalarSurface(group, preset.f, preset.domain, limit, {
    wireframe: viewer.wireframe,
    transparent: viewer.transparent || state.tab === 'dir_deriv_grad',
    colorScheme: state.tab === 'grad_descent' ? 'indigo' : 'teal',
  });

  const z0 = preset.f(state.x0, state.y0);
  const [fx, fy] = numericalGrad2D(preset.f, state.x0, state.y0);
  const pSurf: Vec3Tuple = [state.x0, state.y0, z0];

  if (state.tab === 'tangent_diff') {
    addLabeledSphere(group, pSurf, 0xfacc15, 0.11, 'P0');
    if (state.showTangentPlane) {
      // Normal to z - f(x,y) = 0 is <-fx, -fy, 1>
      addPlanePatch(group, pSurf, [-fx, -fy, 1], 1.6, 0xf97316, 0.4);
    }
    const x1 = state.x0 + state.dx;
    const y1 = state.y0 + state.dy;
    const zExact = preset.f(x1, y1);
    const zTan = z0 + fx * state.dx + fy * state.dy;

    addLabeledSphere(group, [x1, y1, zExact], 0x22c55e, 0.095, 'f(x+Δx)');
    addLabeledSphere(group, [x1, y1, zTan], 0xef4444, 0.095, 'L(x+Δx)');
    // Vertical segment showing |Delta z - dz| error
    addPolyline(group, [[x1, y1, z0], [x1, y1, zExact]], 0x22c55e, 0.85, true);
    addPolyline(group, [[x1, y1, zExact], [x1, y1, zTan]], 0xef4444, 0.95);
    return;
  }

  if (state.tab === 'dir_deriv_grad') {
    const rad = (state.thetaDeg * Math.PI) / 180;
    const ux = Math.cos(rad);
    const uy = Math.sin(rad);

    // Gradient arrow on xy plane and surface tangent
    addSolidVectorArrow(group, [state.x0, state.y0, 0], [state.x0 + fx * 0.45, state.y0 + fy * 0.45, 0], 0xf97316, 0.04, 0.11, 0.25);
    addSolidVectorArrow(group, [state.x0, state.y0, 0], [state.x0 + ux * 1.2, state.y0 + uy * 1.2, 0], 0x22c55e, 0.04, 0.11, 0.25);
    addLabeledSphere(group, pSurf, 0xfacc15, 0.11, 'P0');

    // Vertical slice curve C along u
    if (state.showLevelSlice) {
      const slicePts: Vec3Tuple[] = [];
      for (let i = -24; i <= 24; i++) {
        const s = (i / 24) * 2.0;
        const sx = state.x0 + s * ux;
        const sy = state.y0 + s * uy;
        const sz = preset.f(sx, sy);
        if (Math.abs(sz) <= limit) slicePts.push([sx, sy, sz]);
      }
      addThickCurve(group, slicePts, 0x22c55e, 0.045);
      // Tangent line in direction u with slope D_u f = fx*ux + fy*uy
      const duf = fx * ux + fy * uy;
      addSolidVectorArrow(
        group,
        pSurf,
        [state.x0 + ux * 1.2, state.y0 + uy * 1.2, z0 + duf * 1.2],
        0xfacc15,
        0.04,
        0.11,
        0.25,
      );
      // Vertical translucent slice plane
      addPlanePatch(group, [state.x0, state.y0, z0 * 0.5], [-uy, ux, 0], 2.1, 0x22c55e, 0.14);
    }
    return;
  }

  if (state.tab === 'grad_descent') {
    const path = computeGradientDescentPath(preset.f, state.x0, state.y0, state.eta, state.gdSteps);
    if (path.length >= 2) {
      addThickCurve(group, path, 0xfacc15, 0.045);
    }
    for (let i = 0; i < path.length; i++) {
      const col = i === 0 ? 0x38bdf8 : i === path.length - 1 ? 0x22c55e : 0xf97316;
      addLabeledSphere(group, path[i], col, i === path.length - 1 ? 0.12 : 0.075);
    }
    return;
  }

  // Hessian Extrema
  addLabeledSphere(group, pSurf, 0xfacc15, 0.12, 'P0');
  addPlanePatch(group, pSurf, [-fx, -fy, 1], 1.2, 0xa855f7, 0.38);
}
