import { loadTileSamples } from './tiles/config.js';

async function withTileSamples(load) {
  const [scene] = await Promise.all([load(), loadTileSamples()]);
  return scene;
}

export const scenes = [
  {
    id: 'home',
    room: '全屋',
    title: '户型总览',
    description: '墙体定位图 P-01 · 图纸基准跨度 8914 × 11112 mm',
    load: () => import('./home/index.js').then(({ loadHomeScene }) => loadHomeScene()),
  },
  {
    id: 'lighting',
    room: '全屋',
    title: '吊顶与灯光',
    description: '灯位施工图 · 易来灯具报价 · 走道已改射灯',
    load: () => import('./home/index.js').then(({ loadHomeScene }) => loadHomeScene({ lightingPage: true })),
  },
  {
    id: 'documents',
    documentView: true,
    room: '全屋',
    title: '施工资料',
    description: '统筹清单、施工交底和现场图纸',
    load: () => import('./documents/index.js'),
  },
  {
    id: 'ceiling',
    room: '全屋',
    title: '吊顶',
    description: '玄关青空灯偏移比较 · 吊顶造型与灯光预览',
    load: () => import('./home/index.js').then(({ loadHomeScene }) => loadHomeScene({ lightingPage: true, ceilingPage: true })),
  },
  {
    id: 'cabinets',
    room: '客厅 · 餐厅 · 主卧',
    title: '柜体',
    description: '客厅组合柜与双工位 · 餐厅双柜 · 主卧电视柜 · 次卧书桌',
    load: () => import('./home/index.js').then(({ loadHomeScene }) => loadHomeScene({ cabinetsPage: true })),
  },
  {
    id: 'balcony',
    room: '南阳台',
    title: '阳台封窗与梦幻帘',
    description: '客厅圆角通口 · 阳台封窗 · 三种梦幻帘预览',
    load: () => import('./home/index.js').then(({ loadHomeScene }) => loadHomeScene({ balconyPage: true })),
    overview: { region: 'balcony', load: () => import('./balcony/overview.js') },
  },
  {
    id: 'air-conditioning',
    room: '客厅 · 卧室',
    title: '空调',
    description: '大金悬角机 · 两台格力挂机',
    load: () => import('./home/index.js').then(({ loadHomeScene }) => loadHomeScene({ airConditioningPage: true })),
  },
  {
    id: 'room-doors',
    room: '主卧 · 次卧 · 榻榻米',
    title: '室内门',
    description: '两樘米白细槽平开门 · 榻榻米浅木格栅移门',
    load: () => import('./home/index.js').then(({ loadHomeScene }) => loadHomeScene({ roomDoorsPage: true })),
  },
  {
    id: 'bathroom',
    room: '西侧卫生间',
    title: '卫生间总览',
    description: '门、窗、包管与干湿区 · 依据铺贴图及现场照片',
    load: () => withTileSamples(() => import('./bathroom/index.js')),
    overview: { region: 'west', load: () => withTileSamples(() => import('./bathroom/overview.js')) },
  },
  {
    id: 'shower',
    room: '卫生间',
    title: '淋浴区',
    description: 'D 墙 800 mm · 600 × 1200 mm 墙砖竖铺',
    load: () => withTileSamples(() => import('./shower/index.js')),
  },
  {
    id: 'shower-layout',
    room: '西侧卫生间',
    title: '花洒墙定位立面',
    documentView: true,
    description: '正对 D 墙 · 毛坯水口实测与贴砖后留白对照',
    load: () => import('./shower/field-layout-page.js'),
  },
  {
    id: 'shower-alignment',
    room: '西侧卫生间',
    title: '花洒偏位 · 工长沟通',
    description: '完成面复尺、移管与玻璃挡水方案',
    documentView: true,
    load: () => import('./shower/alignment-page.js'),
  },
  {
    id: 'tiles',
    room: '卫生间',
    title: '瓷砖专栏',
    description: '墙砖 600 × 1200 mm · 地砖 600 × 600 mm',
    load: () => withTileSamples(() => import('./tiles/index.js')),
  },
  {
    id: 'hidden-door',
    room: '卫生间外墙',
    title: '隐形门墙一体',
    description: '高庭橡木 BS-8929 · 门洞 795 × 2210 mm',
    load: () => import('./hidden-door/index.js').then(({ loadDoorScene }) => loadDoorScene()),
    overview: { region: 'west', layer: true, load: () => import('./hidden-door/overview.js').then(({ loadDoorOverview }) => loadDoorOverview()) },
  },
  {
    id: 'entry',
    room: '东侧入户',
    title: '入户防盗门',
    description: '深灰竖纹高门头 · 外侧 2100 mm / 内侧约 1950 mm',
    load: () => import('./entry/index.js').then(({ loadEntryScene }) => loadEntryScene()),
    overview: { region: 'entry', load: () => import('./entry/overview.js').then(({ loadEntryOverview }) => loadEntryOverview()) },
  },
];
