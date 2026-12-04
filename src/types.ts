export type ChapterId = 1 | 2 | 3 | 4 | 5;
export type AppLang = 'th' | 'en';
export type CameraPreset = 'iso' | 'top' | 'front' | 'side';
export type Vec3Tuple = [number, number, number];
export type AxisName = 'x' | 'y' | 'z';

export type Ch1Tab = 'coords_vec' | 'arithmetic' | 'dot_cosine_proj' | 'cross_triple' | 'lines_planes';
export type Ch2Tab = 'space_curves' | 'deriv_motion' | 'arc_length' | 'tnb_curvature';
export type Ch3Tab = 'tangent_diff' | 'dir_deriv_grad' | 'grad_descent' | 'jacobian_hessian';
export type Ch4Tab = 'scalar_ribbon' | 'vector_work' | 'path_indep' | 'greens_thm';
export type Ch5Tab = 'param_surface' | 'orientation_flux' | 'curl_div_probe' | 'stokes_div_thm';

export type ModuleTab = Ch1Tab | Ch2Tab | Ch3Tab | Ch4Tab | Ch5Tab;

export interface BilingualLabel {
  th: string;
  en: string;
}

export interface ViewerSettings {
  wireframe: boolean;
  transparent: boolean;
  showGrid: boolean;
  autoRotate: boolean;
  darkMode: boolean;
  lang: AppLang;
}

export interface Ch1State {
  tab: Ch1Tab;
  presetId: string;
  coordSubMode: 'single_point' | 'vector';
  plotStep: 1 | 2 | 3;
  highlightOctant: boolean;
  showPlaneProjections: boolean;
  showCoordPlanes: boolean;
  p1: Vec3Tuple;
  p2: Vec3Tuple;
  u: Vec3Tuple;
  v: Vec3Tuple;
  w: Vec3Tuple;
  scalarK: number;
  arithmeticOp: 'add' | 'sub' | 'scale';
  slideProgress: number;
  showArithParallelogram: boolean;
  showOctantBox: boolean;
  showUnitVectors: boolean;
  dotSubMode: 'dot_proj' | 'dir_angles';
  showProjection: boolean;
  showAngleArc: boolean;
  reverseCrossOrder: boolean;
  showParallelogram: boolean;
  showTriangleArea: boolean;
  showParallelepiped: boolean;
  lineInputMode: 'point_dir' | 'two_points';
  lineP0: Vec3Tuple;
  lineP2: Vec3Tuple;
  lineDir: Vec3Tuple;
  lineT: number;
  isAnimatingT: boolean;
  showPositionVectors: boolean;
  showSecondLine: boolean;
  line2P0: Vec3Tuple;
  line2Dir: Vec3Tuple;
  planeNormal: Vec3Tuple;
  planePoint: Vec3Tuple;
  testPoint: Vec3Tuple;
  showHyperplaneMode: boolean;
}

export interface Ch2State {
  tab: Ch2Tab;
  presetId: string;
  t: number;
  h: number;
  nSegments: number;
  paramA: number;
  paramB: number;
  showIntersectionSurfaces: boolean;
  showSecantScaled: boolean;
  showOsculatingCircle: boolean;
  showFrenetFrame: boolean;
  playing: boolean;
}

export interface Ch3State {
  tab: Ch3Tab;
  presetId: string;
  x0: number;
  y0: number;
  dx: number;
  dy: number;
  thetaDeg: number;
  eta: number;
  gdSteps: number;
  gdPlaying: boolean;
  subMode: 'jacobian' | 'hessian';
  showTangentPlane: boolean;
  showLevelSlice: boolean;
  showThermal3D: boolean;
}

export interface Ch4State {
  tab: Ch4Tab;
  presetId: string;
  tProgress: number;
  nRibbon: number;
  fieldScale: number;
  comparePaths: boolean;
  showPotentialSurface: boolean;
  greenSubMode: 'curl' | 'flux';
  playing: boolean;
}

export interface Ch5State {
  tab: Ch5Tab;
  presetId: string;
  u0: number;
  v0: number;
  orientation: 'up' | 'down';
  probePoint: Vec3Tuple;
  theoremMode: 'stokes' | 'divergence';
  explodeFaces: number;
  showProjectionR: boolean;
  showVectorField: boolean;
}

export interface Aux2DData {
  kind: 'cosine_circle' | 'curvature' | 'contour_gd' | 'vector_green' | 'uv_domain' | 'none';
  title: BilingualLabel;
  subtitle?: BilingualLabel;
  payload: Record<string, unknown>;
}
