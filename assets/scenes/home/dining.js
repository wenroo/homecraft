// 毫米。平面以 P-01 的北侧轴线、两道梁及现有内窗洞为基准。
const west = 4199;
const east = 6605;
const kitchenEdge = 2018;
const diningEdge = 4035;
const kitchenOpening = { from: 4319, to: 6328, sill: 0, head: 2150 };
const glass = { from: 2134, to: 3735, sill: 1200, head: 2450 };

// 照片中主体为一整块玻璃，细木格集中在顶部和两端。
const trim = 42;
const left = glass.from + 150;
const right = glass.to - 230;
const transom = glass.head - 210;
const bars = [
  [glass.from, glass.to, glass.sill, glass.sill + trim],
  [glass.from, glass.to, glass.head - trim, glass.head],
  [glass.from, glass.from + trim, glass.sill, glass.head],
  [glass.to - trim, glass.to, glass.sill, glass.head],
  [left, left + 24, glass.sill, glass.head],
  [right, right + 24, glass.sill, glass.head],
  [left, right, transom, transom + 22],
  [left, right, transom + 105, transom + 119],
];
for (let z = left + 84; z < right - 24; z += 84) bars.push([z, z + 13, transom, glass.head]);
for (const [from, to] of [[glass.from + trim, left], [right + 24, glass.to - trim]]) {
  for (let y = glass.sill + 100; y < glass.head - trim; y += 100) bars.push([from, to, y, y + 13]);
  const center = (from + to) / 2;
  bars.push([center - 6, center + 6, glass.sill, glass.head]);
}

export const dining = {
  width: east - west,
  depth: diningEdge - kitchenEdge,
  kitchenOpening,
  divider: {
    ...glass, glass: true, frameBars: bars, frameColor: 0x62503e,
    glassColor: 0x9e9381, glassOpacity: 0.32,
  },
  kitchenPortal: { axis: 'x', from: west, to: 6328, faceA: 1818, faceB: kitchenEdge, openings: [kitchenOpening] },
  kitchenFloor: [west, east, 0, kitchenEdge],
  tatamiFloor: [6845, 8914, 1470, 3795],
  view: { position: [4.91, 1.6, 5.45], target: [5.99, 1.37, 1.76], fov: 66 },
};
