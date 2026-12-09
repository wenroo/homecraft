import * as THREE from 'three';
import { sampleTexture } from '../../shared/sample-texture.js';
import { mm } from '../../shared/viewer.js';
import { cutawayFor } from '../home/cutaway.js';
import { roomDoors } from './plan.js';

export function buildRoomDoors(scene, timberImage) {
  const contents = new THREE.Group();
  contents.name = '室内门';
  scene.add(contents);

  const almond = new THREE.MeshStandardMaterial({ color: 0xf1ebde, roughness: 0.75 });
  const casing = new THREE.MeshStandardMaterial({ color: 0xe1d8c6, roughness: 0.72 });
  const grooves = new THREE.MeshStandardMaterial({ color: 0xd7cebc, roughness: 0.84 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x4b443b, roughness: 0.8 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xc59343, metalness: 0.58, roughness: 0.35 });
  const timber = new THREE.MeshStandardMaterial({
    map: sampleTexture(timberImage, [225, 542, 97, 61]),
    roughness: 0.75,
  });
  const translucent = new THREE.MeshStandardMaterial({
    color: 0xf8efd9, emissive: 0xf6e9cd, emissiveIntensity: 0.27,
    transparent: true, opacity: 0.94, roughness: 0.8, depthWrite: false,
  });

  function box(parent, [width, height, depth], [x, y, z], material, shadow = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(mm(width), mm(height), mm(depth)), material);
    mesh.position.set(mm(x), mm(y), mm(z));
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function commonFrame(frame, width, height, depth, style) {
    for (const side of [-1, 1]) {
      box(frame, [44, height, depth], [side * (width / 2 - 22), height / 2, 0], style);
    }
    box(frame, [width, 44, depth], [0, height - 22, 0], style);
  }

  const leaves = [];
  for (const door of [roomDoors.primary, roomDoors.secondary]) {
    const width = door.to - door.from;
    const height = door.head;
    const masonry = door.south - door.north;
    const root = new THREE.Group();
    root.name = door.name;
    root.position.set(mm((door.from + door.to) / 2), 0, mm((door.north + door.south) / 2));
    root.rotation.y = door.facing < 0 ? Math.PI : 0;
    contents.add(root);
    commonFrame(root, width, height, masonry, casing);

    for (const side of [-1, 1]) {
      const z = side * (masonry / 2 + 9);
      for (const inset of [-1, 1]) {
        box(root, [49, height + 27, 18], [inset * (width / 2 - 10), (height + 27) / 2, z], almond);
      }
      box(root, [width + 29, 49, 18], [0, height + 2, z], almond);
    }

    const opening = width - 88;
    const leafWidth = opening - 8;
    const leafHeight = height - 58;
    const leafDepth = 42;
    const leafZ = door.inwardJamb ? -(masonry - leafDepth) / 2 : 0;
    const hand = door.hingeSide ?? 1;
    box(root, [opening, 25, 22], [0, height - 54, leafZ + 14], dark);
    const hinge = new THREE.Group();
    hinge.position.set(mm(hand * leafWidth / 2), 0, mm(leafZ));
    root.add(hinge);
    leaves.push({ hinge, swing: -hand * THREE.MathUtils.degToRad(door.openAngle ?? 77.4) });
    box(hinge, [leafWidth, leafHeight, leafDepth], [-hand * leafWidth / 2, leafHeight / 2 + 9, 0], almond);
    for (let i = 0; i < 9; i++) {
      for (const side of [-1, 1]) {
        box(hinge, [1.8, leafHeight - 4, 1.4], [hand * (-leafWidth + 125 + i * 7), leafHeight / 2 + 9, 21 * side], grooves, false);
      }
    }
    for (const side of [-1, 1]) {
      for (const y of [925, 1000]) {
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.008, 24), gold);
        plate.rotation.x = Math.PI / 2;
        plate.position.set(mm(hand * (-leafWidth + 65)), mm(y), mm(25 * side));
        hinge.add(plate);
      }
      box(hinge, [112, 14, 20], [hand * (-leafWidth + 115), 1000, (door.inwardJamb ? 35 : 41) * side], gold);
    }
    for (const y of [290, 1080, 1790]) box(hinge, [13, 86, 13], [-2 * hand, y, 22], gold);
  }

  const door = roomDoors.tatami;
  const width = door.to - door.from;
  const height = door.head;
  const root = new THREE.Group();
  root.name = '榻榻米木格移门';
  root.position.set(mm((door.from + door.to) / 2), 0, mm((door.north + door.south) / 2));
  contents.add(root);
  commonFrame(root, width, height, door.south - door.north, timber);
  const clearance = width - 88;
  box(root, [clearance, 8, 83], [0, 4, 0], timber);
  const panelWidth = clearance / 2 + 12;
  const panelHeight = height - 59;
  const bottom = 342;
  const glassHeight = panelHeight - bottom - 28;
  const fixedX = -clearance / 2 + panelWidth / 2;
  const panels = [];
  for (let i = 0; i < 2; i++) {
    const panel = new THREE.Group();
    panel.position.set(mm(i ? -fixedX : fixedX), mm(9), mm(i ? 23 : -14));
    root.add(panel);
    panels.push(panel);
    box(panel, [panelWidth - 51, bottom, 22], [0, bottom / 2, 0], timber);
    box(panel, [panelWidth - 52, glassHeight, 7], [0, bottom + glassHeight / 2, 0], translucent, false);
    for (const x of [-1, 1]) box(panel, [32, panelHeight, 33], [x * (panelWidth / 2 - 16), panelHeight / 2, 0], timber);
    for (const y of [14, bottom, panelHeight - 14]) box(panel, [panelWidth, 28, 34], [0, y, 0], timber);
    for (let v = 1; v < 5; v++) {
      box(panel, [15, glassHeight, 13], [(v / 5 - 0.5) * (panelWidth - 62), bottom + glassHeight / 2, 0], timber);
    }
    for (const spacing of [0.11, 0.19, 0.37, 0.55, 0.73, 0.91]) {
      box(panel, [panelWidth - 58, 16, 14], [0, bottom + glassHeight * spacing, 0], timber);
    }
  }

  const cutaway = cutawayFor(contents);
  return (options) => {
    cutaway(options);
    leaves.forEach(({ hinge, swing }) => { hinge.rotation.y = options.roomDoorsOpen ? swing : 0; });
    panels[1].position.x = mm(options.roomDoorsOpen ? fixedX + 75 : -fixedX - 440);
  };
}
