import { ClusteredLighting } from 'three/addons/lighting/ClusteredLighting.js';
import { createFireflies, FIREFLY_COUNT } from './forest/fireflies.js';
import { ROCK_LAYOUT } from './forest/floating-rocks.js';
export const groundHeights=[0.49788681706924187,0.07343805809352268,0.14266687980863033,0.013524086260320294];

export function installMossFireflies(renderer, scene) {
  // Static layouts on deterministic terrain: avoid generating two invisible HD rocks.
  const layouts=ROCK_LAYOUT.map((layout,i)=>({...layout,groundY:groundHeights[i]}));
  renderer.lighting.dispose();
  renderer.lighting = new ClusteredLighting(FIREFLY_COUNT + 1, 32, 24, FIREFLY_COUNT + 1);
  // Journey has no rock nudges; the factory defaults to zero reaction offset.
  const fireflies = createFireflies(layouts);
  scene.add(fireflies.group);
  return fireflies;
}
