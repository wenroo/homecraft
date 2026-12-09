import { displayLight } from '../cabinets/plan.js';

// P-01 的 [x,z] 坐标，毫米。净高暂定项仅用于 3D 预览。
export const lightProducts = {
  spot: { model: 'YP-0981', name: 'D 系列嵌入式射灯 26 款', diameter: 83, height: 72, hole: 75, angle: 24, watts: 10, lumens: 480, quotedQuantity: 3 },
  down: { model: 'YP-0148', name: 'D 系列嵌入式筒灯', diameter: 83, height: 72, hole: 75, angle: 80, watts: 8, lumens: 400, quotedQuantity: 5 },
  sky: {
    model: 'YPGJD-0001', name: '青空灯', width: 598, depth: 434, height: 190,
    faceWidth: 600, faceDepth: 300, apertureWidth: 552, apertureDepth: 258, recessDepth: 63, clearance: 200,
  },
  rail: { model: 'YLYPJ-0001', name: 'E20 嵌入式磁吸轨道', length: 3000, slotDepth: 45 },
  flood: { model: 'YP-0057', name: 'E20 30cm 泛光灯', length: 304, width: 22, height: 43.5, angle: 90, watts: 10, lumens: 260, quotedQuantity: 2 },
  grille: { model: 'YP-0059', name: 'E20 六头格栅灯', length: 146, width: 22, height: 43.5, angle: 36, watts: 6, lumens: 370, quotedQuantity: 1 },
};

const rectangle = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const ceilingLevels = { living: 2600, dining: 2450, hall: 2600, entry: 2600, primary: 2710 };

// 纵轴同时满足餐厅西墙约 1100 与客厅西墙约 1700。横轴通过玄关中点。
const sharedX = 5299;
const hallZ = 4802;
const railCenterZ = (5569 + 9614) / 2;
const railX = 7066 - 650;
const { living, dining, hall, entry, primary } = ceilingLevels;

// 东侧到榻榻米墙，西侧到次卧墙。两段墙之间的封板沿餐厅梁收口。
const livingEdge = [
  [3722, 4423], [3722, 9439], [6891, 9439], [6891, 4035],
];
export const bathroomDoorCove = { wall: 2264, edge: 2414, east: 3547, north: 4423, south: 6255, height: hall };

export const droppedCeilings = [
  { id: 'living', height: living, outline: [...livingEdge, [4199, 4035], [4199, 4423]], floatingEdge: livingEdge },
  { id: 'dining', height: dining, outline: rectangle(4199, 6605, 2018, 4035) },
  { id: 'hall', height: hall, outline: rectangle(bathroomDoorCove.edge, bathroomDoorCove.east, bathroomDoorCove.north, bathroomDoorCove.south) },
];

export const recessedLights = [
  ...[-375, 0, 375].map((offset, index) => ({ id: `living-${index + 1}`, label: `客厅射灯 ${index + 1}`, product: 'spot', room: 'living', x: sharedX, z: railCenterZ + offset, height: living })),
  ...[-425, 0, 425].map((offset, index) => ({ id: `dining-${index + 1}`, label: `餐厅筒灯 ${index + 1}`, product: 'down', room: 'dining', x: sharedX, z: 2877 + offset, height: dining })),
  ...[-237.5, 237.5].map((offset, index) => ({ id: `hall-${index + 1}`, label: `走道射灯 ${index + 1}`, product: 'spot', room: 'hall', x: sharedX + offset, z: hallZ, height: hall })),
  ...[hallZ, hallZ + 450].map((z, index) => ({
    id: `bath-entry-${index + 1}`, label: `卫生间门口筒灯 ${index + 1}`, product: 'down',
    room: 'bath-entry', x: 2904, z, height: hall,
  })),
];

export const wiringPoints = [
  { name: '主卧左床头吊灯出线', x: 275, z: 10104 - 425, height: 2800 },
];

