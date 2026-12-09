import * as THREE from 'three';
import { mm } from '../../shared/viewer.js';
import { createTileTexture } from '../../shared/tile-texture.js';

export const floorTiles = {
  shared: {
    width: 800, depth: 800, rect: [20, 30, 518, 523],
    grout: '#b2ada5', color: 0xffffff, roughness: 0.36,
  },
  balcony: {
    label: '煦暖', code: 'NTD150700005Y', finish: '亚光',
    width: 1500, depth: 750, rect: [34, 30, 668, 313],
    grout: '#979084', color: 0xe3ded7, roughness: 0.92,
  },
};

export function buildTiledFloor({ polygon, origin, centerDepth = false }, { width, depth, rect, grout, color, roughness }, image) {
  const map = createTileTexture({
    wallW: width,
    wallH: depth,
    baseColor: grout,
    groutColor: grout,
    vSeams: [0, width],
    hSeams: [0, depth],
    groutWidth: 3.5,
    sample: { image, rect, width, height: depth },
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  // 同一轮廓共用一个排砖原点，砖缝延伸到走道和各通口。
  const shape = new THREE.Shape(polygon.map(([x, z]) => new THREE.Vector2(mm(x), -mm(z))));
  const geometry = new THREE.ShapeGeometry(shape);
  const { position, uv } = geometry.attributes;
  const originZ = origin[1] - (centerDepth ? depth / 2 : 0);
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, (position.getX(i) * 1000 - origin[0]) / width, (position.getY(i) * 1000 + originZ) / depth);
  }
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ map, color, roughness }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = mm(1.5);
  mesh.receiveShadow = true;
  return mesh;
}
