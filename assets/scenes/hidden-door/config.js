// 工艺核对手册 P1 的毛坯实测，单位 mm。门缝和饰面高度仅为可视化暂定值。
export const doorWall = {
  width: 1840,
  height: 2670,
  masonry: 140,
  leftReturn: 100,
  openingWidth: 795,
  openingHeight: 2210,
  reportedRight: 950,
  leafMin: 48,
  leafMax: 50,
  maxBuildout: 30,
  leafThickness: 49,
  cladding: 25,
  ceiling: 2550,
  concealedTop: 25,
  sideGap: 3,
  bottomGap: 8,
  lowerLine: 550,
  rightSplit: 1350,
  switchBox: { x: 1080, y: 1320, size: 86 },
};

export const material = {
  label: '高庭橡木',
  code: 'BS-8929',
  // 只从原样板照取木纹，避开印字、边框和右侧标签。
  sample: [185, 38, 715, 1220],
  url: new URL('./oak-sample.jpg', import.meta.url).href,
};

export const styles = {
  grooves: '骨骼线',
  slats: '竖向栅格',
};

export const doorOptions = { style: 'grooves', angle: 0 };
