// P-01 的门洞定位。室内侧立面从北向南展开，尺寸单位为毫米。
export const entryWall = { from: 4035, to: 5569, inner: 8914, outer: 9154, openingFrom: 4288, openingTo: 5195 };

export const entryDoor = {
  width: entryWall.to - entryWall.from,
  masonry: entryWall.outer - entryWall.inner,
  leftReturn: entryWall.openingFrom - entryWall.from,
  openingWidth: entryWall.openingTo - entryWall.openingFrom,
  outsideHeight: 2100,
  insideHeight: 1950,
  ceiling: 2600,
  ceilingReturn: 280,
};

export const doorFinish = {
  label: '参考图深灰竖纹',
  rect: [216, 557, 264, 980],
  url: new URL('./security-door-reference.png', import.meta.url).href,
};

export const entryOptions = { angle: 0 };
