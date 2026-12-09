import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mm } from '../../shared/viewer.js';

export function buildDeskChairs(parent, desks, spec) {
  const white = new THREE.MeshStandardMaterial({ color: 0xe6e6df, roughness: 0.55 });
  const pads = new THREE.MeshStandardMaterial({ color: 0x60676b, roughness: 0.81 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xb1b4b6, metalness: 0.68, roughness: 0.31 });
  const tires = new THREE.MeshStandardMaterial({ color: 0x232629, roughness: 0.83 });
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#7d8284';
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = '#aaafb0';
  for (let i = 0; i < 64; i += 8) {
    ctx.fillRect(i, 0, 2, 64);
    ctx.fillRect(0, i, 64, 2);
  }
  const weave = new THREE.CanvasTexture(canvas);
  weave.colorSpace = THREE.SRGBColorSpace;
  weave.wrapS = weave.wrapT = THREE.RepeatWrapping;
  weave.repeat.set(17, 14);
  weave.anisotropy = 8;
  const mesh = new THREE.MeshStandardMaterial({ map: weave, roughness: 0.93 });

  const prototype = new THREE.Group();
  function part(size, position, material, radius, pitch = 0) {
    const shape = new RoundedBoxGeometry(...size.map(mm), 3, mm(radius));
    const object = new THREE.Mesh(shape, material);
    object.position.set(...position.map(mm));
    object.rotation.x = pitch;
    object.castShadow = object.receiveShadow = true;
    prototype.add(object);
    return object;
  }
  const seat = spec.seatHeight;
  part([525, 73, 453], [0, seat - 34, 40], white, 35);
  part([505, 47, 437], [0, seat - 16, 42], mesh, 22);
  part([112, 343, 46], [0, 631, -225], white, 17, -0.18);
  part([545, 340, 79], [0, 900, -292], white, 38, -0.13);
  part([522, 315, 68], [0, 901, -270], mesh, 32, -0.13);
  part([508, 299, 24], [0, 901, -325], mesh, 11, -0.13);
  part([470, 140, 97], [0, 674, -223], white, 44, -0.2);
  part([448, 126, 88], [0, 681, -201], mesh, 40, -0.2);
  part([432, 110, 23], [0, 674, -266], mesh, 10, -0.2);
  part([88, 143, 36], [0, 1084, -311], white, 16);
  part([390, 161, 85], [0, spec.height - 81, -329], white, 41, 0.13);
  part([370, 145, 79], [0, spec.height - 82, -309], mesh, 38, 0.13);
  part([352, 128, 24], [0, spec.height - 81, -364], mesh, 11, 0.13);
  part([363, 55, 86], [0, seat - 117, 253], mesh, 25, 0.25);
  for (const side of [-1, 1]) {
    const x = side * (spec.armWidth / 2 - 43);
    part([40, 200, 45], [x, 588, 52], white, 15, -0.12);
    part([86, 40, 290], [x, 705, 67], pads, 19);
  }

  const post = new THREE.Mesh(new THREE.CylinderGeometry(mm(32), mm(28), mm(376), 24), chrome);
  post.position.y = mm(266);
  prototype.add(post);
  const wheelRadius = 28;
  const caster = spec.casterDiameter / 2 - wheelRadius;
  for (let i = 0; i < 5; i++) {
    const angle = i * 2 * Math.PI / 5;
    const spoke = part([49, 35, caster], [Math.sin(angle) * caster / 2, 89, Math.cos(angle) * caster / 2], chrome, 15);
    spoke.rotation.y = angle;
    const wheelX = Math.sin(angle) * caster;
    const wheelZ = Math.cos(angle) * caster;
    part([22, 69, 25], [wheelX, 56, wheelZ], chrome, 8);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(mm(wheelRadius), mm(wheelRadius), mm(32), 20), tires);
    wheel.rotation.order = 'YXZ';
    wheel.rotation.set(0, angle, Math.PI / 2);
    wheel.position.set(mm(wheelX), mm(wheelRadius), mm(wheelZ));
    wheel.castShadow = true;
    prototype.add(wheel);
  }
  desks.positions.forEach((z, index) => {
    const chair = prototype.clone();
    chair.name = `客厅电脑椅 ${index + 1}`;
    chair.position.set(mm(desks.x - desks.depth - spec.centerToFrontEdge), 0, mm(z));
    chair.rotation.y = Math.PI / 2;
    parent.add(chair);
  });
}
