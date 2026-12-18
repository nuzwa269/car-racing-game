import * as THREE from 'three';
import { createScene } from './scene';

declare global {
  interface Window {
    /** Test hook read by the Playwright smoke test. Do not remove. */
    __GAME__?: { ready: boolean; frames: number };
  }
}

const container = document.getElementById('app');
if (!container) throw new Error('#app element missing');

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

const { scene, camera } = createScene();
const state = { ready: false, frames: 0 };
window.__GAME__ = state;

function resize(): void {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

renderer.setAnimationLoop(() => {
  renderer.render(scene, camera);
  state.frames += 1;
  state.ready = true;
});
