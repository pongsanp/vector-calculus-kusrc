import type { BilingualLabel, Vec3Tuple } from '../types';

export function fmtNum(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return '0';
  const rounded = Math.abs(n) < 1e-9 ? 0 : n;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(digits).replace(/\.?0+$/, '');
}

export function fmtPoint(p: Vec3Tuple, digits = 2): string {
  return `(${fmtNum(p[0], digits)}, ${fmtNum(p[1], digits)}, ${fmtNum(p[2], digits)})`;
}

export function fmtVec(v: Vec3Tuple, digits = 2): string {
  return `\\langle ${fmtNum(v[0], digits)}, ${fmtNum(v[1], digits)}, ${fmtNum(v[2], digits)} \\rangle`;
}

export function vecAdd(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

export function vecSub(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function vecScale(a: Vec3Tuple, k: number): Vec3Tuple {
  return [a[0] * k, a[1] * k, a[2] * k];
}

export function vecDot(a: Vec3Tuple, b: Vec3Tuple): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function vecCross(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function vecNorm(a: Vec3Tuple): number {
  return Math.hypot(a[0], a[1], a[2]);
}

export function vecUnit(a: Vec3Tuple): Vec3Tuple | null {
  const n = vecNorm(a);
  if (n < 1e-8) return null;
  return [a[0] / n, a[1] / n, a[2] / n];
}

export function cosineSimilarity(a: Vec3Tuple, b: Vec3Tuple): number | null {
  const na = vecNorm(a);
  const nb = vecNorm(b);
  if (na < 1e-8 || nb < 1e-8) return null;
  return Math.max(-1, Math.min(1, vecDot(a, b) / (na * nb)));
}

export function vecAngleDeg(a: Vec3Tuple, b: Vec3Tuple): number | null {
  const cos = cosineSimilarity(a, b);
  if (cos === null) return null;
  return (Math.acos(cos) * 180) / Math.PI;
}

export function vecProj(u: Vec3Tuple, ontoV: Vec3Tuple): Vec3Tuple | null {
  const v2 = vecDot(ontoV, ontoV);
  if (v2 < 1e-8) return null;
  return vecScale(ontoV, vecDot(u, ontoV) / v2);
}

export function scalarTriple(u: Vec3Tuple, v: Vec3Tuple, w: Vec3Tuple): number {
  return vecDot(u, vecCross(v, w));
}

export function pointToLineDistance(p: Vec3Tuple, lineP0: Vec3Tuple, lineDir: Vec3Tuple): {
  distance: number;
  closestPoint: Vec3Tuple;
} {
  const dir2 = vecDot(lineDir, lineDir);
  if (dir2 < 1e-9) {
    return { distance: vecNorm(vecSub(p, lineP0)), closestPoint: lineP0 };
  }
  const t = vecDot(vecSub(p, lineP0), lineDir) / dir2;
  const closestPoint = vecAdd(lineP0, vecScale(lineDir, t));
  return { distance: vecNorm(vecSub(p, closestPoint)), closestPoint };
}

export function pointToPlaneDistance(
  p: Vec3Tuple,
  planePoint: Vec3Tuple,
  planeNormal: Vec3Tuple,
): { distance: number; footPoint: Vec3Tuple } {
  const n2 = vecDot(planeNormal, planeNormal);
  if (n2 < 1e-9) {
    return { distance: vecNorm(vecSub(p, planePoint)), footPoint: planePoint };
  }
  const signed = vecDot(vecSub(p, planePoint), planeNormal) / n2;
  const footPoint = vecSub(p, vecScale(planeNormal, signed));
  return { distance: vecNorm(vecSub(p, footPoint)), footPoint };
}

export function skewLineDistance(
  p1: Vec3Tuple,
  d1: Vec3Tuple,
  p2: Vec3Tuple,
  d2: Vec3Tuple,
): { distance: number; q1: Vec3Tuple; q2: Vec3Tuple; relation: BilingualLabel } {
  const n = vecCross(d1, d2);
  const nNorm = vecNorm(n);
  const diff = vecSub(p2, p1);
  if (nNorm < 1e-6) {
    // Parallel lines
    const { distance, closestPoint } = pointToLineDistance(p1, p2, d2);
    return {
      distance,
      q1: p1,
      q2: closestPoint,
      relation: distance < 1e-5
        ? { th: 'เส้นตรงทับกัน (Coincident)', en: 'Coincident Lines' }
        : { th: 'เส้นตรงขนานกัน (Parallel)', en: 'Parallel Lines' },
    };
  }
  const a = vecDot(d1, d1);
  const b = vecDot(d1, d2);
  const c = vecDot(d2, d2);
  const d = vecDot(d1, diff);
  const e = vecDot(d2, diff);
  const denom = a * c - b * b;
  const s = (b * e - c * d) / denom;
  const t = (a * e - b * d) / denom;
  // Wait: diff = p2 - p1. Minimize ||p1 + s d1 - (p2 + t d2)||^2 = ||s d1 - t d2 - diff||^2
  // d/ds: s*a - t*b = d; d/dt: -s*b + t*c = -e => s = (d*c - b*e)/(ac-b^2), t = (b*d - a*e)/(ac-b^2)
  const sOpt = (d * c - b * e) / denom;
  const tOpt = (b * d - a * e) / denom;
  void s;
  void t;
  const q1 = vecAdd(p1, vecScale(d1, sOpt));
  const q2 = vecAdd(p2, vecScale(d2, tOpt));
  const dist = vecNorm(vecSub(q1, q2));
  return {
    distance: dist,
    q1,
    q2,
    relation: dist < 1e-4
      ? { th: 'เส้นตรงตัดกัน (Intersecting)', en: 'Intersecting Lines' }
      : { th: 'เส้นตรงเบ้กัน (Skew Lines)', en: 'Skew Lines' },
  };
}

export function getOctant(p: Vec3Tuple): BilingualLabel {
  const [x, y, z] = p;
  const eps = 1e-6;
  if (Math.abs(x) < eps && Math.abs(y) < eps && Math.abs(z) < eps) {
    return { th: 'จุดกำเนิด (0,0,0)', en: 'Origin (0,0,0)' };
  }
  if (Math.abs(x) < eps || Math.abs(y) < eps || Math.abs(z) < eps) {
    const zeros: string[] = [];
    if (Math.abs(x) < eps) zeros.push('x=0');
    if (Math.abs(y) < eps) zeros.push('y=0');
    if (Math.abs(z) < eps) zeros.push('z=0');
    return {
      th: `อยู่บนแกน/ระนาบ (${zeros.join(', ')})`,
      en: `On Plane/Axis (${zeros.join(', ')})`,
    };
  }
  let roman = 'I';
  if (z > 0) {
    if (x > 0 && y > 0) roman = 'I';
    else if (x < 0 && y > 0) roman = 'II';
    else if (x < 0 && y < 0) roman = 'III';
    else roman = 'IV';
  } else {
    if (x > 0 && y > 0) roman = 'V';
    else if (x < 0 && y > 0) roman = 'VI';
    else if (x < 0 && y < 0) roman = 'VII';
    else roman = 'VIII';
  }
  return { th: `อัฐภาคที่ ${roman}`, en: `Octant ${roman}` };
}
