import { Plane, Vector3 } from 'three';
import { mm } from '../../shared/viewer.js';
import { plan } from './plan.js';

export function cutawayFor(contents) {
  const plane = new Plane(new Vector3(0, -1, 0), mm(plan.heights.cut));
  const materials = new Set();
  contents.traverse((object) => {
    if (object.material) [object.material].flat().forEach((material) => materials.add(material));
  });
  return ({ fullHeight }) => {
    for (const material of materials) {
      material.clippingPlanes = fullHeight ? null : [plane];
      material.clipShadows = !fullHeight;
    }
  };
}
