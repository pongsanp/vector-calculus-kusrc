import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  Aux2DData,
  CameraPreset,
  ChapterId,
  Ch1State,
  Ch1Tab,
  Ch2State,
  Ch2Tab,
  Ch3State,
  Ch3Tab,
  Ch4State,
  Ch4Tab,
  Ch5State,
  Ch5Tab,
  ViewerSettings,
} from './types';
import {
  CH1_PRESETS,
  CH2_PRESETS,
  CH3_PRESETS,
  CH4_PRESETS,
  CH5_PRESETS,
} from './math/presets';
import {
  cosineSimilarity,
  fmtNum,
  fmtPoint,
  fmtVec,
  getOctant,
  pointToPlaneDistance,
  scalarTriple,
  skewLineDistance,
  vecAdd,
  vecAngleDeg,
  vecCross,
  vecDot,
  vecNorm,
  vecProj,
  vecScale,
  vecSub,
} from './math/vectors';
import {
  computeFrenetTNB,
  integrateScalarLine,
  integrateSurfaceFlux,
  integrateSurfaceScalar,
  integrateVectorLine,
  numericalCurl3D,
  numericalDiv3D,
  numericalGrad2D,
  numericalHessian2D,
  numericalJacobian2D,
  polygonalArcLength,
  simpson1D,
  surfacePartials,
} from './math/calculus';
import { computeGradientDescentPath } from './scenes/sceneCh3';
import { pickLang, TAB_LABELS } from './i18n/strings';
import { TopToolbar } from './components/TopToolbar';
import { ControlSidebar } from './components/ControlSidebar';
import { ThreeViewport, type ThreeViewportHandle } from './components/ThreeViewport';
import { FormulaBanner } from './components/FormulaBanner';
import { Aux2DCanvasCard } from './components/Aux2DCanvasCard';
import { DashboardLaserOverlay } from './components/DashboardLaserOverlay';

const INITIAL_CH1: Ch1State = {
  tab: 'dot_cosine_proj',
  presetId: 'ex1_5',
  coordSubMode: 'vector',
  plotStep: 3,
  highlightOctant: true,
  showPlaneProjections: true,
  showCoordPlanes: true,
  p1: [1, 2, 3],
  p2: [4, -1, 2],
  u: [3, 4, 5],
  v: [6, 8, 9],
  w: [8, 2, 1],
  scalarK: 1.5,
  arithmeticOp: 'add',
  slideProgress: 1,
  showArithParallelogram: true,
  showOctantBox: true,
  showUnitVectors: true,
  dotSubMode: 'dot_proj',
  showProjection: true,
  showAngleArc: true,
  reverseCrossOrder: false,
  showParallelogram: true,
  showTriangleArea: false,
  showParallelepiped: true,
  lineInputMode: 'point_dir',
  lineP0: [1, 0, 2],
  lineP2: [2, 2, 1],
  lineDir: [1, 2, -1],
  lineT: 0.5,
  isAnimatingT: false,
  showPositionVectors: true,
  showSecondLine: true,
  line2P0: [0, 1, 1],
  line2Dir: [2, -1, 1],
  planeNormal: [2, -1, 2],
  planePoint: [1, 0, 1],
  testPoint: [3, 2, 3],
  showHyperplaneMode: false,
};

const INITIAL_CH2: Ch2State = {
  tab: 'tnb_curvature',
  presetId: 'ex2_12_curvature',
  t: Math.PI / 2,
  h: 0.45,
  nSegments: 12,
  paramA: 2,
  paramB: 0.5,
  showIntersectionSurfaces: true,
  showSecantScaled: true,
  showOsculatingCircle: true,
  showFrenetFrame: true,
  playing: false,
};

const INITIAL_CH3: Ch3State = {
  tab: 'tangent_diff',
  presetId: 'ex3_1_tangent',
  x0: 1,
  y0: 1,
  dx: 0.4,
  dy: 0.3,
  thetaDeg: 35,
  eta: 0.25,
  gdSteps: 12,
  gdPlaying: false,
  subMode: 'jacobian',
  showTangentPlane: true,
  showLevelSlice: true,
  showThermal3D: false,
};

