import * as THREE from 'three';
import type { Ch1State, Vec3Tuple } from '../types';
import { BOX_LIMIT } from '../math/coords';
import {
  pointToLineDistance,
  pointToPlaneDistance,
  skewLineDistance,
  vecAdd,
  vecCross,
  vecNorm,
  vecProj,
  vecScale,
  vecSub,
  vecUnit,
} from '../math/vectors';
import {
  addAxesSet,
  addClippedLine3D,
  addCoordinateBox,
  addLabeledSphere,
  addParallelepiped,
  addParallelogram,
  addPlanePatch,
  addPolyline,
  addSolidVectorArrow,
} from './sceneHelpers';

export function getCh1Extent(state: Ch1State): number {
  const maxAbs = (...vecs: Vec3Tuple[]) => {
    let m = 0;
    for (const v of vecs) m = Math.max(m, Math.abs(v[0]), Math.abs(v[1]), Math.abs(v[2]));
    return m;
  };
  let needed = BOX_LIMIT;
  if (state.tab === 'coords_vec') {
    needed = Math.max(needed, maxAbs(state.p1, state.p2) + 1);
  } else if (state.tab === 'dot_cosine_proj') {
    needed = Math.max(needed, maxAbs(state.u, state.v, state.w) + 1);
  } else if (state.tab === 'cross_triple') {
    const c = vecCross(state.u, state.v);
    needed = Math.max(needed, maxAbs(state.u, state.v, state.w, c) + 1);
  } else {
    needed = Math.max(needed, maxAbs(state.lineP0, state.line2P0, state.planePoint, state.testPoint) + 1.5);
  }
  return Math.max(BOX_LIMIT, Math.ceil(needed));
}

export function buildCh1Scene(
  group: THREE.Group,
  state: Ch1State,
  darkMode: boolean,
  showGrid: boolean,
): void {
  const limit = getCh1Extent(state);
  addAxesSet(group, limit, darkMode, showGrid);

  if (state.tab === 'coords_vec') {
    addLabeledSphere(group, state.p1, 0x38bdf8, 0.12, 'P1');
    addLabeledSphere(group, state.p2, 0xf97316, 0.12, 'P2');
    addSolidVectorArrow(group, state.p1, state.p2, 0x22c55e, 0.05, 0.14, 0.34);
    if (state.showOctantBox) {
      addCoordinateBox(group, state.p1, 0x38bdf8);
      addCoordinateBox(group, state.p2, 0xf97316);
    }
    if (state.showUnitVectors) {
      const diff = vecSub(state.p2, state.p1);
      const uHat = vecUnit(diff);
      if (uHat) {
        addSolidVectorArrow(group, [0, 0, 0], uHat, 0xfacc15, 0.04, 0.11, 0.25);
      }
    }
    return;
  }

  if (state.tab === 'dot_cosine_proj') {
    addSolidVectorArrow(group, [0, 0, 0], state.u, 0x38bdf8, 0.05, 0.13, 0.32);
    addSolidVectorArrow(group, [0, 0, 0], state.v, 0xf97316, 0.05, 0.13, 0.32);
    addLabeledSphere(group, state.u, 0x38bdf8, 0.09, 'u');
    addLabeledSphere(group, state.v, 0xf97316, 0.09, 'v');

    if (state.presetId === 'ex1_5') {
      addSolidVectorArrow(group, [0, 0, 0], state.w, 0xa855f7, 0.05, 0.13, 0.32);
      addLabeledSphere(group, state.w, 0xa855f7, 0.09, 'C');
    }

    if (state.showProjection) {
      const proj = vecProj(state.u, state.v);
      if (proj) {
        addSolidVectorArrow(group, [0, 0, 0], proj, 0x22c55e, 0.055, 0.14, 0.34);
        addLabeledSphere(group, proj, 0x22c55e, 0.085, 'Proj');
        addPolyline(group, [state.u, proj], 0xfacc15, 0.9, true);
        if (vecNorm(proj) > vecNorm(state.v)) {
          addPolyline(group, [[0, 0, 0], proj], 0xf97316, 0.4, true);
        }
      }
    }
    return;
  }

  if (state.tab === 'cross_triple') {
    const cross = vecCross(state.u, state.v);
    addSolidVectorArrow(group, [0, 0, 0], state.u, 0x38bdf8, 0.05, 0.13, 0.32);
    addSolidVectorArrow(group, [0, 0, 0], state.v, 0xf97316, 0.05, 0.13, 0.32);
    addSolidVectorArrow(group, [0, 0, 0], cross, 0x22c55e, 0.05, 0.14, 0.34);
    addLabeledSphere(group, state.u, 0x38bdf8, 0.08, 'u');
    addLabeledSphere(group, state.v, 0xf97316, 0.08, 'v');
    addLabeledSphere(group, cross, 0x22c55e, 0.09, 'u×v');

    if (state.showParallelogram) {
      addParallelogram(group, [0, 0, 0], state.u, state.v, 0x38bdf8, 0.3);
    }
    if (state.showParallelepiped) {
      addSolidVectorArrow(group, [0, 0, 0], state.w, 0xa855f7, 0.05, 0.13, 0.32);
      addLabeledSphere(group, state.w, 0xa855f7, 0.08, 'w');
      addParallelepiped(group, state.u, state.v, state.w, 0xa855f7, 0.2);
    }
    return;
  }

  // lines_planes
  if (state.showSecondLine) {
    addClippedLine3D(group, state.lineP0, state.lineDir, limit, 0x38bdf8);
    addClippedLine3D(group, state.line2P0, state.line2Dir, limit, 0xf97316);
    addLabeledSphere(group, state.lineP0, 0x38bdf8, 0.1, 'P1');
    addLabeledSphere(group, state.line2P0, 0xf97316, 0.1, 'P2');
    const ptOnLine = vecAdd(state.lineP0, vecScale(state.lineDir, state.lineT));
    addLabeledSphere(group, ptOnLine, 0x22c55e, 0.11, 'r(t)');

    const skew = skewLineDistance(state.lineP0, state.lineDir, state.line2P0, state.line2Dir);
    addPolyline(group, [skew.q1, skew.q2], 0xfacc15, 0.95, true);
    addLabeledSphere(group, skew.q1, 0xfacc15, 0.08);
    addLabeledSphere(group, skew.q2, 0xfacc15, 0.08);
  } else {
    // Plane + Normal + Test Point Distance (or Hyperplane)
    const planeColor = state.showHyperplaneMode ? 0xa855f7 : 0x38bdf8;
    addPlanePatch(group, state.planePoint, state.planeNormal, limit * 0.72, planeColor, 0.35);
    const nHat = vecUnit(state.planeNormal) ?? [0, 0, 1];
    addSolidVectorArrow(
      group,
      state.planePoint,
      vecAdd(state.planePoint, vecScale(nHat, 1.8)),
      0x22c55e,
      0.045,
      0.12,
      0.3,
    );
    addLabeledSphere(group, state.planePoint, 0x22c55e, 0.1, 'P0');
    addLabeledSphere(group, state.testPoint, 0xf97316, 0.12, 'Q');

    const { footPoint } = pointToPlaneDistance(state.testPoint, state.planePoint, state.planeNormal);
    addPolyline(group, [state.testPoint, footPoint], 0xfacc15, 0.95, true);
    addLabeledSphere(group, footPoint, 0xfacc15, 0.085);

    if (!state.showHyperplaneMode && vecNorm(state.lineDir) > 1e-4) {
      const { closestPoint } = pointToLineDistance(state.testPoint, state.lineP0, state.lineDir);
      void closestPoint;
    }
  }
}
