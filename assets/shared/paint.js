import { BackSide, Mesh, MeshStandardMaterial, Shape, ShapeGeometry, Vector2 } from 'three';
import { mm } from './viewer.js';

export const paint = {
  wall: { label: '多乐士米白', code: '61YY 89/040', color: 0xf5f0e4 },
  ceiling: { label: '多乐士纯白（无调色）', color: 0xffffff },
};

export function createCeilingMaterial(parameters) {
  return new MeshStandardMaterial({
    color: paint.ceiling.color, roughness: 0.88,
    // 顶面朝下，用中性的室内补光抵消场景地面光造成的偏色。
    emissive: paint.ceiling.color, emissiveIntensity: 0.53, ...parameters,
  });
}

export function createCeiling(polygon, height, holes = [], material = createCeilingMaterial({ side: BackSide })) {
  const shape = new Shape(polygon.map(([x, z]) => new Vector2(mm(x), -mm(z))));
  shape.holes = holes.map((hole) => new Shape(hole.map(([x, z]) => new Vector2(mm(x), -mm(z)))));
  const surface = new Mesh(new ShapeGeometry(shape), material);
  // 仅从室内下方看到天花，鸟瞰与俯视保留剖切效果。
  surface.rotation.x = -Math.PI / 2;
  surface.position.y = mm(height);
  surface.receiveShadow = true;
  return surface;
}