const INITIAL_CH4: Ch4State = {
  tab: 'greens_thm',
  presetId: 'ex4_16_annulus',
  tProgress: 0.35,
  nRibbon: 28,
  fieldScale: 1,
  comparePaths: true,
  showPotentialSurface: false,
  greenSubMode: 'curl',
  playing: false,
};

const INITIAL_CH5: Ch5State = {
  tab: 'stokes_div_thm',
  presetId: 'ex5_12_stokes',
  u0: 0.8,
  v0: Math.PI / 4,
  orientation: 'up',
  probePoint: [1, 1, 1],
  theoremMode: 'stokes',
  explodeFaces: 0,
  showProjectionR: true,
  showVectorField: true,
};

function parseInitialDeepLink(): {
  chapter: ChapterId;
  tab?: string;
  preset?: string;
} {
  if (typeof window === 'undefined') return { chapter: 1 };
  const params = new URLSearchParams(window.location.search);
  const chRaw = Number(params.get('ch'));
  const chapter: ChapterId =
    chRaw === 1 || chRaw === 2 || chRaw === 3 || chRaw === 4 || chRaw === 5 ? chRaw : 1;
  return {
    chapter,
    tab: params.get('tab') ?? undefined,
    preset: params.get('preset') ?? undefined,
  };
}

