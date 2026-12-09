const scene = (id, label, view) => ({ id, label, view });
const region = (label, children) => ({ label, children });

export const navigation = region('全屋', [
  scene('home'),
  scene('documents'),
  region('全屋系统', [
    scene('lighting'), scene('ceiling'), scene('cabinets', '家具与柜体'),
    scene('air-conditioning'), scene('room-doors'),
  ]),
  region('客厅', [
    scene('home', '客厅总览', 'south'),
    scene('cabinets', '西墙组合柜', 'cabinet-display'),
    scene('cabinets', '电脑双工位', 'cabinet-living'),
    scene('air-conditioning', '悬角空调', 'ac-living'),
  ]),
  region('餐厅', [
    scene('home', '餐厅总览', 'north'), scene('home', '厨房通口与玻璃隔断', 'north-interior'),
    scene('cabinets', '零食柜', 'cabinet-snack'), scene('cabinets', '阿尔托小酒柜', 'cabinet-wine'),
  ]),
  region('主卧', [
    scene('home', '主卧总览', 'southwest'), scene('room-doors', '主卧门', 'door-primary'),
    scene('cabinets', '电视柜', 'cabinet-television'), scene('air-conditioning', '主卧挂机', 'ac-primary'),
  ]),
  region('次卧', [
    scene('home', '次卧总览', 'northwest'), scene('room-doors', '次卧门', 'door-secondary'),
    scene('cabinets', '次卧书桌', 'cabinet-secondary'), scene('air-conditioning', '次卧挂机', 'ac-secondary'),
  ]),
  region('西侧卫生间', [
    scene('bathroom'), scene('shower'), scene('shower-layout'), scene('shower-alignment'),
    scene('tiles'), scene('hidden-door'),
  ]),
  region('南阳台', [
    scene('balcony', '客厅阳台圆角门洞'),
    scene('balcony', '梦幻帘', 'balcony-curtain'),
    scene('balcony', '封窗外侧', 'balcony-exterior'),
  ]),
  region('玄关', [
    scene('entry'), scene('ceiling', '玄关青空灯', 'lighting-sky'),
  ]),
  region('保留区', [
    scene('home', '厨房', 'kitchen'), scene('home', '榻榻米', 'northeast'),
    scene('room-doors', '榻榻米移门', 'door-tatami'),
  ]),
]);
