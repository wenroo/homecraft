import { dining } from '../home/dining.js';

const displayModules = [900, 900, 600, 900];
const livingWall = { x: 3547, north: 6255, south: 9614 };
const bedroomWall = { x: 3301, south: 9614 };
const [diningWest, diningEast, , kitchenEdge] = dining.kitchenFloor;
const televisionWidth = 2100;
const wineWidth = 800;

export const displayLight = { id: 'cabinet-display', label: '客厅展示柜灯带' };

// 沿墙的坐标采用 P-01，柜体正面朝所属房间。尺寸为毫米。
export const cabinets = {
  display: {
    name: '客厅组合柜', location: '客厅西墙',
    width: displayModules.reduce((total, width) => total + width, 0),
    depth: 400, height: 2360, modules: displayModules, estimatedDepth: true,
    x: livingWall.x, z: (livingWall.north + livingWall.south) / 2, facing: 1,
    view: { position: [6.55, 1.65, 8.12], target: [3.74, 1.17, 7.94], fov: 63 },
  },
  snack: {
    name: '零食柜', location: '餐厅玻璃下',
    width: 1500, depth: 320, height: 850,
    x: diningEast, z: (dining.divider.from + dining.divider.to) / 2, facing: -1,
    view: { position: [4.81, 1.47, 3.48], target: [6.37, 0.98, 2.93], fov: 66 },
  },
  television: {
    name: '主卧电视柜', location: '主卧东墙南段',
    width: televisionWidth, depth: 450, height: 510,
    x: bedroomWall.x, z: bedroomWall.south - 64 - televisionWidth / 2, facing: -1,
    view: { position: [0.93, 1.44, 8.82], target: [3.04, 0.51, 8.5], fov: 59 },
  },
  wine: {
    name: '阿尔托小酒柜', location: '餐厅西北角 · 紧邻厨房口墙垛',
    width: wineWidth, depth: 420, height: 980, topDepth: 315, legHeight: 380,
    x: diningWest, z: kitchenEdge + 20 + wineWidth / 2, facing: 1,
    view: { position: [5.88, 1.44, 3.12], target: [4.47, 0.67, 2.438], fov: 57 },
  },
};

const workstation = { x: 7066, width: 1400, depth: 650, height: 750, rotation: -Math.PI / 2 };
const workstationStart = 6340;
const deskGap = 25;
export const deskChair = {
  armWidth: 670, depth: 745, casterDiameter: 736, height: 1230, seatHeight: 515,
  centerToFrontEdge: 325,
};

export const desks = {
  secondary: {
    name: '次卧书桌', location: '次卧南墙', width: 1200, depth: 600, height: 750,
    x: 2170, z: 4183, rotation: Math.PI,
    view: { position: [2.84, 1.52, 2.36], target: [2.17, 0.52, 3.87], fov: 58 },
  },
  living: {
    name: '客厅双工位', location: '客厅东墙', ...workstation,
    positions: [workstationStart + workstation.width / 2, workstationStart + workstation.width * 1.5 + deskGap],
    monitorCounts: [2, 1],
    view: { position: [4.05, 1.78, 7.13], target: [6.15, 0.79, 7.76], fov: 66 },
  },
};
