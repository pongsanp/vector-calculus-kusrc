import * as THREE from 'three';
import type { Ch4State, Vec3Tuple, ViewerSettings } from '../types';
import { numericalCurveDeriv } from '../math/calculus';
import { CH4_PRESETS } from '../math/presets';
import { vecDot, vecNorm, vecScale } from '../math/vectors';
import {
  addAxesSet,
  addLabeledSphere,
  addPolyline,
  addScalarSurface,
  addSolidVectorArrow,
  addThickCurve,
  addVectorFieldArrows,
  BOX_LIMIT,
} from './sceneHelpers';

export function buildCh4Scene(
  group: THREE.Group,
  state: Ch4State,
  viewer: ViewerSettings,
): void {
  const preset = CH4_PRESETS.find((p) => p.id === state.presetId) ?? CH4_PRESETS[0];
  const limit = BOX_LIMIT;
  addAxesSet(group, limit, viewer.darkMode, viewer.showGrid);

  const [tMin, tMax] = preset.tRange;
  const curvePts: Vec3Tuple[] = [];
  const samples = 120;
  for (let i = 0; i <= samples; i++) {
    const t = tMin + (i / samples) * (tMax - tMin);
    curvePts.push(preset.r(t));
  }

  if (state.tab === 'scalar_ribbon') {
    addThickCurve(group, curvePts, 0x38bdf8, 0.045);
    // Build extruded ribbon curtain from curve base up to f(x,y,z)
    const nRib = Math.max(8, Math.min(80, state.nRibbon));
    const positions: number[] = [];
    const colors: number[] = [];
    const topPts: Vec3Tuple[] = [];

    for (let i = 0; i < nRib; i++) {
      const t0 = tMin + (i / nRib) * (tMax - tMin);
      const t1 = tMin + ((i + 1) / nRib) * (tMax - tMin);
      const p0 = preset.r(t0);
      const p1 = preset.r(t1);
      const h0 = Math.max(0.05, preset.fScalar(p0[0], p0[1], p0[2]));
      const h1 = Math.max(0.05, preset.fScalar(p1[0], p1[1], p1[2]));
      const top0: Vec3Tuple = [p0[0], p0[1], p0[2] + h0];
      const top1: Vec3Tuple = [p1[0], p1[1], p1[2] + h1];
      if (i === 0) topPts.push(top0);
      topPts.push(top1);

      // Convert math (x,y,z) -> Three (y,z,x)
      const q = (v: Vec3Tuple) => [v[1], v[2], v[0]];
      const a = q(p0);
      const b = q(p1);
      const c = q(top1);
      const d = q(top0);
      positions.push(...a, ...b, ...c, ...a, ...c, ...d);
      const col = i % 2 === 0 ? [0.16, 0.72, 0.85] : [0.22, 0.55, 0.92];
      for (let k = 0; k < 6; k++) colors.push(col[0], col[1], col[2]);
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    group.add(
      new THREE.Mesh(
        geom,
        new THREE.MeshStandardMaterial({
          vertexColors: true,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.65,
          wireframe: viewer.wireframe,
        }),
      ),
    );
    addThickCurve(group, topPts, 0xfacc15, 0.032);
    return;
  }

  // Vector Field in xy-plane
  const xs = [-3, -2, -1, 0, 1, 2, 3];
  const ys = [-3, -2, -1, 0, 1, 2, 3];
  addVectorFieldArrows(group, preset.F, { xs, ys, zs: [0] }, state.fieldScale * 0.25, 0x38bdf8);

  if (state.tab === 'vector_work') {
    // Color curve segments by F . dr sign
    for (let i = 0; i < samples; i++) {
      const t0 = tMin + (i / samples) * (tMax - tMin);
      const t1 = tMin + ((i + 1) / samples) * (tMax - tMin);
      const p0 = preset.r(t0);
      const p1 = preset.r(t1);
      const midT = 0.5 * (t0 + t1);
      const pm = preset.r(midT);
      const dr = numericalCurveDeriv(preset.r, midT);
      const workRate = vecDot(preset.F(pm[0], pm[1], pm[2]), dr);
      const segColor = workRate >= 0 ? 0x22c55e : 0xef4444;
      addThickCurve(group, [p0, p1], segColor, 0.045);
    }

    // Animated particle
    const tCur = tMin + state.tProgress * (tMax - tMin);
    const pCur = preset.r(tCur);
    const drCur = numericalCurveDeriv(preset.r, tCur);
    const fCur = preset.F(pCur[0], pCur[1], pCur[2]);
    const drNorm = vecNorm(drCur) || 1;
    const fNorm = vecNorm(fCur) || 1;
    addLabeledSphere(group, pCur, 0xfacc15, 0.12, 'P');
    addSolidVectorArrow(group, pCur, [pCur[0] + (drCur[0] / drNorm) * 1.1, pCur[1] + (drCur[1] / drNorm) * 1.1, pCur[2]], 0x22c55e, 0.04, 0.11, 0.25);
    addSolidVectorArrow(group, pCur, [pCur[0] + (fCur[0] / fNorm) * 1.1, pCur[1] + (fCur[1] / fNorm) * 1.1, pCur[2]], 0xf97316, 0.04, 0.11, 0.25);
    return;
  }

  if (state.tab === 'path_indep') {
    addThickCurve(group, curvePts, 0x22c55e, 0.048);
    if (state.comparePaths && preset.rAlt) {
      const altPts: Vec3Tuple[] = [];
      for (let i = 0; i <= samples; i++) {
        const t = tMin + (i / samples) * (tMax - tMin);
        altPts.push(preset.rAlt(t));
      }
      addThickCurve(group, altPts, 0xf97316, 0.048);
    }
    if (state.showPotentialSurface && preset.phi) {
      addScalarSurface(group, preset.phi, 2.8, limit, {
        wireframe: viewer.wireframe,
        transparent: true,
        colorScheme: 'indigo',
      });
    }
    if (preset.id === 'ex4_13_hole') {
      addLabeledSphere(group, [0, 0, 0], 0xef4444, 0.16, 'Hole (0,0)');
    }
    addLabeledSphere(group, curvePts[0], 0x38bdf8, 0.11, 'A');
    addLabeledSphere(group, curvePts[curvePts.length - 1], 0xa855f7, 0.11, 'B');
    return;
  }

  // greens_thm
  addThickCurve(group, curvePts, 0x22c55e, 0.05);
  // Add direction arrowheads along boundary C
  for (const frac of [0.15, 0.45, 0.75]) {
    const t = tMin + frac * (tMax - tMin);
    const p = preset.r(t);
    const dr = numericalCurveDeriv(preset.r, t);
    const len = vecNorm(dr) || 1;
    const tip = vecScale(dr, 0.55 / len);
    addSolidVectorArrow(group, p, [p[0] + tip[0], p[1] + tip[1], p[2]], 0x22c55e, 0.03, 0.1, 0.24);
  }

  if (preset.isAnnulus && preset.rAlt) {
    const innerPts: Vec3Tuple[] = [];
    for (let i = 0; i <= samples; i++) {
      const t = tMin + (i / samples) * (tMax - tMin);
      innerPts.push(preset.rAlt(t));
    }
    addThickCurve(group, innerPts, 0xf97316, 0.045);
    addLabeledSphere(group, [0, 0, 0], 0xef4444, 0.15, 'Hole');
  }
  addPolyline(group, [[0, 0, 0]], 0x000000);
}
