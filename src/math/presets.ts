import type {
  BilingualLabel,
  Ch1State,
  Ch2Tab,
  Ch3Tab,
  Ch4Tab,
  Ch5Tab,
  Vec3Tuple,
} from '../types';
import type {
  Curve3DFn,
  ParamSurfaceFn,
  Scalar2DFn,
  Scalar3DFn,
  Vector2DFn,
  Vector3DFn,
} from './calculus';

// ============================================================================
// CHAPTER 1 PRESETS
// ============================================================================
export interface Ch1Preset {
  id: string;
  label: BilingualLabel;
  patch: Partial<Ch1State>;
}

export const CH1_PRESETS: Ch1Preset[] = [
  {
    id: 'ex1_1',
    label: { th: 'ตัวอย่าง 1.1: พิกัด & เวกเตอร์ P1P2', en: 'Ex 1.1: Coords & Vector P1P2' },
    patch: { tab: 'coords_vec', p1: [1, 2, 3], p2: [4, -1, 2], showOctantBox: true },
  },
  {
    id: 'ex1_5',
    label: { th: 'ตัวอย่าง 1.5: Cosine Similarity (A, B, C)', en: 'Ex 1.5: Cosine Similarity (Employee A,B,C)' },
    patch: { tab: 'dot_cosine_proj', u: [3, 4, 5], v: [6, 8, 9], w: [8, 2, 1], showProjection: false },
  },
  {
    id: 'ex1_6',
    label: { th: 'ตัวอย่าง 1.6 / รูป 1.3: ภาพฉายเชิงตั้งฉาก', en: 'Ex 1.6 / Fig 1.3: Orthogonal Projection' },
    patch: { tab: 'dot_cosine_proj', u: [2, 3, 1], v: [1, 2, -1], showProjection: true },
  },
  {
    id: 'fig1_3b',
    label: { th: 'รูป 1.3(b): ภาพฉายกรณีมุมป้าน', en: 'Fig 1.3(b): Obtuse Angle Projection' },
    patch: { tab: 'dot_cosine_proj', u: [-2, 2, 1.5], v: [2.5, 1, 0], showProjection: true },
  },
  {
    id: 'ex1_8',
    label: { th: 'ตัวอย่าง 1.8 / รูป 1.4: Cross Product & พื้นที่', en: 'Ex 1.8 / Fig 1.4: Cross Product & Area' },
    patch: { tab: 'cross_triple', u: [1, 2, -1], v: [3, -1, 2], showParallelogram: true, showParallelepiped: false },
  },
  {
    id: 'ex1_9',
    label: { th: 'ตัวอย่าง 1.9: ปริมาตรทรงสี่เหลี่ยมด้านขนาน', en: 'Ex 1.9: Parallelepiped Volume' },
    patch: { tab: 'cross_triple', u: [1, 2, 0], v: [-1, 3, 1], w: [2, 0, 3], showParallelogram: false, showParallelepiped: true },
  },
  {
    id: 'ex1_11',
    label: { th: 'ตัวอย่าง 1.11 / รูป 1.5(a): เส้นตรงเบ้และมุม', en: 'Ex 1.11 / Fig 1.5(a): Skew Lines & Angle' },
    patch: {
      tab: 'lines_planes',
      lineP0: [1, 0, 2],
      lineDir: [1, 2, -1],
      showSecondLine: true,
      line2P0: [0, 1, 1],
      line2Dir: [2, -1, 1],
      showHyperplaneMode: false,
    },
  },
  {
    id: 'ex1_14',
    label: { th: 'ตัวอย่าง 1.14 / รูป 1.5(b): ระนาบ & ระยะจุดถึงระนาบ', en: 'Ex 1.14 / Fig 1.5(b): Plane & Point Distance' },
    patch: {
      tab: 'lines_planes',
      planePoint: [1, 0, 1],
      planeNormal: [2, -1, 2],
      testPoint: [3, 2, 3],
      showSecondLine: false,
      showHyperplaneMode: false,
    },
  },
  {
    id: 'dl_hyperplane',
    label: { th: 'กรณีศึกษา DL: Hyperplane w·x + b = 0', en: 'DL Case: Linear Hyperplane w·x + b = 0' },
    patch: {
      tab: 'lines_planes',
      planePoint: [0, 0, 1.5],
      planeNormal: [1, 1.5, 2],
      testPoint: [2, 1.5, 2.5],
      showSecondLine: false,
      showHyperplaneMode: true,
    },
  },
];

