import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { createStage, gradientAt } from "./stage";

// FIT's leaf-in-a-pin, from the official logo, extruded and lit, with the
// logo's yellow-green-navy gradient painted top to bottom.
const PIN = "M29.2786 4.33273C21.6219 -0.23675 11.3754 2.2164 5.81138 9.37959C0.464485 16.2617 1.04521 26.724 7.15072 33.0253C8.95831 34.8923 10.8313 36.6957 12.6729 38.5283C14.8964 40.7401 17.1435 42.9307 19.3356 45.1743C20.3689 46.2325 21.1562 46.2378 22.2261 45.1345C23.1286 44.2037 24.0416 43.2834 24.9571 42.3684C25.3626 41.9627 25.3626 41.3076 24.9571 40.9045L18.454 34.4388C18.3415 34.3274 18.2317 34.216 18.1192 34.1073L17.5568 33.5477C17.1853 33.1738 16.9839 32.9643 16.6229 32.5824C15.056 30.9275 13.319 29.3681 12.0686 27.4957C9.59397 23.7882 10.2767 18.7122 13.4184 15.535C15.6524 13.2754 17.7948 11.1724 20.0654 8.91813C20.2982 8.68475 20.6749 8.67944 20.9156 8.90487C22.1764 10.0877 25.8675 13.8669 27.7012 15.71C31.6408 19.6748 31.6617 25.8382 27.7326 29.7924C26.252 31.2829 24.8839 32.6407 23.3458 34.1657C22.9978 34.5104 22.9978 35.07 23.3458 35.4121L26.9897 38.9128C27.3978 39.3053 28.0491 39.3 28.452 38.9022C30.4375 36.9291 32.4098 34.9401 34.2985 32.8794C41.6152 24.8941 41.7146 11.7585 29.2786 4.33273Z";
const DOT = "M18.9584 21.0062C17.9566 22.0034 17.9566 23.6184 18.9584 24.6156C19.9603 25.6128 21.5874 25.6128 22.5893 24.6156C23.5912 23.6184 23.5912 22.0034 22.5893 21.0062C21.5874 20.009 19.9603 20.009 18.9584 21.0062Z";
const GRADIENT: [number, string][] = [[0, "#FFDE0C"], [0.51, "#62B67A"], [1, "#09467F"]];

export function buildFitMark(el: HTMLDivElement) {
  const stage = createStage(el, { fov: 28, z: 150, reflections: 0.35 });
  const { THREE, scene, camera } = stage;

  const svg = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${PIN}"/><path d="${DOT}"/></svg>`);
  const shapes = svg.paths.flatMap((p) => SVGLoader.createShapes(p));
  const geometry = new THREE.ExtrudeGeometry(shapes, { depth: 7, bevelEnabled: true, bevelThickness: 1.6, bevelSize: 0.9, bevelSegments: 8, curveSegments: 64 });
  geometry.center();
  // SVG y points down: the top of the mark (yellow) has the lowest y.
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox!;
  const position = geometry.getAttribute("position");
  const colors = new Float32Array(position.count * 3);
  const color = new THREE.Color();
  for (let i = 0; i < position.count; i++) {
    gradientAt(GRADIENT, (position.getY(i) - min.y) / (max.y - min.y), color).toArray(colors, i * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const mark = new THREE.Mesh(
    geometry,
    new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.32, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.2 }),
  );
  mark.scale.y = -1;
  const group = new THREE.Group();
  group.add(mark);
  scene.add(group);

  scene.add(new THREE.HemisphereLight("#ffffff", "#cfe3f0", 0.55));
  const key = new THREE.DirectionalLight("#ffffff", 1.6);
  key.position.set(40, 60, 90);
  scene.add(key);
  const rim = new THREE.DirectionalLight("#00AAD5", 1.2);
  rim.position.set(-60, -20, -60);
  scene.add(rim);

  // Leans toward the pointer, on top of its own slow sway.
  const pointer = { x: 0, y: 0 };
  const onMove = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
  };
  el.addEventListener("pointermove", onMove);

  return {
    frame: (t: number) => {
      // Spins in from the side, then sways.
      const intro = Math.min(t / 1.6, 1);
      const ease = 1 - Math.pow(1 - intro, 4);
      group.rotation.y = (1 - ease) * Math.PI * 1.5 + Math.sin(t * 0.7) * 0.45 + pointer.x * 0.35;
      group.rotation.x = Math.sin(t * 0.5) * 0.08 + pointer.y * 0.2;
      group.position.y = Math.sin(t * 1.3) * 1.6;
      group.scale.setScalar(0.6 + 0.4 * ease);
      camera.lookAt(0, 0, 0);
      stage.render();
    },
    dispose: () => {
      el.removeEventListener("pointermove", onMove);
      stage.dispose();
    },
  };
}
