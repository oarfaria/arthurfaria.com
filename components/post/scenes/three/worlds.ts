import { createStage, easeIn, radialGlow, solarCells, trackPointer } from "./stage";

// 3D covers that act out what the project does.

// ipfas: a domain's globe, its IPs lighting up as a lens passes over them.
export function buildGlobe(el: HTMLDivElement) {
  const stage = createStage(el, { fov: 30, z: 11, reflections: 0.4 });
  const { THREE, scene } = stage;
  const pointer = trackPointer(el);
  const globe = new THREE.Group();
  globe.rotation.z = 0.35;
  scene.add(globe);
  const R = 1.9;

  globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 64, 48), new THREE.MeshStandardMaterial({ color: "#06261c", roughness: 0.8 })));
  const lineMaterial = new THREE.LineBasicMaterial({ color: "#b6f5d8", transparent: true, opacity: 0.45 });
  const circle = (points: (a: number) => [number, number, number]) =>
    new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 96 }, (_, i) => new THREE.Vector3(...points((i / 96) * Math.PI * 2)))), lineMaterial);
  for (const lat of [-60, -30, 0, 30, 60]) {
    const y = R * Math.sin((lat * Math.PI) / 180);
    const r = R * Math.cos((lat * Math.PI) / 180);
    globe.add(circle((a) => [r * Math.cos(a), y, r * Math.sin(a)]));
  }
  for (let lon = 0; lon < 180; lon += 30) {
    const k = (lon * Math.PI) / 180;
    globe.add(circle((a) => [R * Math.cos(a) * Math.cos(k), R * Math.sin(a), R * Math.cos(a) * Math.sin(k)]));
  }

  // The IPs: points on the surface, linked to each other.
  const spots = [
    [20, 30], [45, -20], [-10, 80], [10, 140], [-35, -60], [60, 100], [-20, 200], [30, 250],
  ].map(([lat, lon]) => {
    const a = (lat * Math.PI) / 180;
    const b = (lon * Math.PI) / 180;
    return new THREE.Vector3(R * Math.cos(a) * Math.cos(b), R * Math.sin(a), R * Math.cos(a) * Math.sin(b));
  });
  const nodes = spots.map((p) => {
    const node = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), new THREE.MeshBasicMaterial({ color: "#7ee787" }));
    node.position.copy(p);
    globe.add(node);
    return node;
  });
  spots.slice(1).forEach((p, i) => {
    const a = spots[i];
    const mid = a.clone().add(p).normalize().multiplyScalar(R * 1.25);
    const curve = new THREE.QuadraticBezierCurve3(a, mid, p);
    globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(32)), new THREE.LineBasicMaterial({ color: "#7ee787", transparent: true, opacity: 0.5 })));
  });

  // The lens circles the globe, in front of it.
  const lens = new THREE.Group();
  const mint = new THREE.MeshStandardMaterial({ color: "#b6f5d8", roughness: 0.3, metalness: 0.4 });
  lens.add(new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.09, 24, 64), mint));
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.55, 48), new THREE.MeshPhysicalMaterial({ color: "#b6f5d8", transparent: true, opacity: 0.18, roughness: 0 }));
  lens.add(glass);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 16), mint);
  handle.position.set(0.68, -0.68, 0);
  handle.rotation.z = Math.PI / 4;
  lens.add(handle);
  scene.add(lens);

  scene.add(new THREE.AmbientLight("#ffffff", 0.6));
  const key = new THREE.DirectionalLight("#ffffff", 1.8);
  key.position.set(3, 4, 6);
  scene.add(key);

  const world = new THREE.Vector3();
  return {
    frame: (t: number) => {
      const intro = easeIn(t, 1.4);
      globe.scale.setScalar(0.6 + 0.4 * intro);
      globe.rotation.y = t * 0.35 + pointer.x * 0.4;
      globe.rotation.x = pointer.y * 0.2;
      const a = t * 0.9;
      lens.position.set(Math.cos(a) * 1.3, Math.sin(a * 0.8) * 0.9, 2.1);
      // A node glows while the lens is over it.
      nodes.forEach((node) => {
        node.getWorldPosition(world);
        const near = world.z > 0 && Math.hypot(world.x - lens.position.x, world.y - lens.position.y) < 0.6;
        node.scale.setScalar(THREE.MathUtils.lerp(node.scale.x, near ? 2.4 : 1, 0.15));
      });
      stage.render();
    },
    dispose: () => {
      pointer.stop();
      stage.dispose();
    },
  };
}

