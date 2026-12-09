import * as THREE from 'three';
import { loadImage, sampleTexture } from '../../shared/sample-texture.js';
import { mm } from '../../shared/viewer.js';
import { material as oakSample } from '../hidden-door/config.js';
import { isLightOn, lightingSelection } from '../lighting/plan.js';
import { cabinets, deskChair, desks, displayLight } from './plan.js';
import { buildDeskChairs } from './chairs.js';
import snackUrl from './snack-reference.png';
import tvUrl from './tv-reference.png';
import wineUrl from './wine-reference.png';

export async function loadCabinetSamples() {
  const [oak, snack, television, wine] = await Promise.all([oakSample.url, snackUrl, tvUrl, wineUrl].map(loadImage));
  return { oak, snack, television, wine };
}

export function buildCabinets(scene, samples) {
  const contents = new THREE.Group();
  scene.add(contents);
  const wood = (image, crop, color = 0xffffff) => new THREE.MeshStandardMaterial({
    map: sampleTexture(image, crop), color, roughness: 0.67,
  });
  const oak = wood(samples.oak, oakSample.sample, 0xffe7ce);
  const snackWood = wood(samples.snack, [284, 305, 8, 250], 0xe1c6b2);
  const tvWood = wood(samples.television, [864, 805, 190, 41]);
  const wineWood = wood(samples.wine, [108, 256, 53, 155]);
  const metal = new THREE.MeshStandardMaterial({ color: 0x302923, roughness: 0.52, metalness: 0.55 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x8a5332, transparent: true, opacity: 0.35, roughness: 0.22, depthWrite: false });
  const ribbedGlass = new THREE.MeshStandardMaterial({ color: 0x515956, transparent: true, opacity: 0.49, roughness: 0.32, depthWrite: false });
  const ribs = new THREE.MeshStandardMaterial({ color: 0xbab5a9, transparent: true, opacity: 0.27, roughness: 0.22, depthWrite: false });
  const displayGlow = new THREE.MeshStandardMaterial({ color: 0xceb08d, emissive: 0xffa34b, roughness: 0.55 });
  const bookColors = [0x695143, 0xa99068, 0x64746b, 0xd9cec0, 0x534c42].map((color) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.85 }));
  const ceramic = new THREE.MeshStandardMaterial({ color: 0xc9b69e, roughness: 0.53 });
  const deskWood = wood(samples.oak, oakSample.sample, 0xeeddc4);
  const deskFrame = new THREE.MeshStandardMaterial({ color: 0x333437, roughness: 0.68, metalness: 0.35 });
  const electronics = new THREE.MeshStandardMaterial({ color: 0x232529, roughness: 0.64 });
  const screen = new THREE.MeshStandardMaterial({
    color: 0x293f4d, emissive: 0x395a70, emissiveIntensity: 0.22, roughness: 0.42,
  });

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  function box(parent, [x, y, z], [width, height, depth], material, solid = true) {
    const piece = new THREE.Mesh(unitBox, material);
    piece.scale.set(mm(width), mm(height), mm(depth));
    piece.position.set(mm(x), mm(y), mm(z));
    piece.castShadow = solid;
    piece.receiveShadow = true;
    parent.add(piece);
    return piece;
  }

  // 合并同一件家具上材质相同的固定板件，玻璃仍逐件排序。
  function batchBoxes(furniture) {
    furniture.updateMatrixWorld(true);
    const inverse = furniture.matrixWorld.clone().invert();
    const groups = new Map();
    furniture.traverse((mesh) => {
      if (mesh.geometry !== unitBox || mesh.material.transparent) return;
      const key = `${mesh.material.id}:${mesh.castShadow}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(mesh);
    });
    const matrix = new THREE.Matrix4();
    for (const meshes of groups.values()) {
      if (meshes.length < 2) continue;
      const [first] = meshes;
      const batch = new THREE.InstancedMesh(unitBox, first.material, meshes.length);
      batch.castShadow = first.castShadow;
      batch.receiveShadow = first.receiveShadow;
      meshes.forEach((mesh, i) => {
        batch.setMatrixAt(i, matrix.multiplyMatrices(inverse, mesh.matrixWorld));
        mesh.removeFromParent();
      });
      furniture.add(batch);
    }
  }

  function panel(parent, width, height, y, z, material) {
    return box(parent, [0, y, z], [width, height, 20], material);
  }

  function carcass(parent, width, depth, bottom, top, material, back = material) {
    for (const sign of [-1, 1]) {
      box(parent, [sign * (width / 2 - 10), (bottom + top) / 2, depth / 2], [20, top - bottom, depth], material);
    }
    for (const surface of [bottom + 10, top - 10]) {
      box(parent, [0, surface, depth / 2], [width - 40, 20, depth], material);
    }
    panel(parent, width - 40, top - bottom - 40, (bottom + top) / 2, 10, back);
  }

  function legs(parent, width, depth, height, material) {
    for (const sign of [-1, 1]) for (const z of [53, depth - 58]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.010, mm(height), 10), material);
      leg.position.set(mm(sign * (width / 2 - 72)), mm(height / 2), mm(z));
      leg.rotation.z = sign * 0.047;
      leg.castShadow = true;
      parent.add(leg);
    }
  }

  function shelf(parent, x, y, depth, width, material) {
    box(parent, [x, y, (depth + 20) / 2], [width, 17, depth - 20], material);
  }

  function books(parent, x, y, z, number) {
    for (let i = 0; i < number; i++) {
      const h = 98 + (i * 21) % 67;
      box(parent, [x + i * 24, y + h / 2, z], [22, h, 110 + (i % 3) * 12], bookColors[i % bookColors.length], false);
    }
  }

  function cup(parent, x, y, z, radius, height) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(mm(radius), mm(radius * 0.78), mm(height), 14), ceramic);
    cup.position.set(mm(x), mm(y + height / 2), mm(z));
    parent.add(cup);
  }

  function glassDoor(parent, x, y, z, width, height, material, fluted = false) {
    for (const side of [-1, 1]) {
      box(parent, [x + side * (width / 2 - 10), y, z], [20, height, 20], material);
      box(parent, [x, y + side * (height / 2 - 10), z], [width - 40, 20, 20], material);
    }
    box(parent, [x, y, z], [width - 40, height - 40, 5], fluted ? ribbedGlass : glass, false);
    if (fluted) {
      const count = Math.floor((width - 46) / 12);
      const geometry = new THREE.BoxGeometry(mm(2), mm(height - 41), mm(2));
      const grooves = new THREE.InstancedMesh(geometry, ribs, count);
      const position = new THREE.Matrix4();
      for (let i = 0; i < count; i++) {
        position.makeTranslation(mm(x + (i - (count - 1) / 2) * 12), mm(y), mm(z + 3));
        grooves.setMatrixAt(i, position);
      }
      parent.add(grooves);
    }
  }

  function drawer(parent, x, y, z, width, height, material) {
    box(parent, [x, y, z], [width, height, 21], material);
    box(parent, [x, y + 5, z + 18], [Math.min(170, width * 0.44), 10, 14], metal);
  }

  function roundFront(parent, width, y, z) {
    const height = 231;
    const left = -mm(width / 2);
    const right = mm(width / 2);
    const shape = new THREE.Shape().moveTo(left, 0).lineTo(right, 0)
      .lineTo(right, mm(height)).lineTo(left, mm(height)).closePath();
    const count = width > 700 ? 3 : 2;
    for (let i = 0; i < count; i++) {
      shape.holes.push(new THREE.Path().absarc(mm((i + 0.5 - count / 2) * width / count), mm(height / 2), mm(76), 0, 2 * Math.PI, true));
    }
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: mm(17), bevelEnabled: false, curveSegments: 20 });
    const uv = geometry.attributes.uv;
    const position = geometry.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (position.getX(i) - left) / (right - left), position.getY(i) / mm(height));
    const front = new THREE.Mesh(geometry, oak);
    front.position.set(0, mm(y), mm(z));
    front.castShadow = true;
    front.receiveShadow = true;
    parent.add(front);
  }

  function display(parent, { width, height, depth, modules }) {
    let left = -width / 2;
    modules.forEach((size, index) => {
      const unit = new THREE.Group();
      unit.position.x = mm(left + size / 2);
      parent.add(unit);
      left += size;

      const interior = oak.clone();
      interior.emissive.set(0x7c360d);
      interior.userData.warmBacking = true;
      carcass(unit, size, depth - 38, 331, height, oak, interior);
      box(unit, [0, 165, depth / 2], [size, 330, depth], oak);
      for (const y of [104, 246]) {
        box(unit, [0, y, depth + 1], [size - 12, 131, 2], oak);
        box(unit, [0, y + 48, depth + 4], [size - 64, 10, 5], metal);
      }
      const shelves = [510, 761, 1018, 1310, 1557, 1860, 2116];
      for (const y of shelves) shelf(unit, 0, y, depth - 39, size - 40, oak);
      for (const x of [-size / 2 + 29, size / 2 - 29]) {
        box(unit, [x, (height + 353) / 2, depth - 80], [4, height - 409, 7], displayGlow, false);
      }
      if (index !== 3) roundFront(unit, size - 50, 1027, depth - 52);
      if (index < 2 || index === 3) {
        const [bottom, top] = index === 3 ? [347, 1300] : [1330, 2317];
        for (const sign of [-1, 1]) {
          glassDoor(unit, sign * (size - 42) / 4, (top + bottom) / 2, depth - 25, (size - 42) / 2 - 4, top - bottom, oak);
          box(unit, [sign * 42, (top + bottom) / 2, depth - 6], [13, 246, 15], oak);
        }
      }
      shelves.forEach((y, level) => {
        if (level % 2 === 0) books(unit, -size / 2 + 57, y + 9, 135, index === 2 ? 4 : 7);
        else {
          cup(unit, size / 5, y + 9, 184, 35, 67 + index * 17);
          box(unit, [-size / 6, y + 27, 158], [size / 3, 35, 108], bookColors[(level + index) % bookColors.length], false);
        }
      });
    });
  }

  function snack(parent, { width, depth, height }) {
    const bottom = 233;
    carcass(parent, width, depth, bottom, height, snackWood);
    legs(parent, width, depth, bottom + 15, snackWood);
    const bayWidth = (width - 40) / 4;
    const levels = [[575], [490, 658], [652], [403, 571]];
    for (let bay = 0; bay < 4; bay++) {
      const x = (bay - 1.5) * bayWidth;
      if (bay) box(parent, [x - bayWidth / 2, (bottom + height) / 2, depth / 2], [19, height - bottom - 20, depth - 11], snackWood);
      for (const y of levels[bay]) shelf(parent, x, y, depth - 12, bayWidth - 19, snackWood);
      books(parent, x - bayWidth / 2 + 45, levels[bay].at(-1) + 9, 139, bay % 2 ? 4 : 5);
      cup(parent, x, bottom + 21, 190, 48, 105);
    }
  }

  function television(parent, { width, depth, height }) {
    const bottom = 108;
    carcass(parent, width, depth - 20, bottom, height, tvWood);
    legs(parent, width, depth, bottom + 10, tvWood);
    const end = 500;
    const pane = (width - end * 2 - 46) / 2;
    for (const sign of [-1, 1]) {
      box(parent, [sign * (width / 2 - end), (bottom + height) / 2, depth / 2], [18, height - bottom - 21, depth - 20], tvWood);
      glassDoor(parent, sign * pane / 2, 311, depth - 13, pane - 3, 357, tvWood, true);
    }
    shelf(parent, 0, 294, depth - 20, pane * 2, tvWood);
    for (const y of [216, 403]) drawer(parent, -width / 2 + (end + 18) / 2, y, depth - 11, end - 21, 181, tvWood);
    drawer(parent, width / 2 - (end + 18) / 2, 310, depth - 11, end - 21, 371, tvWood);
  }

  function wine(parent, { width, depth, height, topDepth, legHeight }) {
    const slopeBase = 743;
    const shape = new THREE.Shape().moveTo(0, mm(legHeight)).lineTo(-mm(depth), mm(legHeight))
      .lineTo(-mm(depth), mm(slopeBase)).lineTo(-mm(topDepth), mm(height))
      .lineTo(0, mm(height)).closePath();
    for (const x of [-width / 2, width / 2 - 19]) {
      const side = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: mm(19), bevelEnabled: false }), wineWood);
      side.rotation.y = Math.PI / 2;
      side.position.x = mm(x);
      side.castShadow = side.receiveShadow = true;
      parent.add(side);
    }
    const inside = width - 38;
    panel(parent, inside, height - legHeight, (height + legHeight) / 2, 10, wineWood);
    box(parent, [0, height - 10, topDepth / 2], [inside, 20, topDepth], wineWood);
    box(parent, [0, legHeight + 10, depth / 2], [inside, 20, depth], wineWood);
    legs(parent, width, depth, legHeight + 10, wineWood);
    for (const sign of [-1, 1]) glassDoor(parent, sign * inside / 4, 562, depth - 10, inside / 2 - 3, 331, wineWood, true);

    shelf(parent, 0, slopeBase - 4, depth - 12, inside, wineWood);
    const right = new THREE.Group();
    right.position.set(mm(width * 0.245), mm(slopeBase), mm(depth - 10));
    right.rotation.x = -Math.atan2(depth - topDepth, height - slopeBase);
    // 斜面与托盘在柜体上半部共用同一轮廓。
    parent.add(right);
    const drawerH = Math.hypot(depth - topDepth, height - slopeBase) / 2;
    for (const y of [drawerH / 2, drawerH * 1.5]) drawer(right, 0, y, 0, inside * 0.48, drawerH - 5, wineWood);
    box(parent, [-width / 4, slopeBase + 29, depth - 18], [inside * 0.49, 53, 18], wineWood);
    box(parent, [-width / 4, slopeBase + 5, depth - 120], [inside * 0.49, 15, 190], wineWood);
    for (const x of [-282, -215, -142]) cup(parent, x, slopeBase + 12, depth - 100, 28, 56);
  }

  const builders = { display, snack, television, wine };
  const backing = new Set();
  for (const [key, spec] of Object.entries(cabinets)) {
    const object = new THREE.Group();
    object.name = spec.name;
    object.position.set(mm(spec.x), mm(2), mm(spec.z));
    object.rotation.y = spec.facing * Math.PI / 2;
    builders[key](object, spec);
    batchBoxes(object);
    object.traverse(({ material }) => { if (material?.userData.warmBacking) backing.add(material); });
    contents.add(object);
  }

  function buildDesk(spec, x, z, name, monitors = 0) {
    const desk = new THREE.Group();
    desk.name = name;
    desk.position.set(mm(x), 0, mm(z));
    desk.rotation.y = spec.rotation;
    contents.add(desk);

    const { width, depth, height } = spec;
    const top = 32;
    const frameHeight = height - top;
    box(desk, [0, height - top / 2, depth / 2 + 6], [width, top, depth], deskWood);
    for (const side of [-1, 1]) {
      const legX = side * (width / 2 - 73);
      for (const legZ of [73, depth - 73]) {
        box(desk, [legX, frameHeight / 2, legZ], [42, frameHeight, 42], deskFrame);
      }
      box(desk, [legX, frameHeight - 18, depth / 2], [42, 36, depth - 104], deskFrame);
    }
    box(desk, [0, frameHeight - 24, 95], [width - 160, 48, 35], deskFrame);
    if (!monitors) {
      batchBoxes(desk);
      return;
    }

    for (let i = 0; i < monitors; i++) {
      const monitor = new THREE.Group();
      monitor.name = `显示器 ${i + 1}`;
      monitor.position.set(mm((i - (monitors - 1) / 2) * 550), mm(height), mm(165));
      monitor.rotation.y = monitors === 2 ? (i === 0 ? 0.08 : -0.08) : 0;
      desk.add(monitor);
      const wide = monitors === 1 ? 600 : 530;
      box(monitor, [0, 8, 5], [224, 16, 175], electronics);
      box(monitor, [0, 144, -15], [38, 270, 37], deskFrame);
      box(monitor, [0, 291, 8], [wide, 302, 22], electronics);
      box(monitor, [0, 295, 20], [wide - 14, 283, 2], screen, false);
    }

    const towerX = (width / 2 - 175) * (monitors === 2 ? -1 : 1);
    const tower = new THREE.Group();
    tower.name = '电脑主机';
    tower.position.set(mm(towerX), 0, mm(230));
    desk.add(tower);
    box(tower, [0, 10, 0], [225, 20, 424], deskFrame);
    box(tower, [0, 231, 0], [207, 422, 402], electronics);
    for (const y of [121, 235, 349]) {
      box(tower, [0, y, 202], [155, 65, 2], deskFrame);
    }
    box(tower, [57, 414, 202], [15, 6, 2], screen, false);

    box(desk, [-56, height + 8, depth - 150], [393, 16, 129], electronics);
    for (const y of [0, 1, 2, 3, 4]) {
      box(desk, [-56, height + 17, depth - 107 - y * 22], [372, 4, 17], deskFrame);
    }
    box(desk, [247, height + 2, depth - 143], [188, 4, 181], deskFrame);
    box(desk, [247, height + 16, depth - 145], [60, 24, 103], electronics);
    batchBoxes(desk);
  }

  const { secondary, living } = desks;
  buildDesk(secondary, secondary.x, secondary.z, secondary.name);
  living.positions.forEach((z, index) => {
    buildDesk(living, living.x, z, `客厅电脑桌 ${index + 1}`, living.monitorCounts[index]);
  });
  buildDeskChairs(contents, living, deskChair);

  return ({ showLighting, lightsOn }) => {
    const level = isLightOn(displayLight.id, showLighting && lightsOn) ? lightingSelection.stripLevel / 100 : 0;
    displayGlow.emissiveIntensity = level * 1.6;
    for (const material of backing) material.emissiveIntensity = level * 0.34;
  };
}
