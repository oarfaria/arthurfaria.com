import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// A transparent WebGL canvas filling `el`, with a studio environment for
// reflections, kept at the element's size. The page behind it is the
// background, so the slide's colours stay in CSS.
export function createStage(el: HTMLDivElement, { fov = 30, z = 10, shadows = false, reflections = 1 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  // Neutral keeps the brand colours saturated (ACES washes them out).
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = environment;
  scene.environmentIntensity = reflections;

  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 1000);
  camera.position.set(0, 0, z);

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = el;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(el);
  resize();

  return {
    THREE,
    renderer,
    scene,
    camera,
    render: () => renderer.render(scene, camera),
    dispose: () => {
      observer.disconnect();
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose();
        const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
        materials.forEach((m) => {
          Object.values(m).forEach((v) => v instanceof THREE.Texture && v.dispose());
          m.dispose();
        });
      });
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

// Gradient stops ([offset 0..1, css colour]) sampled at t.
export function gradientAt(stops: [number, string][], t: number, out = new THREE.Color()): THREE.Color {
  const a = new THREE.Color();
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0] || i === stops.length - 1) {
      const [o0, c0] = stops[i - 1];
      const [o1, c1] = stops[i];
      const k = Math.min(Math.max((t - o0) / (o1 - o0 || 1), 0), 1);
      return out.set(c0).lerp(a.set(c1), k);
    }
  }
  return out.set(stops[0][1]);
}

// A solar panel's cells: dark blue, with a light grid.
export function solarCells(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#1c2b6b";
  ctx.fillRect(0, 0, 256, 160);
  ctx.fillStyle = "#8fb3ff";
  for (let x = 0; x <= 256; x += 32) ctx.fillRect(x - 1.5, 0, 3, 160);
  for (let y = 0; y <= 160; y += 32) ctx.fillRect(0, y - 1.5, 256, 3);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// A soft round glow, for sprites (a sun, a light).
export function radialGlow(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,0.9)");
  g.addColorStop(0.3, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

// An image file as a texture; the stage redraws once it has loaded.
export function imageTexture(src: string, onLoad: () => void): THREE.Texture {
  const texture = new THREE.TextureLoader().load(src, onLoad);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

// The pointer's position over el, from -1 to 1 on each axis, for scenes
// that lean toward it. Call stop() on dispose.
export function trackPointer(el: HTMLElement) {
  const pointer = { x: 0, y: 0, stop: () => el.removeEventListener("pointermove", onMove) };
  const onMove = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
  };
  el.addEventListener("pointermove", onMove);
  return pointer;
}

// 0 → 1 over `duration` seconds from `start`, easing out.
export function easeIn(t: number, duration: number, start = 0): number {
  const k = Math.min(Math.max((t - start) / duration, 0), 1);
  return 1 - Math.pow(1 - k, 3);
}
