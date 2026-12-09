import { TILE_LAYOUTS, TILE_SIZE } from '../shower/config.js';
import { getTileMaterial } from '../tiles/config.js';
import { bath } from './plan.js';

const { height, wetDrop, windowZ, length, width, entryX, farX, wetLength, dryZ, wetStartX } = bath;
const dryLength = wetStartX - entryX;
const dryCut = dryLength % TILE_SIZE;
// 干区从干湿线向门口走两档整砖，余量收在门侧，D 墙竖缝与地面共用轴线。
const drySeams = Array.from({ length: Math.ceil(dryLength / TILE_SIZE) - 1 }, (_, i) => dryLength - TILE_SIZE * (i + 1)).reverse();
export const wetFloorSegments = `${TILE_SIZE} + ${wetLength - TILE_SIZE}`;
export const dryFloorSegments = [dryCut, ...Array(Math.floor(dryLength / TILE_SIZE)).fill(TILE_SIZE)].filter(Boolean).join(' + ');

// u、v 与卫生间详图的面坐标一致。全屋总览只转换坐标和分缝线的显示粗细。
export const wallFinishes = {
  a: { w: windowZ, h: height + wetDrop, bottom: -wetDrop, area: 'dry', uSeams: [440, 1040] },
  b: { w: length, h: height + wetDrop, bottom: -wetDrop, area: 'dry', uSeams: [bath.window.fromA, bath.window.fromA + bath.window.width, 1375], vSeams: [1200 + wetDrop] },
  c: { w: width, h: height, bottom: 0, area: 'dry', uSeams: [370, width - bath.door.offset - bath.door.width, width - bath.door.offset] },
  dryD: { w: dryLength, h: height, bottom: 0, area: 'dry', uSeams: drySeams },
  niche: { w: -dryZ, h: height, bottom: 0, area: 'dry' },
  wetD: { w: farX, h: height + wetDrop, bottom: -wetDrop, area: 'wetWall' },
};

export const floorFinishes = {
  dry: { w: width, h: dryLength, area: 'dry', uSeams: [70, 670, 1270], vSeams: drySeams },
  wet: { w: windowZ, h: wetLength, area: 'wetFloor', uSeams: [440, 1040], vSeams: [TILE_SIZE] },
};

export function finishTextureSpec(pattern, tiles, layout) {
  return {
    wallW: pattern.w,
    wallH: pattern.h,
    ...getTileMaterial(tiles[pattern.area]),
    vSeams: pattern.area === 'wetWall' ? TILE_LAYOUTS[layout].seams : pattern.uSeams ?? [],
    hSeams: pattern.vSeams ?? [1200],
  };
}
