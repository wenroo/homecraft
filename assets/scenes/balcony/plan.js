import { ceilingLevels } from '../lighting/plan.js';

export const balcony = {
  west: 3547, east: 7186, south: 11112, wallOuter: 11352,
  opening: { from: 3689, to: 7047, sill: 300, head: 2200 },
  headerProjection: 150,
  curtain: { z: 11025, bottom: 22, topGap: 22, sideInset: 36, panes: 40 },
};

// P-01 原推拉门洞的两侧墙垛与前后墙面，单位为毫米。
const passage = { west: 4147, east: 6466, near: 9614, far: 9854 };
export const balconyPassage = {
  ...passage,
  width: passage.east - passage.west,
  thickness: passage.far - passage.near,
  radius: passage.far - passage.near,
  head: ceilingLevels.living,
};

export const curtainModes = {
  sheer: '纱模式',
  closed: '闭合模式',
  open: '拉开模式',
};

export const curtainSelection = { mode: 'sheer' };

export const balconyViews = {
  'balcony-arch': { label: '客厅阳台圆角门洞', position: [5.05, 1.53, 7.62], target: [5.31, 1.39, 9.7], fov: 72 },
  'balcony-curtain': { label: '室内看梦幻帘', position: [5.33, 1.56, 8.78], target: [5.36, 1.24, 11.09], fov: 69 },
  'balcony-exterior': { label: '外侧看封窗', position: [5.37, 1.48, 14.48], target: [5.37, 1.33, 11.17], fov: 57 },
};
