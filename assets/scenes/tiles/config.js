// 取用户提供的色卡上三个砖面区域，裁掉边框和型号文字。
export const tileProducts = {
  baitao: { code: 'NRM120600047Y', label: '白桃', baseColor: '#faf4f0', groutColor: '#c5b9ae', rect: [20, 12, 228, 425] },
  guifu: { code: 'NRM120600048Y', label: '桂馥', baseColor: '#f9eede', groutColor: '#c8b59d', rect: [278, 12, 228, 425] },
  banxia: { code: 'NRM120600049Y', label: '半夏', baseColor: '#d3d5c7', groutColor: '#a6a896', rect: [531, 12, 226, 425] },
};

export const tileOptions = { dry: 'guifu', wetWall: 'banxia', wetFloor: 'banxia' };

export const tileAreas = {
  dry: '其他墙面及干区地面',
  wetWall: '淋浴 D 墙',
  wetFloor: '淋浴区地面',
};

let tileSheet;
let pendingSheet;

export function loadTileSamples() {
  if (!pendingSheet) {
    const image = new Image();
    image.src = new URL('./samples.png', import.meta.url).href;
    pendingSheet = image.decode().then(() => { tileSheet = image; }).catch((error) => {
      pendingSheet = undefined;
      throw error;
    });
  }
  return pendingSheet;
}

export function getTileMaterial(key) {
  const { baseColor, groutColor, rect } = tileProducts[key];
  return { baseColor, groutColor, sample: tileSheet && { image: tileSheet, rect } };
}
