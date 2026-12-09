import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mm } from '../../shared/viewer.js';
import { airConditioners } from './plan.js';

export function buildAirConditioners(scene) {
  const contents = new THREE.Group();
  contents.name = '空调室内机';
  scene.add(contents);
  const pearl = new THREE.MeshStandardMaterial({ color: 0xf6f5ee, roughness: 0.38 });
  const champagne = new THREE.MeshStandardMaterial({ color: 0xcec3b0, roughness: 0.51, metalness: 0.24 });
  const vent = new THREE.MeshStandardMaterial({ color: 0x292b2b, roughness: 0.77 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x9a8c7c, roughness: 0.48 });
  const display = new THREE.MeshStandardMaterial({ color: 0xfcfaf2, emissive: 0xf4faf5, emissiveIntensity: 0.4 });

  function part(group, [width, height, depth], [x, y, z], material, radius = 0) {
    const size = [width, height, depth].map(mm);
    const geometry = radius ? new RoundedBoxGeometry(...size, 3, mm(radius)) : new THREE.BoxGeometry(...size);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(mm(x), mm(y), mm(z));
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }

  function cornerUnit(root, { width, height, depth }) {
    // 下方截面按悬角机收窄，正面斜向客厅。
    const shape = new THREE.Shape().moveTo(-mm(width / 2), mm(1))
      .lineTo(-mm(width / 2 - 16), mm(105)).lineTo(-mm(52), mm(depth - 4))
      .lineTo(mm(52), mm(depth - 4)).lineTo(mm(width / 2 - 16), mm(105))
      .lineTo(mm(width / 2), mm(1)).closePath();
    const base = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: mm(height), bevelEnabled: false }), pearl);
    base.rotation.x = -Math.PI / 2;
    base.castShadow = base.receiveShadow = true;
    root.add(base);
    part(root, [107, height - 48, 4], [0, height / 2, 1], vent);
    for (const side of [-1, 1]) {
      part(root, [167, height - 9, 21], [side * 144, height / 2, 7], pearl, 8);
      part(root, [12, height - 246, 18], [side * 35, height / 2 + 47, 5], pearl, 3);
    }
    part(root, [100, 179, 10], [0, 109, 4], pearl, 3);
    part(root, [33, 4, 2], [0, 118, 10], display);
  }

  function wallUnit(root, { width, height, depth }) {
    part(root, [width, height, depth - 3], [0, height / 2, depth / 2], champagne, 43);
    part(root, [width - 84, 2, 3], [0, height * 0.56, depth - 1], trim);
    part(root, [width - 117, 28, 39], [0, 33, depth - 43], vent, 5);
    part(root, [width - 127, 6, 34], [0, 29, depth - 29], pearl, 3);
    part(root, [32, 6, 2], [83, height * 0.66, depth - 1], trim, 0.8);
    part(root, [width - 172, 5, 55], [0, height - 1, 82], vent, 2);
  }

  for (const [id, spec] of Object.entries(airConditioners)) {
    const unit = new THREE.Group();
    unit.name = spec.name;
    unit.position.set(mm(spec.x), mm(spec.bottom), mm(spec.z));
    unit.rotation.y = spec.angle;
    if (id === 'living') cornerUnit(unit, spec);
    else wallUnit(unit, spec);
    contents.add(unit);
  }
}
