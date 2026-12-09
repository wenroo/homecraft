import * as THREE from 'three';
import { createCeiling } from '../../shared/paint.js';
import { mm } from '../../shared/viewer.js';
import { createTileTexture } from '../../shared/tile-texture.js';
import { buildNiche } from '../shower/details.js';
import { bath, bathCeilingOutline, bathroomFrameColor, bathroomGlassColor, doorFrameInset, glassInset, windowRails } from './plan.js';
import { addBathroomFixtures, box } from './fixtures.js';
import { finishTextureSpec, floorFinishes as floors, wallFinishes as walls } from './tiling.js';

const { entryX, farX, dryZ, windowZ, wetStartX, height, wetDrop, door, window: opening, niche } = bath;

function rectangle(x, y, w, h, hole = false) {
  const path = hole ? new THREE.Path() : new THREE.Shape();
  path.moveTo(x, y);
  path.lineTo(x + w, y);
  path.lineTo(x + w, y + h);
  path.lineTo(x, y + h);
  path.closePath();
  return path;
}

export function buildRoom(scene) {
  const room = new THREE.Group();
  scene.add(room);
  const finishes = [];
  const frame = new THREE.MeshStandardMaterial({ color: bathroomFrameColor, roughness: 0.6 });
  const reveal = new THREE.MeshStandardMaterial({ color: 0xa5a092, roughness: 0.85 });
  const frosted = new THREE.MeshStandardMaterial({ color: bathroomGlassColor, emissive: 0x597b80, emissiveIntensity: 0.45, roughness: 0.35 });
  const step = new THREE.MeshStandardMaterial({ color: 0x857f73, roughness: 0.7 });

  function surface({ pattern, origin, angle = 0, floor = false, hole }) {
    const { w, h } = pattern;
    const shape = rectangle(0, 0, w, h);
    if (hole) shape.holes.push(rectangle(...hole, true));
    const geometry = new THREE.ShapeGeometry(shape);
    const positions = geometry.attributes.position;
    const uv = geometry.attributes.uv;
    for (let i = 0; i < positions.count; i++) uv.setXY(i, positions.getX(i) / w, positions.getY(i) / h);
    geometry.scale(0.001, 0.001, 0.001);
    const material = new THREE.MeshStandardMaterial({ roughness: 0.75 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.set(floor ? -Math.PI / 2 : 0, angle, 0, 'YXZ');
    mesh.position.fromArray(origin.map(mm));
    mesh.receiveShadow = true;
    room.add(mesh);
    finishes.push({ material, pattern });
    return mesh;
  }

  // A 为尽头墙，B 为窗墙，C 为入口，D 为包管与花洒所在墙。
  surface({ pattern: walls.a, origin: [farX, walls.a.bottom, 0], angle: -Math.PI / 2 });
  surface({
    pattern: walls.b, origin: [farX, walls.b.bottom, windowZ], angle: Math.PI,
    hole: [opening.fromA, opening.sill - walls.b.bottom, opening.width, opening.head - opening.sill],
  });
  surface({
    pattern: walls.c, origin: [entryX, walls.c.bottom, windowZ], angle: Math.PI / 2,
    hole: [bath.width - door.offset - door.width, 0, door.width, door.head],
  });
  surface({ pattern: walls.dryD, origin: [entryX, walls.dryD.bottom, dryZ] });
  const returnWall = { pattern: walls.niche, origin: [0, walls.niche.bottom, dryZ], angle: -Math.PI / 2 };
  const solidReturn = surface(returnWall);
  const openReturn = surface({ ...returnWall, hole: [niche.offset, niche.sill, niche.width, niche.height] });
  const recess = buildNiche();
  room.add(recess);
  surface({ pattern: walls.wetD, origin: [0, walls.wetD.bottom, 0] });

  surface({ pattern: floors.dry, origin: [entryX, 0, dryZ], angle: -Math.PI / 2, floor: true });
  surface({ pattern: floors.wet, origin: [wetStartX, -wetDrop, 0], angle: -Math.PI / 2, floor: true });
  box(room, [12, wetDrop, windowZ], [wetStartX - 6, -wetDrop / 2, windowZ / 2], step);

  const xWindow = farX - opening.fromA - opening.width / 2;
  const windowHeight = opening.head - opening.sill;
  const windowMiddle = opening.sill + windowHeight / 2;
  const glassZ = windowZ + opening.recess - glassInset;
  for (const x of [xWindow - opening.width / 2, xWindow + opening.width / 2]) {
    box(room, [19, windowHeight, opening.recess], [x, windowMiddle, windowZ + opening.recess / 2], reveal);
    box(room, [34, windowHeight, 38], [x, windowMiddle, glassZ], frame);
  }
  for (const y of [opening.sill, opening.head]) {
    box(room, [opening.width, 18, opening.recess], [xWindow, y, windowZ + opening.recess / 2], reveal);
  }
  for (const y of [opening.sill, ...windowRails, opening.head]) {
    box(room, [opening.width, 32, 38], [xWindow, y, glassZ], frame);
  }
  box(room, [opening.width - 25, windowHeight - 25, 12], [xWindow, windowMiddle, glassZ], frosted);

  const doorStart = dryZ + door.offset;
  for (const z of [doorStart, doorStart + door.width]) {
    box(room, [62, door.head, 24], [entryX - doorFrameInset, door.head / 2, z], frame);
  }
  box(room, [62, 28, door.width + 24], [entryX - doorFrameInset, door.head, doorStart + door.width / 2], frame);
  box(room, [95, 16, door.width], [entryX - doorFrameInset, 3, doorStart + door.width / 2], step);

  addBathroomFixtures(room);
  const ceiling = createCeiling(bathCeilingOutline, height);
  ceiling.visible = false;
  room.add(ceiling);

  const ambient = new THREE.HemisphereLight(0xfff6e9, 0x58615d, 1.95);
  const fill = new THREE.DirectionalLight(0xe2f0fa, 1.25);
  fill.position.set(-2, 5, 3.5);
  const windowLight = new THREE.PointLight(0xdbeef8, 8, 4);
  windowLight.position.set(mm(xWindow), 1.8, mm(windowZ - 300));
  scene.add(ambient, fill, windowLight);

  return {
    setCeilingVisible(visible) { ceiling.visible = visible; },
    setNiche(open) {
      solidReturn.visible = !open;
      openReturn.visible = recess.visible = open;
    },
    updateTiles(options, layout) {
      for (const part of finishes) {
        const key = options[part.pattern.area];
        const seamKey = part.pattern.area === 'wetWall' ? layout : '';
        if (part.key === key && part.layout === seamKey) continue;
        part.material.map?.dispose();
        part.material.map = createTileTexture(finishTextureSpec(part.pattern, options, layout));
        part.material.needsUpdate = true;
        part.key = key;
        part.layout = seamKey;
      }
    },
  };
}
