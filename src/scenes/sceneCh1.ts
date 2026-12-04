import * as THREE from 'three';
import type { Ch1State, Vec3Tuple } from '../types';
import { BOX_LIMIT, mathVecToThree } from '../math/coords';
import {
  fmtNum,
  fmtPoint,
  pointToPlaneDistance,
  skewLineDistance,
  vecAdd,
  vecAngleDeg,
  vecCross,
  vecNorm,
  vecProj,
  vecScale,
  vecSub,
  vecUnit,
} from '../math/vectors';
import {
  addAngleSector,
  addAxesSet,
  addClippedLine3D,
  addCoordinateBox,
  addLabeledSphere,
  addParallelepiped,
  addParallelogram,
  addPlanePatch,
  addPolyline,
  addQuadPatch,
  addSolidVectorArrow,
  addThickCurve,
  addTriangle,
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
  } else if (state.tab === 'arithmetic') {
    const res =
      state.arithmeticOp === 'add'
        ? vecAdd(state.u, state.v)
        : state.arithmeticOp === 'sub'
          ? vecSub(state.u, state.v)
          : vecScale(state.u, state.scalarK);
    needed = Math.max(needed, maxAbs(state.u, state.v, res) + 1);
  } else if (state.tab === 'dot_cosine_proj') {
    needed = Math.max(needed, maxAbs(state.u, state.v, state.w) + 1);
  } else if (state.tab === 'cross_triple') {
    const c = vecCross(state.u, state.v);
    needed = Math.max(needed, maxAbs(state.u, state.v, state.w, c) + 1);
  } else {
    needed = Math.max(
      needed,
      maxAbs(state.lineP0, state.lineP2, state.line2P0, state.planePoint, state.testPoint) + 1.5,
    );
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
    if (state.coordSubMode === 'single_point') {
      const PL = limit - 0.5;
      if (state.showCoordPlanes) {
        addQuadPatch(group, [[-PL, -PL, 0], [PL, -PL, 0], [PL, PL, 0], [-PL, PL, 0]], 0x22c55e, 0.14, 0.45);
        addQuadPatch(group, [[-PL, 0, -PL], [PL, 0, -PL], [PL, 0, PL], [-PL, 0, PL]], 0x0ea5e9, 0.14, 0.45);
        addQuadPatch(group, [[0, -PL, -PL], [0, PL, -PL], [0, PL, PL], [0, -PL, PL]], 0xf97316, 0.14, 0.45);
      }

      const [x, y, z] = state.p2;
      if (state.highlightOctant && Math.abs(x) > 1e-4 && Math.abs(y) > 1e-4 && Math.abs(z) > 1e-4) {
        const sx = x > 0 ? PL : -PL;
        const sy = y > 0 ? PL : -PL;
        const sz = z > 0 ? PL : -PL;
        const octMesh = new THREE.Mesh(
          new THREE.BoxGeometry(Math.abs(sy), Math.abs(sz), Math.abs(sx)),
          new THREE.MeshBasicMaterial({
            color: 0x6366f1,
            transparent: true,
            opacity: 0.09,
            depthWrite: false,
          }),
        );
        octMesh.position.copy(mathVecToThree([sx / 2, sy / 2, sz / 2]));
        group.add(octMesh);
      }

      const pX: Vec3Tuple = [x, 0, 0];
      const pXY: Vec3Tuple = [x, y, 0];
      if (state.plotStep >= 1) {
        if (Math.abs(x) > 1e-4) addThickCurve(group, [[0, 0, 0], pX], 0xef4444, 0.055);
        addLabeledSphere(group, pX, 0xef4444, state.plotStep === 1 ? 0.14 : 0.095, state.plotStep === 1 ? `(${fmtNum(x)},0,0)` : undefined);
      }
      if (state.plotStep >= 2) {
        if (Math.abs(y) > 1e-4) addThickCurve(group, [pX, pXY], 0x10b981, 0.055);
        addLabeledSphere(group, pXY, 0x10b981, state.plotStep === 2 ? 0.14 : 0.095, state.plotStep === 2 ? `(${fmtNum(x)},${fmtNum(y)},0)` : undefined);
      }
      if (state.plotStep >= 3) {
        if (Math.abs(z) > 1e-4) addThickCurve(group, [pXY, state.p2], 0x3b82f6, 0.055);
        addLabeledSphere(group, state.p2, 0xf59e0b, 0.16, `P${fmtPoint(state.p2)}`);
        if (state.showOctantBox) addCoordinateBox(group, state.p2, 0x64748b);
        if (state.showPlaneProjections) {
          addLabeledSphere(group, [x, y, 0], 0x10b981, 0.09, 'xy');
          addLabeledSphere(group, [x, 0, z], 0xec4899, 0.09, 'xz');
          addLabeledSphere(group, [0, y, z], 0x6366f1, 0.09, 'yz');
        }
      }
      return;
    }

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

  if (state.tab === 'arithmetic') {
    addSolidVectorArrow(group, [0, 0, 0], state.u, 0x38bdf8, 0.05, 0.13, 0.32);
    addLabeledSphere(group, state.u, 0x38bdf8, 0.085, 'u');

    if (state.arithmeticOp === 'scale') {
      const ku = vecScale(state.u, state.scalarK);
      addSolidVectorArrow(group, [0, 0, 0], ku, 0x22c55e, 0.055, 0.14, 0.34, 0.9);
      addLabeledSphere(group, ku, 0x22c55e, 0.095, `${fmtNum(state.scalarK)}u`);
      return;
    }

    const vEffective = state.arithmeticOp === 'add' ? state.v : vecScale(state.v, -1);
    const tail: Vec3Tuple = vecScale(state.u, state.slideProgress);
    const tip = vecAdd(tail, vEffective);
    const result = vecAdd(state.u, vEffective);

    addSolidVectorArrow(group, [0, 0, 0], state.v, 0xf97316, 0.04, 0.11, 0.26, 0.45);
    addLabeledSphere(group, state.v, 0xf97316, 0.08, 'v');

    // Sliding vector v (or -v) from origin toward head of u
    addSolidVectorArrow(group, tail, tip, 0xa855f7, 0.048, 0.13, 0.3);
    addSolidVectorArrow(group, [0, 0, 0], result, 0x22c55e, 0.055, 0.14, 0.34);
    addLabeledSphere(
      group,
      result,
      0x22c55e,
      0.095,
      state.arithmeticOp === 'add' ? 'u+v' : 'u-v',
    );
    if (state.showArithParallelogram) {
      addParallelogram(group, [0, 0, 0], state.u, vEffective, 0x38bdf8, 0.22);
    }
    return;
  }

  if (state.tab === 'dot_cosine_proj') {
    addSolidVectorArrow(group, [0, 0, 0], state.u, 0x38bdf8, 0.05, 0.13, 0.32);
    addLabeledSphere(group, state.u, 0x38bdf8, 0.09, 'u');

    if (state.dotSubMode === 'dir_angles') {
      const alpha = vecAngleDeg(state.u, [1, 0, 0]) ?? 0;
      const beta = vecAngleDeg(state.u, [0, 1, 0]) ?? 0;
      const gamma = vecAngleDeg(state.u, [0, 0, 1]) ?? 0;
      addAngleSector(group, [0, 0, 0], state.u, [3, 0, 0], 1.2, 0xef4444, `α=${fmtNum(alpha, 0)}°`, '#ef4444');
      addAngleSector(group, [0, 0, 0], state.u, [0, 3, 0], 1.4, 0x22c55e, `β=${fmtNum(beta, 0)}°`, '#22c55e');
      addAngleSector(group, [0, 0, 0], state.u, [0, 0, 3], 1.6, 0x3b82f6, `γ=${fmtNum(gamma, 0)}°`, '#3b82f6');
      return;
    }

    addSolidVectorArrow(group, [0, 0, 0], state.v, 0xf97316, 0.05, 0.13, 0.32);
    addLabeledSphere(group, state.v, 0xf97316, 0.09, 'v');

    if (state.presetId === 'ex1_5') {
      addSolidVectorArrow(group, [0, 0, 0], state.w, 0xa855f7, 0.05, 0.13, 0.32);
      addLabeledSphere(group, state.w, 0xa855f7, 0.09, 'C');
    }

    if (state.showAngleArc) {
      const deg = vecAngleDeg(state.u, state.v) ?? 0;
      addAngleSector(group, [0, 0, 0], state.u, state.v, 1.35, 0xfacc15, `θ=${fmtNum(deg, 1)}°`);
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
    const first = state.reverseCrossOrder ? state.v : state.u;
    const second = state.reverseCrossOrder ? state.u : state.v;
    const cross = vecCross(first, second);
    addSolidVectorArrow(group, [0, 0, 0], state.u, 0x38bdf8, 0.05, 0.13, 0.32);
    addSolidVectorArrow(group, [0, 0, 0], state.v, 0xf97316, 0.05, 0.13, 0.32);
    addSolidVectorArrow(group, [0, 0, 0], cross, 0x22c55e, 0.05, 0.14, 0.34);
    addLabeledSphere(group, state.u, 0x38bdf8, 0.08, 'u');
    addLabeledSphere(group, state.v, 0xf97316, 0.08, 'v');
    addLabeledSphere(group, cross, 0x22c55e, 0.09, state.reverseCrossOrder ? 'v×u' : 'u×v');

    if (state.showTriangleArea) {
      addTriangle(group, [0, 0, 0], state.u, state.v, 0xfacc15, 0.34);
    } else if (state.showParallelogram) {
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
    const effDir =
      state.lineInputMode === 'two_points' ? vecSub(state.lineP2, state.lineP0) : state.lineDir;
    addClippedLine3D(group, state.lineP0, effDir, limit, 0x38bdf8);
    addClippedLine3D(group, state.line2P0, state.line2Dir, limit, 0xf97316);
    addLabeledSphere(group, state.lineP0, 0x38bdf8, 0.1, 'P0');
    if (state.lineInputMode === 'two_points') {
      addLabeledSphere(group, state.lineP2, 0x38bdf8, 0.1, 'P2');
    }
    addLabeledSphere(group, state.line2P0, 0xf97316, 0.1, 'Q0');

    const ptOnLine = vecAdd(state.lineP0, vecScale(effDir, state.lineT));
    addLabeledSphere(group, ptOnLine, 0x22c55e, 0.11, 'r(t)');

    if (state.showPositionVectors) {
      addSolidVectorArrow(group, [0, 0, 0], state.lineP0, 0x94a3b8, 0.03, 0.09, 0.22, 0.7);
      addSolidVectorArrow(group, [0, 0, 0], ptOnLine, 0x22c55e, 0.035, 0.1, 0.24, 0.85);
    }

    const skew = skewLineDistance(state.lineP0, effDir, state.line2P0, state.line2Dir);
    addPolyline(group, [skew.q1, skew.q2], 0xfacc15, 0.95, true);
    addLabeledSphere(group, skew.q1, 0xfacc15, 0.08);
    addLabeledSphere(group, skew.q2, 0xfacc15, 0.08);
  } else {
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
  }
}
