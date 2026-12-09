import * as THREE from 'three';
import { createCeilingMaterial, paint } from '../../shared/paint.js';
import { mm } from '../../shared/viewer.js';
import { loadImage, sampleTexture } from '../../shared/sample-texture.js';
import { ceilingLevels, isLightOn, lightingSelection, stripModel } from '../lighting/plan.js';
import { previewCandela, stripColor } from '../lighting/photometry.js';
import { doorWall, material } from './config.js';

export const loadOakSample = () => loadImage(material.url);

export function buildDoorWall(scene, image, { dimensions: d = doorWall, width = d.width, context = true } = {}) {
  const texture = sampleTexture(image, material.sample);
  const room = new THREE.Group();
  scene.add(room);
  const casing = new THREE.MeshStandardMaterial({ color: 0x453e36, roughness: 0.72 });
  const oak = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.7 });
  const edge = new THREE.MeshStandardMaterial({ color: 0x856441, roughness: 0.8 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x252523, metalness: 0.42, roughness: 0.44 });
  const woodFaces = [edge, edge, edge, edge, oak, oak];
  const left = d.leftReturn;
  const right = left + d.openingWidth;
  const faceZ = d.cladding;
  const displayTop = d.ceiling + d.concealedTop;
  const leafOrigin = left + d.sideGap;
  const leafW = d.openingWidth - 2 * d.sideGap;
  const leafTop = d.openingHeight - d.sideGap;
  const leafDepth = d.leafThickness;
  const hinge = new THREE.Group();
  const rightHinge = d.hingeSide === 'right';
  const pivot = rightHinge ? leafOrigin + leafW : leafOrigin;
  const hardwareX = (x) => rightHinge ? -x : x;
  hinge.position.set(mm(pivot), 0, mm(faceZ - leafDepth));
  room.add(hinge);

  function box(parent, size, position, surface, shadow = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size.map(mm)), surface);
    mesh.position.fromArray(position.map(mm));
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // 同一套立面 UV 贯穿护墙板与门扇。门转动后，闭合时对齐的木纹仍跟随门扇。
  function woodPanel(parent, x0, x1, y0, y1, z1, depth, originX = 0, faces = woodFaces) {
    const centerX = (x0 + x1) / 2;
    const centerY = (y0 + y1) / 2;
    const mesh = box(parent, [x1 - x0, y1 - y0, depth], [centerX - originX, centerY, z1 - depth / 2], faces);
    const { position, uv } = mesh.geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      uv.setXY(i, (centerX + position.getX(i) * 1000) / d.width, (centerY + position.getY(i) * 1000) / displayTop);
    }
    uv.needsUpdate = true;
    return mesh;
  }

  const coveCeiling = new THREE.Group();
  room.add(coveCeiling);
  const ceiling = createCeilingMaterial();
  const glow = new THREE.MeshStandardMaterial({ color: 0xd9d2c3, emissive: 0xffdcaa });
  const coveLights = new THREE.Group();
  room.add(coveLights);
  const ceilingDepth = d.showCoveLight === false ? 370 : 645;
  const ceilingZ = d.showCoveLight === false ? ceilingDepth / 2 : 414;
  box(coveCeiling, [context ? width + 210 : width, 54, ceilingDepth], [width / 2, d.ceiling + 27, ceilingZ], ceiling);
  if (d.showCoveLight !== false) {
    box(coveCeiling, [width, 18, 26], [width / 2, d.ceiling + 29, 55], glow, false);
    for (const fraction of [0.15, 0.5, 0.85]) {
      const cove = new THREE.PointLight(0xffdcaa, 1, 2.5, 2);
      cove.position.set(mm(width * fraction), mm(d.ceiling + 55), 0.13);
      coveLights.add(cove);
    }
  }

  if (context) {
    const plinth = new THREE.MeshStandardMaterial({ color: 0xb9aa99, roughness: 0.84 });
    const plaster = new THREE.MeshStandardMaterial({ color: paint.wall.color, roughness: 0.9 });
    const stone = new THREE.MeshStandardMaterial({ color: 0x9c9184, roughness: 0.8 });
    // 过道左侧为阴角。相邻门套只留一段轮廓供定位，过道地面作中性色示意。
    box(room, [left, d.height, d.masonry], [left / 2, d.height / 2, -d.masonry / 2], plaster);
    box(room, [d.width - right, d.height, d.masonry], [(right + d.width) / 2, d.height / 2, -d.masonry / 2], plaster);
    box(room, [d.openingWidth, d.height - d.openingHeight, d.masonry], [(left + right) / 2, (d.height + d.openingHeight) / 2, -d.masonry / 2], plaster);
    box(room, [110, d.height, 350], [-55, d.height / 2, 150], plaster);
    box(room, [36, 2250, 35], [-18, 1125, 243], casing);
    box(room, [92, d.height, 285], [d.width + 46, d.height / 2, 115], plaster);
    box(room, [width + 410, 45, 1620], [width / 2, -22.5, 800], stone);
    box(room, [d.openingWidth, 15, 172], [(left + right) / 2, -7, -55], plinth);

    const interior = new THREE.MeshStandardMaterial({ color: 0xb8b6a2, roughness: 0.88 });
    box(room, [d.openingWidth + 205, 25, 1170], [left + d.openingWidth / 2, -15, -640], interior);
    box(room, [d.openingWidth + 205, 2410, 32], [left + d.openingWidth / 2, 1205, -1220], plaster);
    box(room, [31, 2390, 1050], [22, 1195, -680], interior);
    const hemi = new THREE.HemisphereLight(0xfff7e9, 0x615953, 1.8);
    const key = new THREE.DirectionalLight(0xfff1de, 1.45);
    key.position.set(-1.4, 3.5, 3.3);
    key.target.position.set(0.95, 1.25, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.normalBias = 0.004;
    key.shadow.intensity = 0.46;
    Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, far: 9 });
    key.shadow.camera.updateProjectionMatrix();
    const bounce = new THREE.PointLight(0xffe9cb, 6, 4, 2);
    bounce.position.set(0.48, 2.17, -0.65);
    scene.add(hemi, key, key.target, bounce);

  }

  // 黑色底托露出细阴缝。门扇饰面单独建模，下面的线槽不会把门扇切断。
  box(room, [left, displayTop, 2], [left / 2, displayTop / 2, faceZ - 4], casing);
  box(room, [width - right, displayTop, 2], [(right + width) / 2, displayTop / 2, faceZ - 4], casing);
  box(room, [d.openingWidth, displayTop - d.openingHeight, 2],
    [(left + right) / 2, (displayTop + d.openingHeight) / 2, faceZ - 4], casing);
  for (const at of [left - 1, right + 1]) {
    box(room, [2, d.openingHeight, 6], [at, d.openingHeight / 2, faceZ - 4], casing);
  }
  woodPanel(hinge, leafOrigin, leafOrigin + leafW, d.bottomGap, leafTop, leafDepth - 8, leafDepth - 8,
    pivot, [edge, edge, edge, edge, casing, oak]);

  const variantGroups = {};
  for (const style of ['grooves', 'slats']) {
    const panels = new THREE.Group();
    const leaf = new THREE.Group();
    room.add(panels);
    hinge.add(leaf);
    variantGroups[style] = { panels, leaf };

    if (style === 'grooves') {
      const split = 2.5;
      const verticals = [0, left, right, ...(d.rightSplit ? [d.rightSplit] : []), width];
      const horizontals = [0, d.lowerLine, d.openingHeight, displayTop];
      for (let col = 0; col < verticals.length - 1; col++) {
        for (let row = 0; row < horizontals.length - 1; row++) {
          if (col === 1 && row < 2) continue;
          woodPanel(panels, verticals[col] + split / 2, verticals[col + 1] - split / 2,
            horizontals[row] + split / 2, horizontals[row + 1] - split / 2, faceZ, 3);
        }
      }
      woodPanel(leaf, leafOrigin, leafOrigin + leafW, d.bottomGap, d.lowerLine - split / 2, leafDepth, 3, pivot);
      woodPanel(leaf, leafOrigin, leafOrigin + leafW, d.lowerLine + split / 2, leafTop, leafDepth, 3, pivot);
      box(leaf, [leafW, split, 0.8], [hardwareX(leafW / 2), d.lowerLine, leafDepth - 4], casing, false);
    } else {
      const fields = [
        [panels, 0, left, 0, displayTop, faceZ, 0],
        [panels, right, width, 0, displayTop, faceZ, 0],
        [panels, left, right, d.openingHeight + 1.5, displayTop, faceZ, 0],
        [leaf, leafOrigin, leafOrigin + leafW, d.bottomGap, leafTop, leafDepth, pivot],
      ];
      const pitch = 28;
      for (const [parent, x0, x1, y0, y1, z, origin] of fields) {
        woodPanel(parent, x0, x1, y0, y1, z - 6, 2, origin);
        for (let x = Math.floor(x0 / pitch) * pitch; x < x1; x += pitch) {
          const start = Math.max(x, x0);
          const end = Math.min(x + 16, x1);
          if (end > start) woodPanel(parent, start, end, y0, y1, z, 6, origin);
        }
      }
    }
  }

  if (d.switchBox) {
    const { x, y, size } = d.switchBox;
    const screen = new THREE.MeshStandardMaterial({ color: 0x152427, emissive: 0x405c5c, emissiveIntensity: 0.45, roughness: 0.4 });
    box(room, [size, size, 9], [x, y, faceZ + 4.5], metal);
    box(room, [size - 15, size - 15, 1.8], [x, y, faceZ + 10], screen, false);
  }
  box(hinge, [47, 47, 4], [hardwareX(leafW - 105), 1000, -2], metal);
  box(hinge, [88, 18, 48], [hardwareX(leafW - 138), 1000, -28], metal);
  box(hinge, [19, 19, 17], [hardwareX(leafW - 106), 1000, -12], metal);
  box(hinge, [4, 7, 0.6], [hardwareX(leafW - 110), 1010, leafDepth + 0.3], metal, false);
  for (const at of [250, 1100, 1900]) box(hinge, [17, 120, 3.5], [hardwareX(12), at, -1.7], metal);

  return {
    update({ style, angle, topView, coveOn = isLightOn('door-strip'), sharedCeiling = false }) {
      for (const [id, { panels, leaf }] of Object.entries(variantGroups)) {
        panels.visible = leaf.visible = id === style;
      }
      hinge.rotation.y = THREE.MathUtils.degToRad(rightHinge ? -angle : angle);
      coveCeiling.visible = !topView && !sharedCeiling;
      coveLights.visible = coveOn;
      coveLights.position.y = sharedCeiling ? mm(ceilingLevels.hall - d.ceiling) : 0;
      const level = lightingSelection.stripLevel / 100;
      const color = stripColor(lightingSelection.stripKelvin);
      glow.emissive.copy(color);
      glow.emissiveIntensity = coveOn ? 0.8 * level : 0;
      const reflectedLumens = stripModel.lumensPerMeter * mm(width) * 0.46 / 3;
      for (const light of coveLights.children) {
        light.color.copy(color);
        light.intensity = previewCandela(reflectedLumens, 180) * level;
      }
    },
  };
}
