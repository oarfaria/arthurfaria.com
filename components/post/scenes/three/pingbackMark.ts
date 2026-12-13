import { createStage } from "./stage";

// Pingback's mark, rebuilt in 3D from the logotype: a ring and three arcs.
// The ring pings, and the arcs draw and light up one after the other, like
// a signal going out. Coordinates are the logotype's, in hundreds of pixels.
const RING = { x: 2.55, y: -2.32, radius: 0.33, tube: 0.115 };
// Each arc: its circle's centre and radius, and where it ends (radians); it
// starts at the baseline, on the circle's left.
const ARCS = [
  { cx: 5.968, cy: -4.15, r: 2.368, end: 2.136 },
  { cx: 5.859, cy: -4.15, r: 1.809, end: 1.827 },
  { cx: 5.801, cy: -4.15, r: 1.351, end: 1.534 },
];
const CENTER = { x: 4.0, y: -3.0 };
const LOOP = 3.2;

export function buildPingbackMark(el: HTMLDivElement) {
  const stage = createStage(el, { fov: 30, z: 9 });
  const { THREE, scene, camera } = stage;
  const group = new THREE.Group();
  scene.add(group);

  const material = () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.22, metalness: 0.35, emissive: "#ffffff", emissiveIntensity: 0 });

  const ring = new THREE.Mesh(new THREE.TorusGeometry(RING.radius, RING.tube, 32, 96), material());
  ring.position.set(RING.x - CENTER.x, RING.y - CENTER.y, 0);
  group.add(ring);

  // Pings: copies of the ring that grow and fade.
  const pings = [0, 1].map(() => {
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(RING.radius, RING.tube * 0.35, 16, 96),
      new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0 }),
    );
    mesh.position.copy(ring.position);
    group.add(mesh);
    return mesh;
  });

  const arcs = ARCS.map(({ cx, cy, r, end }) => {
    const curve = new THREE.CatmullRomCurve3(
      Array.from({ length: 48 }, (_, i) => {
        const a = Math.PI - ((Math.PI - end) * i) / 47;
        return new THREE.Vector3(cx + r * Math.cos(a) - CENTER.x, cy + r * Math.sin(a) - CENTER.y, 0);
      }),
    );
    const geometry = new THREE.TubeGeometry(curve, 120, 0.115, 20, false);
    const mesh = new THREE.Mesh(geometry, material());
    group.add(mesh);
    return { mesh, count: geometry.index!.count };
  });

  scene.add(new THREE.AmbientLight("#ffffff", 0.4));
  const key = new THREE.DirectionalLight("#ffffff", 2.2);
  key.position.set(4, 6, 8);
  scene.add(key);

  return {
    frame: (t: number) => {
      // The arcs draw in once, then pulse with each ping.
      arcs.forEach(({ mesh, count }, i) => {
        const grow = Math.min(Math.max((t - 0.3 - i * 0.25) / 0.7, 0), 1);
        const eased = 1 - Math.pow(1 - grow, 3);
        // Whole triangles only: a multiple of 6 indices per quad.
        mesh.geometry.setDrawRange(0, Math.floor((count * eased) / 6) * 6);
        const phase = ((t - 1.4 - i * 0.18) % LOOP + LOOP) % LOOP;
        (mesh.material as InstanceType<typeof THREE.MeshStandardMaterial>).emissiveIntensity = t > 1.4 ? Math.max(0, 0.9 - phase * 2.2) : 0;
      });
      pings.forEach((mesh, i) => {
        const phase = ((t - 1.2 - i * 0.35) % LOOP + LOOP) % LOOP;
        const k = Math.min(phase / 1.1, 1);
        mesh.scale.setScalar(1 + k * 2.2);
        (mesh.material as InstanceType<typeof THREE.MeshBasicMaterial>).opacity = t > 1.2 ? (1 - k) * 0.6 : 0;
      });
      ring.scale.setScalar(1 + Math.max(0, 0.18 - (((t - 1.2) % LOOP + LOOP) % LOOP) * 0.5));
      group.rotation.y = Math.sin(t * 0.6) * 0.55;
      group.rotation.x = Math.sin(t * 0.4) * 0.12;
      camera.lookAt(0, 0, 0);
      stage.render();
    },
    dispose: stage.dispose,
  };
}