// ============================================================================
// CHAPTER 2 PRESETS
// ============================================================================
export interface Ch2Preset {
  id: string;
  tab: Ch2Tab;
  label: BilingualLabel;
  latex: string;
  tRange: [number, number];
  defaultT: number;
  defaultA: number;
  defaultB: number;
  exactNote?: { th: string; en: string };
  r: (a: number, b: number) => Curve3DFn;
  hasIntersectionSurfaces?: boolean;
}

export const CH2_PRESETS: Ch2Preset[] = [
  {
    id: 'ex2_1_helix',
    tab: 'space_curves',
    label: { th: 'ตัวอย่าง 2.1 / รูป 2.1: เกลียวเวียน (Helix)', en: 'Ex 2.1 / Fig 2.1: Circular Helix' },
    latex: String.raw`\mathbf{r}(t) = \langle a\cos t,\; a\sin t,\; b t \rangle`,
    tRange: [0, 4 * Math.PI],
    defaultT: Math.PI,
    defaultA: 2,
    defaultB: 0.45,
    r: (a, b) => (t) => [a * Math.cos(t), a * Math.sin(t), b * t],
  },
  {
    id: 'ex2_2_intersect',
    tab: 'space_curves',
    label: { th: 'ตัวอย่าง 2.2 / รูป 2.2(b): รอยตัดทรงกระบอก ∩ ระนาบ', en: 'Ex 2.2 / Fig 2.2(b): Cylinder ∩ Plane' },
    latex: String.raw`\mathbf{r}(t) = \langle a\cos t,\; a\sin t,\; 2 - a\sin t \rangle`,
    tRange: [0, 2 * Math.PI],
    defaultT: Math.PI / 3,
    defaultA: 1.5,
    defaultB: 2,
    exactNote: { th: 'รอยตัด x²+y²=a² และ y+z=2', en: 'Intersection of x²+y²=a² and y+z=2' },
    r: (a, b) => (t) => [a * Math.cos(t), a * Math.sin(t), b - a * Math.sin(t)],
    hasIntersectionSurfaces: true,
  },
  {
    id: 'ex2_8_motion',
    tab: 'deriv_motion',
    label: { th: 'ตัวอย่าง 2.8 / รูป 2.3: เส้นเซแคนต์ & ความเร็ว v(t), a(t)', en: 'Ex 2.8 / Fig 2.3: Secant, Velocity & Accel' },
    latex: String.raw`\mathbf{r}(t) = \langle a\cos t,\; a\sin t,\; b t \rangle`,
    tRange: [0, 3 * Math.PI],
    defaultT: Math.PI / 2,
    defaultA: 2.2,
    defaultB: 0.5,
    r: (a, b) => (t) => [a * Math.cos(t), a * Math.sin(t), b * t],
  },
  {
    id: 'ex2_10_arc',
    tab: 'arc_length',
    label: { th: 'ตัวอย่าง 2.10 / รูป 2.4: ความยาวส่วนโค้ง Helix', en: 'Ex 2.10 / Fig 2.4: Helix Arc Length' },
    latex: String.raw`\mathbf{r}(t) = \langle a\cos t,\; a\sin t,\; b t \rangle,\quad t\in[0,2\pi]`,
    tRange: [0, 2 * Math.PI],
    defaultT: 2 * Math.PI,
    defaultA: 1,
    defaultB: 1,
    exactNote: { th: 'L = 2π√(a² + b²) ≈ 8.8858 (เมื่อ a=1, b=1)', en: 'L = 2π√(a² + b²) ≈ 8.8858 (a=1, b=1)' },
    r: (a, b) => (t) => [a * Math.cos(t), a * Math.sin(t), b * t],
  },
  {
    id: 'ex2_12_curvature',
    tab: 'tnb_curvature',
    label: { th: 'ตัวอย่าง 2.12 / รูป 2.5: ความโค้ง & เฟรม TNB (Helix)', en: 'Ex 2.12 / Fig 2.5: Curvature & TNB (Helix)' },
    latex: String.raw`\kappa = \frac{a}{a^2 + b^2},\quad \rho = \frac{1}{\kappa}`,
    tRange: [0, 4 * Math.PI],
    defaultT: Math.PI / 2,
    defaultA: 2,
    defaultB: 0.5,
    exactNote: { th: 'κ = a / (a² + b²) คงที่ตลอดเส้น', en: 'Constant curvature κ = a / (a² + b²)' },
    r: (a, b) => (t) => [a * Math.cos(t), a * Math.sin(t), b * t],
  },
  {
    id: 'ex2_13_parabola',
    tab: 'tnb_curvature',
    label: { th: 'ตัวอย่าง 2.13: พาราโบลา y = x² (κ สูงสุดที่จุดยอด)', en: 'Ex 2.13: Parabola y = x² (Max κ at Vertex)' },
    latex: String.raw`\mathbf{r}(t) = \langle t,\; a t^2,\; 0 \rangle,\quad \kappa(0) = 2a`,
    tRange: [-2, 2],
    defaultT: 0,
    defaultA: 1,
    defaultB: 0,
    exactNote: { th: 'ที่ t=0: κ = 2a, ρ = 1/(2a)', en: 'At t=0: κ = 2a, ρ = 1/(2a)' },
    r: (a) => (t) => [t, a * t * t, 0],
  },
  {
    id: 'tb_ode',
    tab: 'tnb_curvature',
    label: { th: 'กรณีศึกษา TB ODE: เส้นทางสถานะ S-I-R ใน 3 มิติ', en: 'TB ODE Case: 3D Epidemic Phase Trajectory' },
    latex: String.raw`\mathbf{x}(t) = \langle 1.6 e^{-0.18t}\cos(2t),\; 1.6 e^{-0.18t}\sin(2t),\; 2.2 - 1.2e^{-0.22t} \rangle`,
    tRange: [0, 10],
    defaultT: 2.2,
    defaultA: 1.6,
    defaultB: 0.18,
    exactNote: { th: 'ลู่เข้าสู่จุดสมดุลเฉพาะถิ่น (Endemic Equilibrium)', en: 'Spiraling toward Endemic Equilibrium' },
    r: (a, b) => (t) => [
      a * Math.exp(-b * t) * Math.cos(2 * t),
      a * Math.exp(-b * t) * Math.sin(2 * t),
      2.2 - 1.2 * Math.exp(-0.22 * t),
    ],
  },
];

