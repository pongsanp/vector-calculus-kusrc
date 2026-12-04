import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { CameraPreset, ChapterId, Ch1State, Ch2State, Ch3State, Ch4State, Ch5State, ViewerSettings } from '../types';
import { buildCh1Scene, getCh1Extent } from '../scenes/sceneCh1';
import { buildCh2Scene } from '../scenes/sceneCh2';
import { buildCh3Scene } from '../scenes/sceneCh3';
import { buildCh4Scene } from '../scenes/sceneCh4';
import { buildCh5Scene } from '../scenes/sceneCh5';
import { BOX_LIMIT } from '../math/coords';

const DPI_300_PPM = 11811; // 300 dots per inch in pixels per meter

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

/** Insert a 300-DPI pHYs chunk right after IHDR so print tools read 300 DPI natively. */
function injectPng300Dpi(pngBytes: Uint8Array): Uint8Array {
  const view = new DataView(pngBytes.buffer, pngBytes.byteOffset, pngBytes.byteLength);
  if (pngBytes.length < 33) return pngBytes;
  const ihdrLen = view.getUint32(8, false);
  const insertPos = 8 + 12 + ihdrLen;
  if (insertPos > pngBytes.length) return pngBytes;

  const chunk = new Uint8Array(4 + 4 + 9 + 4);
  const cv = new DataView(chunk.buffer);
  cv.setUint32(0, 9, false);
  chunk.set([0x70, 0x48, 0x59, 0x73], 4); // 'pHYs'
  cv.setUint32(8, DPI_300_PPM, false);
  cv.setUint32(12, DPI_300_PPM, false);
  chunk[16] = 1; // meter unit
  cv.setUint32(17, crc32(chunk.subarray(4, 17)), false);

  const out = new Uint8Array(pngBytes.length + chunk.length);
  out.set(pngBytes.subarray(0, insertPos), 0);
  out.set(chunk, insertPos);
  out.set(pngBytes.subarray(insertPos), insertPos + chunk.length);
  return out;
}

export interface ThreeViewportHandle {
  setCameraPreset: (preset: CameraPreset) => void;
  capturePng: (filename?: string) => void;
}

interface ThreeViewportProps {
  chapter: ChapterId;
  ch1: Ch1State;
  ch2: Ch2State;
  ch3: Ch3State;
  ch4: Ch4State;
  ch5: Ch5State;
  viewer: ViewerSettings;
}

function disposeGroup(group: THREE.Group) {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Sprite) {
      if ('geometry' in obj && obj.geometry) obj.geometry.dispose();
      const mat = obj.material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => m.dispose());
      } else if (mat) {
        if (mat instanceof THREE.SpriteMaterial && mat.map) mat.map.dispose();
        mat.dispose();
      }
    }
  });
  group.clear();
}

