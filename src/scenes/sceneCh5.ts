import * as THREE from 'three';
import type { Ch5State, Vec3Tuple, ViewerSettings } from '../types';
import { numericalCurl3D, numericalDiv3D, surfacePartials } from '../math/calculus';
import { CH5_PRESETS } from '../math/presets';
import { vecAdd, vecDot, vecNorm, vecScale } from '../math/vectors';
import {
  addAxesSet,
  addLabeledSphere,
  addParallelogram,
  addParametricSurfaceMesh,
  addPolyline,
  addSolidVectorArrow,
  addThickCurve,
  addVectorFieldArrows,
  BOX_LIMIT,
} from './sceneHelpers';

export function buildCh5Scene(
  group: THREE.Group,
  state: Ch5State,
  viewer: ViewerSettings,
): void {
  const preset = CH5_PRESETS.find((p) => p.id === state.presetId) ?? CH5_PRESETS[0];
  const limit = BOX_LIMIT;
  addAxesSet(group, limit, viewer.darkMode, viewer.showGrid);

  if (state.tab === 'curl_div_probe') {
    const xs = [-2, 0, 2];
    const ys = [-2, 0, 2];
    const zs = [-2, 0, 2];
    addVectorFieldArrows(group, preset.F, { xs, ys, zs }, 0.35, 0x38bdf8);

    const [px, py, pz] = state.probePoint;
    const curl = numericalCurl3D(preset.F, px, py, pz);
    const div = numericalDiv3D(preset.F, px, py, pz);

    const shellColor = div > 0.05 ? 0xef4444 : div < -0.05 ? 0x3b82f6 : 0x94a3b8;
    const shellRadius = Math.max(0.25, Math.min(0.65, 0.35 + 0.08 * div));
    addLabeledSphere(group, state.probePoint, shellColor, shellRadius, `div=${div.toFixed(1)}`);

    const cNorm = vecNorm(curl);
    if (cNorm > 1e-4) {
      const cDir = vecScale(curl, 1.4 / cNorm);
      addSolidVectorArrow(group, state.probePoint, vecAdd(state.probePoint, cDir), 0xfacc15, 0.045, 0.12, 0.28);
    }
    return;
  }

  if (state.tab === 'param_surface') {
    addParametricSurfaceMesh(group, preset.r, preset.uRange, preset.vRange, {
      nu: 28,
      nv: 28,
      wireframe: viewer.wireframe,
      transparent: viewer.transparent,
      colorFn: (p) => {
        const hVal = Math.min(1, Math.max(0, preset.H(p[0], p[1], p[2]) / 3.5));
        return [0.12 + 0.65 * hVal, 0.55 - 0.1 * hVal, 0.85 - 0.45 * hVal];
      },
    });

    const p0 = preset.r(state.u0, state.v0);
    const { ru, rv, unitNormal } = surfacePartials(preset.r, state.u0, state.v0);
    addLabeledSphere(group, p0, 0xfacc15, 0.1, 'r(u0,v0)');
    addSolidVectorArrow(group, p0, vecAdd(p0, vecScale(ru, 0.65)), 0xef4444, 0.035, 0.1, 0.24);
    addSolidVectorArrow(group, p0, vecAdd(p0, vecScale(rv, 0.65)), 0x22c55e, 0.035, 0.1, 0.24);
    addSolidVectorArrow(group, p0, vecAdd(p0, vecScale(unitNormal, 1.1)), 0xa855f7, 0.035, 0.1, 0.24);
    addParallelogram(group, p0, vecScale(ru, 0.45), vecScale(rv, 0.45), 0xfacc15, 0.45);

    if (state.showProjectionR) {
      // Shadow grid on xy-plane z=0
      const [_u0, u1] = preset.uRange;
      const [v0, v1] = preset.vRange;
      const projPts: Vec3Tuple[] = [];
      for (let i = 0; i <= 32; i++) {
        const v = v0 + (i / 32) * (v1 - v0);
        const pt = preset.r(u1, v);
        projPts.push([pt[0], pt[1], 0.02]);
      }
      addPolyline(group, projPts, 0xf97316, 0.85);
    }
    return;
  }

  // orientation_flux OR stokes_div_thm
  const sign = state.orientation === 'up' ? 1 : -1;
  const explodeOffset: Vec3Tuple =
    state.tab === 'stokes_div_thm' && state.theoremMode === 'divergence'
      ? [0, 0, state.explodeFaces * 1.1]
      : [0, 0, 0];

  addParametricSurfaceMesh(group, preset.r, preset.uRange, preset.vRange, {
    nu: 28,
    nv: 28,
    wireframe: viewer.wireframe,
    transparent: viewer.transparent || state.tab === 'stokes_div_thm',
    colorFn: (p, _u, _v, n) => {
      const fVal = preset.F(p[0], p[1], p[2]);
      const flux = sign * vecDot(fVal, n);
      const t = Math.max(-1, Math.min(1, flux / 4));
      return t >= 0 ? [0.15 + 0.7 * t, 0.65, 0.35] : [0.85, 0.32, 0.32 + 0.4 * (1 + t)];
    },
  });

  if (preset.rCap && preset.uCapRange && preset.vCapRange) {
    addParametricSurfaceMesh(group, preset.rCap, preset.uCapRange, preset.vCapRange, {
      nu: 14,
      nv: 28,
      wireframe: viewer.wireframe,
      transparent: viewer.transparent || state.tab === 'stokes_div_thm',
      offset: explodeOffset,
      colorFn: () => [0.95, 0.65, 0.2],
    });
  }

  // Sample normal arrows over the surface
  const [uA, uB] = preset.uRange;
  const [vA, vB] = preset.vRange;
  for (let i = 1; i <= 3; i++) {
    const u = uA + (i / 4) * (uB - uA);
    for (let j = 0; j < 4; j++) {
      const v = vA + (j / 4) * (vB - vA);
      const pt = preset.r(u, v);
      const { unitNormal } = surfacePartials(preset.r, u, v);
      const nDir = vecScale(unitNormal, sign * 0.7);
      addSolidVectorArrow(group, pt, vecAdd(pt, nDir), 0xa855f7, 0.025, 0.075, 0.18);
    }
  }

  if (state.showVectorField) {
    addVectorFieldArrows(group, preset.F, { xs: [-1.5, 0, 1.5], ys: [-1.5, 0, 1.5], zs: [0.5, 1.5, 2.5] }, 0.28, 0x38bdf8);
  }

  // Stokes boundary C with direction arrow
  if (preset.boundaryCurve && preset.boundaryTRange) {
    const [bt0, bt1] = preset.boundaryTRange;
    const bPts: Vec3Tuple[] = [];
    for (let i = 0; i <= 80; i++) {
      const t = bt0 + (i / 80) * (bt1 - bt0);
      bPts.push(preset.boundaryCurve(t));
    }
    addThickCurve(group, bPts, 0x22c55e, 0.05);
  }
}
