import * as THREE from 'three';
import { mm } from '../../shared/viewer.js';
import { bath } from './plan.js';

export function box(parent, size, position, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size.map(mm)), material);
  mesh.position.fromArray(position.map(mm));
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addBathroomFixtures(room) {
  const porcelain = new THREE.MeshStandardMaterial({ color: 0xf3eee4, roughness: 0.28 });
  const ceramicInset = new THREE.MeshStandardMaterial({ color: 0x727c79, roughness: 0.48 });
  const cabinet = new THREE.MeshStandardMaterial({ color: 0x8b7865, roughness: 0.65 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x899698, metalness: 0.5, roughness: 0.3 });

  function oval(size, position, material) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 18), material);
    mesh.scale.fromArray(size.map(mm));
    mesh.position.fromArray(position.map(mm));
    mesh.castShadow = true;
    room.add(mesh);
    return mesh;
  }

  const t = bath.toilet;
  const tx = bath.farX - t.fromA;
  box(room, [t.width, 735, 155], [tx, 367.5, bath.dryZ + 88], porcelain);
  oval([t.width * 0.48, 185, 246], [tx, 223, bath.dryZ + t.projection * 0.61], porcelain);
  oval([t.width * 0.35, 8, 165], [tx, 405, bath.dryZ + t.projection * 0.65], ceramicInset);

  const v = bath.vanity;
  const vx = bath.entryX + v.fromDoor + v.width / 2;
  const vz = bath.windowZ - v.depth / 2;
  box(room, [v.width, 435, v.depth], [vx, v.height - 243, vz], cabinet);
  box(room, [v.width + 12, 42, v.depth + 12], [vx, v.height - 21, vz], porcelain);
  oval([225, 38, 169], [vx, v.height + 13, vz], porcelain);
  oval([181, 12, 127], [vx, v.height + 43, vz], ceramicInset);
  box(room, [28, 140, 30], [vx, v.height + 70, vz + 191], metal);
  box(room, [28, 24, 83], [vx, v.height + 140, vz + 156], metal);
}