export const skyLight = { x: 7990, z: hallZ, height: entry };
export const skyReference = { wallZ: 5569 };
// 同尺寸 19 cm 产品的公开资料给出 30° 倾斜光束。下面的散角用来估算边缘。
const tangent = (deg) => Math.tan(deg * Math.PI / 180);
export const skyOptics = { mainSlope: tangent(30), upperSlope: tangent(19), lateralSlope: tangent(24) };
export const skyMoods = {
  clear: { label: '晴天', sun: 0xfff1d7, sky: 0x1685ef, rim: 0xd8f1ff },
  warm: { label: '暖阳', sun: 0xffa050, sky: 0x778cef, rim: 0xffcfac },
};
export const skyChannels = [
  { id: 'skylight-sun', label: '青空灯 · 模拟日光' },
  { id: 'skylight-blue', label: '青空灯 · 蓝天漫射' },
];
export const skyPositions = {
  centered: { label: '原居中', shift: 0 },
  shifted: { label: '向榻榻米移 120 mm', shift: -120 },
  wider: { label: '向榻榻米移 200 mm', shift: -200 },
};

export function skyProjection(position) {
  const z = skyLight.z + skyPositions[position].shift;
  const centerToWall = skyReference.wallZ - z;
  const { faceDepth, apertureDepth } = lightProducts.sky;
  const upperHeight = skyLight.height - (centerToWall - apertureDepth / 2) * skyOptics.upperSlope;
  return {
    ...skyLight, z, centerToWall, edgeToWall: centerToWall - faceDepth / 2, upperHeight,
  };
}
export const rail = { x: railX, z: railCenterZ, height: living };
export const railLights = [
  { id: 'rail-north', label: '轨道北端泛光灯', product: 'flood', offset: -1050 },
  { id: 'rail-center', label: '轨道中间六头格栅灯', product: 'grille', offset: 0 },
  { id: 'rail-south', label: '轨道南端泛光灯', product: 'flood', offset: 1050 },
];
export const ledRuns = [
  { id: 'living-strip', label: '客厅悬浮顶 U 形灯带', height: living + 12, width: 15.8, reflected: true, points: [
    [3712, 4423], [3712, 9449], [6901, 9449], [6901, 4035],
  ] },
  { id: 'dining-strip', label: '餐厅通长灯带', height: dining, width: 55.3, points: [[6270, 2041], [6270, 4011]] },
  { id: 'hall-strip', label: '卫生间门口墙边藏灯槽', height: hall + 28, width: 15.8, reflected: true, recessed: true,
    points: [[bathroomDoorCove.edge + 8, 4440], [bathroomDoorCove.edge + 8, 6240]] },
  { id: 'primary-strip', label: '主卧西墙单眼皮灯带', height: primary, width: 19.6, reflected: true, points: [[70, 6495], [70, 10104]] },
];

// 没有找到业主所用 96 灯珠款的成品额定值，700 lm/m 是预览参考。
export const stripModel = { lumensPerMeter: 700, minKelvin: 2700, maxKelvin: 6500 };
export const stripLights = [...ledRuns, { id: 'door-strip', label: '卫生间隐形门灯槽' }];
export const lightGroups = [
  { name: '客厅射灯与轨道灯', fixtures: [...recessedLights.filter(({ room }) => room === 'living'), ...railLights] },
  { name: '餐厅、走道与玄关', fixtures: recessedLights.filter(({ room }) => room !== 'living') },
  { name: '各区灯带', fixtures: [...stripLights, displayLight] },
];
export const lightingSelection = {
  skyPosition: 'shifted', skyMood: 'clear', master: true, daylight: false, stripLevel: 70, stripKelvin: 3500,
  active: new Set([...lightGroups.flatMap(({ fixtures }) => fixtures), ...skyChannels].map(({ id }) => id)),
};

export function isLightOn(id, master = lightingSelection.master) {
  return master && lightingSelection.active.has(id);
}
