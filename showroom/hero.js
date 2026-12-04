import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// Resolves once the first model is on screen; rejects if WebGL or the model fails.
export async function mount(hero, models, status, fail) {
  const canvas = document.getElementById("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 100);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 2.5);
  sun.position.set(3, 5, 4);
  scene.add(sun);
  const pivot = new THREE.Group();
  scene.add(pivot);
  const loader = new GLTFLoader();
  let ticket = 0;

  const draw = () => renderer.render(scene, camera);
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = hero;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw();
  };

  async function show(name) {
    const mine = ++ticket;
    const { scene: model } = await loader.loadAsync(`./glb/${name}.glb`);
    if (mine !== ticket) return;
    const box = new THREE.Box3().setFromObject(model);
    const radius = box.getBoundingSphere(new THREE.Sphere()).radius;
    model.position.sub(box.getCenter(new THREE.Vector3()));
    pivot.clear();
    pivot.add(model);
    camera.position.set(radius * 1.6, radius * 1.1, radius * 2.8);
    camera.lookAt(0, 0, 0);
    for (const b of models.children) b.setAttribute("aria-pressed", String(b.dataset.model === name));
    status.textContent = `Showing ${name}.glb`;
    draw();
  }

  models.addEventListener("click", (e) => {
    const name = e.target.dataset.model;
    if (name) show(name).catch(() => { status.textContent = `${name}.glb could not load.`; });
  });
  canvas.addEventListener("webglcontextlost", () => {
    renderer.setAnimationLoop(null);
    fail("The 3D context was lost.");
  });

  await show("verifier-shield");
  new ResizeObserver(resize).observe(hero);

  let last = 0;
  return {
    run(active) {
      last = 0;
      renderer.setAnimationLoop(active ? (t) => {
        if (last) pivot.rotation.y += (t - last) * 0.0004;
        last = t;
        draw();
      } : null);
    },
  };
}