export default function App() {
  const initialLink = useMemo(() => parseInitialDeepLink(), []);
  const [chapter, setChapter] = useState<ChapterId>(initialLink.chapter);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [laserActive, setLaserActive] = useState(false);
  const [presentationMode, setPresentationMode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [viewer, setViewer] = useState<ViewerSettings>({
    wireframe: false,
    transparent: false,
    showGrid: true,
    autoRotate: false,
    darkMode: false,
    lang: 'th',
  });

  const [ch1, setCh1] = useState<Ch1State>(INITIAL_CH1);
  const [ch2, setCh2] = useState<Ch2State>(INITIAL_CH2);
  const [ch3, setCh3] = useState<Ch3State>(INITIAL_CH3);
  const [ch4, setCh4] = useState<Ch4State>(INITIAL_CH4);
  const [ch5, setCh5] = useState<Ch5State>(INITIAL_CH5);

  const viewportHostRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<ThreeViewportHandle | null>(null);

  const selectPreset = useCallback((ch: ChapterId, presetId: string) => {
    setChapter(ch);
    if (ch === 1) {
      const p = CH1_PRESETS.find((x) => x.id === presetId);
      if (p) setCh1((prev) => ({ ...prev, ...p.patch, presetId: p.id }));
    } else if (ch === 2) {
      const p = CH2_PRESETS.find((x) => x.id === presetId);
      if (p) {
        setCh2((prev) => ({
          ...prev,
          tab: p.tab,
          presetId: p.id,
          t: p.defaultT,
          paramA: p.defaultA,
          paramB: p.defaultB,
        }));
      }
    } else if (ch === 3) {
      const p = CH3_PRESETS.find((x) => x.id === presetId);
      if (p) {
        setCh3((prev) => ({
          ...prev,
          tab: p.tab,
          presetId: p.id,
          x0: p.defaultX0,
          y0: p.defaultY0,
          eta: p.defaultEta ?? prev.eta,
          subMode: p.id === 'ex3_11_jacobian' ? 'jacobian' : 'hessian',
        }));
      }
    } else if (ch === 4) {
      const p = CH4_PRESETS.find((x) => x.id === presetId);
      if (p) {
        setCh4((prev) => ({
          ...prev,
          tab: p.tab,
          presetId: p.id,
        }));
      }
    } else {
      const p = CH5_PRESETS.find((x) => x.id === presetId);
      if (p) {
        setCh5((prev) => ({
          ...prev,
          tab: p.tab,
          presetId: p.id,
          u0: p.defaultU,
          v0: p.defaultV,
          theoremMode: p.id === 'ex5_12_stokes' ? 'stokes' : 'divergence',
        }));
      }
    }
  }, []);

  // Apply URL deep link on first mount
  useEffect(() => {
    const { chapter: ch, tab, preset } = initialLink;
    if (preset) {
      selectPreset(ch, preset);
    }
    if (tab) {
      if (ch === 1) setCh1((prev) => ({ ...prev, tab: tab as Ch1Tab }));
      if (ch === 2) setCh2((prev) => ({ ...prev, tab: tab as Ch2Tab }));
      if (ch === 3) setCh3((prev) => ({ ...prev, tab: tab as Ch3Tab }));
      if (ch === 4) setCh4((prev) => ({ ...prev, tab: tab as Ch4Tab }));
      if (ch === 5) setCh5((prev) => ({ ...prev, tab: tab as Ch5Tab }));
    }
  }, [initialLink, selectPreset]);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', viewer.darkMode);
  }, [viewer.darkMode]);

  // Animation loop for Ch1, Ch2 & Ch4
  useEffect(() => {
    if (chapter === 1 && ch1.tab === 'lines_planes' && ch1.isAnimatingT) {
      const timer = window.setInterval(() => {
        setCh1((prev) => ({
          ...prev,
          lineT: prev.lineT >= 2 ? -2 : prev.lineT + 0.05,
        }));
      }, 35);
      return () => window.clearInterval(timer);
    }
    if (chapter === 2 && ch2.playing) {
      const preset = CH2_PRESETS.find((p) => p.id === ch2.presetId) ?? CH2_PRESETS[0];
      const [tMin, tMax] = preset.tRange;
      const timer = window.setInterval(() => {
        setCh2((prev) => {
          const next = prev.t + (tMax - tMin) / 140;
          return { ...prev, t: next > tMax ? tMin : next };
        });
      }, 30);
      return () => window.clearInterval(timer);
    }
    if (chapter === 4 && ch4.playing) {
      const timer = window.setInterval(() => {
        setCh4((prev) => ({
          ...prev,
          tProgress: prev.tProgress >= 1 ? 0 : prev.tProgress + 0.012,
        }));
      }, 30);
      return () => window.clearInterval(timer);
    }
    return undefined;
  }, [chapter, ch1.tab, ch1.isAnimatingT, ch2.playing, ch2.presetId, ch4.playing]);

  const activeTab =
    chapter === 1
      ? ch1.tab
      : chapter === 2
        ? ch2.tab
        : chapter === 3
          ? ch3.tab
          : chapter === 4
            ? ch4.tab
            : ch5.tab;

  const activePresetId =
    chapter === 1
      ? ch1.presetId
      : chapter === 2
        ? ch2.presetId
        : chapter === 3
          ? ch3.presetId
          : chapter === 4
            ? ch4.presetId
            : ch5.presetId;

  const handleCopyLink = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('ch', String(chapter));
    url.searchParams.set('tab', activeTab);
    url.searchParams.set('preset', activePresetId);
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  }, [chapter, activeTab, activePresetId]);

  const handleTogglePresentation = useCallback(() => {
    setPresentationMode((prev) => {
      const next = !prev;
      setSidebarOpen(!next);
      return next;
    });
  }, []);

  // Compute live Banner & Aux 2D Card
  const { bannerTitle, bannerLatex, bannerReadout, bannerNote, aux2d } = useMemo<{
    bannerTitle: string;
    bannerLatex: string;
    bannerReadout?: string;
    bannerNote?: string;
    aux2d: Aux2DData;
  }>(() => {
    const lang = viewer.lang;
    const title = pickLang(TAB_LABELS[activeTab], lang);
    const noneAux: Aux2DData = { kind: 'none', title: { th: '', en: '' }, payload: {} };

    if (chapter === 1) {
      if (ch1.tab === 'coords_vec') {
        if (ch1.coordSubMode === 'single_point') {
          const oct = getOctant(ch1.p2);
          return {
            bannerTitle: title,
            bannerLatex: String.raw`P = ${fmtPoint(ch1.p2)},\quad \|\overrightarrow{OP}\| = ${fmtNum(vecNorm(ch1.p2), 3)}`,
            bannerReadout: `${pickLang(oct, lang)} · Step ${ch1.plotStep}/3`,
            aux2d: noneAux,
          };
        }
        const diff = vecSub(ch1.p2, ch1.p1);
        const norm = vecNorm(diff);
        const oct = getOctant(ch1.p1);
        return {
          bannerTitle: title,
          bannerLatex: String.raw`\overrightarrow{P_1P_2} = ${fmtVec(diff)},\quad \|\overrightarrow{P_1P_2}\| = ${fmtNum(norm, 3)}`,
          bannerReadout: `P1 ${fmtPoint(ch1.p1)} (${pickLang(oct, lang)})`,
          aux2d: noneAux,
        };
      }
      if (ch1.tab === 'arithmetic') {
        const res =
          ch1.arithmeticOp === 'add'
            ? vecAdd(ch1.u, ch1.v)
            : ch1.arithmeticOp === 'sub'
              ? vecSub(ch1.u, ch1.v)
              : vecScale(ch1.u, ch1.scalarK);
        const opLatex =
          ch1.arithmeticOp === 'add'
            ? String.raw`\mathbf{u} + \mathbf{v}`
            : ch1.arithmeticOp === 'sub'
              ? String.raw`\mathbf{u} - \mathbf{v}`
              : String.raw`${fmtNum(ch1.scalarK)}\mathbf{u}`;
        return {
          bannerTitle: title,
          bannerLatex: String.raw`${opLatex} = ${fmtVec(res)}`,
          bannerReadout: `‖Result‖ = ${fmtNum(vecNorm(res), 3)}`,
          aux2d: noneAux,
        };
      }
      if (ch1.tab === 'dot_cosine_proj') {
        if (ch1.dotSubMode === 'dir_angles') {
          const alpha = vecAngleDeg(ch1.u, [1, 0, 0]) ?? 0;
          const beta = vecAngleDeg(ch1.u, [0, 1, 0]) ?? 0;
          const gamma = vecAngleDeg(ch1.u, [0, 0, 1]) ?? 0;
          return {
            bannerTitle: title,
            bannerLatex: String.raw`\cos\alpha=${fmtNum(Math.cos((alpha * Math.PI) / 180), 3)},\;\cos\beta=${fmtNum(Math.cos((beta * Math.PI) / 180), 3)},\;\cos\gamma=${fmtNum(Math.cos((gamma * Math.PI) / 180), 3)}`,
            bannerReadout: `α=${fmtNum(alpha, 1)}°  |  β=${fmtNum(beta, 1)}°  |  γ=${fmtNum(gamma, 1)}°`,
            aux2d: noneAux,
          };
        }
        const dot = vecDot(ch1.u, ch1.v);
        const sim = cosineSimilarity(ch1.u, ch1.v) ?? 0;
        const deg = vecAngleDeg(ch1.u, ch1.v) ?? 0;
        const proj = vecProj(ch1.u, ch1.v);
        return {
          bannerTitle: title,
          bannerLatex: String.raw`\mathbf{u}\cdot\mathbf{v} = ${fmtNum(dot)},\quad \operatorname{sim}(\mathbf{u},\mathbf{v}) = ${fmtNum(sim, 4)},\quad \theta = ${fmtNum(deg, 1)}^\circ`,
          bannerReadout: proj
            ? `Proj_v u = (${proj.map((x) => fmtNum(x, 2)).join(', ')})`
            : undefined,
          aux2d: {
            kind: 'cosine_circle',
            title: { th: 'มุม & Cosine Similarity', en: 'Angle & Cosine Similarity' },
            subtitle: { th: `cos θ = ${fmtNum(sim, 4)}`, en: `cos θ = ${fmtNum(sim, 4)}` },
            payload: { sim },
          },
        };
      }
      if (ch1.tab === 'cross_triple') {
        const first = ch1.reverseCrossOrder ? ch1.v : ch1.u;
        const second = ch1.reverseCrossOrder ? ch1.u : ch1.v;
        const cross = vecCross(first, second);
        const area = vecNorm(cross);
        const vol = Math.abs(scalarTriple(ch1.u, ch1.v, ch1.w));
        const labelExpr = ch1.reverseCrossOrder ? String.raw`\mathbf{v}\times\mathbf{u}` : String.raw`\mathbf{u}\times\mathbf{v}`;
        return {
          bannerTitle: title,
          bannerLatex: String.raw`${labelExpr} = ${fmtVec(cross)},\quad \text{Area} = ${fmtNum(ch1.showTriangleArea ? area / 2 : area, 3)}`,
          bannerReadout: `Parallelepiped Volume |u · (v × w)| = ${fmtNum(vol, 3)}`,
          aux2d: noneAux,
        };
      }
      if (ch1.showSecondLine) {
        const effDir =
          ch1.lineInputMode === 'two_points' ? vecSub(ch1.lineP2, ch1.lineP0) : ch1.lineDir;
        const skew = skewLineDistance(ch1.lineP0, effDir, ch1.line2P0, ch1.line2Dir);
        return {
          bannerTitle: title,
          bannerLatex: String.raw`L_1: ${fmtPoint(ch1.lineP0)} + t${fmtVec(effDir)}`,
          bannerReadout: `${pickLang(skew.relation, lang)} · d = ${fmtNum(skew.distance, 3)}`,
          aux2d: noneAux,
        };
      }
      const { distance } = pointToPlaneDistance(ch1.testPoint, ch1.planePoint, ch1.planeNormal);
      return {
        bannerTitle: title,
        bannerLatex: String.raw`\mathbf{n}\cdot(\mathbf{x}-\mathbf{P}_0)=0,\quad \mathbf{n}=${fmtVec(ch1.planeNormal)}`,
        bannerReadout: `Distance(Q, Plane) = ${fmtNum(distance, 3)}`,
        aux2d: noneAux,
      };
    }

    if (chapter === 2) {
      const preset = CH2_PRESETS.find((p) => p.id === ch2.presetId) ?? CH2_PRESETS[0];
      const rFn = preset.r(ch2.paramA, ch2.paramB);
      const frenet = computeFrenetTNB(rFn, ch2.t);
      const [tMin, tMax] = preset.tRange;

      if (ch2.tab === 'arc_length') {
        const { approx } = polygonalArcLength(rFn, tMin, tMax, ch2.nSegments);
        const exact = simpson1D((t) => computeFrenetTNB(rFn, t).speed, tMin, tMax, 120);
        return {
          bannerTitle: pickLang(preset.label, lang),
          bannerLatex: preset.latex,
          bannerReadout: `Polygonal (n=${ch2.nSegments}): ${fmtNum(approx, 4)}  |  Exact L: ${fmtNum(exact, 4)}`,
          bannerNote: preset.exactNote ? pickLang(preset.exactNote, lang) : undefined,
          aux2d: noneAux,
        };
      }

      const samples = 48;
      const kappas: number[] = [];
      for (let i = 0; i <= samples; i++) {
        const ti = tMin + (i / samples) * (tMax - tMin);
        kappas.push(computeFrenetTNB(rFn, ti).kappa);
      }
      const currentIdx = Math.round(((ch2.t - tMin) / Math.max(1e-6, tMax - tMin)) * samples);

      return {
        bannerTitle: pickLang(preset.label, lang),
        bannerLatex: preset.latex,
        bannerReadout: `‖v‖=${fmtNum(frenet.speed, 3)}  |  κ=${fmtNum(frenet.kappa, 3)}  |  ρ=${Number.isFinite(frenet.rho) ? fmtNum(frenet.rho, 3) : '∞'}`,
        bannerNote: preset.exactNote ? pickLang(preset.exactNote, lang) : undefined,
        aux2d: {
          kind: 'curvature',
          title: { th: 'กราฟความโค้ง κ(t)', en: 'Curvature κ(t)' },
          subtitle: { th: `κ = ${fmtNum(frenet.kappa, 3)}`, en: `κ = ${fmtNum(frenet.kappa, 3)}` },
          payload: { kappas, currentIdx },
        },
      };
    }

    if (chapter === 3) {
      const preset = CH3_PRESETS.find((p) => p.id === ch3.presetId) ?? CH3_PRESETS[0];
      const z0 = preset.f(ch3.x0, ch3.y0);
      const [fx, fy] = numericalGrad2D(preset.f, ch3.x0, ch3.y0);
      const trail2D =
        ch3.tab === 'grad_descent'
          ? computeGradientDescentPath(preset.f, ch3.x0, ch3.y0, ch3.eta, ch3.gdSteps).map(
              (p) => [p[0], p[1]] as [number, number],
            )
          : ([[ch3.x0, ch3.y0]] as Array<[number, number]>);

      let readout = `∇f(${fmtNum(ch3.x0)}, ${fmtNum(ch3.y0)}) = ⟨${fmtNum(fx, 3)}, ${fmtNum(fy, 3)}⟩`;
      if (ch3.tab === 'tangent_diff') {
        const dz = fx * ch3.dx + fy * ch3.dy;
        const deltaZ = preset.f(ch3.x0 + ch3.dx, ch3.y0 + ch3.dy) - z0;
        readout = `dz = ${fmtNum(dz, 4)}  vs  Δz = ${fmtNum(deltaZ, 4)}  (|err| = ${fmtNum(Math.abs(deltaZ - dz), 4)})`;
      } else if (ch3.tab === 'dir_deriv_grad') {
        const rad = (ch3.thetaDeg * Math.PI) / 180;
        const duf = fx * Math.cos(rad) + fy * Math.sin(rad);
        readout = `D_u f = ${fmtNum(duf, 3)}  (max ‖∇f‖ = ${fmtNum(Math.hypot(fx, fy), 3)})`;
      } else if (ch3.tab === 'jacobian_hessian') {
        if (ch3.subMode === 'jacobian' && preset.F) {
          const j = numericalJacobian2D(preset.F, ch3.x0, ch3.y0);
          readout = `det(J_F) = ${fmtNum(j.det, 3)}  |  J = [[${fmtNum(j.a, 2)}, ${fmtNum(j.b, 2)}], [${fmtNum(j.c, 2)}, ${fmtNum(j.d, 2)}]]`;
        } else {
          const h = numericalHessian2D(preset.f, ch3.x0, ch3.y0);
          readout = `D = fxx·fyy - fxy² = ${fmtNum(h.det, 3)}  (fxx = ${fmtNum(h.fxx, 2)})`;
        }
      }

      return {
        bannerTitle: pickLang(preset.label, lang),
        bannerLatex: preset.latex,
        bannerReadout: readout,
        bannerNote: preset.exactNote ? pickLang(preset.exactNote, lang) : undefined,
        aux2d: {
          kind: 'contour_gd',
          title: { th: 'เส้นชั้นระดับ & ทิศทาง', en: 'Level Curves & Path' },
          payload: { f: preset.f, trail: trail2D, domain: preset.domain },
        },
      };
    }

    if (chapter === 4) {
      const preset = CH4_PRESETS.find((p) => p.id === ch4.presetId) ?? CH4_PRESETS[0];
      const [tMin, tMax] = preset.tRange;
      let readout = '';
      if (ch4.tab === 'scalar_ribbon') {
        const val = integrateScalarLine(preset.fScalar, preset.r, tMin, tMax, 120);
        readout = `∫_C f ds ≈ ${fmtNum(val, 4)}`;
      } else if (ch4.tab === 'path_indep' && preset.rAlt) {
        const w1 = integrateVectorLine(preset.F, preset.r, tMin, tMax, 120);
        const w2 = integrateVectorLine(preset.F, preset.rAlt, tMin, tMax, 120);
        readout = `∫_{C1} F·dr ≈ ${fmtNum(w1, 4)}  |  ∫_{C2} F·dr ≈ ${fmtNum(w2, 4)}`;
      } else {
        const w = integrateVectorLine(preset.F, preset.r, tMin, tMax, 120);
        readout = `∮ / ∫_C F·dr ≈ ${fmtNum(w, 4)}`;
      }
      return {
        bannerTitle: pickLang(preset.label, lang),
        bannerLatex: preset.latex,
        bannerReadout: readout,
        bannerNote: pickLang(preset.exactNote, lang),
        aux2d: noneAux,
      };
    }

    // Chapter 5
    const preset = CH5_PRESETS.find((p) => p.id === ch5.presetId) ?? CH5_PRESETS[0];
    const sign: 1 | -1 = ch5.orientation === 'up' ? 1 : -1;
    let readout = '';
    if (ch5.tab === 'param_surface') {
      const area = integrateSurfaceScalar(() => 1, preset.r, preset.uRange, preset.vRange);
      const { areaElement } = surfacePartials(preset.r, ch5.u0, ch5.v0);
      readout = `‖r_u × r_v‖ = ${fmtNum(areaElement, 3)}  |  Total Surface Area ≈ ${fmtNum(area, 3)}`;
    } else if (ch5.tab === 'curl_div_probe') {
      const [px, py, pz] = ch5.probePoint;
      const curl = numericalCurl3D(preset.F, px, py, pz);
      const div = numericalDiv3D(preset.F, px, py, pz);
      readout = `curl F = ⟨${curl.map((c) => fmtNum(c, 2)).join(', ')}⟩  |  div F = ${fmtNum(div, 3)}`;
    } else {
      const mainFlux = integrateSurfaceFlux(preset.F, preset.r, preset.uRange, preset.vRange, sign);
      const capFlux =
        preset.rCap && preset.uCapRange && preset.vCapRange
          ? integrateSurfaceFlux(preset.F, preset.rCap, preset.uCapRange, preset.vCapRange, sign)
          : 0;
      readout = `Surface Flux ∬ (F·n) dS ≈ ${fmtNum(mainFlux + capFlux, 3)}`;
    }

    const uFrac = (ch5.u0 - preset.uRange[0]) / Math.max(1e-6, preset.uRange[1] - preset.uRange[0]);
    const vFrac = (ch5.v0 - preset.vRange[0]) / Math.max(1e-6, preset.vRange[1] - preset.vRange[0]);

    return {
      bannerTitle: pickLang(preset.label, lang),
      bannerLatex: preset.latex,
      bannerReadout: readout,
      bannerNote: pickLang(preset.exactNote, lang),
      aux2d:
        ch5.tab === 'param_surface'
          ? {
              kind: 'uv_domain',
              title: { th: 'โดเมนพารามิเตอร์ (u, v)', en: 'Parameter Domain (u, v)' },
              payload: { uFrac, vFrac },
            }
          : noneAux,
    };
  }, [chapter, activeTab, ch1, ch2, ch3, ch4, ch5, viewer.lang]);

  return (
    <div className="h-dvh w-screen flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <TopToolbar
        chapter={chapter}
        onChangeChapter={setChapter}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        viewer={viewer}
        onUpdateViewer={(patch) => setViewer((prev) => ({ ...prev, ...patch }))}
        onCameraPreset={(p: CameraPreset) => viewportRef.current?.setCameraPreset(p)}
        laserActive={laserActive}
        onToggleLaser={() => setLaserActive((v) => !v)}
        presentationMode={presentationMode}
        onTogglePresentation={handleTogglePresentation}
        onCapturePng={() => viewportRef.current?.capturePng(`02731211-ch${chapter}-${activePresetId}.png`)}
        copiedLink={copiedLink}
        onCopyLink={handleCopyLink}
      />

      <div className="flex-1 flex min-h-0 relative overflow-hidden">
        <ControlSidebar
          open={sidebarOpen}
          chapter={chapter}
          lang={viewer.lang}
          ch1={ch1}
          ch2={ch2}
          ch3={ch3}
          ch4={ch4}
          ch5={ch5}
          onChangeCh1={(patch) => setCh1((prev) => ({ ...prev, ...patch }))}
          onChangeCh2={(patch) => setCh2((prev) => ({ ...prev, ...patch }))}
          onChangeCh3={(patch) => setCh3((prev) => ({ ...prev, ...patch }))}
          onChangeCh4={(patch) => setCh4((prev) => ({ ...prev, ...patch }))}
          onChangeCh5={(patch) => setCh5((prev) => ({ ...prev, ...patch }))}
          onSelectPreset={selectPreset}
        />

        <main ref={viewportHostRef} className="flex-1 relative min-w-0 h-full overflow-hidden">
          <ThreeViewport
            ref={viewportRef}
            chapter={chapter}
            ch1={ch1}
            ch2={ch2}
            ch3={ch3}
            ch4={ch4}
            ch5={ch5}
            viewer={viewer}
          />

          {/* Floating HUD */}
          <div className="absolute inset-0 pointer-events-none p-3 sm:p-4 flex flex-col justify-between z-20">
            <div className="flex items-start justify-between gap-3">
              <FormulaBanner
                title={bannerTitle}
                latex={bannerLatex}
                readout={bannerReadout}
                note={bannerNote}
                lang={viewer.lang}
              />
              <Aux2DCanvasCard data={aux2d} darkMode={viewer.darkMode} lang={viewer.lang} />
            </div>
          </div>

          <DashboardLaserOverlay
            active={laserActive}
            containerRef={viewportHostRef}
            onClose={() => setLaserActive(false)}
            lang={viewer.lang}
          />
        </main>
      </div>
    </div>
  );
}