// iceibank: three agencies (the logo's bank building, three times) passing
// money to each other. Each transfer lands with a flash: committed.
export function buildAgencies(el: HTMLDivElement) {
  const stage = createStage(el, { fov: 30, z: 13, reflections: 0.5 });
  const { THREE, scene, camera } = stage;
  camera.position.set(0, 2.5, 14);
  camera.lookAt(0, 0, 0);
  const pointer = trackPointer(el);
  const world = new THREE.Group();
  scene.add(world);

  const bank = () => {
    const material = new THREE.MeshStandardMaterial({ color: "#2f7fc1", roughness: 0.35, metalness: 0.3, emissive: "#7fd4ef", emissiveIntensity: 0 });
    const g = new THREE.Group();
    const roof = new THREE.Shape();
    roof.moveTo(-1.1, 0);
    roof.lineTo(1.1, 0);
    roof.lineTo(0, 0.55);
    roof.closePath();
    const roofMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(roof, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5), material);
    roofMesh.position.y = 0.95;
    g.add(roofMesh);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 1), material);
    lintel.position.y = 0.87;
    g.add(lintel);
    [-0.75, -0.25, 0.25, 0.75].forEach((x) => {
      const column = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.25, 20), material);
      column.position.set(x, 0.18, 0.15);
      g.add(column);
    });
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.22, 1.2), material);
    base.position.y = -0.55;
    g.add(base);
    return { group: g, material };
  };
  const agencies = [-2.55, 0, 2.55].map((x, i) => {
    const a = bank();
    a.group.position.set(x, i === 1 ? 0.3 : -0.2, i === 1 ? 0.4 : -0.4);
    a.group.scale.setScalar(i === 1 ? 0.95 : 0.72);
    world.add(a.group);
    return a;
  });

  // Transfers: glowing coins arcing from one agency to the next.
  const routes = [[0, 1], [1, 2], [2, 0], [1, 0]];
  const coins = routes.map(() => {
    const coin = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 20), new THREE.MeshBasicMaterial({ color: "#7fd4ef" }));
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialGlow(), color: "#7fd4ef", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.scale.setScalar(0.9);
    coin.add(glow);
    world.add(coin);
    return coin;
  });

  scene.add(new THREE.AmbientLight("#ffffff", 0.5));
  const key = new THREE.DirectionalLight("#ffffff", 2);
  key.position.set(3, 6, 6);
  scene.add(key);

  const from = new THREE.Vector3();
  const to = new THREE.Vector3();
  return {
    frame: (t: number) => {
      const intro = easeIn(t, 1.2);
      world.position.y = -0.3 - (1 - intro) * 3;
      world.rotation.y = Math.sin(t * 0.4) * 0.3 + pointer.x * 0.25;
      agencies.forEach((a) => (a.material.emissiveIntensity *= 0.9));
      routes.forEach(([i, j], k) => {
        const period = 2.4;
        const p = ((t - 1 - k * 0.6) % period + period) % period;
        const s = Math.min(p / 1.4, 1);
        from.copy(agencies[i].group.position).setY(agencies[i].group.position.y + 1.6);
        to.copy(agencies[j].group.position).setY(agencies[j].group.position.y + 1.6);
        coins[k].position.lerpVectors(from, to, s);
        coins[k].position.y += Math.sin(s * Math.PI) * 1.1;
        coins[k].visible = t > 1 && s < 1;
        if (t > 1 && s === 1 && p < 1.5) agencies[j].material.emissiveIntensity = 0.6;
      });
      stage.render();
    },
    dispose: () => {
      pointer.stop();
      stage.dispose();
    },
  };
}

// Photon Energia: a field of solar panels turning to follow the sun.
export function buildSolarField(el: HTMLDivElement) {
  const stage = createStage(el, { fov: 30, z: 13, shadows: true, reflections: 0.5 });
  const { THREE, scene, camera } = stage;
  camera.position.set(0, 4.5, 11);
  camera.lookAt(0, -0.4, 0);
  const pointer = trackPointer(el);
  const field = new THREE.Group();
  scene.add(field);

  const ground = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.18, 96), new THREE.MeshStandardMaterial({ color: "#0a3a66", roughness: 0.95 }));
  ground.position.y = -1;
  ground.receiveShadow = true;
  field.add(ground);

  const cells = solarCells();
  const panelMaterial = new THREE.MeshStandardMaterial({ map: cells, roughness: 0.25, metalness: 0.6 });
  const poleMaterial = new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.5 });
  const panels: InstanceType<typeof THREE.Group>[] = [];
  for (const x of [-1.6, 0, 1.6]) {
    for (const z of [-1.3, 0, 1.3]) {
      const holder = new THREE.Group();
      holder.position.set(x, -0.3, z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 8), poleMaterial);
      pole.position.y = -0.35;
      pole.castShadow = true;
      holder.add(pole);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.05, 0.85), panelMaterial);
      panel.castShadow = true;
      holder.add(panel);
      field.add(holder);
      panels.push(holder);
    }
  }

  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.4, 40, 40), new THREE.MeshBasicMaterial({ color: "#fcd34d" }));
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialGlow(), color: "#fcd34d", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.setScalar(3);
  sun.add(glow);
  scene.add(sun);
  const light = new THREE.DirectionalLight("#fff4d6", 3);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  Object.assign(light.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
  scene.add(light);
  scene.add(new THREE.HemisphereLight("#bfdbfe", "#062a4d", 0.8));

  return {
    frame: (t: number) => {
      const intro = easeIn(t, 1.3);
      field.position.y = -(1 - intro) * 3;
      field.rotation.y = Math.sin(t * 0.3) * 0.35 + pointer.x * 0.3;
      // The sun crosses the sky; the panels tilt toward it.
      const a = Math.PI * (0.15 + 0.7 * ((Math.sin(t * 0.35) + 1) / 2));
      sun.position.set(Math.cos(a) * -3, 1.1 + Math.sin(a) * 1.1, -1.5);
      light.position.copy(sun.position);
      panels.forEach((holder) => (holder.rotation.z = THREE.MathUtils.lerp(holder.rotation.z, (a - Math.PI / 2) * 0.8, 0.08)));
      stage.render();
    },
    dispose: () => {
      pointer.stop();
      stage.dispose();
    },
  };
}

