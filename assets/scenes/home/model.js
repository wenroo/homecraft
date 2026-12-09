import * as THREE from 'three';
import { createCeiling, createCeilingMaterial, paint } from '../../shared/paint.js';
import { entryDoor, entryWall } from '../entry/config.js';
import { mm } from '../../shared/viewer.js';
import { createTileTexture } from '../../shared/tile-texture.js';
import { lightingSelection, lightProducts, skyPositions, skyProjection } from '../lighting/plan.js';
import { addSkylightPreview } from '../lighting/skylight.js';
import { buildTiledFloor, floorTiles } from './floor-tiles.js';
import { buildWoodFloor, createWoodFloorMaterial } from './wood-floor.js';
import { beams, plan, walls } from './plan.js';

export function buildHome(scene, images) {
  const shell = new THREE.Group();
  const structure = new THREE.Group();
  const beamVolumes = new THREE.Group();
  const beamFootprints = new THREE.Group();
  const ceilings = new THREE.Group();
  ceilings.name = paint.ceiling.label;
  scene.add(shell, structure, beamVolumes, beamFootprints, ceilings);
  const wallParts = [];
  const draftGroups = new Map();
  const tileMaterials = new Map();

  const slab = new THREE.MeshStandardMaterial({ color: 0xa6a093, roughness: 0.85 });
  const floor = new THREE.MeshStandardMaterial({ color: 0xcbbaa1, roughness: 0.85 });
  const retainedFloor = new THREE.MeshStandardMaterial({ color: 0x8c9292, roughness: 0.85 });
  const wallFinish = new THREE.MeshStandardMaterial({ color: paint.wall.color, roughness: 0.85 });
  const foyerPaint = createCeilingMaterial({ side: THREE.BackSide, emissiveIntensity: 0.28 });
  const updateSkylight = addSkylightPreview(wallFinish, foyerPaint);
  const retainedWall = new THREE.MeshStandardMaterial({ color: 0xece2d1, roughness: 0.85 });
  const wallCap = new THREE.MeshStandardMaterial({ color: 0xb3ada0, roughness: 0.8 });
  const frame = new THREE.MeshStandardMaterial({ color: 0x457581, roughness: 0.65 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x67bac6, transparent: true, opacity: 0.54, roughness: 0.45, depthWrite: false });
  const beamFinish = new THREE.MeshStandardMaterial({ color: 0xc1864e, roughness: 0.85 });
  const beamGuide = new THREE.MeshBasicMaterial({ color: 0xd98d43, transparent: true, opacity: 0.52, depthWrite: false });

  function box(parent, x0, x1, z0, z1, bottom, top, material, { shadow = true, cut = false, tileFaces = [] } = {}) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(mm(x1 - x0), 1, mm(z1 - z0)), material);
    mesh.position.set(mm((x0 + x1) / 2), mm((bottom + top) / 2), mm((z0 + z1) / 2));
    mesh.scale.y = mm(top - bottom);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    if (cut) wallParts.push({ mesh, bottom, top, tileFaces });
    return mesh;
  }

  function setTileUV(mesh, tileFaces, bottom, top) {
    const { index, groups, attributes: { position, uv } } = mesh.geometry;
    for (const { side, axis, origin, span, spec, baseY } of tileFaces) {
      const group = groups.find(({ materialIndex }) => materialIndex === side);
      const center = mesh.position[axis] * 1000;
      for (let i = group.start; i < group.start + group.count; i++) {
        const vertex = index.getX(i);
        const along = axis === 'x' ? position.getX(vertex) : position.getZ(vertex);
        const height = bottom + (position.getY(vertex) + 0.5) * (top - bottom);
        uv.setXY(vertex, (center + along * 1000 - origin) / span, (height - baseY) / spec.wallH);
      }
      uv.needsUpdate = true;
    }
  }

  function slabShape(points, material, top, depth) {
    const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(mm(x), -mm(z))));
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: mm(depth), bevelEnabled: false });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = mm(top - depth);
    mesh.receiveShadow = true;
    shell.add(mesh);
  }

  slabShape(plan.footprint, slab, -10, 150);
  slabShape(plan.footprint, floor, 0, 10);
  for (const [area, bounds] of Object.entries(plan.tiledFloors)) {
    shell.add(buildTiledFloor(bounds, floorTiles[area], images[area]));
    ceilings.add(createCeiling(bounds.polygon, plan.heights.wall));
  }
  const wood = createWoodFloorMaterial(images.wood);
  const woodSeams = new THREE.MeshStandardMaterial({ color: 0x815f3d, roughness: 0.85 });
  for (const region of plan.regions) {
    if (region.retainedFloor) box(shell, ...region.retainedFloor, 0, 2, retainedFloor, { shadow: false });
    if (region.woodFloor) {
      const [west, east, north, south] = region.woodFloor;
      ceilings.add(createCeiling([[west, north], [east, north], [east, south], [west, south]], plan.heights.wall));
      box(shell, ...region.woodFloor, 0, 1, woodSeams, { shadow: false });
      shell.add(buildWoodFloor(region.woodFloor, wood));
    }
  }

  const foyerWest = 7066;
  const foyerEast = entryWall.inner - entryDoor.ceilingReturn;
  const [foyerNorth, foyerSouth] = [entryWall.from, entryWall.to];
  const foyerOutline = [
    [foyerWest, foyerNorth], [foyerEast, foyerNorth],
    [foyerEast, foyerSouth], [foyerWest, foyerSouth],
  ];
  const foyerSolid = createCeiling(foyerOutline, entryDoor.ceiling, [], foyerPaint);
  const foyerCutouts = Object.keys(skyPositions).map((id) => {
    const { x, z, height } = skyProjection(id);
    const { apertureWidth, apertureDepth } = lightProducts.sky;
    const [left, right] = [x - apertureWidth / 2, x + apertureWidth / 2];
    const [north, south] = [z - apertureDepth / 2, z + apertureDepth / 2];
    const opening = [[left, north], [right, north], [right, south], [left, south]];
    return { id, surface: createCeiling(foyerOutline, height, [opening], foyerPaint) };
  });
  ceilings.add(foyerSolid, ...foyerCutouts.map(({ surface }) => surface));
  const [bayWest, bayEast, bayNorth, baySouth] = plan.bay.outer;
  box(shell, bayWest, bayEast, bayNorth, baySouth, plan.heights.baySill - 100, plan.heights.baySill, floor);
  const [innerWest, innerEast, roomEdge] = plan.bay.inner;
  box(shell, innerWest, innerEast, roomEdge, bayNorth, 0, plan.heights.baySill, wallFinish);

  // BoxGeometry 的上表面使用不同材质，保证剖切后的墙头依然清晰。
  const wallMaterials = [wallFinish, wallFinish, wallCap, wallFinish, wallFinish, wallFinish];
  function renderWall(parent, {
    axis, from, to, faceA, faceB, openings = [], height = plan.heights.wall,
    finish, finishSide, tileFaces = [], retainedFaces = [],
  }) {
    const materials = [...wallMaterials];
    for (const side of retainedFaces) materials[side] = retainedWall;
    if (finish) {
      const surfaceFinish = new THREE.MeshStandardMaterial({ color: finish, roughness: 0.85 });
      materials[finishSide] = surfaceFinish;
      materials[2] = surfaceFinish;
    }
    for (const { side, spec } of tileFaces) {
      if (!tileMaterials.has(spec)) {
        tileMaterials.set(spec, new THREE.MeshStandardMaterial({ map: createTileTexture(spec), roughness: 0.75 }));
      }
      materials[side] = tileMaterials.get(spec);
    }
    function segment(start, end, bottom, top, material = materials, sideA = faceA, sideB = faceB) {
      if (start >= end || bottom >= top) return;
      const bounds = axis === 'x' ? [start, end, sideA, sideB] : [sideA, sideB, start, end];
      box(parent, ...bounds, bottom, top, material, {
        cut: true, shadow: !material.transparent, tileFaces: material === materials ? tileFaces : [],
      });
    }

    let cursor = from;
    for (const opening of openings) {
      segment(cursor, opening.from, 0, height);
      segment(opening.from, opening.to, 0, opening.sill);
      segment(opening.from, opening.to, opening.head, height);
      cursor = opening.to;
      if (!opening.glass && opening.frameColor === undefined) continue;
      const mid = opening.framePosition ?? (faceA + faceB) / 2;
      const openingFrame = opening.frameColor === undefined ? frame
        : new THREE.MeshStandardMaterial({ color: opening.frameColor, roughness: 0.6 });
      const openingGlass = opening.glassColor === undefined ? glass : new THREE.MeshStandardMaterial({
        color: opening.glassColor, roughness: 0.35, opacity: opening.glassOpacity ?? 1,
        transparent: opening.glassOpacity !== undefined, depthWrite: opening.glassOpacity === undefined,
      });
      const glazing = (start, end, bottom, top, material, halfThickness = 23) => {
        segment(start, end, bottom, top, material, mid - halfThickness, mid + halfThickness);
      };
      if (opening.glass) glazing(opening.from, opening.to, opening.sill, opening.head, openingGlass, 7);
      if (opening.frameBars) {
        for (const bounds of opening.frameBars) glazing(...bounds, openingFrame);
        continue;
      }
      const postCount = opening.glass ? Math.ceil((opening.to - opening.from) / 1100) : 1;
      for (let i = 0; i <= postCount; i++) {
        const x = opening.from + (opening.to - opening.from) * i / postCount;
        glazing(Math.max(opening.from, x - 24), Math.min(opening.to, x + 24), opening.sill, opening.head, openingFrame);
      }
      if (opening.glass && !opening.rails) {
        glazing(opening.from, opening.to, opening.sill, opening.sill + 42, openingFrame);
        glazing(opening.from, opening.to, opening.head - 42, opening.head, openingFrame);
      } else {
        const railPositions = opening.glass ? [opening.sill, ...opening.rails, opening.head] : [opening.head];
        for (const y of railPositions) {
          glazing(opening.from, opening.to, Math.max(opening.sill, y - 16), Math.min(height, y + 16), openingFrame);
        }
      }
    }
    segment(cursor, to, 0, height);
  }

  for (const wall of walls) {
    const group = wall.id ? new THREE.Group() : structure;
    if (wall.id) {
      draftGroups.set(wall.id, group);
      structure.add(group);
    }
    renderWall(group, wall);
  }

  const diningBeam = beams.find(({ id }) => id === 'north-2');
  const lintelMaterials = [...wallMaterials];
  lintelMaterials[3] = createCeilingMaterial();
  const diningLintel = box(structure, ...diningBeam.x, ...diningBeam.z,
    plan.heights.wall - diningBeam.height, plan.heights.wall, lintelMaterials);
  for (const beam of beams) {
    box(beamVolumes, ...beam.x, ...beam.z, plan.heights.wall - beam.height, plan.heights.wall, beamFinish);
    box(beamFootprints, ...beam.x, ...beam.z, 5, 9, beamGuide, { shadow: false });
  }

  const ambient = new THREE.HemisphereLight(0xfff8e8, 0x6a797c, 1.9);
  const sun = new THREE.DirectionalLight(0xfff5df, 2.2);
  sun.position.set(-4, 14, -5);
  sun.target.position.set(4, 0, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, bottom: -10, top: 10, far: 34 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.018;
  sun.shadow.intensity = 0.65;
  scene.add(ambient, sun, sun.target);

  return {
    addRegionWalls(replaces, detailedWalls) {
      const drafts = replaces.map((id) => draftGroups.get(id));
      if (!drafts.every(Boolean)) throw new Error('分区墙段与总览底图未匹配');
      const group = new THREE.Group();
      structure.add(group);
      detailedWalls.forEach((wall) => renderWall(group, wall));
      drafts.forEach((draft) => { draft.visible = false; });
    },
    setLayers(options) {
      const { fullHeight, showBeams, topView, showCeilings } = options;
      updateSkylight(options);
      foyerSolid.visible = !options.showLighting;
      for (const { id, surface } of foyerCutouts) surface.visible = options.showLighting && id === options.skyPosition;
      ceilings.visible = showCeilings && !topView;
      ambient.intensity = lightingSelection.daylight ? 1.65 : 0.48;
      sun.intensity = lightingSelection.daylight ? 1.65 : 0;
      sun.castShadow = lightingSelection.daylight && !topView;
      const height = fullHeight ? plan.heights.wall : plan.heights.cut;
      for (const { mesh, bottom, top, tileFaces } of wallParts) {
        const clipped = Math.min(height, top);
        mesh.visible = clipped > bottom;
        if (mesh.visible) {
          mesh.position.y = mm((bottom + clipped) / 2);
          mesh.scale.y = mm(clipped - bottom);
          if (tileFaces.length) setTileUV(mesh, tileFaces, bottom, clipped);
        }
      }
      beamVolumes.visible = showBeams && fullHeight && !topView;
      beamFootprints.visible = showBeams && !beamVolumes.visible;
      diningLintel.visible = fullHeight && !beamVolumes.visible;
    },
  };
}