// ============================================================================
// CHAPTER 3 PRESETS
// ============================================================================
export interface Ch3Preset {
  id: string;
  tab: Ch3Tab;
  label: BilingualLabel;
  latex: string;
  domain: number;
  defaultX0: number;
  defaultY0: number;
  defaultEta?: number;
  zScale?: number;
  f: Scalar2DFn;
  F?: Vector2DFn;
  exactNote?: BilingualLabel;
}

export const CH3_PRESETS: Ch3Preset[] = [
  {
    id: 'ex3_1_tangent',
    tab: 'tangent_diff',
    label: { th: 'ตัวอย่าง 3.1 / รูป 3.1: ระนาบสัมผัส z = 4 - x² - y²', en: 'Ex 3.1 / Fig 3.1: Tangent Plane z = 4 - x² - y²' },
    latex: String.raw`f(x,y) = 4 - x^2 - y^2`,
    domain: 2.6,
    defaultX0: 1,
    defaultY0: 1,
    f: (x, y) => 4 - x * x - y * y,
    exactNote: { th: 'เปรียบเทียบ dz (บนระนาบสัมผัส) กับ Δz (ค่าจริง)', en: 'Compare dz (linear approx) vs Δz (exact)' },
  },
  {
    id: 'ex3_3_actuarial',
    tab: 'tangent_diff',
    label: { th: 'ตัวอย่าง 3.3: มูลค่าปัจจุบัน V(r,t) = 10000 e^(-rt)', en: 'Ex 3.3: Actuarial Present Value V(r,t)' },
    latex: String.raw`V(r,t) = 10000\, e^{-r t}\quad (\text{สเกลแสดงผล } /2500)`,
    domain: 2.5,
    defaultX0: 0.8,
    defaultY0: 1.0,
    f: (r, t) => 4 * Math.exp(-0.35 * (r + 1.5) * (t + 1.5) * 0.45),
    exactNote: { th: 'dV = (∂V/∂r)dr + (∂V/∂t)dt (ความไวต่อดอกเบี้ยและเวลา)', en: 'dV = (∂V/∂r)dr + (∂V/∂t)dt' },
  },
  {
    id: 'ex3_4_dir',
    tab: 'dir_deriv_grad',
    label: { th: 'ตัวอย่าง 3.4 / รูป 3.2: อนุพันธ์ระบุทิศ & เกรเดียนต์', en: 'Ex 3.4 / Fig 3.2: Directional Deriv & ∇f' },
    latex: String.raw`f(x,y) = 4 - x^2 - 0.5 y^2`,
    domain: 2.6,
    defaultX0: 0.8,
    defaultY0: 1.0,
    f: (x, y) => 4 - x * x - 0.5 * y * y,
    exactNote: { th: 'D_u f = ∇f · u สูงสุดเมื่อ u ขนานกับ ∇f', en: 'D_u f = ∇f · u is max when u ∥ ∇f' },
  },
  {
    id: 'ex3_10_thermal',
    tab: 'dir_deriv_grad',
    label: { th: 'ตัวอย่าง 3.10: สนามอุณหภูมิ 3 มิติ T(x,y,z)', en: 'Ex 3.10: 3D Thermal Field T(x,y,z)' },
    latex: String.raw`T(x,y,z) = \frac{100}{x^2 + y^2 + z^2},\quad \nabla T \perp \text{ผิวระดับ}`,
    domain: 2.6,
    defaultX0: 1.0,
    defaultY0: 1.0,
    f: (x, y) => 3.5 / (0.6 + x * x + y * y),
    exactNote: { th: '∇T ชี้เข้าหาจุดกำเนิด (ทิศทางอุณหภูมิเพิ่มเร็วสุด)', en: '∇T points radially inward (steepest heating)' },
  },
  {
    id: 'ex3_8_gd',
    tab: 'grad_descent',
    label: { th: 'ตัวอย่าง 3.8: Gradient Descent บนผิว Loss L(x,y)', en: 'Ex 3.8: Gradient Descent on L(x,y)' },
    latex: String.raw`L(x,y) = 0.35 x^2 + 1.2 y^2,\quad \mathbf{w}^{(k+1)} = \mathbf{w}^{(k)} - \eta\nabla L`,
    domain: 3.0,
    defaultX0: 2.4,
    defaultY0: 1.4,
    defaultEta: 0.25,
    f: (x, y) => 0.35 * x * x + 1.2 * y * y,
    exactNote: { th: 'ลองปรับ η ≈ 0.2 (ลู่เข้า) vs η > 0.7 (แกว่ง/ลู่ออก)', en: 'Try η ≈ 0.2 (converges) vs η > 0.7 (oscillates)' },
  },
  {
    id: 'ex3_11_jacobian',
    tab: 'jacobian_hessian',
    label: { th: 'ตัวอย่าง 3.11: เมทริกซ์จาโคเบียน F(x,y)=⟨x²-y², 2xy⟩', en: 'Ex 3.11: Jacobian F(x,y)=⟨x²-y², 2xy⟩' },
    latex: String.raw`\mathbf{F}(x,y) = \langle x^2 - y^2,\; 2xy \rangle,\quad \det\mathbf{J}_{\mathbf{F}} = 4(x^2+y^2)`,
    domain: 2.2,
    defaultX0: 1.0,
    defaultY0: 0.6,
    f: (x, y) => 0.4 * (x * x - y * y),
    F: (x, y) => [0.35 * (x * x - y * y), 0.7 * x * y],
    exactNote: { th: 'ดูการบิดตัวของกริด 2 มิติและอัตราส่วนพื้นที่ |det J_F|', en: '2D grid warp and local area scaling |det J_F|' },
  },
  {
    id: 'ex3_12_hessian',
    tab: 'jacobian_hessian',
    label: { th: 'ตัวอย่าง 3.12: Hessian & ค่าสุดขีด (จุดอานม้า / ต่ำสุด)', en: 'Ex 3.12: Hessian & Extrema (Saddle / Local Min)' },
    latex: String.raw`f(x,y) = 0.2\,(x^3 + y^3 - 3x - 12y + 5)`,
    domain: 3.0,
    defaultX0: 1.0,
    defaultY0: 2.0,
    f: (x, y) => 0.16 * (x * x * x + y * y * y - 3 * x - 12 * y + 5),
    exactNote: { th: '(1,2) ต่ำสุดเฉพาะที่, (-1,-2) สูงสุด, (1,-2) & (-1,2) จุดอานม้า', en: '(1,2) Local Min, (-1,-2) Max, (±1,∓2) Saddle' },
  },
];

