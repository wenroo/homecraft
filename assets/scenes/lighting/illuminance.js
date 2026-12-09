import { bathroomDoorCove, isLightOn, lightingSelection, lightProducts, railLights, recessedLights, stripModel } from './plan.js';

// 流明法。利用系数为预估区间，维护系数统一按 0.8。
const direct = [0.55, 0.70];
const indirect = [0.20, 0.35];
const maintenance = 0.8;
const zones = [
  {
    id: 'living', name: '客厅', area: 3.525 * 4.045, plane: '0.75 m 水平面',
    bounce: [5.31, 1.70, 7.65], reach: 4.4,
    lights: [...recessedLights.filter(({ room }) => room === 'living'), ...railLights],
    // 取客厅段；延伸至走道的带长用于走道，避免重复计入。
    strip: { id: 'living-strip', length: 10.949, utilization: indirect },
  },
  {
    id: 'dining', name: '餐厅', area: 2.406 * 2.017, plane: '0.75 m 水平面',
    bounce: [5.39, 1.65, 2.93], reach: 2.6,
    lights: recessedLights.filter(({ room }) => room === 'dining'),
    strip: { id: 'dining-strip', length: 1.97, utilization: [0.40, 0.55] },
  },
  {
    id: 'bath-entry', name: '卫生间门口', plane: '地面 · 仅两盏筒灯',
    area: (bathroomDoorCove.east - bathroomDoorCove.wall) * (bathroomDoorCove.south - bathroomDoorCove.north) / 1e6,
    bounce: [2.92, 1.56, 5.08], reach: 2.1,
    lights: recessedLights.filter(({ room }) => room === 'bath-entry'),
  },
];

export function estimateIlluminance(master = lightingSelection.master, stripLevel = lightingSelection.stripLevel) {
  return zones.map(({ lights, strip, ...zone }) => {
    const fixtureLumens = lights.reduce((sum, { id, product }) =>
      sum + (isLightOn(id, master) ? lightProducts[product].lumens : 0), 0);
    const stripLumens = strip && isLightOn(strip.id, master)
      ? strip.length * stripModel.lumensPerMeter * stripLevel / 100 : 0;
    const lux = direct.map((fraction, i) =>
      (fixtureLumens * fraction + stripLumens * (strip?.utilization[i] ?? 0)) * maintenance / zone.area);
    return { ...zone, low: lux[0], high: lux[1] };
  });
}
