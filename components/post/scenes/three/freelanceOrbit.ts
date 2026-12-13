import { createStage, easeIn, gradientAt, radialGlow, solarCells, trackPointer } from "./stage";

const GRADIENT: [number, string][] = [[0, "#f9ce34"], [0.5, "#ee2a7b"], [1, "#6228d7"]];

// Freelancing: one engineer, several clients. A glossy knot in the site's
// gradient turns at the centre while the work orbits it on tilted paths: a
// solar panel (the energy client), a "</>" chip (the code) and a trail of
// sparks.
export function buildFreelanceOrbit(el: HTMLDivElement) {
  const stage = createStage(el, { fov: 30, z: 12, reflections: 0.8 });
  const { THREE, scene } = stage;
  const pointer = trackPointer(el);
  const world = new THREE.Group();
  scene.add(world);

  // The knot, coloured along its length by the gradient (there and back, so
  // the colours meet without a seam).
  const knotGeometry = new THREE.TorusKnotGeometry(1.05, 0.34, 320, 48, 2, 3);
  const colors: number[] = [];
  const c = new THREE.Color();
  const tubular = 320;
  const radial = 48;
  for (let i = 0; i <= tubular; i++) {
    const u = i / tubular;
    gradientAt(GRADIENT, 1 - Math.abs(u * 2 - 1), c);
    for (let j = 0; j <= radial; j++) colors.push(c.r, c.g, c.b);
  }
  knotGeometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  const knot = new THREE.Mesh(
    knotGeometry,
    new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.18, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, iridescence: 0.6 }),
  );
  world.add(knot);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: radialGlow(), color: "#ee2a7b", transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  halo.scale.setScalar(6.5);
  halo.position.z = -1.5;
  world.add(halo);

  // Two tilted orbits, drawn as faint dotted rings.
  const orbitA = new THREE.Group();
  orbitA.rotation.set(1.2, 0, 0.35);
  const orbitB = new THREE.Group();
  orbitB.rotation.set(1.35, 0, -0.5);
  world.add(orbitA, orbitB);
  for (const [orbit, radius, color] of [[orbitA, 2.5, "#f9ce34"], [orbitB, 2.9, "#b9a6ff"]] as const) {
    const points: number[] = [];
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * Math.PI * 2;
      points.push(Math.cos(a) * radius, Math.sin(a) * radius, 0);
    }
    const dots = new THREE.Points(
      new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(points, 3)),
      new THREE.PointsMaterial({ color, size: 0.035, transparent: true, opacity: 0.55 }),
    );
    orbit.add(dots);
  }

  // A solar panel riding the first orbit.
  const panel = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.6, 0.05),
    new THREE.MeshStandardMaterial({ map: solarCells(), roughness: 0.25, metalness: 0.6 }),
  );
  const panelFrame = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.68, 0.03), new THREE.MeshStandardMaterial({ color: "#d9dde5", metalness: 0.8, roughness: 0.3 }));
  panelFrame.position.z = -0.02;
  const panelCarrier = new THREE.Group();
  panelCarrier.add(panel, panelFrame);
  orbitA.add(panelCarrier);

  // A "</>" chip riding the second.
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#0C1014";
  ctx.fillRect(0, 0, 256, 160);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 92px ui-monospace, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("</>", 128, 84);
  const code = new THREE.CanvasTexture(canvas);
  code.colorSpace = THREE.SRGBColorSpace;
  const chipMaterials = [
    ...Array(4).fill(new THREE.MeshStandardMaterial({ color: "#6228d7", roughness: 0.4 })),
    // Unlit, so reflections don't wash the black face grey.
    new THREE.MeshBasicMaterial({ map: code }),
    new THREE.MeshStandardMaterial({ color: "#0C1014" }),
  ];
  const chip = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.53, 0.12), chipMaterials);
  orbitB.add(chip);

  // Sparks trailing around the knot.
  const sparkMaterial = new THREE.SpriteMaterial({ map: radialGlow(), color: "#f9ce34", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const sparks = Array.from({ length: 5 }, () => {
    const s = new THREE.Sprite(sparkMaterial);
    s.scale.setScalar(0.45);
    orbitB.add(s);
    return s;
  });

  scene.add(new THREE.HemisphereLight("#ffffff", "#2a1640", 0.8));
  const key = new THREE.DirectionalLight("#ffffff", 1.6);
  key.position.set(3, 4, 5);
  scene.add(key);
  const rim = new THREE.PointLight("#6228d7", 30, 20);
  rim.position.set(-3, -2, -2);
  scene.add(rim);

  const facing = new THREE.Vector3();
  return {
    frame: (t: number) => {
      const intro = easeIn(t, 1.4);
      world.scale.setScalar(0.4 + intro * 0.6);
      knot.rotation.set(t * 0.35, t * 0.5, 0);
      world.rotation.y += ((pointer.x * 0.4) - world.rotation.y) * 0.05;
      world.rotation.x += ((pointer.y * 0.25) - world.rotation.x) * 0.05;

      const a = t * 0.7 + 0.8;
      panelCarrier.position.set(Math.cos(a) * 2.5, Math.sin(a) * 2.5, 0);
      const b = -t * 0.55 + 2.6;
      chip.position.set(Math.cos(b) * 2.9, Math.sin(b) * 2.9, 0);
      // Both keep their face toward the camera as they go round.
      for (const body of [panelCarrier, chip]) {
        body.getWorldPosition(facing);
        body.lookAt(facing.x, facing.y, facing.z + 10);
        body.scale.setScalar(intro);
      }
      sparks.forEach((s, i) => {
        const k = b + 0.35 + i * 0.16;
        s.position.set(Math.cos(k) * 2.9, Math.sin(k) * 2.9, 0);
        s.material.opacity = 1;
        s.scale.setScalar((0.5 - i * 0.08) * intro);
      });
      stage.render();
    },
    dispose: () => {
      pointer.stop();
      stage.dispose();
    },
  };
}
