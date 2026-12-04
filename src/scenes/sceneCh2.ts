import * as THREE from 'three';
import type { Ch2State, Vec3Tuple, ViewerSettings } from '../types';
import { computeFrenetTNB, polygonalArcLength } from '../math/calculus';
import { CH2_PRESETS } from '../math/presets';
import { vecAdd, vecScale } from '../math/vectors';
import {
  addAxesSet,
  addCircleRing3D,
  addLabeledSphere,
  addParametricSurfaceMesh,
  addPolyline,
  addSolidVectorArrow,
  addThickCurve,
  BOX_LIMIT,
} from './sceneHelpers';

export function buildCh2Scene(
  group: THREE.Group,
  state: Ch2State,
  viewer: ViewerSettings,
): void {
  const preset = CH2_PRESETS.find((p) => p.id === state.presetId) ?? CH2_PRESETS[0];
  const rFn = preset.r(state.paramA, state.paramB);
  const [tMin, tMax] = preset.tRange;

  const curvePts: Vec3Tuple[] = [];
  const samples = 160;
  let maxCoord = BOX_LIMIT;
  for (let i = 0; i <= samples; i++) {
    const t = tMin + (i / samples) * (tMax - tMin);
    const pt = rFn(t);
    curvePts.push(pt);
    maxCoord = Math.max(maxCoord, Math.abs(pt[0]) + 1, Math.abs(pt[1]) + 1, Math.abs(pt[2]) + 1);
  }
  const limit = Math.min(9, Math.ceil(maxCoord));
  addAxesSet(group, limit, viewer.darkMode, viewer.showGrid);

  // Intersection surfaces for Ex 2.2 (Cylinder + Plane)
  if (state.tab === 'space_curves' && preset.hasIntersectionSurfaces && state.showIntersectionSurfaces) {
    // Cylinder x^2 + y^2 = a^2
    addParametricSurfaceMesh(
      group,
      (u, v) => [state.paramA * Math.cos(v), state.paramA * Math.sin(v), u],
      [-0.5, state.paramB + state.paramA + 0.5],
      [0, 2 * Math.PI],
      {
        nu: 12,
        nv: 32,
        wireframe: viewer.wireframe,
        transparent: true,
        colorFn: () => [0.22, 0.52, 0.88],
      },
    );
    // Plane y + z = b
    addParametricSurfaceMesh(
      group,
      (x, y) => [x, y, state.paramB - y],
      [-state.paramA - 0.8, state.paramA + 0.8],
      [-state.paramA - 0.8, state.paramA + 0.8],
      {
        nu: 10,
        nv: 10,
        wireframe: viewer.wireframe,
        transparent: true,
        colorFn: () => [0.92, 0.55, 0.22],
      },
    );
  }

  // Main curve
  addThickCurve(group, curvePts, 0x38bdf8, 0.045, state.tab === 'arc_length' ? 0.45 : 0.95);

  const clampedT = Math.max(tMin, Math.min(tMax, state.t));
  const frenet = computeFrenetTNB(rFn, clampedT);

  if (state.tab === 'space_curves') {
    addLabeledSphere(group, frenet.pos, 0xfacc15, 0.13, 'r(t)');
    addSolidVectorArrow(group, [0, 0, 0], frenet.pos, 0x22c55e, 0.035, 0.1, 0.24, 0.85);
    return;
  }

  if (state.tab === 'deriv_motion') {
    const pT = frenet.pos;
    const tNext = Math.min(tMax, clampedT + state.h);
    const pH = rFn(tNext);
    addLabeledSphere(group, pT, 0xfacc15, 0.12, 'r(t)');
    addLabeledSphere(group, pH, 0xf97316, 0.1, 'r(t+h)');
    // Secant chord r(t+h) - r(t)
    addSolidVectorArrow(group, pT, pH, 0xf97316, 0.035, 0.1, 0.22);

    // Scaled secant (r(t+h) - r(t)) / h
    if (state.showSecantScaled && state.h > 1e-4) {
      const secScaled = vecScale([pH[0] - pT[0], pH[1] - pT[1], pH[2] - pT[2]], 1 / state.h);
      addSolidVectorArrow(group, pT, vecAdd(pT, secScaled), 0xa855f7, 0.032, 0.095, 0.22);
    }

    // Velocity r'(t) and Acceleration r''(t)
    addSolidVectorArrow(group, pT, vecAdd(pT, frenet.vel), 0x22c55e, 0.045, 0.12, 0.28);
    addSolidVectorArrow(group, pT, vecAdd(pT, vecScale(frenet.acc, 0.65)), 0xef4444, 0.035, 0.1, 0.24);
    return;
  }

  if (state.tab === 'arc_length') {
    const { points } = polygonalArcLength(rFn, tMin, tMax, state.nSegments);
    addPolyline(group, points, 0xf97316, 0.98);
    for (let i = 0; i < points.length; i++) {
      addLabeledSphere(group, points[i], 0xfacc15, 0.075);
    }
    return;
  }

  // tnb_curvature
  addLabeledSphere(group, frenet.pos, 0xf8fafc, 0.11, 'P');
  if (state.showFrenetFrame) {
    addSolidVectorArrow(group, frenet.pos, vecAdd(frenet.pos, vecScale(frenet.T, 1.4)), 0x22c55e, 0.04, 0.11, 0.25);
    addSolidVectorArrow(group, frenet.pos, vecAdd(frenet.pos, vecScale(frenet.N, 1.4)), 0xef4444, 0.04, 0.11, 0.25);
    addSolidVectorArrow(group, frenet.pos, vecAdd(frenet.pos, vecScale(frenet.B, 1.4)), 0x3b82f6, 0.04, 0.11, 0.25);
  }
  if (state.showOsculatingCircle && Number.isFinite(frenet.rho) && frenet.rho < 15) {
    const center = vecAdd(frenet.pos, vecScale(frenet.N, frenet.rho));
    addLabeledSphere(group, center, 0xa855f7, 0.09, 'C');
    addPolyline(group, [frenet.pos, center], 0xa855f7, 0.7, true);
    addCircleRing3D(group, center, frenet.T, frenet.N, frenet.rho, 0xa855f7, 64);
  }
}
