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
