import * as THREE from 'three';
import {
  BOX_LIMIT,
  buildBufferGeometryFromTriangles,
  clipSegmentToBox,
  clipTriangleToBounds,
  mathVecToThree,
  type MathVertex,
  type Vec3,
} from '../math/coords';
import type { ParamSurfaceFn, Scalar2DFn, Vector3DFn } from '../math/calculus';
import { vecCross, vecDot, vecNorm, vecScale } from '../math/vectors';

export function makeTextSprite(
  text: string,
  color: string,
  fontSize = 48,
  scale = 0.5,
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = `700 ${fontSize}px "Sarabun", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 7;
    ctx.strokeStyle = 'rgba(15,23,42,0.75)';
    ctx.strokeText(text, canvas.width / 2, canvas.height / 2);
    ctx.fillStyle = color;
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scale * 3.2, scale, 1);
  sprite.renderOrder = 10;
  return sprite;
}

export function addAxesSet(
  parent: THREE.Group,
  limit: number,
  darkMode: boolean,
  showGrid: boolean,
): void {
  if (!showGrid) return;
  const gridColor = darkMode ? 0x334155 : 0xcbd5e1;
  const subColor = darkMode ? 0x1e293b : 0xe2e8f0;
  const gridSize = Math.ceil(limit * 2);
  const grid = new THREE.GridHelper(gridSize, gridSize, gridColor, subColor);
  grid.position.y = 0;
  parent.add(grid);

  const axisDefs: Array<{ dir: Vec3; neg: Vec3; color: number; label: string; css: string }> = [
    { dir: [limit + 0.5, 0, 0], neg: [-limit, 0, 0], color: 0xef4444, label: 'x', css: '#ef4444' },
    { dir: [0, limit + 0.5, 0], neg: [0, -limit, 0], color: 0x22c55e, label: 'y', css: '#22c55e' },
    { dir: [0, 0, limit + 0.5], neg: [0, 0, -limit], color: 0x3b82f6, label: 'z', css: '#3b82f6' },
  ];

  for (const ax of axisDefs) {
    const geom = new THREE.BufferGeometry().setFromPoints([
      mathVecToThree(ax.neg),
      mathVecToThree(ax.dir),
    ]);
    parent.add(
      new THREE.Line(
        geom,
        new THREE.LineBasicMaterial({ color: ax.color, transparent: true, opacity: 0.78 }),
      ),
    );
    const tip = mathVecToThree(ax.dir);
    const sprite = makeTextSprite(`+${ax.label}`, ax.css, 52, 0.42);
    sprite.position.copy(tip).addScaledVector(tip.clone().normalize(), 0.25);
    parent.add(sprite);
  }
}

export function addPolyline(
  parent: THREE.Group,
  points: Vec3[],
  color: number,
  opacity = 1,
  dashed = false,
): void {
  if (points.length < 2) return;
  const threePts = points.map((p) => mathVecToThree(p));
  const geom = new THREE.BufferGeometry().setFromPoints(threePts);
  const mat = dashed
    ? new THREE.LineDashedMaterial({
        color,
        dashSize: 0.16,
        gapSize: 0.1,
        transparent: opacity < 1,
        opacity,
      })
    : new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity });
  const line = new THREE.Line(geom, mat);
  if (dashed) line.computeLineDistances();
  parent.add(line);
}

export function addThickCurve(
  parent: THREE.Group,
  points: Vec3[],
  color: number,
  radius = 0.04,
  opacity = 1,
): void {
  if (points.length < 2) return;
  const threePts = points.map((p) => mathVecToThree(p));
  const curve = new THREE.CatmullRomCurve3(threePts);
  const geom = new THREE.TubeGeometry(curve, Math.max(24, points.length * 2), radius, 10, false);
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.35,
    metalness: 0.08,
    transparent: opacity < 1,
    opacity,
  });
  parent.add(new THREE.Mesh(geom, mat));
}

export function addSolidVectorArrow(
  parent: THREE.Group,
  from: Vec3,
  to: Vec3,
  color: number,
  shaftRadius = 0.045,
  headRadius = 0.12,
  headLength = 0.3,
  opacity = 1,
): void {
  const start = mathVecToThree(from);
  const end = mathVecToThree(to);
  const delta = new THREE.Vector3().subVectors(end, start);
  const len = delta.length();
  if (len < 1e-5) return;

  const dir = delta.clone().divideScalar(len);
  const actualHeadLen = Math.min(headLength, len * 0.42);
  const shaftLen = Math.max(0.001, len - actualHeadLen);
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.32,
    metalness: 0.08,
    transparent: opacity < 1,
    opacity,
  });

  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

  const shaftGeom = new THREE.CylinderGeometry(shaftRadius, shaftRadius, shaftLen, 12);
  const shaft = new THREE.Mesh(shaftGeom, mat);
  shaft.position.copy(start).addScaledVector(dir, shaftLen / 2);
  shaft.quaternion.copy(quat);
  parent.add(shaft);

  const coneGeom = new THREE.ConeGeometry(headRadius, actualHeadLen, 16);
  const cone = new THREE.Mesh(coneGeom, mat);
  cone.position.copy(start).addScaledVector(dir, shaftLen + actualHeadLen / 2);
  cone.quaternion.copy(quat);
  parent.add(cone);
}

export function addLabeledSphere(
  parent: THREE.Group,
  pos: Vec3,
  color: number,
  radius = 0.11,
  label?: string,
  labelColor = '#f8fafc',
): void {
  const geom = new THREE.SphereGeometry(radius, 20, 16);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.25, metalness: 0.1 });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.copy(mathVecToThree(pos));
  parent.add(mesh);

  if (label) {
    const sp = makeTextSprite(label, labelColor, 44, 0.38);
    sp.position.copy(mesh.position).add(new THREE.Vector3(0, radius + 0.25, 0));
    parent.add(sp);
  }
}

export function addCoordinateBox(parent: THREE.Group, p: Vec3, color: number): void {
  const [x, y, z] = p;
  addPolyline(parent, [[0, 0, 0], [x, 0, 0], [x, y, 0], [0, y, 0], [0, 0, 0]], color, 0.45, true);
  addPolyline(parent, [[0, 0, z], [x, 0, z], [x, y, z], [0, y, z], [0, 0, z]], color, 0.45, true);
  addPolyline(parent, [[x, 0, 0], [x, 0, z]], color, 0.45, true);
  addPolyline(parent, [[0, y, 0], [0, y, z]], color, 0.45, true);
  addPolyline(parent, [[x, y, 0], [x, y, z]], color, 0.7, true);
}

export function addParallelogram(
  parent: THREE.Group,
  origin: Vec3,
  u: Vec3,
  v: Vec3,
  color: number,
  opacity = 0.28,
): void {
  const p0 = mathVecToThree(origin);
  const p1 = mathVecToThree([origin[0] + u[0], origin[1] + u[1], origin[2] + u[2]]);
  const p2 = mathVecToThree([
    origin[0] + u[0] + v[0],
    origin[1] + u[1] + v[1],
    origin[2] + u[2] + v[2],
  ]);
  const p3 = mathVecToThree([origin[0] + v[0], origin[1] + v[1], origin[2] + v[2]]);
  const geom = new THREE.BufferGeometry().setFromPoints([p0, p1, p2, p0, p2, p3]);
  geom.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    color,
    side: THREE.DoubleSide,
    transparent: true,
    opacity,
    roughness: 0.5,
    depthWrite: false,
  });
  parent.add(new THREE.Mesh(geom, mat));
}

export function addParallelepiped(
  parent: THREE.Group,
  u: Vec3,
  v: Vec3,
  w: Vec3,
  color: number,
  opacity = 0.22,
): void {
  const o: Vec3 = [0, 0, 0];
  addParallelogram(parent, o, u, v, color, opacity);
  addParallelogram(parent, w, u, v, color, opacity);
  addParallelogram(parent, o, u, w, color, opacity * 0.85);
  addParallelogram(parent, v, u, w, color, opacity * 0.85);
  addParallelogram(parent, o, v, w, color, opacity * 0.75);
  addParallelogram(parent, u, v, w, color, opacity * 0.75);
}

export function addScalarSurface(
  parent: THREE.Group,
  fn: Scalar2DFn,
  domain: number,
  limit: number,
  options: {
    wireframe?: boolean;
    transparent?: boolean;
    colorScheme?: 'teal' | 'indigo' | 'amber' | 'emerald';
    steps?: number;
  } = {},
): void {
  const steps = options.steps ?? 44;
  const span = domain * 2;
  const grid: MathVertex[][] = [];
  const eps = 1e-3;
  for (let i = 0; i <= steps; i++) {
    const row: MathVertex[] = [];
    const x = -domain + (i / steps) * span;
    for (let j = 0; j <= steps; j++) {
      const y = -domain + (j / steps) * span;
      const z = fn(x, y);
      const fx = (fn(x + eps, y) - fn(x - eps, y)) / (2 * eps);
      const fy = (fn(x, y + eps) - fn(x, y - eps)) / (2 * eps);
      const nLen = Math.hypot(-fx, -fy, 1) || 1;
      row.push({ p: [x, y, z], n: [-fx / nLen, -fy / nLen, 1 / nLen] });
    }
    grid.push(row);
  }

  const bounds: [number, number, number, number, number, number] = [
    -limit,
    limit,
    -limit,
    limit,
    -limit,
    limit,
  ];
  const tris: Array<[MathVertex, MathVertex, MathVertex]> = [];
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < steps; j++) {
      const a = grid[i][j];
      const b = grid[i + 1][j];
      const c = grid[i + 1][j + 1];
      const d = grid[i][j + 1];
      tris.push(...clipTriangleToBounds(a, b, c, bounds));
      tris.push(...clipTriangleToBounds(a, c, d, bounds));
    }
  }
  if (tris.length === 0) return;

  const geom = buildBufferGeometryFromTriangles(tris, options.colorScheme ?? 'teal', limit);
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.4,
    metalness: 0.05,
    wireframe: Boolean(options.wireframe),
    transparent: Boolean(options.transparent),
    opacity: options.transparent ? 0.65 : 0.94,
  });
  parent.add(new THREE.Mesh(geom, mat));
}

export function addPlanePatch(
  parent: THREE.Group,
  point: Vec3,
  normal: Vec3,
  size: number,
  color: number,
  opacity = 0.35,
): void {
  const nLen = vecNorm(normal);
  if (nLen < 1e-6) return;
  const n = vecScale(normal, 1 / nLen);
  const ref: Vec3 = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const e1Raw = vecCross(ref, n);
  const e1 = vecScale(e1Raw, 1 / (vecNorm(e1Raw) || 1));
  const e2 = vecCross(n, e1);

  const corners: Vec3[] = [
    [point[0] - size * e1[0] - size * e2[0], point[1] - size * e1[1] - size * e2[1], point[2] - size * e1[2] - size * e2[2]],
    [point[0] + size * e1[0] - size * e2[0], point[1] + size * e1[1] - size * e2[1], point[2] + size * e1[2] - size * e2[2]],
    [point[0] + size * e1[0] + size * e2[0], point[1] + size * e1[1] + size * e2[1], point[2] + size * e1[2] + size * e2[2]],
    [point[0] - size * e1[0] + size * e2[0], point[1] - size * e1[1] + size * e2[1], point[2] - size * e1[2] + size * e2[2]],
  ];

  const tCorners = corners.map((c) => mathVecToThree(c));
  const geom = new THREE.BufferGeometry().setFromPoints([
    tCorners[0],
    tCorners[1],
    tCorners[2],
    tCorners[0],
    tCorners[2],
    tCorners[3],
  ]);
  geom.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    color,
    side: THREE.DoubleSide,
    transparent: true,
    opacity,
    roughness: 0.45,
    depthWrite: false,
  });
  parent.add(new THREE.Mesh(geom, mat));
  addPolyline(parent, [...corners, corners[0]], color, 0.8);
}

export function addClippedLine3D(
  parent: THREE.Group,
  p0: Vec3,
  dir: Vec3,
  limit: number,
  color: number,
): void {
  const dNorm = vecNorm(dir);
  if (dNorm < 1e-6) return;
  const span = limit * 4;
  const a: Vec3 = [p0[0] - span * dir[0], p0[1] - span * dir[1], p0[2] - span * dir[2]];
  const b: Vec3 = [p0[0] + span * dir[0], p0[1] + span * dir[1], p0[2] + span * dir[2]];
  const clipped = clipSegmentToBox(a, b, limit);
  if (clipped) {
    addThickCurve(parent, [clipped[0], clipped[1]], color, 0.035);
  }
}

export function addCircleRing3D(
  parent: THREE.Group,
  center: Vec3,
  axis1: Vec3,
  axis2: Vec3,
  radius: number,
  color: number,
  segments = 64,
): void {
  if (!Number.isFinite(radius) || radius <= 0 || radius > 30) return;
  const pts: Vec3[] = [];
  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * 2 * Math.PI;
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    pts.push([
      center[0] + radius * (c * axis1[0] + s * axis2[0]),
      center[1] + radius * (c * axis1[1] + s * axis2[1]),
      center[2] + radius * (c * axis1[2] + s * axis2[2]),
    ]);
  }
  addThickCurve(parent, pts, color, 0.032);
}

export function addParametricSurfaceMesh(
  parent: THREE.Group,
  r: ParamSurfaceFn,
  uRange: [number, number],
  vRange: [number, number],
  options: {
    nu?: number;
    nv?: number;
    wireframe?: boolean;
    transparent?: boolean;
    colorFn?: (p: Vec3, u: number, v: number, unitNormal: Vec3) => [number, number, number];
    offset?: Vec3;
  } = {},
): void {
  const nu = options.nu ?? 30;
  const nv = options.nv ?? 30;
  const offset = options.offset ?? [0, 0, 0];
  const eps = 1e-3;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= nu; i++) {
    const u = uRange[0] + (i / nu) * (uRange[1] - uRange[0]);
    for (let j = 0; j <= nv; j++) {
      const v = vRange[0] + (j / nv) * (vRange[1] - vRange[0]);
      const pRaw = r(u, v);
      const p: Vec3 = [pRaw[0] + offset[0], pRaw[1] + offset[1], pRaw[2] + offset[2]];
      const tp = mathVecToThree(p);
      positions.push(tp.x, tp.y, tp.z);

      const pu = r(u + eps, v);
      const pv = r(u, v + eps);
      const ru: Vec3 = [(pu[0] - pRaw[0]) / eps, (pu[1] - pRaw[1]) / eps, (pu[2] - pRaw[2]) / eps];
      const rv: Vec3 = [(pv[0] - pRaw[0]) / eps, (pv[1] - pRaw[1]) / eps, (pv[2] - pRaw[2]) / eps];
      const cr = vecCross(ru, rv);
      const nLen = vecNorm(cr) || 1;
      const n = vecScale(cr, 1 / nLen);

      const [crCol, cgCol, cbCol] = options.colorFn
        ? options.colorFn(pRaw, u, v, n)
        : [0.14, 0.56, 0.85];
      colors.push(crCol, cgCol, cbCol);
    }
  }

  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j;
      const b = (i + 1) * (nv + 1) + j;
      const c = (i + 1) * (nv + 1) + (j + 1);
      const d = i * (nv + 1) + (j + 1);
      indices.push(a, b, c, a, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.42,
    metalness: 0.05,
    wireframe: Boolean(options.wireframe),
    transparent: Boolean(options.transparent),
    opacity: options.transparent ? 0.62 : 0.9,
  });
  parent.add(new THREE.Mesh(geom, mat));
}

export function addVectorFieldArrows(
  parent: THREE.Group,
  F: Vector3DFn,
  bounds: { xs: number[]; ys: number[]; zs: number[] },
  scale = 0.35,
  color = 0x38bdf8,
): void {
  for (const x of bounds.xs) {
    for (const y of bounds.ys) {
      for (const z of bounds.zs) {
        const val = F(x, y, z);
        const mag = vecNorm(val);
        if (mag < 1e-4 || !Number.isFinite(mag)) continue;
        const clampedLen = Math.min(0.85, mag * scale);
        const dir = vecScale(val, clampedLen / mag);
        addSolidVectorArrow(
          parent,
          [x, y, z],
          [x + dir[0], y + dir[1], z + dir[2]],
          color,
          0.022,
          0.065,
          0.16,
          0.85,
        );
      }
    }
  }
}

export function addQuadPatch(
  parent: THREE.Group,
  corners: [Vec3, Vec3, Vec3, Vec3],
  color: number,
  opacity = 0.16,
  borderOpacity = 0.55,
): void {
  const pts = corners.map((c) => mathVecToThree(c));
  const geom = new THREE.BufferGeometry().setFromPoints([
    pts[0],
    pts[1],
    pts[2],
    pts[0],
    pts[2],
    pts[3],
  ]);
  geom.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    color,
    side: THREE.DoubleSide,
    transparent: true,
    opacity,
    roughness: 0.55,
    depthWrite: false,
  });
  parent.add(new THREE.Mesh(geom, mat));
  addPolyline(parent, [...corners, corners[0]], color, borderOpacity);
}

export function addTriangle(
  parent: THREE.Group,
  p0: Vec3,
  p1: Vec3,
  p2: Vec3,
  color: number,
  opacity = 0.32,
): void {
  const a = mathVecToThree(p0);
  const b = mathVecToThree(p1);
  const c = mathVecToThree(p2);
  const geom = new THREE.BufferGeometry().setFromPoints([a, b, c]);
  geom.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    color,
    side: THREE.DoubleSide,
    transparent: true,
    opacity,
    roughness: 0.45,
    depthWrite: false,
  });
  parent.add(new THREE.Mesh(geom, mat));
  addPolyline(parent, [p0, p1, p2, p0], color, 0.85);
}

export function addAngleSector(
  parent: THREE.Group,
  origin: Vec3,
  v1: Vec3,
  v2: Vec3,
  radius: number,
  color: number,
  label?: string,
  labelCss = '#facc15',
): void {
  const n1 = vecNorm(v1);
  const n2 = vecNorm(v2);
  if (n1 < 1e-4 || n2 < 1e-4) return;
  const a3 = mathVecToThree(v1).normalize();
  const b3 = mathVecToThree(v2).normalize();
  const dot = Math.max(-1, Math.min(1, a3.dot(b3)));
  const angle = Math.acos(dot);
  if (angle < 0.02) return;

  let bPerp = b3.clone().addScaledVector(a3, -dot);
  if (bPerp.length() < 1e-4) {
    const ref = Math.abs(a3.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    bPerp = new THREE.Vector3().crossVectors(a3, ref).normalize();
  } else {
    bPerp.normalize();
  }

  const r = Math.min(radius, n1 * 0.72, n2 * 0.72);
  if (r < 0.18) return;

  const o3 = mathVecToThree(origin);
  const segs = 28;
  const arcPts: THREE.Vector3[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = (angle * i) / segs;
    arcPts.push(
      o3.clone().addScaledVector(a3, r * Math.cos(t)).addScaledVector(bPerp, r * Math.sin(t)),
    );
  }
  const positions: number[] = [];
  for (let i = 0; i < segs; i++) {
    positions.push(
      o3.x, o3.y, o3.z,
      arcPts[i].x, arcPts[i].y, arcPts[i].z,
      arcPts[i + 1].x, arcPts[i + 1].y, arcPts[i + 1].z,
    );
  }
  const wedgeGeom = new THREE.BufferGeometry();
  wedgeGeom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  wedgeGeom.computeVertexNormals();
  parent.add(
    new THREE.Mesh(
      wedgeGeom,
      new THREE.MeshBasicMaterial({
        color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      }),
    ),
  );
  parent.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(arcPts),
      new THREE.LineBasicMaterial({ color }),
    ),
  );
  if (label) {
    const mid = arcPts[Math.floor(segs / 2)];
    const sp = makeTextSprite(label, labelCss, 44, 0.36);
    sp.position.copy(mid).addScaledVector(mid.clone().sub(o3).normalize(), 0.28);
    parent.add(sp);
  }
}

export { BOX_LIMIT, vecDot };
