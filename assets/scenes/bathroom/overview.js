import { Group, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';
import { createCeiling } from '../../shared/paint.js';
import { mm } from '../../shared/viewer.js';
import { createTileTexture } from '../../shared/tile-texture.js';
import { buildDrain, buildNiche } from '../shower/details.js';
import { buildShower } from '../shower/model.js';
import { showerOptions } from '../shower/options.js';
import { tileOptions, tileProducts } from '../tiles/config.js';
import { addBathroomFixtures } from './fixtures.js';
import { addPlumbing } from './plumbing.js';
import { bath, bathCeilingOutline, bathroomFrameColor, bathroomGlassColor, doorFrameInset, glassInset, windowRails } from './plan.js';
import { finishTextureSpec, floorFinishes, wallFinishes } from './tiling.js';

export function buildOverview({ bounds: { west, east, north, south }, outerFaces }) {
  const preview = new Group();
  // 局部 +x 向西、+z 向北。俯视摆位映射到 P-01 墙内，保留详图的相对位置和设备标高。
  const scaleX = (east - west) / bath.length;
  const scaleZ = (south - north) / bath.width;
  preview.scale.set(scaleX, 1, scaleZ);
  preview.rotation.y = Math.PI;
  preview.position.set(mm(west + scaleX * bath.farX), 0.002, mm(north + scaleZ * bath.windowZ));

  const overviewSpec = (pattern) => ({ ...finishTextureSpec(pattern, tileOptions, showerOptions.tileLayout), groutWidth: 9 });
  function floor(pattern, x, z) {
    const material = new MeshStandardMaterial({ map: createTileTexture(overviewSpec(pattern)), roughness: 0.75 });
    const tileField = new Mesh(new PlaneGeometry(mm(pattern.w), mm(pattern.h)), material);
    tileField.rotation.set(-Math.PI / 2, -Math.PI / 2, 0, 'YXZ');
    tileField.position.set(mm(x + pattern.h / 2), 0, mm(z + pattern.w / 2));
    tileField.receiveShadow = true;
    preview.add(tileField);
  }

  floor(floorFinishes.dry, bath.entryX, bath.dryZ);
  floor(floorFinishes.wet, bath.wetStartX, 0);
  preview.add(buildDrain(showerOptions));
  if (showerOptions.showNiche) preview.add(buildNiche());
  addBathroomFixtures(preview);
  const shower = buildShower(showerOptions);
  shower.position.y = -mm(bath.wetDrop);
  preview.add(shower);

  // 墙体落在总览的共墙基准上，门窗沿各自墙轴采用详图的实际标注尺寸。
  const dry = tileProducts[tileOptions.dry];
  const wet = tileProducts[tileOptions.wetWall];
  const wall = (axis, from, to, faceA, faceB, finishSide, extra = {}) => ({
    axis, from, to, faceA, faceB, height: bath.height, finish: dry.baseColor, finishSide, ...extra,
  });
  const window = bath.window;
  const windowStart = west + window.fromA;
  const door = bath.door;
  const doorEnd = south - door.offset;
  const returnX = west + scaleX * bath.farX;
  const pipeNorth = south + scaleZ * bath.dryZ;
  const nicheDepth = scaleX * bath.niche.depth;
  const nicheEnd = south - scaleZ * bath.niche.offset;
  const tiles = (side, axis, origin, scale, pattern) => ({
    side, axis, origin, span: scale * pattern.w, baseY: pattern.bottom, spec: overviewSpec(pattern),
  });
  const wetWallTiles = tiles(5, 'x', returnX, -scaleX, wallFinishes.wetD);
  const walls = [
    wall('x', outerFaces.west, east, outerFaces.north, north, 4, {
      tileFaces: [tiles(4, 'x', west, 1, wallFinishes.b)],
      openings: [{
        from: windowStart, to: windowStart + window.width, sill: window.sill, head: window.head,
        glass: true, rails: windowRails, frameColor: bathroomFrameColor, glassColor: bathroomGlassColor,
        framePosition: north - window.recess + glassInset,
      }],
    }),
    wall('z', north, south, outerFaces.west, west, 0, {
      tileFaces: [tiles(0, 'z', pipeNorth, -scaleZ, wallFinishes.a)],
    }),
    wall('x', west, east, south, outerFaces.south, 5, {
      tileFaces: [tiles(5, 'x', east, -scaleX, wallFinishes.dryD)],
    }),
    wall('z', north, south, east, outerFaces.east, 1, {
      tileFaces: [tiles(1, 'z', south - bath.width, 1, wallFinishes.c)],
      openings: [{
        from: doorEnd - door.width, to: doorEnd, sill: 0, head: door.head, glass: false,
        frameColor: bathroomFrameColor, framePosition: east + doorFrameInset,
      }],
    }),
    wall('x', west, returnX - nicheDepth, pipeNorth, south, 5, {
      finish: wet.baseColor, tileFaces: [wetWallTiles],
    }),
    wall('z', pipeNorth, south, returnX - nicheDepth, returnX, 0, {
      tileFaces: [tiles(0, 'z', south, -scaleZ, wallFinishes.niche), wetWallTiles],
      openings: showerOptions.showNiche ? [{
        from: nicheEnd - scaleZ * bath.niche.width, to: nicheEnd, sill: bath.niche.sill,
        head: bath.niche.sill + bath.niche.height, glass: false,
      }] : [],
    }),
  ];
  const ceiling = createCeiling(bathCeilingOutline, bath.height);
  preview.add(ceiling);
  const updatePlumbing = addPlumbing(preview);
  return {
    walls, contents: preview,
    setLayers({ showCeilings, topView }) {
      ceiling.visible = showCeilings && !topView;
      updatePlumbing(showerOptions);
    },
  };
}
