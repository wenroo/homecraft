import * as THREE from 'three';
import { mm } from '../../shared/viewer.js';
import { SHOWER_SPECS } from './config.js';

// 正面尺寸按上传图。顶喷出墙和安装标高按同系列说明书示意，现场复核具体货号。
export function buildPulsify({ cx, cy, showerColor }) {
  const spec = SHOWER_SPECS['413'];
  const group = new THREE.Group();
  const white = showerColor === 'white';
  const finish = new THREE.MeshStandardMaterial({ color: white ? 0xf3f1eb : 0x454b51, roughness: 0.35, metalness: white ? 0.12 : 0.5 });
  const graphite = new THREE.MeshStandardMaterial({ color: 0x333638, roughness: 0.58 });
  const grooves = new THREE.MeshStandardMaterial({ color: 0x191c20, roughness: 0.66 });
  const controls = new THREE.MeshStandardMaterial({ color: white ? 0xcacdc9 : 0x778187, roughness: 0.38, metalness: 0.35 });

  function add(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(mm(x), mm(y), mm(z));
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  }

  function tabletShape(width, depth, radius) {
    const shape = new THREE.Shape();
    const l = -width / 2;
    const r = width / 2;
    shape.moveTo(l + radius, 0);
    shape.lineTo(r - radius, 0);
    shape.quadraticCurveTo(r, 0, r, radius);
    shape.lineTo(r, depth - radius);
    shape.quadraticCurveTo(r, depth, r - radius, depth);
    shape.lineTo(l + radius, depth);
    shape.quadraticCurveTo(l, depth, l, depth - radius);
    shape.lineTo(l, radius);
    shape.quadraticCurveTo(l, 0, l + radius, 0);
    return shape;
  }

  // 圆角白色恒温台，顶部石墨色凹托盘，正面三键和温控旋钮。
  const body = new THREE.ExtrudeGeometry(tabletShape(mm(spec.width), mm(spec.depth), 0.036), {
    depth: mm(spec.height), bevelEnabled: false, curveSegments: 10,
  });
  body.rotateX(Math.PI / 2);
  add(body, finish, cx, cy + spec.height / 2, 0);
  const tray = new THREE.ShapeGeometry(tabletShape(mm(spec.width - 15), mm(spec.depth - 16), 0.031));
  tray.rotateX(-Math.PI / 2);
  add(tray, graphite, cx, cy + spec.height / 2 + 0.8, spec.depth - 8);
  for (const offset of [-42, -2, 38]) {
    const button = add(new THREE.CylinderGeometry(0.013, 0.013, 0.005, 24), controls, cx + offset, cy - 4, spec.depth + 1.5);
    button.rotation.x = Math.PI / 2;
  }
  const dial = add(new THREE.CylinderGeometry(0.025, 0.023, 0.027, 32), controls, cx + 103, cy - 2, spec.depth + 13);
  dial.rotation.x = Math.PI / 2;
  const dialCap = add(new THREE.CylinderGeometry(0.022, 0.022, 0.002, 32), finish, cx + 103, cy - 2, spec.depth + 27);
  dialCap.rotation.x = Math.PI / 2;

  const sprayY = cy + spec.headRise;
  const barTop = sprayY + 32;
  const barBottom = cy + spec.height / 2;
  add(new THREE.BoxGeometry(mm(spec.barWidth), mm(barTop - barBottom), 0.021), finish, cx, (barTop + barBottom) / 2, 38);
  add(new THREE.BoxGeometry(0.048, 0.029, mm(spec.headCenterZ - 38)), finish, cx, barTop, (spec.headCenterZ + 38) / 2);
  add(new THREE.CylinderGeometry(0.016, 0.016, 0.023, 24), finish, cx, barTop - 13, spec.headCenterZ);

  function sprayHead(radius, x, y, z, vertical = false) {
    const disc = new THREE.Group();
    disc.position.set(mm(x), mm(y), mm(z));
    if (vertical) disc.rotation.x = -Math.PI / 2;
    group.add(disc);
    for (const [r, height, at, material] of [
      [radius, 0.024, 0.013, finish],
      [radius * 0.95, 0.006, 0, graphite],
    ]) {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, height, 48), material);
      mesh.position.y = at;
      mesh.castShadow = true;
      disc.add(mesh);
    }
    for (const fraction of [0.17, 0.33, 0.49, 0.65, 0.82]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * fraction, radius * 0.009, 8, 48), grooves);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -0.0035;
      disc.add(ring);
    }
  }

  sprayHead(mm(spec.headDiameter / 2), cx, sprayY, spec.headCenterZ);
  const handX = cx + 169;
  const handZ = 63;
  add(new THREE.CylinderGeometry(0.014, 0.013, 0.167, 20), finish, handX, cy + 117, handZ);
  sprayHead(0.052, handX, cy + 215, handZ + 10, true);

  const hose = new THREE.CatmullRomCurve3([
    new THREE.Vector3(mm(cx), mm(cy - 36), 0.083),
    new THREE.Vector3(mm(cx - 8), mm(cy - 230), 0.108),
    new THREE.Vector3(mm(cx + 27), mm(cy - 348), 0.116),
    new THREE.Vector3(mm(handX - 8), mm(cy - 342), 0.106),
    new THREE.Vector3(mm(handX + 8), mm(cy - 190), 0.092),
    new THREE.Vector3(mm(handX), mm(cy + 36), mm(handZ)),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(hose, 40, 0.0063, 10, false), finish));
  return group;
}