// smoni: the radar from its logo, tilted into 3D, sweeping; targets blink
// as the beam passes them.
export function buildRadar(el: HTMLDivElement) {
  const stage = createStage(el, { fov: 30, z: 11, reflections: 0.3 });
  const { THREE, scene } = stage;
  const pointer = trackPointer(el);
  const radar = new THREE.Group();
  radar.rotation.x = -0.95;
  scene.add(radar);

  const R = 2.3;
  radar.add(new THREE.Mesh(new THREE.CylinderGeometry(R + 0.15, R + 0.2, 0.25, 96), new THREE.MeshStandardMaterial({ color: "#0a0a0a", roughness: 0.5 })).rotateX(Math.PI / 2).translateY(-0.13));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R + 0.12, 0.06, 16, 128), new THREE.MeshStandardMaterial({ color: "#3f0d0d", roughness: 0.4 }));
  radar.add(rim);
  const faint = new THREE.MeshBasicMaterial({ color: "#fca5a5", transparent: true, opacity: 0.35 });
  for (const r of [R, R * 0.66, R * 0.33]) radar.add(new THREE.Mesh(new THREE.RingGeometry(r - 0.02, r + 0.02, 128), faint));
  radar.add(new THREE.Mesh(new THREE.PlaneGeometry(R * 2, 0.035), faint));
  radar.add(new THREE.Mesh(new THREE.PlaneGeometry(0.035, R * 2), faint));

  // The beam: a fading wedge and its bright leading edge.
  const beam = new THREE.Group();
  beam.position.z = 0.01;
  radar.add(beam);
  const wedges = 12;
  for (let i = 0; i < wedges; i++) {
    beam.add(new THREE.Mesh(
      new THREE.CircleGeometry(R, 8, -i * 0.06, 0.06),
      new THREE.MeshBasicMaterial({ color: "#ef4444", transparent: true, opacity: 0.45 * (1 - i / wedges), blending: THREE.AdditiveBlending, depthWrite: false }),
    ));
  }
  const edge = new THREE.Mesh(new THREE.PlaneGeometry(R, 0.05), new THREE.MeshBasicMaterial({ color: "#ef4444" }));
  edge.position.x = R / 2;
  beam.add(edge);

  // Targets, at fixed angles and distances.
  const targets = [[0.6, 1.5], [2.1, 1.0], [3.3, 1.9], [4.4, 0.7], [5.5, 1.6]].map(([angle, distance]) => {
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), new THREE.MeshBasicMaterial({ color: "#ef4444", transparent: true, opacity: 0 }));
    dot.position.set(Math.cos(angle) * distance, Math.sin(angle) * distance, 0.02);
    radar.add(dot);
    return { dot, angle };
  });

  scene.add(new THREE.AmbientLight("#ffffff", 0.6));
  const key = new THREE.DirectionalLight("#ffffff", 1.4);
  key.position.set(2, 5, 6);
  scene.add(key);

  return {
    frame: (t: number) => {
      const intro = easeIn(t, 1.2);
      radar.scale.setScalar(0.6 + 0.4 * intro);
      radar.rotation.z = Math.sin(t * 0.3) * 0.2 + pointer.x * 0.25;
      radar.rotation.x = -0.95 + pointer.y * 0.15;
      const sweep = (t * 1.6) % (Math.PI * 2);
      beam.rotation.z = sweep;
      // A target lights up as the beam crosses it, then fades.
      targets.forEach(({ dot, angle }) => {
        const since = (sweep - angle + Math.PI * 2) % (Math.PI * 2);
        const k = Math.max(0, 1 - since / 2.5);
        (dot.material as InstanceType<typeof THREE.MeshBasicMaterial>).opacity = t > 0.8 ? k : 0;
        dot.scale.setScalar(1 + (1 - k) * 0.6);
      });
      stage.render();
    },
    dispose: () => {
      pointer.stop();
      stage.dispose();
    },
  };
}
