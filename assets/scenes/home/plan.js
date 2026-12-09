// 墙体定位图 P-01。平面坐标为 [x, z]，单位 mm，+x 向东，+z 向南。
// 原点为西侧室内基准面与最北室内基准面的投影交点。8914 × 11112 是图纸标注的基准跨度。
import { entryDoor, entryWall } from '../entry/config.js';
import { dining } from './dining.js';
import { roomDoors } from '../room-doors/plan.js';
import { balcony } from '../balcony/plan.js';

const [diningWest, diningEast, , kitchenEdge] = dining.kitchenFloor;
// P-01 对向墙垛之间为原拉门洞口，阳台砖铺到洞口客厅侧。
const slider = { west: 4147, east: 6466, near: 9614, far: 9854 };

export const plan = {
  datum: { width: 8914, depth: 11112 },
  heights: {
    wall: 2800, cut: 1450, door: 2100, windowSill: 900, windowHead: 2200,
    lowWindowSill: 300, baySill: 600,
  },
  // 按外边线闭合，门槛处补齐底板，飘窗地面另按窗台标高处理。
  footprint: [
    [-240, 4183], [986, 4183], [986, 642], [3959, 642], [3959, -240],
    [6845, -240], [6845, 1230], [9154, 1230], [9154, 5809],
    [7306, 5809], [7306, 9854], [7326, 9854], [7326, 11352],
    [3301, 11352], [3301, 10350], [-240, 10350],
  ],
  bay: { outer: [572, 2743, 10350, 10960], inner: [812, 2503, 10104, 10720] },
  tiledFloors: {
    shared: {
      origin: [diningWest, kitchenEdge],
      polygon: [
        [diningWest, kitchenEdge], [diningEast, kitchenEdge], [diningEast, 4035], [7199, 4035],
        [7199, 3795], [8739, 3795], [8739, 4035], [8914, 4035], [8914, 5569], [7066, 5569],
        [7066, slider.near], [3547, slider.near], [3547, 6255], [3301, 6255], [3301, 6495], [2386, 6495], [2386, 6255],
        [2264, 6255], [2264, 4423], [3039, 4423], [3039, 4183], [3949, 4183], [3949, 4423],
        [diningWest, 4423],
      ],
    },
    balcony: {
      origin: [(balcony.west + balcony.east) / 2, (slider.far + balcony.south) / 2],
      centerDepth: true,
      polygon: [
        [balcony.west, slider.far], [slider.west, slider.far], [slider.west, slider.near],
        [slider.east, slider.near], [slider.east, slider.far], [balcony.east, slider.far],
        [balcony.east, balcony.south], [balcony.west, balcony.south],
      ],
    },
  },
  regions: [
    {
      id: 'northwest', name: '次卧', label: [2510, 2520], span: 4.5, sizes: '2727 × 3301 mm',
      woodFloor: [1232, 3959, 882, 4183],
    },
    {
      id: 'north', name: '餐厅', label: [5410, 3050], span: 5.6, sizes: `${dining.width} × 约 ${dining.depth} mm`,
      interiorView: dining.view, interiorLabel: '从餐厅看厨房和玻璃隔断',
    },
    { id: 'kitchen', name: '厨房', label: [5410, 920], span: 4.8, sizes: '保留区', retainedFloor: dining.kitchenFloor },
    { id: 'northeast', name: '榻榻米', label: [7950, 2610], span: 5.5, sizes: '保留区', retainedFloor: dining.tatamiFloor },
    {
      id: 'west', name: '西侧小间', label: [1080, 5350], span: 4.9, sizes: '主要区段 2144 × 1832 mm',
      bounds: { west: 0, east: 2144, north: 4423, south: 6255 },
      outerFaces: { west: -240, east: 2264, north: 4183, south: 6495 },
      draftWalls: ['west-north', 'west-north-joint', 'west-north-shared', 'west-side', 'west-south', 'west-entry-a', 'west-entry-b'],
    },
    {
      id: 'southwest', name: '主卧', label: [1630, 8210], span: 5, sizes: '3301 × 3609 mm',
      woodFloor: [0, 3301, 6495, 10104],
    },
    { id: 'south', name: '客厅', label: [5330, 7760], span: 8, sizes: '带纹白砖' },
    {
      id: 'balcony', name: '南阳台', label: [5366, 10480], sizes: '煦暖 · 仿地毯砖', draftWalls: ['balcony-south'],
      view: { target: [5.37, 0.3, 10.32], position: [5.37, 5.5, 8.25], span: 4.8 },
    },
    {
      id: 'entry', name: '东侧入户', label: [8170, 5000], sizes: `${entryDoor.ceiling} mm 到顶 · 开口 ${entryDoor.openingWidth} mm`,
      interiorView: { position: [6.3, 1.66, 4.802], target: [8.91, 1.29, 4.802], span: 3.35 },
    },
  ],
};

