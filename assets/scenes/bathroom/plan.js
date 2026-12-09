import { PIPE_COL_D, SHOWER_NICHE, WALL_H, WALL_W } from '../shower/config.js';
import { doorWall } from '../hidden-door/config.js';

const width = 1870;
const length = 2195;

// 与淋浴区共用局部坐标。D 墙包管阳角为 x=0,z=0，+x 朝 A 墙，+z 朝有窗的 B 墙。
export const bath = {
  width,
  length,
  // 实砌湿区从包管阳角起到 A 墙，商家图的 850 mm 只参考分砖。
  wetLength: WALL_W,
  farX: WALL_W,
  entryX: WALL_W - length,
  wetStartX: 0,
  dryZ: -PIPE_COL_D,
  windowZ: width - PIPE_COL_D,
  height: WALL_H,
  // 平面和立面有宽度与边距标注，洞口、凹位标高和下沉量暂为示意。
  door: { offset: doorWall.leftReturn, width: doorWall.openingWidth, head: doorWall.openingHeight },
  window: { fromA: 220, width: 555, recess: 180, sill: 550, head: 2240, lowerRail: 460, upperRail: 440 },
  wetDrop: 30,
  niche: SHOWER_NICHE,
  toilet: { fromA: 1390, projection: 690, width: 380 },
  vanity: { fromDoor: 0, width: 1020, depth: 560, height: 850 },
};

export const bathCeilingOutline = [
  [bath.entryX, bath.dryZ], [bath.wetStartX, bath.dryZ], [bath.wetStartX, 0],
  [bath.farX, 0], [bath.farX, bath.windowZ], [bath.entryX, bath.windowZ],
];

export const windowRails = [
  bath.window.sill + bath.window.lowerRail,
  bath.window.head - bath.window.upperRail,
];

export const bathroomFrameColor = 0x363b3c;
export const bathroomGlassColor = 0xc8e5e8;
export const glassInset = 22;
export const doorFrameInset = 26;
