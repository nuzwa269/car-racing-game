import * as THREE from 'three';

export interface GameScene {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  car: THREE.Object3D;
}

/** Builds the starting scene: sky, light, ground and a placeholder car. */
export function createScene(): GameScene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87b5e0);
  scene.fog = new THREE.Fog(0x87b5e0, 80, 250);

  const camera = new THREE.PerspectiveCamera(65, 1, 0.1, 500);
  camera.position.set(0, 4, -9);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a5f2a, 1.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.5);
  sun.position.set(30, 50, 20);
  scene.add(sun);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(500, 500),
    new THREE.MeshStandardMaterial({ color: 0x4f8a3a }),
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  const car = createPlaceholderCar();
  scene.add(car);
  camera.lookAt(car.position);

  return { scene, camera, car };
}

/** Simple low-poly box car; replaced by a proper model in a later issue. */
export function createPlaceholderCar(): THREE.Group {
  const car = new THREE.Group();
  car.name = 'player-car';
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.6, 4),
    new THREE.MeshStandardMaterial({ color: 0xd62828 }),
  );
  body.position.y = 0.6;
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.5, 1.8),
    new THREE.MeshStandardMaterial({ color: 0x222222 }),
  );
  cabin.position.set(0, 1.15, -0.2);
  car.add(body, cabin);
  return car;
}
