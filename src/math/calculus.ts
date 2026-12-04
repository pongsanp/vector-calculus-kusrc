import type { Vec3Tuple } from '../types';
import { vecCross, vecDot, vecNorm, vecScale, vecSub } from './vectors';

export type Curve3DFn = (t: number) => Vec3Tuple;
export type Scalar2DFn = (x: number, y: number) => number;
export type Scalar3DFn = (x: number, y: number, z: number) => number;
export type Vector2DFn = (x: number, y: number) => [number, number];
export type Vector3DFn = (x: number, y: number, z: number) => Vec3Tuple;
export type ParamSurfaceFn = (u: number, v: number) => Vec3Tuple;

export function numericalCurveDeriv(r: Curve3DFn, t: number, eps = 1e-4): Vec3Tuple {
  const rp = r(t + eps);
  const rm = r(t - eps);
  return [(rp[0] - rm[0]) / (2 * eps), (rp[1] - rm[1]) / (2 * eps), (rp[2] - rm[2]) / (2 * eps)];
}

export function numericalCurveSecondDeriv(r: Curve3DFn, t: number, eps = 1e-3): Vec3Tuple {
  const rp = r(t + eps);
  const r0 = r(t);
  const rm = r(t - eps);
  return [
    (rp[0] - 2 * r0[0] + rm[0]) / (eps * eps),
    (rp[1] - 2 * r0[1] + rm[1]) / (eps * eps),
    (rp[2] - 2 * r0[2] + rm[2]) / (eps * eps),
  ];
}

