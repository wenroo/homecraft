import * as THREE from 'three';
import { createCeilingMaterial } from '../../shared/paint.js';
import { mm } from '../../shared/viewer.js';
import { createTileTexture } from '../../shared/tile-texture.js';
import { bath } from '../bathroom/plan.js';
import { floorFinishes, wallFinishes } from '../bathroom/tiling.js';
import { buildNiche, nicheWallGeometry } from './details.js';
import { buildPulsify } from './pulsify.js';
import {
  WALL_W, WALL_H, PIPE_COL_D, RIGHT_WALL_D, PIPE_SPACING, WALL_CENTER,
  SHOWER_SPECS, TILE_LAYOUTS, measure,
} from './config.js';

export function addLighting(scene) {
  // 灯光系统：模拟卫生间暖白顶灯 + 柔和环境补光
  const hemiLight = new THREE.HemisphereLight(0xfffaf0, 0x334155, 0.65 * Math.PI);
  hemiLight.position.set(0.4, 2.5, 0.6);
  scene.add(hemiLight);

  const mainSpot = new THREE.SpotLight(0xfff6e8, 8, 6, Math.PI / 2.6, 0.5, 2);
  mainSpot.position.set(0.35, 2.35, 0.75);
  mainSpot.target.position.set(0.4, 1.0, 0.0);
  mainSpot.castShadow = true;
  mainSpot.shadow.mapSize.width = 2048;
  mainSpot.shadow.mapSize.height = 2048;
  mainSpot.shadow.intensity = 0.6;
  mainSpot.shadow.bias = -0.0005;
  scene.add(mainSpot);
  scene.add(mainSpot.target);

  const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.45 * Math.PI);
  fillLight.position.set(-1.2, 1.6, 1.8);
  scene.add(fillLight);
}

export function setWallLayout(wall, layout, palette) {
  const previous = wall.material.map;
  wall.material.map = createTileTexture({
    wallW: WALL_W, wallH: WALL_H,
    ...palette,
    vSeams: TILE_LAYOUTS[layout].seams, hSeams: [1200],
  });
  wall.material.needsUpdate = true;
  previous?.dispose();
}