// 横墙沿 x 延伸，纵墙沿 z 延伸。各条线以墙面定位，拐角处按实体边线衔接。
// 洞口坐标与墙同轴。未标注窗台高度、洞口高度和少数短边端点采用示意值。
const horizontal = (from, to, faceA, faceB, openings = []) => ({ axis: 'x', from, to, faceA, faceB, openings });
const vertical = (from, to, faceA, faceB, openings = []) => ({ axis: 'z', from, to, faceA, faceB, openings });
const window = (from, to, sill = plan.heights.windowSill) => ({ from, to, sill, head: plan.heights.windowHead, glass: true });
const door = (from, to) => ({ from, to, sill: 0, head: plan.heights.door, glass: false });
// 材质索引沿用 BoxGeometry 的东、西、上、下、南、北顺序。
const retained = (wall, retainedFaces = [0, 1, 3, 4, 5]) => ({ ...wall, retainedFaces });
const roomOpening = ({ from, to, head }) => ({ ...door(from, to), head });
const roomWall = (spec) => horizontal(spec.from, spec.to, spec.north, spec.south, [roomOpening(spec)]);
const tagged = (id, wall) => ({ ...wall, id });
const [bayWest, bayEast, bayNorth, baySouth] = plan.bay.outer;
const [bayInnerWest, bayInnerEast, bayRoomEdge, bayInnerSouth] = plan.bay.inner;
const baySill = plan.heights.baySill;

export const walls = [
  // 西北外墙与房门
  horizontal(986, 3959, 642, 882, [window(1882, 3324)]),
  vertical(882, 4183, 986, 1232),
  tagged('west-north-joint', horizontal(986, 1232, 4183, 4423)),
  tagged('west-north-shared', horizontal(1232, 2144, 4183, 4423)),
  horizontal(2144, 3949, 4183, 4423, [roomOpening(roomDoors.secondary)]),
  retained(vertical(882, kitchenEdge, 3959, 4199), [0]),
  vertical(kitchenEdge, 4183, 3959, 4199),

  // 北侧凸出区及其东面内窗
  retained(horizontal(3959, 6845, -240, 0, [window(4821, 5969)])),
  retained(vertical(0, 882, 3959, 4199)),
  horizontal(3949, 4199, 4183, 4423),
  retained(vertical(0, 1230, 6605, 6845)),
  retained(vertical(1230, kitchenEdge, 6605, 6845)),
  retained(vertical(kitchenEdge, 4035, 6605, 6845, [dining.divider]), [0]),
  retained(vertical(1616, kitchenEdge, 6328, 6605), [0, 1, 3, 5]),
  retained(dining.kitchenPortal, [5]),

  // 东北房间、入户及向南的转折外墙
  retained(horizontal(6845, 9154, 1230, 1470, [window(7056, 8788)])),
  retained(vertical(1470, 3795, entryWall.inner, entryWall.outer)),
  vertical(3795, entryWall.to, entryWall.inner, entryWall.outer,
    [{ ...door(entryWall.openingFrom, entryWall.openingTo), head: entryDoor.outsideHeight }]),
  retained(horizontal(6845, 7199, 3795, 4035), [5]),
  retained(horizontal(8739, 8914, 3795, 4035), [5]),
  retained(roomWall(roomDoors.tatami), [5]),
  horizontal(7066, 9154, 5569, 5809),
  vertical(5809, 9614, 7066, 7306),
  horizontal(slider.east, 7306, slider.near, slider.far),
  vertical(9854, 11112, 7186, 7326, [window(10517, 11112, plan.heights.lowWindowSill)]),

  // 西侧小间隔墙、短垛和西南房门
  tagged('west-north', horizontal(-240, 986, 4183, 4423, [window(0, 986)])),
  tagged('west-side', vertical(4423, 6255, -240, 0)),
  vertical(6255, 10350, -240, 0),
  tagged('west-entry-a', vertical(4423, 5423, 2144, 2264)),
  tagged('west-south', horizontal(0, 2144, 6255, 6495)),
  tagged('west-entry-b', vertical(6151, 6255, 2144, 2264)),
  horizontal(2144, 2264, 6255, 6495),
  horizontal(2264, 2386, 6255, 6495),
  roomWall(roomDoors.primary),

  // 西南房间外壁、飘窗及南部的折角窗
  vertical(6255, 9614, 3301, 3547),
  horizontal(3301, slider.west, slider.near, slider.far),
  vertical(9854, 11112, 3301, 3547, [window(10539, 11112, plan.heights.lowWindowSill)]),
  horizontal(0, bayInnerWest, bayRoomEdge, bayNorth),
  horizontal(bayInnerEast, 3301, bayRoomEdge, bayNorth),
  vertical(bayNorth, bayInnerSouth, bayWest, bayInnerWest, [window(bayNorth, bayInnerSouth, baySill)]),
  vertical(bayNorth, bayInnerSouth, bayInnerEast, bayEast, [window(bayNorth, bayInnerSouth, baySill)]),
  horizontal(bayWest, bayEast, bayInnerSouth, baySouth, [window(bayWest, bayEast, baySill)]),
  tagged('balcony-south', horizontal(3301, 7326, balcony.south, balcony.wallOuter, [{ ...balcony.opening, glass: true }])),
];

// 图中梁高按自墙顶向下的截面高度建模。轴线区段来自同一平面。
export const beams = [
  { id: 'north-1', x: [4199, 6328], z: [1818, 2018], height: 520 },
  { id: 'north-2', x: [4199, 6605], z: [3735, 4035], height: 350 },
  { id: 'west', x: [3301, 3541], z: [4423, 6255], height: 195 },
  { id: 'entry', x: [7066, 7306], z: [4035, 5569], height: 195 },
  { id: 'bay', x: [bayInnerWest, bayInnerEast], z: [bayRoomEdge, bayRoomEdge + 120], height: 530 },
];