export function computeFrenetTNB(
  r: Curve3DFn,
  t: number,
): {
  pos: Vec3Tuple;
  vel: Vec3Tuple;
  acc: Vec3Tuple;
  speed: number;
  T: Vec3Tuple;
  N: Vec3Tuple;
  B: Vec3Tuple;
  kappa: number;
  rho: number;
} {
  const pos = r(t);
  const vel = numericalCurveDeriv(r, t);
  const acc = numericalCurveSecondDeriv(r, t);
  const speed = vecNorm(vel);
  const T: Vec3Tuple = speed > 1e-7 ? vecScale(vel, 1 / speed) : [1, 0, 0];

  const cross = vecCross(vel, acc);
  const crossNorm = vecNorm(cross);
  const kappa = speed > 1e-6 ? crossNorm / Math.pow(speed, 3) : 0;
  const rho = kappa > 1e-6 ? 1 / kappa : Infinity;

  let B: Vec3Tuple = [0, 0, 1];
  let N: Vec3Tuple = [0, 1, 0];
  if (crossNorm > 1e-7) {
    B = vecScale(cross, 1 / crossNorm);
    N = vecCross(B, T);
    const nLen = vecNorm(N);
    if (nLen > 1e-7) N = vecScale(N, 1 / nLen);
  } else {
    // Fallback perpendicular normal when curvature ~ 0
    const ref: Vec3Tuple = Math.abs(T[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const tmp = vecCross(ref, T);
    const len = vecNorm(tmp) || 1;
    N = vecScale(tmp, 1 / len);
    B = vecCross(T, N);
  }

  return { pos, vel, acc, speed, T, N, B, kappa, rho };
}

export function polygonalArcLength(
  r: Curve3DFn,
  a: number,
  b: number,
  n: number,
): { approx: number; points: Vec3Tuple[] } {
  const steps = Math.max(1, Math.round(n));
  const points: Vec3Tuple[] = [];
  let sum = 0;
  for (let i = 0; i <= steps; i++) {
    const t = a + ((b - a) * i) / steps;
    const p = r(t);
    points.push(p);
    if (i > 0) {
      sum += vecNorm(vecSub(p, points[i - 1]));
    }
  }
  return { approx: sum, points };
}

export function simpson1D(fn: (t: number) => number, a: number, b: number, n = 120): number {
  const evenN = Math.max(2, n % 2 === 0 ? n : n + 1);
  const h = (b - a) / evenN;
  let sum = fn(a) + fn(b);
  for (let i = 1; i < evenN; i++) {
    sum += (i % 2 === 0 ? 2 : 4) * fn(a + i * h);
  }
  return (sum * h) / 3;
}

export function numericalGrad2D(f: Scalar2DFn, x: number, y: number, eps = 1e-4): [number, number] {
  const fx = (f(x + eps, y) - f(x - eps, y)) / (2 * eps);
  const fy = (f(x, y + eps) - f(x, y - eps)) / (2 * eps);
  return [fx, fy];
}

export function numericalGrad3D(f: Scalar3DFn, x: number, y: number, z: number, eps = 1e-4): Vec3Tuple {
  return [
    (f(x + eps, y, z) - f(x - eps, y, z)) / (2 * eps),
    (f(x, y + eps, z) - f(x, y - eps, z)) / (2 * eps),
    (f(x, y, z + eps) - f(x, y, z - eps)) / (2 * eps),
  ];
}

export function numericalHessian2D(
  f: Scalar2DFn,
  x: number,
  y: number,
  eps = 1e-3,
): { fxx: number; fxy: number; fyy: number; det: number } {
  const f0 = f(x, y);
  const fxx = (f(x + eps, y) - 2 * f0 + f(x - eps, y)) / (eps * eps);
  const fyy = (f(x, y + eps) - 2 * f0 + f(x, y - eps)) / (eps * eps);
  const fxy =
    (f(x + eps, y + eps) - f(x + eps, y - eps) - f(x - eps, y + eps) + f(x - eps, y - eps)) /
    (4 * eps * eps);
  return { fxx, fxy, fyy, det: fxx * fyy - fxy * fxy };
}

export function numericalJacobian2D(
  F: Vector2DFn,
  x: number,
  y: number,
  eps = 1e-4,
): { a: number; b: number; c: number; d: number; det: number } {
  const px = F(x + eps, y);
  const mx = F(x - eps, y);
  const py = F(x, y + eps);
  const my = F(x, y - eps);
  const a = (px[0] - mx[0]) / (2 * eps);
  const c = (px[1] - mx[1]) / (2 * eps);
  const b = (py[0] - my[0]) / (2 * eps);
  const d = (py[1] - my[1]) / (2 * eps);
  return { a, b, c, d, det: a * d - b * c };
}

export function numericalCurl3D(F: Vector3DFn, x: number, y: number, z: number, eps = 1e-4): Vec3Tuple {
  const py = F(x, y + eps, z);
  const my = F(x, y - eps, z);
  const pz = F(x, y, z + eps);
  const mz = F(x, y, z - eps);
  const px = F(x + eps, y, z);
  const mx = F(x - eps, y, z);
  const dRdy = (py[2] - my[2]) / (2 * eps);
  const dQdz = (pz[1] - mz[1]) / (2 * eps);
  const dPdz = (pz[0] - mz[0]) / (2 * eps);
  const dRdx = (px[2] - mx[2]) / (2 * eps);
  const dQdx = (px[1] - mx[1]) / (2 * eps);
  const dPdy = (py[0] - my[0]) / (2 * eps);
  return [dRdy - dQdz, dPdz - dRdx, dQdx - dPdy];
}

export function numericalDiv3D(F: Vector3DFn, x: number, y: number, z: number, eps = 1e-4): number {
  const px = F(x + eps, y, z);
  const mx = F(x - eps, y, z);
  const py = F(x, y + eps, z);
  const my = F(x, y - eps, z);
  const pz = F(x, y, z + eps);
  const mz = F(x, y, z - eps);
  return (
    (px[0] - mx[0]) / (2 * eps) +
    (py[1] - my[1]) / (2 * eps) +
    (pz[2] - mz[2]) / (2 * eps)
  );
}

export function numericalScalarCurl2D(F: Vector2DFn, x: number, y: number, eps = 1e-4): number {
  const px = F(x + eps, y);
  const mx = F(x - eps, y);
  const py = F(x, y + eps);
  const my = F(x, y - eps);
  return (px[1] - mx[1]) / (2 * eps) - (py[0] - my[0]) / (2 * eps);
}

export function integrateScalarLine(
  f: Scalar3DFn,
  r: Curve3DFn,
  a: number,
  b: number,
  n = 120,
): number {
  return simpson1D(
    (t) => {
      const p = r(t);
      const dr = numericalCurveDeriv(r, t);
      return f(p[0], p[1], p[2]) * vecNorm(dr);
    },
    a,
    b,
    n,
  );
}

export function integrateVectorLine(
  F: Vector3DFn,
  r: Curve3DFn,
  a: number,
  b: number,
  n = 120,
): number {
  return simpson1D(
    (t) => {
      const p = r(t);
      const dr = numericalCurveDeriv(r, t);
      return vecDot(F(p[0], p[1], p[2]), dr);
    },
    a,
    b,
    n,
  );
}

export function surfacePartials(
  r: ParamSurfaceFn,
  u: number,
  v: number,
  eps = 1e-4,
): { ru: Vec3Tuple; rv: Vec3Tuple; cross: Vec3Tuple; areaElement: number; unitNormal: Vec3Tuple } {
  const up = r(u + eps, v);
  const um = r(u - eps, v);
  const vp = r(u, v + eps);
  const vm = r(u, v - eps);
  const ru: Vec3Tuple = [(up[0] - um[0]) / (2 * eps), (up[1] - um[1]) / (2 * eps), (up[2] - um[2]) / (2 * eps)];
  const rv: Vec3Tuple = [(vp[0] - vm[0]) / (2 * eps), (vp[1] - vm[1]) / (2 * eps), (vp[2] - vm[2]) / (2 * eps)];
  const cross = vecCross(ru, rv);
  const areaElement = vecNorm(cross);
  const unitNormal: Vec3Tuple = areaElement > 1e-8 ? vecScale(cross, 1 / areaElement) : [0, 0, 1];
  return { ru, rv, cross, areaElement, unitNormal };
}

export function integrateSurfaceFlux(
  F: Vector3DFn,
  r: ParamSurfaceFn,
  uRange: [number, number],
  vRange: [number, number],
  sign: 1 | -1 = 1,
  nu = 28,
  nv = 28,
): number {
  const du = (uRange[1] - uRange[0]) / nu;
  const dv = (vRange[1] - vRange[0]) / nv;
  let sum = 0;
  for (let i = 0; i < nu; i++) {
    const u = uRange[0] + (i + 0.5) * du;
    for (let j = 0; j < nv; j++) {
      const v = vRange[0] + (j + 0.5) * dv;
      const p = r(u, v);
      const { cross } = surfacePartials(r, u, v);
      const fVal = F(p[0], p[1], p[2]);
      sum += sign * vecDot(fVal, cross) * du * dv;
    }
  }
  return sum;
}

export function integrateSurfaceScalar(
  H: Scalar3DFn,
  r: ParamSurfaceFn,
  uRange: [number, number],
  vRange: [number, number],
  nu = 28,
  nv = 28,
): number {
  const du = (uRange[1] - uRange[0]) / nu;
  const dv = (vRange[1] - vRange[0]) / nv;
  let sum = 0;
  for (let i = 0; i < nu; i++) {
    const u = uRange[0] + (i + 0.5) * du;
    for (let j = 0; j < nv; j++) {
      const v = vRange[0] + (j + 0.5) * dv;
      const p = r(u, v);
      const { areaElement } = surfacePartials(r, u, v);
      sum += H(p[0], p[1], p[2]) * areaElement * du * dv;
    }
  }
  return sum;
}