export function buildBathroomRoom(scene, { dry, wetFloor }) {

  // 1. 封管花洒墙（D墙）：800 × 2400mm
  const dWallGeo = new THREE.PlaneGeometry(mm(WALL_W), mm(WALL_H));
  const dWallMat = new THREE.MeshStandardMaterial({
    roughness: 0.55,
    metalness: 0.05
  });
  const dWallMesh = new THREE.Mesh(dWallGeo, dWallMat);
  dWallMesh.position.set(mm(WALL_W / 2), mm(WALL_H / 2), 0);
  dWallMesh.receiveShadow = true;
  scene.add(dWallMesh);

  // 2. 左侧红砖包管柱侧面：位于 x=0，向 z 负方向延伸 230mm
  const pipeColTex = createTileTexture({
    wallW: PIPE_COL_D,
    wallH: WALL_H,
    ...dry,
    vSeams: [],
    hSeams: [1200]
  });
  const pipeColMat = new THREE.MeshStandardMaterial({
    map: pipeColTex,
    roughness: 0.55,
    metalness: 0.05
  });
  const pipeWalls = [false, true].map((open) => {
    const wall = new THREE.Mesh(nicheWallGeometry(open), pipeColMat);
    wall.rotation.y = -Math.PI / 2;
    wall.position.set(0, 0, -mm(PIPE_COL_D));
    wall.receiveShadow = true;
    scene.add(wall);
    return wall;
  });
  const niche = buildNiche();
  scene.add(niche);

  // 2b. 左侧干区延伸墙体（浅灰暖白大砖）：位于 z = -230mm，x 从 0 向左延伸 750mm
  const dryWallW = 750;
  const dryWallTex = createTileTexture({
    wallW: dryWallW,
    wallH: WALL_H,
    ...dry,
    vSeams: wallFinishes.dryD.uSeams.map((x) => bath.entryX + x + dryWallW).filter((x) => x > 0 && x < dryWallW),
    hSeams: [1200]
  });
  const dryWallMat = new THREE.MeshStandardMaterial({
    map: dryWallTex,
    roughness: 0.5,
    metalness: 0.04
  });
  const dryWallMesh = new THREE.Mesh(new THREE.PlaneGeometry(mm(dryWallW), mm(WALL_H)), dryWallMat);
  dryWallMesh.position.set(-mm(dryWallW / 2), mm(WALL_H / 2), -mm(PIPE_COL_D));
  dryWallMesh.receiveShadow = true;
  scene.add(dryWallMesh);

  // 3. 右侧淋浴转角墙（A墙）：位于 x=800mm，向前延伸 1200mm，诺贝尔浅灰暖白大砖
  const rightWallTex = createTileTexture({
    wallW: RIGHT_WALL_D,
    wallH: WALL_H,
    ...dry,
    vSeams: wallFinishes.a.uSeams.filter((z) => z < RIGHT_WALL_D),
    hSeams: [1200]
  });
  const rightWallMat = new THREE.MeshStandardMaterial({
    map: rightWallTex,
    roughness: 0.48,
    metalness: 0.04
  });
  const rightWallMesh = new THREE.Mesh(new THREE.PlaneGeometry(mm(RIGHT_WALL_D), mm(WALL_H)), rightWallMat);
  rightWallMesh.rotation.y = -Math.PI / 2;
  rightWallMesh.position.set(mm(WALL_W), mm(WALL_H / 2), mm(RIGHT_WALL_D / 2));
  rightWallMesh.receiveShadow = true;
  scene.add(rightWallMesh);

  // 地面按卫生间的干湿分界和格网裁到当前局部视图。
  function addFloor(x0, x1, z0, z1, palette, { uSeams = [], vSeams = [] }, patternX) {
    const texture = createTileTexture({
      wallW: z1 - z0,
      wallH: x1 - x0,
      ...palette,
      vSeams: uSeams.filter((z) => z < z1 - z0),
      hSeams: vSeams.map((x) => patternX + x - x0).filter((x) => x > 0 && x < x1 - x0),
    });
    const material = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.62, metalness: 0.05 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(mm(z1 - z0), mm(x1 - x0)), material);
    mesh.rotation.set(-Math.PI / 2, -Math.PI / 2, 0, 'YXZ');
    mesh.position.set(mm((x0 + x1) / 2), 0, mm((z0 + z1) / 2));
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  addFloor(-dryWallW, bath.wetStartX, bath.dryZ, RIGHT_WALL_D, dry, floorFinishes.dry, bath.entryX);
  addFloor(bath.wetStartX, WALL_W, 0, RIGHT_WALL_D, wetFloor, floorFinishes.wet, bath.wetStartX);

  // 5. 顶面 2400 mm 吊顶顶面与参考线
  const ceilMat = createCeilingMaterial({ side: THREE.DoubleSide });
  const ceilMesh = new THREE.Mesh(new THREE.PlaneGeometry(mm(WALL_W), mm(RIGHT_WALL_D)), ceilMat);
  ceilMesh.rotation.x = Math.PI / 2;
  ceilMesh.position.set(mm(WALL_W / 2), mm(WALL_H), mm(RIGHT_WALL_D / 2));
  scene.add(ceilMesh);

  // 顶面参考框线
  const ceilBox = new THREE.BoxGeometry(mm(WALL_W), 0.005, mm(RIGHT_WALL_D));
  const ceilEdges = new THREE.EdgesGeometry(ceilBox);
  ceilBox.dispose();
  const ceilLine = new THREE.LineSegments(ceilEdges, new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.45 }));
  ceilLine.position.set(mm(WALL_W / 2), mm(WALL_H), mm(RIGHT_WALL_D / 2));
  scene.add(ceilLine);
  return {
    wall: dWallMesh,
    setNiche(open) {
      pipeWalls[0].visible = !open;
      pipeWalls[1].visible = niche.visible = open;
    },
    setCeilingVisible(visible) {
      ceilMesh.visible = ceilLine.visible = visible;
    },
  };
}

