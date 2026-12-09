import * as THREE from 'three';
import { disposeTree, mm } from '../../shared/viewer.js';
import { PIPE_SPACING } from '../shower/config.js';
import { bath } from './plan.js';

export const pipeStyles = {
  hot: { color: '#ed5348', label: '热水供水', radius: 13 },
  return: { color: '#ffa448', label: '热水回水', radius: 13 },
  cold: { color: '#36a5f4', label: '冷水', radius: 13 },
  waste: { color: '#b5bdc2', label: '排水管', radius: 28 },
};

// 坐标为毫米。用现场照片确定接点关系，暗管的具体标高、管径及转弯位置为示意。
export function plumbingRoutes({ cx, cy }, showerOnly = false) {
  const hotX = cx - PIPE_SPACING / 2;
  const coldX = cx + PIPE_SPACING / 2;
  const returnX = hotX - 85;
  const outletY = cy - bath.wetDrop;
  const top = bath.height - 65;
  const hotTop = [hotX, top, -62];
  const returnTop = [returnX, top - 60, -105];
  const coldTop = [coldX, top - 120, -148];
  const hotTee = [hotX, outletY, -62];
  const coldTee = [coldX, outletY, -148];

  const routes = [
    { kind: 'hot', points: [hotTop, hotTee, [hotX, outletY, 0]] },
    { kind: 'return', points: [hotTee, [hotX, outletY, -105], [returnX, outletY, -105], returnTop] },
    { kind: 'cold', points: [coldTop, coldTee, [coldX, outletY, 0]] },
    { kind: 'waste', radius: 32, points: [[170, -bath.wetDrop, -166], [170, bath.height, -166]] },
    { kind: 'waste', radius: 44, points: [[660, -bath.wetDrop, -98], [660, bath.height, -98]] },
    { kind: 'waste', radius: 26, points: [[750, -bath.wetDrop, -72], [750, 1820, -72], [660, 1980, -98]] },
  ];
  if (showerOnly) return routes;

  const toiletX = bath.farX - bath.toilet.fromA;
  const vanityX = bath.entryX + bath.vanity.fromDoor + bath.vanity.width / 2;
  const basinZ = bath.windowZ - 50;
  const hotBasin = [vanityX + 85, hotTop[1], basinZ - 85];
  const coldBasin = [vanityX - 85, coldTop[1], basinZ];
  const toiletZ = bath.dryZ - 24;
  // 顶管在面盆附近引向卫生间外，图内仅标示朝热水器的方向。
  function ceiling(chase, bendX, branch) {
    const [, y, z] = chase;
    const [, , ceilingZ] = branch;
    return [chase, [bendX, y, z], [bendX, y, ceilingZ], branch, [bath.entryX, y, ceilingZ]];
  }

  return [
    ...routes,
    { kind: 'hot', points: ceiling(hotTop, bath.farX - 55, hotBasin) },
    { kind: 'return', points: ceiling(returnTop, bath.farX - 100, [vanityX, returnTop[1], basinZ - 42]) },
    { kind: 'cold', points: ceiling(coldTop, bath.farX - 145, coldBasin) },
    { kind: 'hot', points: [hotBasin, [hotBasin[0], 1300, hotBasin[2]], [hotBasin[0], 1300, basinZ],
      [hotBasin[0], 540, basinZ], [hotBasin[0], 540, basinZ - 60]] },
    { kind: 'cold', points: [coldBasin, [coldBasin[0], 540, basinZ], [coldBasin[0], 540, basinZ - 60]] },
    { kind: 'cold', points: [coldTee, [coldX, 160, coldTee[2]], [0, 160, coldTee[2]],
      [0, 160, toiletZ], [toiletX - 140, 160, toiletZ], [toiletX - 140, 160, bath.dryZ + 30]] },
    { kind: 'waste', points: [[vanityX, 405, basinZ - 36], [vanityX, 65, basinZ - 36], [vanityX, 0, basinZ - 185]] },
  ];
}

function buildRoutes(options, showerOnly) {
  const group = new THREE.Group();
  group.name = '卫生间水管走向';
  const materials = new Map();
  const up = new THREE.Vector3(0, 1, 0);

  for (const { kind, radius = pipeStyles[kind].radius, points } of plumbingRoutes(options, showerOnly)) {
    if (!materials.has(kind)) {
      materials.set(kind, new THREE.MeshBasicMaterial({
        color: pipeStyles[kind].color, toneMapped: false, depthTest: false, depthWrite: false, transparent: true,
      }));
    }
    const material = materials.get(kind);
    const order = kind === 'waste' ? 20 : 21;
    const path = points.map((point) => new THREE.Vector3(...point.map(mm)));
    const elbow = new THREE.SphereGeometry(mm(radius), 12, 8);
    for (const point of path) {
      const joint = new THREE.Mesh(elbow, material);
      joint.position.copy(point);
      joint.renderOrder = order;
      group.add(joint);
    }
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1];
      const b = path[i];
      const direction = b.clone().sub(a);
      const length = direction.length();
      const rotation = new THREE.Quaternion().setFromUnitVectors(up, direction.normalize());
      const segment = new THREE.Mesh(new THREE.CylinderGeometry(mm(radius), mm(radius), length, 12), material);
      segment.position.copy(a).lerp(b, 0.5);
      segment.quaternion.copy(rotation);
      segment.renderOrder = order;
      group.add(segment);
      if (kind === 'return' && length > 0.6) {
        const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.084, 12), material);
        arrow.position.copy(a).lerp(b, 0.6);
        arrow.quaternion.copy(rotation);
        arrow.renderOrder = order + 1;
        group.add(arrow);
      }
    }
  }
  return group;
}

export const plumbingOptions = { visible: false };

export function addPlumbing(parent, { showerOnly = false } = {}) {
  let model;
  let lastX;
  let lastY;

  return function update(options, visible = plumbingOptions.visible) {
    if (visible && (lastX !== options.cx || lastY !== options.cy)) {
      if (model) disposeTree(model);
      model = buildRoutes(options, showerOnly);
      if (showerOnly) model.position.y = mm(bath.wetDrop);
      parent.add(model);
      lastX = options.cx;
      lastY = options.cy;
    }
    if (model) model.visible = visible;
  };
}
