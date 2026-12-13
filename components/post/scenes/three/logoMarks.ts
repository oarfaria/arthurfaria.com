import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createStage, easeIn, gradientAt, imageTexture, trackPointer } from "./stage";

// 3D covers made from each project's own logo.

// An SVG path extruded, centred, with y pointing up.
function extrude(THREE: typeof import("three"), d: string, depth: number) {
  const svg = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  const geometry = new THREE.ExtrudeGeometry(
    svg.paths.flatMap((p) => SVGLoader.createShapes(p)),
    { depth, bevelEnabled: true, bevelThickness: depth * 0.15, bevelSize: depth * 0.08, bevelSegments: 4, curveSegments: 32 },
  );
  geometry.scale(1, -1, 1);
  geometry.center();
  return geometry;
}

// arthurfaria.com: my avatar's gradient ring around the "af" disc. The ring
// turns on itself while the disc sways.
const RING: [number, string][] = [[0, "#f9ce34"], [0.5, "#ee2a7b"], [1, "#6228d7"]];

export function buildRingMark(el: HTMLDivElement) {
  const stage = createStage(el, { fov: 30, z: 11, reflections: 0.5 });
  const { THREE, scene } = stage;
  const pointer = trackPointer(el);
  const group = new THREE.Group();
  scene.add(group);

  const ringGeometry = new THREE.TorusGeometry(1.75, 0.16, 48, 200);
  const position = ringGeometry.getAttribute("position");
  const colors = new Float32Array(position.count * 3);
  const color = new THREE.Color();
  for (let i = 0; i < position.count; i++) {
    // Bottom-left yellow to top-right purple, as on the avatar.
    gradientAt(RING, (position.getX(i) + position.getY(i) + 2.5) / 5, color).toArray(colors, i * 3);
  }
  ringGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const ring = new THREE.Mesh(ringGeometry, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.25, clearcoat: 1 }));
  group.add(ring);

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.22, 96), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.35 }));
  disc.rotation.x = Math.PI / 2;
  group.add(disc);
  // The letters as a texture on the disc's face: crisper than extruded glyphs.
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#0C1014";
  ctx.font = "900 300px Roboto, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("af", 256, 270);
  const face = new THREE.CanvasTexture(canvas);
  face.colorSpace = THREE.SRGBColorSpace;
  face.anisotropy = 8;
  const letters = new THREE.Mesh(new THREE.CircleGeometry(1.45, 96), new THREE.MeshBasicMaterial({ map: face, transparent: true }));
  letters.position.z = 0.112;
  group.add(letters);

  scene.add(new THREE.AmbientLight("#ffffff", 0.5));
  const key = new THREE.DirectionalLight("#ffffff", 2);
  key.position.set(3, 4, 6);
  scene.add(key);

  return {
    frame: (t: number) => {
      const intro = easeIn(t, 1.4);
      group.scale.setScalar(0.5 + 0.5 * intro);
      group.rotation.y = (1 - intro) * Math.PI + Math.sin(t * 0.8) * 0.4 + pointer.x * 0.3;
      group.rotation.x = Math.sin(t * 0.6) * 0.1 + pointer.y * 0.2;
      ring.rotation.z = t * 0.6;
      stage.render();
    },
    dispose: () => {
      pointer.stop();
      stage.dispose();
    },
  };
}

// briques.pro: a price tag with the logo, swinging on its string, like the
// ones on things for sale.
export function buildPriceTag(el: HTMLDivElement) {
  const stage = createStage(el, { fov: 30, z: 11, reflections: 0.6 });
  const { THREE, scene } = stage;
  const pointer = trackPointer(el);

  const tag = new THREE.Shape();
  const w = 1.35;
  tag.moveTo(-w, -1.9);
  tag.lineTo(w, -1.9);
  tag.lineTo(w, 1.1);
  tag.lineTo(0, 2.1);
  tag.lineTo(-w, 1.1);
  tag.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 1.45, 0.17, 0, Math.PI * 2, true);
  tag.holes.push(hole);
  const geometry = new THREE.ExtrudeGeometry(tag, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3 });
  geometry.translate(0, -1.45, -0.05);

  // Swings from the hole: the pivot sits there.
  const pivot = new THREE.Group();
  pivot.position.y = 1.6;
  scene.add(pivot);
  pivot.add(new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: "#fffdf5", roughness: 0.7 })));
  const logo = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 1.9),
    new THREE.MeshStandardMaterial({ map: imageTexture("/projects/briques-pro/logo.png", stage.render), transparent: true, roughness: 0.6 }),
  );
  logo.position.set(0, -1.95, 0.1);
  pivot.add(logo);
  const string = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 3, 8),
    new THREE.MeshStandardMaterial({ color: "#a8a29e" }),
  );
  string.position.y = 1.5;
  pivot.add(string);

  scene.add(new THREE.HemisphereLight("#ffffff", "#d6d3d1", 1.2));
  const key = new THREE.DirectionalLight("#ffffff", 1.6);
  key.position.set(3, 3, 6);
  scene.add(key);

  return {
    frame: (t: number) => {
      // Dropped in, then a damped swing that never quite stops.
      const swing = Math.sin(t * 2.2) * (0.05 + 0.4 * Math.exp(-t * 0.9));
      pivot.rotation.z = swing + pointer.x * 0.08;
      pivot.rotation.y = Math.sin(t * 0.7) * 0.55 + pointer.x * 0.25;
      pivot.position.y = 1.6 + (1 - easeIn(t, 0.9)) * 4;
      stage.render();
    },
    dispose: () => {
      pointer.stop();
      stage.dispose();
    },
  };
}

