import * as THREE from 'three';
import { createCeilingMaterial, paint } from '../../shared/paint.js';
import { mm } from '../../shared/viewer.js';
import { loadImage, sampleTexture } from '../../shared/sample-texture.js';
import { material as oakSample } from '../hidden-door/config.js';
import { doorFinish, entryDoor as d } from './config.js';

export async function loadEntrySamples() {
  const [metal, oak] = await Promise.all([loadImage(doorFinish.url), loadImage(oakSample.url)]);
  return { metal, oak };
}

export function buildSecurityEntry(scene, samples, { context = true } = {}) {
  const room = new THREE.Group();
  scene.add(room);

  const oak = new THREE.MeshStandardMaterial({ map: sampleTexture(samples.oak, oakSample.sample), roughness: 0.76 });
  const darkGrain = new THREE.MeshStandardMaterial({ map: sampleTexture(samples.metal, doorFinish.rect), roughness: 0.63, metalness: 0.22 });
  const frame = new THREE.MeshStandardMaterial({ color: 0x25282b, roughness: 0.55, metalness: 0.38 });
  const bevel = new THREE.MeshStandardMaterial({ color: 0x46494c, roughness: 0.54, metalness: 0.35 });
  const seal = new THREE.MeshStandardMaterial({ color: 0x131416, roughness: 0.82 });
  const lock = new THREE.MeshStandardMaterial({ color: 0x191c1f, roughness: 0.48, metalness: 0.4 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x9a9995, roughness: 0.35, metalness: 0.5 });
  const wall = new THREE.MeshStandardMaterial({ color: 0xc8bdb0, roughness: 0.82 });
  const interiorWall = new THREE.MeshStandardMaterial({ color: paint.wall.color, roughness: 0.82 });
  const wallFaces = [interiorWall, interiorWall, wall, wall, interiorWall, wall];
  const ceiling = createCeilingMaterial();
  const floor = new THREE.MeshStandardMaterial({ color: 0xb3aaa0, roughness: 0.73 });

  const left = d.leftReturn;
  const right = left + d.openingWidth;
  const center = (left + right) / 2;
  const rear = -d.masonry;
  const trimW = 32;
  const seam = 3;
  const threshold = 13;
  const leafTop = d.insideHeight - trimW;
  const leafLeft = left + trimW + seam;
  const leafRight = right - trimW - seam;
  const hinge = new THREE.Group();
  hinge.position.set(mm(leafRight), 0, mm(rear + 9));
  room.add(hinge);

  function panel(parent, x0, x1, y0, y1, front, depth, material, pivot = 0) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(depth)), material);
    mesh.position.set(mm((x0 + x1) / 2 - pivot), mm((y0 + y1) / 2), mm(front - depth / 2));
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  if (context) {
    panel(room, -180, left, 0, d.ceiling, 0, d.masonry, wallFaces);
    panel(room, right, d.width + 180, 0, d.ceiling, 0, d.masonry, wallFaces);
    panel(room, left, right, d.outsideHeight, d.ceiling, 0, d.masonry, wallFaces);
    panel(room, -210, d.width + 210, -30, 0, 660, d.masonry + 1310, floor);

    const ambient = new THREE.HemisphereLight(0xfff1e0, 0x66707d, 1.65);
    scene.add(ambient);
    for (const [z, color, intensity] of [[3, 0xffefe2, 1.5], [-3.2, 0xf4f5ff, 1.8]]) {
      const light = new THREE.DirectionalLight(color, intensity);
      light.position.set(mm(center) - 0.7, 3, z);
      room.add(light);
    }
  }

  // 门洞两侧使用同一门位，公共侧高门头与室内门框分开建模。
  panel(room, left, right, d.insideHeight, d.outsideHeight, 0, d.masonry - 22, wallFaces);
  panel(room, 0, left - seam, 0, d.ceiling, 24, 19, oak);
  panel(room, right + seam, d.width, 0, d.ceiling, 24, 19, oak);
  panel(room, left - seam, right + seam, d.insideHeight + seam, d.ceiling, 24, 19, oak);
  panel(room, 0, d.width, d.ceiling, d.ceiling + 54, d.ceilingReturn, d.ceilingReturn, ceiling);
  for (const [face, height] of [[14, d.insideHeight], [rear - 4, d.outsideHeight]]) {
    panel(room, left, left + trimW, 0, height, face, 16, frame);
    panel(room, right - trimW, right, 0, height, face, 16, frame);
    panel(room, left + trimW, right - trimW, height - trimW, height, face, 16, frame);
    panel(room, left + trimW - 6, left + trimW, threshold, height - trimW, face + 1, 8, bevel);
    panel(room, right - trimW, right - trimW + 6, threshold, height - trimW, face + 1, 8, bevel);
  }
  panel(room, left + trimW, right - trimW, leafTop + 2, d.outsideHeight - trimW, rear + 8, 15, darkGrain);
  panel(room, left + trimW, right - trimW, 0, threshold, 12, d.masonry + 23, frame);
  panel(room, left + trimW + 5, right - trimW - 5, threshold - 2, threshold, rear - 1, 19, trim);

  // 叶片枢轴靠公共侧，沿实景示意为室内看右铰链外开。
  const lockX = leafLeft + 67;
  const grooveX = leafLeft + (leafRight - leafLeft) * 0.25;
  panel(hinge, leafLeft, leafRight, threshold + 4, leafTop - 3, 47, 53, darkGrain, leafRight);
  // 公共侧窄色带及智能锁。室内侧保留深色面和把手，均按参考图示意。
  panel(hinge, grooveX - 3, grooveX + 3, threshold + 4, leafTop - 3, -6, 1.5, seal, leafRight);
  panel(hinge, lockX - 23, lockX + 23, 930, 1265, -5, 19, lock, leafRight);
  panel(hinge, lockX - 10, lockX + 10, 1220, 1240, -23, 2, bevel, leafRight);
  panel(hinge, lockX - 20, lockX + 20, 880, 1170, 53, 8, lock, leafRight);
  panel(hinge, lockX - 18, lockX + 100, 1030, 1049, 91, 14, trim, leafRight);
  panel(hinge, lockX - 18, lockX + 8, 1030, 1049, 79, 30, trim, leafRight);
  panel(room, grooveX - 3, grooveX + 3, leafTop + 2, d.outsideHeight - trimW, rear - 7, 1.2, seal);

  room.userData.opening = { inside: d.insideHeight, outside: d.outsideHeight, width: d.openingWidth };
  return {
    update({ angle }) {
      hinge.rotation.y = THREE.MathUtils.degToRad(-angle);
    },
  };
}