export function buildShower(state) {
  if (state.model === '413') return buildPulsify(state);

  const showerGroup = new THREE.Group();
  const spec = SHOWER_SPECS[state.model];

  const isWhite = state.showerColor === 'white';
  const bodyMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xf8fafc : 0x3f464e,
    roughness: isWhite ? 0.25 : 0.35,
    metalness: isWhite ? 0.08 : 0.72
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0x334155 : 0x1e293b,
    roughness: 0.4,
    metalness: 0.3
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xe2e8f0 : 0x475569,
    roughness: 0.2,
    metalness: 0.85
  });

  const cx = mm(state.cx);
  const cy = mm(state.cy);

  // 1. 墙面冷热水口装饰盖（中心距 150mm）
  const escGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.014, 24);
  escGeo.rotateX(Math.PI / 2);
  const hotEsc = new THREE.Mesh(escGeo, chromeMat);
  hotEsc.position.set(cx - mm(PIPE_SPACING / 2), cy, 0.007);
  const coldEsc = new THREE.Mesh(escGeo, chromeMat);
  coldEsc.position.set(cx + mm(PIPE_SPACING / 2), cy, 0.007);
  showerGroup.add(hotEsc, coldEsc);

  // 2. 置物架主体（按真实偏心/对称坐标定位）
  const shelfLeftX = state.cx - spec.leftReach;
  const shelfCenterX = shelfLeftX + spec.width / 2;
  const shelfGeo = new THREE.BoxGeometry(mm(spec.width), mm(spec.height), mm(spec.depth));
  const shelfMesh = new THREE.Mesh(shelfGeo, bodyMat);
  shelfMesh.position.set(mm(shelfCenterX), cy, mm(spec.depth / 2) + 0.012);
  shelfMesh.castShadow = true;
  shelfMesh.receiveShadow = true;
  showerGroup.add(shelfMesh);

  // 置物架正面控制面板条（琴键按键区）
  const panelW = state.model === '620' ? 0.28 : 0.24;
  const panelGeo = new THREE.BoxGeometry(panelW, mm(spec.height * 0.48), 0.006);
  const panelMesh = new THREE.Mesh(panelGeo, accentMat);
  panelMesh.position.set(cx, cy - 0.005, mm(spec.depth) + 0.014);
  showerGroup.add(panelMesh);

  // 右侧温度调节旋钮
  const knobGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.022, 24);
  knobGeo.rotateZ(Math.PI / 2);
  const knobMesh = new THREE.Mesh(knobGeo, chromeMat);
  knobMesh.position.set(mm(shelfLeftX + spec.width) + 0.01, cy, mm(spec.depth / 2) + 0.012);
  showerGroup.add(knobMesh);

  // 3. 淋浴立杆（从水口中心向上延伸 1045mm）
  const poleH = mm(1045);
  const poleGeo = new THREE.CylinderGeometry(0.011, 0.011, poleH, 20);
  const poleMesh = new THREE.Mesh(poleGeo, bodyMat);
  poleMesh.position.set(cx, cy + poleH / 2, 0.052);
  poleMesh.castShadow = true;
  showerGroup.add(poleMesh);

  // 立杆顶部固定墙座
  const wallBracket = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.052, 20), bodyMat);
  wallBracket.rotation.x = Math.PI / 2;
  wallBracket.position.set(cx, cy + mm(820), 0.026);
  showerGroup.add(wallBracket);

  // 4. 顶喷横臂与 Ø260mm 大顶喷圆盘
  const armLen = 0.34;
  const armGeo = new THREE.CylinderGeometry(0.010, 0.010, armLen, 16);
  armGeo.rotateX(Math.PI / 2);
  const armMesh = new THREE.Mesh(armGeo, bodyMat);
  armMesh.position.set(cx, cy + poleH, 0.052 + armLen / 2);
  armMesh.castShadow = true;
  showerGroup.add(armMesh);

  // 顶喷圆盘（下沿距水口 963mm，直径 260mm）
  const headGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.022, 36);
  const headMesh = new THREE.Mesh(headGeo, bodyMat);
  headMesh.position.set(cx, cy + mm(963 + 11), 0.052 + armLen);
  headMesh.castShadow = true;
  showerGroup.add(headMesh);

  // 顶喷底部灰色出水盘
  const sprayPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.122, 0.005, 36), accentMat);
  sprayPlate.position.set(cx, cy + mm(963), 0.052 + armLen);
  showerGroup.add(sprayPlate);

  // 顶喷连接短杆
  const dropStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 16), chromeMat);
  dropStem.position.set(cx, cy + mm(1010), 0.052 + armLen);
  showerGroup.add(dropStem);

  // 5. 手持花洒（Ø132mm）及软管
  const holder = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.045, 0.05), bodyMat);
  holder.position.set(cx + 0.025, cy + mm(560), 0.065);
  showerGroup.add(holder);

  const handHead = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.018, 28), bodyMat);
  handHead.rotation.x = Math.PI / 2.2;
  handHead.position.set(cx + 0.045, cy + mm(695), 0.095);
  handHead.castShadow = true;
  showerGroup.add(handHead);

  const handHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.010, 0.16, 16), bodyMat);
  handHandle.rotation.x = -0.15;
  handHandle.position.set(cx + 0.045, cy + mm(580), 0.082);
  showerGroup.add(handHandle);

  // 自然垂坠的淋浴软管
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(cx - 0.05, cy - mm(spec.height / 2), 0.075),
    new THREE.Vector3(cx - 0.04, cy - 0.28, 0.085),
    new THREE.Vector3(cx + 0.06, cy - 0.22, 0.095),
    new THREE.Vector3(cx + 0.055, cy + 0.22, 0.085),
    new THREE.Vector3(cx + 0.045, cy + mm(500), 0.078)
  ]);
  const hoseGeo = new THREE.TubeGeometry(hoseCurve, 32, 0.007, 10, false);
  const hoseMesh = new THREE.Mesh(hoseGeo, bodyMat);
  showerGroup.add(hoseMesh);

  return showerGroup;
}

