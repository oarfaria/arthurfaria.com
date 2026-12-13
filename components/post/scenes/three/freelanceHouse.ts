import { createStage } from "./stage";

// The two freelance clients in one object: a house (real estate) with solar
// panels on its roof (solar energy), turning slowly while a sun circles it
// and its shadow moves. Colours are the site's own gradient.
export function buildFreelanceHouse(el: HTMLDivElement) {
  const stage = createStage(el, { fov: 30, z: 13, shadows: true });
  const { THREE, scene, camera } = stage;
  camera.position.set(0, 4, 14);

  const world = new THREE.Group();
  scene.add(world);

  const ground = new THREE.Mesh(
    new THREE.CylinderGeometry(2.7, 2.7, 0.2, 96),
    new THREE.MeshStandardMaterial({ color: "#241b38", roughness: 0.95 }),
  );
  ground.position.y = -1.3;
  ground.receiveShadow = true;
  world.add(ground);

  const walls = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.7, 2.1), new THREE.MeshStandardMaterial({ color: "#f4f1f6", roughness: 0.6 }));
  walls.position.y = -0.33;
  walls.castShadow = walls.receiveShadow = true;
  world.add(walls);

  // A gable roof: a triangle pushed back along the house's depth.
  const gable = new THREE.Shape();
  gable.moveTo(-1.55, 0);
  gable.lineTo(1.55, 0);
  gable.lineTo(0, 1.15);
  gable.closePath();
  const roofGeometry = new THREE.ExtrudeGeometry(gable, { depth: 2.4, bevelEnabled: false });
  roofGeometry.translate(0, 0, -1.2);
  const roof = new THREE.Mesh(roofGeometry, new THREE.MeshStandardMaterial({ color: "#ee2a7b", roughness: 0.45 }));
  roof.position.y = 0.52;
  roof.castShadow = true;
  world.add(roof);

  // Solar panels on the slope facing the camera: a cell grid drawn on a canvas.
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#1c2b6b";
  ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = "#8fb3ff";
  ctx.lineWidth = 3;
  for (let x = 0; x <= 256; x += 32) ctx.strokeRect(x, 0, 0.1, 160);
  for (let y = 0; y <= 160; y += 32) ctx.strokeRect(0, y, 256, 0.1);
  const cells = new THREE.CanvasTexture(canvas);
  cells.colorSpace = THREE.SRGBColorSpace;
  const slope = Math.atan2(1.15, 1.55);
  const panel = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 0.05, 1.9),
    new THREE.MeshStandardMaterial({ map: cells, roughness: 0.2, metalness: 0.6 }),
  );
  // On the right-hand slope, lifted a hair off the roof.
  panel.position.set(0.78, 0.52 + 0.6, 0);
  panel.rotation.z = -slope;
  panel.castShadow = true;
  world.add(panel);

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.8, 0.05), new THREE.MeshStandardMaterial({ color: "#6228d7" }));
  door.position.set(-0.5, -0.78, 1.06);
  world.add(door);
  const windowMaterial = new THREE.MeshStandardMaterial({ color: "#f9ce34", emissive: "#f9ce34", emissiveIntensity: 0.6 });
  const window1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.05), windowMaterial);
  window1.position.set(0.55, -0.25, 1.06);
  world.add(window1);

  // The sun: a glowing ball whose light casts the house's shadow.
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.42, 48, 48), new THREE.MeshBasicMaterial({ color: "#f9ce34" }));
  scene.add(sun);
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: radialGlow(THREE), color: "#f9ce34", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  glow.scale.setScalar(3.2);
  sun.add(glow);
  const light = new THREE.DirectionalLight("#fff1c9", 3);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.camera.left = light.shadow.camera.bottom = -5;
  light.shadow.camera.right = light.shadow.camera.top = 5;
  light.shadow.radius = 4;
  scene.add(light);
  scene.add(new THREE.HemisphereLight("#b9a6ff", "#0c1014", 0.9));

  return {
    frame: (t: number) => {
      const intro = 1 - Math.pow(1 - Math.min(t / 1.4, 1), 3);
      world.rotation.y = -0.6 + Math.sin(t * 0.35) * 0.5;
      world.position.y = -0.2 - (1 - intro) * 3;
      const a = t * 0.5 + 0.6;
      sun.position.set(Math.cos(a) * 2.9, 2.3 + Math.sin(a * 2) * 0.3, Math.sin(a) * 1.6 - 1);
      light.position.copy(sun.position);
      camera.lookAt(0, -0.1, 0);
      stage.render();
    },
    dispose: stage.dispose,
  };
}

function radialGlow(THREE: typeof import("three")) {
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
