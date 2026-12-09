// 尺寸以完成面为基准，单位为毫米。x 从左阳角起算。
export const WALL_W = 800;
export const WALL_H = 2400;
export const PIPE_COL_D = 230;
export const RIGHT_WALL_D = 1200;
export const PIPE_SPACING = 150;
export const WALL_CENTER = WALL_W / 2;
export const TILE_SIZE = 600;
export const DRAIN = { width: 100, cutWidth: 220 };
export const SHOWER_NICHE = { offset: 28, width: 170, sill: 630, height: 540, depth: 120 };

export const SHOWER_SPECS = {
  '413': {
    label: '沛适飞 260', width: 413, height: 74, depth: 148, leftReach: 206.5, rightReach: 206.5,
    minD: null, inletTolerance: 12, headDiameter: 260, barWidth: 48, headCenterZ: 233, headRise: 1050,
  },
  '620': { label: '偏心款', width: 620, height: 92, depth: 135, leftReach: 383, rightReach: 237, minD: 360, headCenterZ: 392 },
  '370': { label: '对称款', width: 370, height: 85, depth: 130, leftReach: 185, rightReach: 185, minD: 0, headCenterZ: 392 },
};

export const DEFAULT_OPTIONS = {
  model: '413',
  cx: 455,
  cy: 1000,
  tileLayout: 'left',
  showerColor: 'white',
  showGuides: true,
  showNiche: false,
};

export function drainPosition({ model, cx }) {
  return { x: cx, z: SHOWER_SPECS[model].headCenterZ };
}

export const VIEWS = {
  front: { label: '正立面', position: [0.4, 1.28, 3.72], target: [0.4, 1.12, 0], fov: 42 },
  angle: { label: '斜视', position: [-0.92, 1.55, 3.0], target: [0.32, 1.15, 0.08], fov: 42 },
  top: { label: '地漏俯视', position: [0.08, 3.25, 0.51], target: [0.08, 0, 0.508], span: 1.74 },
  niche: { label: '壁龛近看', position: [-1.13, 1.1, 0.2], target: [0.02, 0.92, -0.115], fov: 39 },
};

const wetEdge = WALL_W - TILE_SIZE;
export const TILE_LAYOUTS = {
  center: {
    label: '中整边对称',
    segments: `${wetEdge / 2} + ${TILE_SIZE} + ${wetEdge / 2}`,
    seams: [wetEdge / 2, TILE_SIZE + wetEdge / 2],
  },
  left: { label: '左侧起铺', segments: `${TILE_SIZE} + ${wetEdge}`, seams: [TILE_SIZE] },
};

export const COLORS = { white: '哑光白', gunmetal: '金属枪灰' };

export function measure({ model, cx }) {
  const spec = SHOWER_SPECS[model];
  const leftGap = cx - spec.leftReach;
  const rightEdge = cx + spec.rightReach;
  return {
    offset: cx - WALL_CENTER,
    dVal: cx - PIPE_SPACING / 2,
    leftGap,
    rightEdge,
    rightGap: WALL_W - rightEdge,
    minD: spec.minD,
  };
}