// lazycanvas: the demo playing on a floating terminal window.
export function buildTerminalScreen(el: HTMLDivElement) {
  const stage = createStage(el, { fov: 30, z: 11, reflections: 0.4 });
  const { THREE, scene } = stage;
  const pointer = trackPointer(el);
  const group = new THREE.Group();
  scene.add(group);

  const video = document.createElement("video");
  Object.assign(video, { src: "/projects/lazycanvas/demo.mp4", muted: true, loop: true, playsInline: true, crossOrigin: "anonymous" });
  video.play().catch(() => {});
  const screen = new THREE.VideoTexture(video);
  screen.colorSpace = THREE.SRGBColorSpace;

  // The demo is 1062 x 738.
  const width = 4.6;
  const height = width * (738 / 1062);
  group.add(new THREE.Mesh(new RoundedBoxGeometry(width + 0.25, height + 0.55, 0.2, 6, 0.12), new THREE.MeshStandardMaterial({ color: "#24283b", roughness: 0.4, metalness: 0.3 })));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: screen, toneMapped: false }));
  face.position.set(0, -0.12, 0.101);
  group.add(face);
  // The title bar's three dots.
  ["#f7768e", "#e0af68", "#9ece6a"].forEach((c, i) => {
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.07, 24), new THREE.MeshBasicMaterial({ color: c }));
    dot.position.set(-width / 2 + 0.15 + i * 0.24, height / 2 + 0.06, 0.101);
    group.add(dot);
  });

  scene.add(new THREE.AmbientLight("#ffffff", 0.6));
  const key = new THREE.DirectionalLight("#c0caf5", 1.5);
  key.position.set(-3, 4, 6);
  scene.add(key);

  return {
    frame: (t: number) => {
      const intro = easeIn(t, 1.3);
      group.rotation.y = -0.45 * (1 - intro) * 3 + Math.sin(t * 0.5) * 0.28 + pointer.x * 0.2;
      group.rotation.x = 0.08 + Math.sin(t * 0.4) * 0.05 + pointer.y * 0.12;
      group.position.y = Math.sin(t * 1.1) * 0.08;
      group.scale.setScalar(0.7 + 0.3 * intro);
      stage.render();
    },
    dispose: () => {
      pointer.stop();
      video.pause();
      video.removeAttribute("src");
      video.load();
      stage.dispose();
    },
  };
}

// rently: the lime tile with the car standing out of it.
const CAR = "M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.85 7h10.29l1.08 3.11H5.77L6.85 7zM19 17H5v-5h14v5z";

export function buildCarTile(el: HTMLDivElement) {
  const stage = createStage(el, { fov: 30, z: 11, reflections: 0.5 });
  const { THREE, scene } = stage;
  const pointer = trackPointer(el);
  const group = new THREE.Group();
  scene.add(group);

  group.add(new THREE.Mesh(new RoundedBoxGeometry(3, 3, 0.5, 8, 0.6), new THREE.MeshPhysicalMaterial({ color: "#b6ff2e", roughness: 0.3, clearcoat: 0.8 })));
  const car = new THREE.Mesh(extrude(THREE, CAR, 2.4), new THREE.MeshStandardMaterial({ color: "#12140f", roughness: 0.8, envMapIntensity: 0.2 }));
  car.scale.setScalar(0.11);
  car.position.z = 0.3;
  group.add(car);

  scene.add(new THREE.AmbientLight("#ffffff", 0.5));
  const key = new THREE.DirectionalLight("#ffffff", 2.2);
  key.position.set(4, 5, 6);
  scene.add(key);

  return {
    frame: (t: number) => {
      const intro = easeIn(t, 1.5);
      group.rotation.y = (1 - intro) * Math.PI * 2 + Math.sin(t * 0.7) * 0.5 + pointer.x * 0.3;
      group.rotation.x = Math.sin(t * 0.5) * 0.12 + pointer.y * 0.2;
      group.position.y = Math.sin(t * 1.2) * 0.1;
      // The car pulls out of the tile once it has landed.
      car.position.z = 0.3 + 0.25 * easeIn(t, 0.6, 1.3);
      stage.render();
    },
    dispose: () => {
      pointer.stop();
      stage.dispose();
    },
  };
}
