import { TILE_LAYOUTS, WALL_W } from '../shower/config.js';
import { dryFloorSegments, wetFloorSegments } from '../bathroom/tiling.js';
import { getTileMaterial, tileAreas, tileProducts } from './config.js';

export function mountTileControls(panel, onTile, onLayout) {
  const products = Object.entries(tileProducts);
  panel.innerHTML = `
    <section class="panel-section">
      <h2>铺贴材料</h2>
      <div class="tile-products">${products.map(([key, product]) => `
        <div class="tile-product">
          <canvas class="tile-swatch" data-product="${key}" width="64" height="80" aria-hidden="true"></canvas>
          <div><strong>${product.label}</strong><small>${product.code}</small></div>
        </div>`).join('')}</div>
      <p class="bathroom-note">砖面来自上传的色卡。点选下方区域可比较三款瓷砖。</p>
    </section>
    <section class="panel-section">
      <h2>各面用砖</h2>
      ${Object.entries(tileAreas).map(([key, label]) => `
        <label class="tile-select">${label}
          <select data-area="${key}">${products.map(([value, product]) => `
            <option value="${value}">${product.label}</option>`).join('')}</select>
        </label>`).join('')}
      <label class="tile-select">D 墙竖缝排法
        <select data-tile-layout>${Object.entries(TILE_LAYOUTS).map(([key, value]) => `
          <option value="${key}">${value.label}（${value.segments}）</option>`).join('')}</select>
      </label>
    </section>
    <section class="panel-section">
      <h2>铺贴规格</h2>
      <p class="bathroom-note">墙砖 600 × 1200 mm 竖铺，地砖按图加工为 600 × 600 mm。</p>
      <p class="bathroom-note">商家图参考分砖；湿区和 D 墙按实砌 ${WALL_W} mm。湿区地砖 ${wetFloorSegments} mm（由干湿分界往里），干区 ${dryFloorSegments} mm（从门侧起）。</p>
      <a class="tile-link" href="#shower">查看花洒与净距</a>
    </section>`;

  for (const [key, product] of products) {
    const swatch = panel.querySelector(`[data-product="${key}"]`);
    swatch.style.backgroundColor = product.baseColor;
    const { sample } = getTileMaterial(key);
    swatch.getContext('2d').drawImage(sample.image, ...sample.rect, 0, 0, swatch.width, swatch.height);
  }
  const selects = [...panel.querySelectorAll('[data-area]')];
  const layout = panel.querySelector('[data-tile-layout]');
  for (const input of selects) input.addEventListener('change', () => onTile(input.dataset.area, input.value));
  layout.addEventListener('change', () => onLayout(layout.value));
  return (tiles, currentLayout) => {
    for (const input of selects) input.value = tiles[input.dataset.area];
    layout.value = currentLayout;
  };
}