export const ThreeViewport = forwardRef<ThreeViewportHandle, ThreeViewportProps>(
  function ThreeViewport({ chapter, ch1, ch2, ch3, ch4, ch5, viewer }, ref) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const controlsRef = useRef<OrbitControls | null>(null);
    const contentGroupRef = useRef<THREE.Group | null>(null);

    const extent = chapter === 1 ? getCh1Extent(ch1) : BOX_LIMIT + 1;

    useImperativeHandle(ref, () => ({
      setCameraPreset(preset: CameraPreset) {
        const cam = cameraRef.current;
        const ctrl = controlsRef.current;
        if (!cam || !ctrl) return;
        const dist = extent * 2.15;
        if (preset === 'iso') cam.position.set(dist * 0.72, dist * 0.62, dist * 0.78);
        else if (preset === 'top') cam.position.set(0.01, dist * 1.15, 0.01);
        else if (preset === 'front') cam.position.set(0, dist * 0.25, dist * 1.1);
        else cam.position.set(dist * 1.1, dist * 0.25, 0);
        ctrl.target.set(0, 0, 0);
        ctrl.update();
      },
      capturePng(filename = `vector-calculus-ch${chapter}.png`) {
        const renderer = rendererRef.current;
        const scene = sceneRef.current;
        const cam = cameraRef.current;
        const container = mountRef.current;
        if (!renderer || !scene || !cam || !container) return;

        const w = Math.max(1, container.clientWidth);
        const h = Math.max(1, container.clientHeight);
        const targetW = 2400; // 300 DPI at 8 in wide (~470 DPI at B5 text width)
        const targetH = Math.max(1, Math.round(targetW * (h / w)));

        const prevPixelRatio = renderer.getPixelRatio();
        const prevBg = scene.background;
        let dataUrl = '';
        try {
          if (!viewer.darkMode) {
            scene.background = new THREE.Color(0xffffff);
          }
          renderer.setPixelRatio(1);
          renderer.setSize(targetW, targetH, false);
          cam.aspect = targetW / targetH;
          cam.updateProjectionMatrix();
          renderer.render(scene, cam);
          dataUrl = renderer.domElement.toDataURL('image/png');
        } finally {
          scene.background = prevBg;
          renderer.setPixelRatio(prevPixelRatio);
          renderer.setSize(w, h, false);
          cam.aspect = w / h;
          cam.updateProjectionMatrix();
          renderer.render(scene, cam);
        }

        const base64 = dataUrl.split(',')[1];
        if (!base64) return;
        const bin = atob(base64);
        const raw = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) raw[i] = bin.charCodeAt(i);
        const dpiPng = injectPng300Dpi(raw);
        const blob = new Blob([dpiPng.buffer as ArrayBuffer], { type: 'image/png' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      },
    }));

    // Initialize WebGL Scene once
    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        45,
        Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
        0.1,
        200,
      );
      camera.position.set(8.2, 6.8, 8.8);

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true,
        alpha: false,
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(container.clientWidth, container.clientHeight);
      container.appendChild(renderer.domElement);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.minDistance = 2.5;
      controls.maxDistance = 42;

      const amb = new THREE.AmbientLight(0xffffff, 0.72);
      const dir1 = new THREE.DirectionalLight(0xffffff, 0.85);
      dir1.position.set(8, 12, 10);
      const dir2 = new THREE.DirectionalLight(0xbae6fd, 0.35);
      dir2.position.set(-10, -6, -8);
      scene.add(amb, dir1, dir2);

      const contentGroup = new THREE.Group();
      scene.add(contentGroup);

      sceneRef.current = scene;
      cameraRef.current = camera;
      rendererRef.current = renderer;
      controlsRef.current = controls;
      contentGroupRef.current = contentGroup;

      let raf = 0;
      const animate = () => {
        raf = requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
      };
      animate();

      const ro = new ResizeObserver(() => {
        if (!container) return;
        const w = Math.max(1, container.clientWidth);
        const h = Math.max(1, container.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
      ro.observe(container);

      return () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        controls.dispose();
        disposeGroup(contentGroup);
        renderer.dispose();
        if (renderer.domElement.parentElement === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }, []);

    // Update theme background & autoRotate
    useEffect(() => {
      if (sceneRef.current) {
        sceneRef.current.background = new THREE.Color(viewer.darkMode ? 0x0b1220 : 0xf8fafc);
      }
      if (controlsRef.current) {
        controlsRef.current.autoRotate = viewer.autoRotate;
        controlsRef.current.autoRotateSpeed = 1.4;
      }
    }, [viewer.darkMode, viewer.autoRotate]);

    // Rebuild chapter scene on state change
    useEffect(() => {
      const grp = contentGroupRef.current;
      if (!grp) return;
      disposeGroup(grp);
      if (chapter === 1) {
        buildCh1Scene(grp, ch1, viewer.darkMode, viewer.showGrid);
      } else if (chapter === 2) {
        buildCh2Scene(grp, ch2, viewer);
      } else if (chapter === 3) {
        buildCh3Scene(grp, ch3, viewer);
      } else if (chapter === 4) {
        buildCh4Scene(grp, ch4, viewer);
      } else {
        buildCh5Scene(grp, ch5, viewer);
      }
    }, [chapter, ch1, ch2, ch3, ch4, ch5, viewer]);

    return <div ref={mountRef} className="w-full h-full touch-none select-none" />;
  },
);
