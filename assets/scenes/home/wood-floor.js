import * as THREE from 'three';
import { mm } from '../../shared/viewer.js';

export const bedroomPlank = { width: 131.5, length: 1200, seam: 1.4 };

// 原图中顺着木纹取样的区域。依次为近端两角、远端两角，避开摆件和踢脚线。
const photoSamples = [
  { corners: [[63, 297], [40, 271], [305, 249], [280, 224]], exposure: [1.12, 0.92] },
  { corners: [[105, 239], [85, 215], [335, 197], [314, 177]], exposure: [1.08, 0.94] },
  { corners: [[154, 383], [136, 354], [418, 320], [397, 294]], exposure: [1, 0.79] },
];

export function createWoodFloorMaterial(image) {
  const map = new THREE.Texture(image);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  map.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.72, vertexColors: true });
}

export function buildWoodFloor([west, east, north, south], material) {
  const { width, length, seam } = bedroomPlank;
  const fullRows = Math.floor((east - west) / width) - 1;
  const edgeRow = (east - west - fullRows * width) / 2;
  const positions = [];
  const indices = [];
  const uvs = [];
  const colors = [];
  const { width: imageWidth, height: imageHeight } = material.map.image;

  // 板材长边沿南北，错缝起铺，两侧裁板均分，门外与飘窗台保持各自的饰面。
  for (let row = 0; row < fullRows + 2; row++) {
    const rowFrom = row === 0 ? west : west + edgeRow + (row - 1) * width;
    const rowTo = row === fullRows + 1 ? east : west + edgeRow + row * width;
    const phase = length * (0.2 + (row % 3) * 0.3);
    const x0 = rowFrom + seam / 2;
    const x1 = rowTo - seam / 2;
    for (let start = north + phase - length, column = 0; start < south; start += length, column++) {
      const z0 = Math.max(start, north) + seam / 2;
      const z1 = Math.min(start + length, south) - seam / 2;
      const variation = (row * 13 + column * 7) % 11;
      const { corners, exposure } = photoSamples[variation % photoSamples.length];
      const w0 = (width - (x1 - x0)) / (2 * width);
      const w1 = 1 - w0;
      const t0 = (z0 - start) / length;
      const t1 = (z1 - start) / length;
      const index = positions.length / 3;
      for (const [x, z, across, along] of [[x0, z0, w0, t0], [x0, z1, w0, t1], [x1, z1, w1, t1], [x1, z0, w1, t0]]) {
        const t = variation % 2 === 0 ? along : 1 - along;
        const near = corners[0].map((value, i) => THREE.MathUtils.lerp(value, corners[1][i], across));
        const far = corners[2].map((value, i) => THREE.MathUtils.lerp(value, corners[3][i], across));
        uvs.push(THREE.MathUtils.lerp(near[0], far[0], t) / imageWidth,
          1 - THREE.MathUtils.lerp(near[1], far[1], t) / imageHeight);
        positions.push(mm(x), mm(2), mm(z));
        // 减弱照片原有的亮度渐变，避免同一条高光随木板重复出现。
        const shade = THREE.MathUtils.lerp(...exposure, t) * (0.94 + variation * 0.003);
        colors.push(shade, shade, shade);
      }
      indices.push(index, index + 1, index + 2, index, index + 2, index + 3);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const floor = new THREE.Mesh(geometry, material);
  floor.receiveShadow = true;
  return floor;
}
