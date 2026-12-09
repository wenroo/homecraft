// P-01 门洞净宽来自平面。门洞高度与五金方向暂作效果预览。
export const roomDoors = {
  // 从走道面向主卧时，左手边是东侧门樘。
  primary: { name: '主卧', from: 2386, to: 3301, north: 6255, south: 6495, head: 2100, facing: -1, hingeSide: -1, openAngle: 90, inwardJamb: true },
  secondary: { name: '次卧', from: 3039, to: 3949, north: 4183, south: 4423, head: 2100, facing: 1 },
  tatami: { name: '榻榻米', from: 7199, to: 8739, north: 3795, south: 4035, head: 2100, facing: 1 },
};

export const roomDoorOptions = { open: false };

export const roomDoorViews = {
  'door-primary': { label: '主卧门', position: [2.88, 1.5, 4.62], target: [2.84, 1.17, 6.25], fov: 74 },
  'door-secondary': { label: '次卧门', position: [3.41, 1.5, 6.05], target: [3.49, 1.17, 4.42], fov: 74 },
  'door-tatami': { label: '榻榻米门', position: [7.95, 1.5, 5.49], target: [7.97, 1.19, 4.035], fov: 80 },
};
