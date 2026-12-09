import * as THREE from 'three';
import { paint } from '../../shared/paint.js';
import { mm } from '../../shared/viewer.js';
import { cutawayFor } from '../home/cutaway.js';
import { plan } from '../home/plan.js';
import { balcony, balconyPassage } from './plan.js';

const { west, east, south, wallOuter, opening, headerProjection, curtain } = balcony;
const { from, to, sill, head } = opening;
const left = from + Math.round((to - from) * 0.218);
const right = to - Math.round((to - from) * 0.218);
const railY = sill + Math.round((head - sill) * 0.44);

export const balconyWalls = [
  {
    axis: 'x', from: 3301, to: 7326, faceA: south, faceB: wallOuter,
    openings: [{
      ...opening, glass: true, frameColor: 0x343b41, glassColor: 0x7ba6c9, glassOpacity: 0.38,
      frameBars: [
        [from, to, sill, sill + 48], [from, to, head - 48, head],
        [from, from + 48, sill, head], [to - 48, to, sill, head],
        [left - 33, left + 33, sill, head], [right - 33, right + 33, sill, head],
        [from, left, railY - 27, railY + 27], [right, to, railY - 27, railY + 27],
        // 外侧两扇的副框，中央保留整块固定玻璃。
        [from + 58, from + 77, railY + 24, head - 41], [left - 51, left - 30, railY + 24, head - 41],
        [right + 30, right + 51, railY + 24, head - 41], [to - 77, to - 58, railY + 24, head - 41],
      ],
    }],
  },
  {
    axis: 'x', from: west, to: east, faceA: south - headerProjection, faceB: south,
    openings: [{ from: west, to: east, sill: 0, head }],
  },
];

function buildRoundedPassage() {
  const { west, near, width, thickness, radius, head } = balconyPassage;
  const [span, depth, r, top, bottom] = [width, thickness, radius, plan.heights.wall, head].map(mm);
  const start = bottom - r;
  const shape = new THREE.Shape()
    .moveTo(0, top)
    .lineTo(0, start)
    .absarc(r, start, r, Math.PI, Math.PI / 2, true)
    .lineTo(span - r, bottom)
    .absarc(span - r, start, r, Math.PI / 2, 0, true)
    .lineTo(span, top)
    .closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, curveSegments: 24, bevelEnabled: false });
  const material = new THREE.MeshStandardMaterial({ color: paint.wall.color, roughness: 0.85 });
  const opening = new THREE.Mesh(geometry, material);
  opening.name = '客厅阳台圆角门洞';
  opening.position.set(mm(west), 0, mm(near));
  opening.castShadow = opening.receiveShadow = true;
  return opening;
}

export function buildOverview() {
  const details = new THREE.Group();
  details.name = '阳台细节';
  const arch = buildRoundedPassage();
  const contents = new THREE.Group();
  contents.name = '南阳台梦幻帘';
  details.add(arch, contents);
  const neutral = new THREE.MeshStandardMaterial({ color: 0xe9e4d9, roughness: 0.88 });
  const fabric = new THREE.MeshStandardMaterial({ color: 0xece4d5, roughness: 1, side: THREE.DoubleSide });
  const voile = new THREE.MeshStandardMaterial({
    color: 0xf2ece2, roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: 0.28, depthWrite: false,
  });
  const span = east - west - curtain.sideInset * 2;
  const top = head - curtain.topGap;
  const height = top - curtain.bottom;
  const center = (west + east) / 2;
  contents.position.set(mm(center), mm(curtain.bottom), mm(curtain.z));

  const headrail = new THREE.Mesh(new THREE.BoxGeometry(mm(span), mm(26), mm(42)), neutral);
  headrail.position.y = mm(height + 9);
  contents.add(headrail);
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(mm(span), mm(height)), voile);
  backdrop.position.set(0, mm(height / 2), mm(55));
  contents.add(backdrop);

  const step = span / curtain.panes;
  const geometry = new THREE.PlaneGeometry(mm(step + 20), mm(height), 14, 1);
  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i) / mm(step + 20);
    position.setZ(i, mm(15) * Math.sin(x * Math.PI * 2));
  }
  geometry.computeVertexNormals();
  const vanes = Array.from({ length: curtain.panes }, () => {
    const vane = new THREE.Mesh(geometry, fabric);
    vane.position.y = mm(height / 2);
    vane.receiveShadow = true;
    contents.add(vane);
    return vane;
  });
  const cutaway = cutawayFor(contents);

  function setLayers(options) {
    const mode = options.curtainMode;
    arch.visible = options.fullHeight;
    cutaway(options);
    backdrop.visible = mode === 'sheer';
    const closed = mode === 'closed';
    const stacked = mode === 'open';
    vanes.forEach((vane, index) => {
      const side = index < vanes.length / 2 ? -1 : 1;
      const stackIndex = Math.min(index, vanes.length - 1 - index);
      vane.position.x = mm(stacked ? side * (span / 2 - 23 - stackIndex * 12) : step * (index + 0.5) - span / 2);
      vane.rotation.y = closed ? 0.11 : stacked ? Math.PI / 2 : 1.28;
    });
  }

  return { walls: balconyWalls, contents: details, setLayers };
}