// ============================================================================
// CHAPTER 4 PRESETS
// ============================================================================
export interface Ch4Preset {
  id: string;
  tab: Ch4Tab;
  label: BilingualLabel;
  latex: string;
  tRange: [number, number];
  r: Curve3DFn;
  rAlt?: Curve3DFn; // Second path for Path Independence comparison
  fScalar: Scalar3DFn;
  F: Vector3DFn;
  phi?: Scalar2DFn;
  exactNote: BilingualLabel;
  isAnnulus?: boolean;
  isTriangle?: boolean;
  isLune?: boolean;
}

export const CH4_PRESETS: Ch4Preset[] = [
  {
    id: 'ex4_2_curtain',
    tab: 'scalar_ribbon',
    label: { th: 'ตัวอย่าง 4.2: ปริพันธ์ตามเส้น ∫_C (x + y²) ds', en: 'Ex 4.2: Scalar Line Integral ∫_C (x + y²) ds' },
    latex: String.raw`\int_C (x + y^2)\,ds,\quad \mathbf{r}(t) = \langle 2\cos t, 2\sin t, 0 \rangle,\; t\in[0,\pi]`,
    tRange: [0, Math.PI],
    r: (t) => [2 * Math.cos(t), 2 * Math.sin(t), 0],
    fScalar: (x, y) => Math.max(0.1, (x + y * y) * 0.55 + 1.2),
    F: (x, y, z) => [x, y, z],
    exactNote: { th: 'พื้นที่ม่านโค้งเหนือวิถีครึ่งวงกลมรัศมี 2', en: 'Area of curtain above semicircle R=2' },
  },
  {
    id: 'ex4_3_helix_ds',
    tab: 'scalar_ribbon',
    label: { th: 'ตัวอย่าง 4.3: ริบบิ้น 3 มิติบน Helix', en: 'Ex 4.3: 3D Helix Scalar Curtain' },
    latex: String.raw`\int_C (x^2+y^2+z)\,ds,\quad \mathbf{r}(t)=\langle \cos t,\sin t,0.35t\rangle`,
    tRange: [0, 2 * Math.PI],
    r: (t) => [1.6 * Math.cos(t), 1.6 * Math.sin(t), 0.35 * t],
    fScalar: (x, y, z) => 0.4 * (x * x + y * y + z),
    F: (x, y, z) => [x, y, z],
    exactNote: { th: 'คำนวณความหนาแน่นสะสมตามเส้นโค้ง 3 มิติ', en: 'Accumulated scalar density along 3D helix' },
  },
  {
    id: 'ex4_6_work',
    tab: 'vector_work',
    label: { th: 'ตัวอย่าง 4.6: งานในสนาม F = ⟨2xy, x²+2y, 0⟩', en: 'Ex 4.6: Work in F = ⟨2xy, x²+2y, 0⟩' },
    latex: String.raw`\int_C \mathbf{F}\cdot d\mathbf{r},\quad \mathbf{F}=\langle 2xy,\; x^2+2y,\; 0 \rangle`,
    tRange: [0, 1],
    r: (t) => [-2 + 4 * t, -1.5 + 3 * t, 0],
    rAlt: (t) => [-2 + 4 * t, -1.5 + 3 * t * t, 0],
    fScalar: (x, y) => x * x * y + y * y,
    F: (x, y) => [0.5 * 2 * x * y, 0.5 * (x * x + 2 * y), 0],
    phi: (x, y) => 0.5 * (x * x * y + y * y),
    exactNote: { th: 'สีเขียว = งานบวก (F·T > 0), สีแดง = งานต้าน (F·T < 0)', en: 'Green = positive work, Red = negative work' },
  },
  {
    id: 'ex4_8_noncons',
    tab: 'path_indep',
    label: { th: 'ตัวอย่าง 4.8: ขึ้นกับวิถี vs อิสระของวิถี', en: 'Ex 4.8: Path-Dependent vs Independent' },
    latex: String.raw`\mathbf{F}_{\text{non-cons}} = \langle -y,\; x,\; 0 \rangle\implies \int_{C_1}\neq\int_{C_2}`,
    tRange: [0, 1],
    r: (t) => [2 * t, 2 * t, 0],
    rAlt: (t) => [2 * t, 2 * t * t, 0],
    fScalar: (x, y) => 0.5 * (x * x + y * y),
    F: (x, y) => [-y, x, 0],
    phi: (x, y) => 0.35 * (x * x + y * y),
    exactNote: { th: 'C1 (เส้นตรง): งาน = 0, C2 (พาราโบลา y=x²/2): งาน ≠ 0', en: 'C1 (line): Work=0, C2 (parabola): Work≠0' },
  },
  {
    id: 'ex4_13_hole',
    tab: 'path_indep',
    label: { th: 'รูป 4.2 / ตัวอย่าง 4.13: บริเวณมีรู (Singularity Hole)', en: 'Fig 4.2 / Ex 4.13: Origin Singularity Hole' },
    latex: String.raw`\mathbf{F}=\left\langle \frac{-y}{x^2+y^2},\; \frac{x}{x^2+y^2},\; 0 \right\rangle \implies \oint_C \mathbf{F}\cdot d\mathbf{r} = 2\pi`,
    tRange: [0, 2 * Math.PI],
    r: (t) => [1.8 * Math.cos(t), 1.8 * Math.sin(t), 0],
    rAlt: (t) => [2.4 * Math.cos(t), 1.3 * Math.sin(t), 0],
    fScalar: () => 1,
    F: (x, y) => {
      const r2 = Math.max(0.2, x * x + y * y);
      return [-y / r2, x / r2, 0];
    },
    exactNote: { th: '∂Q/∂x = ∂P/∂y แต่ไม่เป็นอนุรักษ์เพราะมีรูที่ (0,0) → ได้ 2π', en: '∂Q/∂x = ∂P/∂y yet non-conservative due to hole → 2π' },
  },
  {
    id: 'ex4_14_green',
    tab: 'greens_thm',
    label: { th: 'ตัวอย่าง 4.14 / รูป 4.3: ทฤษฎีบทของกรีน (สามเหลี่ยม)', en: 'Ex 4.14 / Fig 4.3: Green on Triangle' },
    latex: String.raw`\oint_C y^2 dx + 3xy\, dy = \iint_D (3y - 2y)\,dA = \iint_D y\,dA`,
    tRange: [0, 3],
    r: (t) => {
      if (t < 1) return [2 * t, 0, 0];
      if (t < 2) return [2 - 2 * (t - 1), 2 * (t - 1), 0];
      return [0, 2 - 2 * (t - 2), 0];
    },
    fScalar: (_x, y) => y,
    F: (_x, y) => [y * y * 0.4, 3 * _x * y * 0.4, 0],
    exactNote: { th: 'ทวนเข็มนาฬิกา (CCW) รอบสามเหลี่ยม (0,0)-(2,0)-(0,2)', en: 'CCW boundary of triangle (0,0)-(2,0)-(0,2)' },
    isTriangle: true,
  },
  {
    id: 'ex4_16_annulus',
    tab: 'greens_thm',
    label: { th: 'ตัวอย่าง 4.16 / รูป 4.4: วงแหวน Annulus C = C1 ∪ C2', en: 'Ex 4.16 / Fig 4.4: Annulus C = C1 ∪ C2' },
    latex: String.raw`\oint_{C_1\cup C_2} \mathbf{F}\cdot d\mathbf{r} = \iint_D \left(\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}\right)dA`,
    tRange: [0, 2 * Math.PI],
    r: (t) => [2.4 * Math.cos(t), 2.4 * Math.sin(t), 0],
    rAlt: (t) => [1.0 * Math.cos(-t), 1.0 * Math.sin(-t), 0], // Inner loop clockwise!
    fScalar: () => 0,
    F: (x, y) => {
      const r2 = Math.max(0.25, x * x + y * y);
      return [-y / r2, x / r2, 0];
    },
    exactNote: { th: 'วงนอกทวนเข็ม (+2π) รวมกับวงในตามเข็ม (-2π) = 0 บนวงแหวน!', en: 'Outer CCW (+2π) + Inner CW (-2π) = 0 across annulus!' },
    isAnnulus: true,
  },
];