export function buildGuides(state) {
  const guidesGroup = new THREE.Group();
  guidesGroup.visible = state.showGuides;

  const spec = SHOWER_SPECS[state.model];
  const zLine = 0.008;

  // 1. 绿色虚线：墙面理论正中线 (400mm)
  const centerGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(mm(WALL_CENTER), 0.02, zLine),
    new THREE.Vector3(mm(WALL_CENTER), mm(WALL_H - 20), zLine)
  ]);
  const centerLine = new THREE.Line(centerGeo, new THREE.LineDashedMaterial({
    color: 0x34d399, dashSize: 0.04, gapSize: 0.025
  }));
  centerLine.computeLineDistances();
  guidesGroup.add(centerLine);

  // 2. 橙色虚线：实际水口与立杆中心线
  const actualGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(mm(state.cx), 0.02, zLine + 0.004),
    new THREE.Vector3(mm(state.cx), mm(WALL_H - 20), zLine + 0.004)
  ]);
  const actualLine = new THREE.Line(actualGeo, new THREE.LineDashedMaterial({
    color: 0xfbbf24, dashSize: 0.04, gapSize: 0.025
  }));
  actualLine.computeLineDistances();
  guidesGroup.add(actualLine);

  // 3. 左右净距 3D 标尺线（位于置物架前方便于直观观测）
  const { leftGap: leftEdge, rightEdge, rightGap } = measure(state);
  const rulerY = mm(state.cy - spec.height / 2 - 45);
  const rulerZ = mm(spec.depth) + 0.02;

  // 左净距标尺（左阳角 0 -> leftEdge）
  const leftColor = leftEdge < 0 ? 0xf87171 : 0x22d3ee;
  const leftRulerGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, rulerY, rulerZ),
    new THREE.Vector3(mm(leftEdge), rulerY, rulerZ)
  ]);
  guidesGroup.add(new THREE.Line(leftRulerGeo, new THREE.LineBasicMaterial({ color: leftColor })));

  // 右净距标尺（rightEdge -> 右墙 800）
  const rightColor = rightGap < 50 ? 0xfacc15 : 0x22d3ee;
  const rightRulerGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(mm(rightEdge), rulerY, rulerZ),
    new THREE.Vector3(mm(WALL_W), rulerY, rulerZ)
  ]);
  guidesGroup.add(new THREE.Line(rightRulerGeo, new THREE.LineBasicMaterial({ color: rightColor })));

  return guidesGroup;
}
