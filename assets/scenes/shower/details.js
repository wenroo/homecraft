import * as THREE from 'three';
import { mm } from '../../shared/viewer.js';
import { DRAIN, PIPE_COL_D, SHOWER_NICHE as niche, WALL_H, drainPosition } from './config.js';

export function buildDrain(options) {
  const drain = new THREE.Group();
  const { x, z } = drainPosition(options);
  drain.position.set(mm(x), 0, mm(z));
  const steel = new THREE.MeshStandardMaterial({ color: 0xb3bac0, roughness: 0.36, metalness: 0.45 });
  const inset = new THREE.MeshStandardMaterial({ color: 0x282e33, roughness: 0.68 });
  const grout = new THREE.LineBasicMaterial({ color: 0x5f6160 });
  const size = DRAIN.width;

  function grate(w, d, dx, dz, y, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(mm(w), 0.002, mm(d)), material);
    mesh.position.set(mm(dx), mm(y), mm(dz));
    drain.add(mesh);
  }

  grate(size, size, 0, 0, 1, inset);
  const rim = size / 2 - 3;
  for (const edge of [-rim, rim]) {
    grate(size, 6, 0, edge, 3, steel);
    grate(6, size - 12, edge, 0, 3, steel);
  }
  for (let i = -3; i <= 3; i++) grate(size - 12, 4, 0, i * 11, 3, steel);

  // 回字形裁缝仅表示排水布局，模型保留现有地面标高。
  const outer = mm(DRAIN.cutWidth / 2);
  const inner = mm(size / 2);
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const points = [];
  corners.forEach(([a, b], i) => {
    const [c, d] = corners[(i + 1) % 4];
    points.push(new THREE.Vector3(a * outer, 0.002, b * outer), new THREE.Vector3(c * outer, 0.002, d * outer));
    points.push(new THREE.Vector3(a * outer, 0.002, b * outer), new THREE.Vector3(a * inner, 0.002, b * inner));
  });
  drain.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points), grout));
  return drain;
}

// 面的局部 x 沿包管侧面的宽度，局部 y 向上。
export function nicheWallGeometry(open) {
  const outline = new THREE.Shape([
    new THREE.Vector2(0, 0), new THREE.Vector2(PIPE_COL_D, 0),
    new THREE.Vector2(PIPE_COL_D, WALL_H), new THREE.Vector2(0, WALL_H),
  ]);
  if (open) {
    const a = niche.offset;
    const b = a + niche.width;
    const y = niche.sill;
    const h = niche.height;
    outline.holes.push(new THREE.Path([
      new THREE.Vector2(a, y), new THREE.Vector2(a, y + h),
      new THREE.Vector2(b, y + h), new THREE.Vector2(b, y),
    ]));
  }
  const geometry = new THREE.ShapeGeometry(outline);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / PIPE_COL_D, position.getY(i) / WALL_H);
  geometry.scale(0.001, 0.001, 0.001);
  return geometry;
}

export function buildNiche() {
  const group = new THREE.Group();
  const lining = new THREE.MeshStandardMaterial({ color: 0xd4cbbb, roughness: 0.72 });
  const back = new THREE.MeshStandardMaterial({ color: 0x9a9183, roughness: 0.82 });
  const z = -PIPE_COL_D + niche.offset + niche.width / 2;
  const y = niche.sill + niche.height / 2;
  function panel(size, center, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size.map(mm)), material);
    mesh.position.fromArray(center.map(mm));
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  panel([2, niche.height, niche.width], [niche.depth + 1, y, z], back);
  for (const side of [-1, 1]) {
    panel([niche.depth, niche.height, 2], [niche.depth / 2, y, z + side * (niche.width / 2 + 1)], lining);
  }
  for (const height of [niche.sill - 2, niche.sill + niche.height + 2]) {
    panel([niche.depth, 4, niche.width], [niche.depth / 2, height, z], lining);
  }
  panel([niche.depth, 9, niche.width], [niche.depth / 2, y, z], lining);
  return group;
}