// ============================================================================
// CHAPTER 5 PRESETS
// ============================================================================
export interface Ch5Preset {
  id: string;
  tab: Ch5Tab;
  label: BilingualLabel;
  latex: string;
  uRange: [number, number];
  vRange: [number, number];
  defaultU: number;
  defaultV: number;
  r: ParamSurfaceFn;
  rCap?: ParamSurfaceFn;
  uCapRange?: [number, number];
  vCapRange?: [number, number];
  boundaryCurve?: Curve3DFn;
  boundaryTRange?: [number, number];
  F: Vector3DFn;
  H: Scalar3DFn;
  exactNote: BilingualLabel;
}

export const CH5_PRESETS: Ch5Preset[] = [
  {
    id: 'ex5_1_sphere',
    tab: 'param_surface',
    label: { th: 'ตัวอย่าง 5.1 / รูป 5.1(a): ทรงกลม r(φ,θ)', en: 'Ex 5.1 / Fig 5.1(a): Parametric Sphere' },
    latex: String.raw`\mathbf{r}(u,v) = \langle 2\sin u\cos v,\; 2\sin u\sin v,\; 2\cos u \rangle`,
    uRange: [0.15, Math.PI - 0.15],
    vRange: [0, 2 * Math.PI],
    defaultU: Math.PI / 3,
    defaultV: Math.PI / 4,
    r: (u, v) => [2 * Math.sin(u) * Math.cos(v), 2 * Math.sin(u) * Math.sin(v), 2 * Math.cos(u)],
    F: (x, y, z) => [x, y, z],
    H: (_x, _y, z) => Math.abs(z) + 0.5,
    exactNote: { th: 'พื้นที่ผิว = 4πR² = 16π ≈ 50.27 (R=2)', en: 'Surface area = 4πR² = 16π ≈ 50.27 (R=2)' },
  },
  {
    id: 'ex5_2_plane',
    tab: 'param_surface',
    label: { th: 'ตัวอย่าง 5.2: พื้นผิวระนาบ z = 3 - x - y', en: 'Ex 5.2: Plane z = 3 - x - y' },
    latex: String.raw`\mathbf{r}(u,v) = \langle u,\; v,\; 3 - u - v \rangle`,
    uRange: [0, 2.5],
    vRange: [0, 2.5],
    defaultU: 1.2,
    defaultV: 1.0,
    r: (u, v) => [u, v, 3 - u - v],
    F: (x, y, z) => [x, y, z],
    H: (x, y) => x + y + 1,
    exactNote: { th: 'dS = √3 du dv และแสดงภาพฉาย R บนระนาบ xy', en: 'dS = √3 du dv with xy-projection R' },
  },
  {
    id: 'ex5_8_paraboloid',
    tab: 'orientation_flux',
    label: { th: 'ตัวอย่าง 5.8 / รูป 5.2: ฟลักซ์พาราโบลอยด์ + ฝาปิด z=2', en: 'Ex 5.8 / Fig 5.2: Paraboloid + Cap Flux' },
    latex: String.raw`S_1:\; z = \frac{1}{2}(x^2+y^2),\quad S_2:\; z = 2,\quad \mathbf{F}=\langle x, y, z \rangle`,
    uRange: [0.02, 2],
    vRange: [0, 2 * Math.PI],
    defaultU: 1.2,
    defaultV: Math.PI / 4,
    r: (u, v) => [u * Math.cos(v), u * Math.sin(v), 0.5 * u * u],
    rCap: (u, v) => [u * Math.cos(v), u * Math.sin(v), 2],
    uCapRange: [0.02, 2],
    vCapRange: [0, 2 * Math.PI],
    F: (x, y, z) => [x, y, z],
    H: () => 1,
    exactNote: { th: 'F = ⟨x,y,z⟩ มี div F = 3 → ฟลักซ์สุทธิออก = 3·Vol', en: 'F=⟨x,y,z⟩ has div F = 3 → Net Outward Flux = 3·Vol' },
  },
  {
    id: 'ex5_9_curl_div',
    tab: 'curl_div_probe',
    label: { th: 'ตัวอย่าง 5.9: สนามหมุน + แหล่งกำเนิด ⟨-y, x, z⟩', en: 'Ex 5.9: Rotational + Source ⟨-y, x, z⟩' },
    latex: String.raw`\mathbf{F} = \langle -y,\; x,\; z \rangle \implies \operatorname{curl}\mathbf{F} = \langle 0,0,2 \rangle,\; \operatorname{div}\mathbf{F} = 1`,
    uRange: [0, 1],
    vRange: [0, 1],
    defaultU: 0.5,
    defaultV: 0.5,
    r: (u, v) => [u, v, 0],
    F: (x, y, z) => [-y, x, z],
    H: () => 1,
    exactNote: { th: 'ใบพัดหมุนรอบแกน +z (curl_z = 2) พร้อมทรงกลมพองออก (div = 1)', en: 'Paddle spins around +z (curl_z=2) & expands (div=1)' },
  },
  {
    id: 'ex5_12_stokes',
    tab: 'stokes_div_thm',
    label: { th: 'ตัวอย่าง 5.12 / รูป 5.3(a): ทฤษฎีบทสโตกส์ (ทรงกระบอก∩ระนาบ)', en: 'Ex 5.12 / Fig 5.3(a): Stokes (Cylinder ∩ Plane)' },
    latex: String.raw`\oint_C \mathbf{F}\cdot d\mathbf{r} = \iint_S (\nabla\times\mathbf{F})\cdot\mathbf{n}\,dS,\quad \mathbf{F}=\langle z, x, y \rangle`,
    uRange: [0.02, 1.5],
    vRange: [0, 2 * Math.PI],
    defaultU: 0.8,
    defaultV: Math.PI / 4,
    r: (u, v) => [u * Math.cos(v), u * Math.sin(v), 2 - u * Math.sin(v)],
    boundaryCurve: (t) => [1.5 * Math.cos(t), 1.5 * Math.sin(t), 2 - 1.5 * Math.sin(t)],
    boundaryTRange: [0, 2 * Math.PI],
    F: (x, y, z) => [z, x, y],
    H: () => 1,
    exactNote: { th: 'curl F = ⟨1,1,1⟩, n ∥ ⟨0,1,1⟩ → สอดคล้องกันทั้งสองฝั่ง!', en: 'curl F = ⟨1,1,1⟩, n ∥ ⟨0,1,1⟩ → Both sides match!' },
  },
  {
    id: 'ex5_13_div',
    tab: 'stokes_div_thm',
    label: { th: 'ตัวอย่าง 5.13 / รูป 5.3(b): ทฤษฎีบทไดเวอร์เจนซ์ (พาราโบลอยด์/ทรงตัน)', en: 'Ex 5.13 / Fig 5.3(b): Divergence Theorem Solid' },
    latex: String.raw`\iint_{\partial E} \mathbf{F}\cdot\mathbf{n}\,dS = \iiint_E \operatorname{div}\mathbf{F}\,dV,\quad \mathbf{F}=\langle x, y, z \rangle`,
    uRange: [0.02, 2],
    vRange: [0, 2 * Math.PI],
    defaultU: 1.0,
    defaultV: 0.5,
    r: (u, v) => [u * Math.cos(v), u * Math.sin(v), 0.5 * u * u],
    rCap: (u, v) => [u * Math.cos(v), u * Math.sin(v), 2],
    uCapRange: [0.02, 2],
    vCapRange: [0, 2 * Math.PI],
    F: (x, y, z) => [x, y, z],
    H: () => 3,
    exactNote: { th: 'เทียบกับ Ex 5.8: ปริมาตร E = 4π, div F = 3 → ฟลักซ์ = 12π', en: 'Vol(E) = 4π, div F = 3 → Net Flux = 12π' },
  },
  {
    id: 'remark5_1_tb',
    tab: 'stokes_div_thm',
    label: { th: 'หมายเหตุ 5.1: TB Phase Space (div F < 0 ปริมาตรหดตัว)', en: 'Remark 5.1: TB Phase Space (div F < 0)' },
    latex: String.raw`\mathbf{F} = \langle -0.8x,\; -0.8y,\; -0.8z \rangle \implies \operatorname{div}\mathbf{F} = -2.4 < 0`,
    uRange: [0.15, Math.PI - 0.15],
    vRange: [0, 2 * Math.PI],
    defaultU: Math.PI / 3,
    defaultV: Math.PI / 4,
    r: (u, v) => [1.8 * Math.sin(u) * Math.cos(v), 1.8 * Math.sin(u) * Math.sin(v), 1.8 * Math.cos(u)],
    F: (x, y, z) => [-0.8 * x, -0.8 * y, -0.8 * z],
    H: () => -2.4,
    exactNote: { th: 'ฟลักซ์ติดลบ (ลูกศรพุ่งเข้า) → ระบบหดตัวสู่สมดุล (Dissipative)', en: 'Negative flux (inward) → Dissipative contraction' },
  },
];

export function clampPoint(p: Vec3Tuple, min = -6, max = 6): Vec3Tuple {
  return [
    Math.max(min, Math.min(max, p[0])),
    Math.max(min, Math.min(max, p[1])),
    Math.max(min, Math.min(max, p[2])),
  ];
}
