import { createViewer, mm } from '../../shared/viewer.js';
import { addShowerAssembly } from '../shower/assembly.js';
import { WALL_W, TILE_LAYOUTS } from '../shower/config.js';
import { describeOptions, mountControls } from '../shower/controls.js';
import { showerOptions } from '../shower/options.js';
import { tileAreas, tileOptions, tileProducts } from '../tiles/config.js';
import { mountTileControls } from '../tiles/controls.js';
import { buildRoom } from './model.js';
import { bath } from './plan.js';
import { addPlumbing } from './plumbing.js';
import { mountPlumbingControls } from './plumbing-controls.js';
import './styles.css';

const target = [mm((bath.farX + bath.entryX) / 2), 0.68, mm((bath.windowZ + bath.dryZ) / 2)];
const views = {
  overview: { label: '卫生间全景', position: [-3.3, 4.15, 3.8], target, span: 4.35 },
  entry: { label: '从门口看', position: [mm(bath.entryX + 100), 1.56, 0.27], target: [0.49, 1.14, 0.81], fov: 64 },
  top: { label: '顶视排布', position: [target[0], 6, target[2] + 0.001], target, span: 3.2 },
  shower: { label: '淋浴 D 墙', position: [0.42, 1.62, 3.2], target: [0.4, 1.12, 0], span: 2.92 },
};

function mountRoom({ viewport, panel, viewButtons }, tilesOnly) {
  let selected = 'overview';
  const viewer = createViewer(viewport, {
    orthographic: true,
    onFrame: (camera) => assembly?.drawLabels(camera),
  });
  let assembly;
  try {
    const room = buildRoom(viewer.scene);
    const updatePlumbing = tilesOnly ? null : addPlumbing(viewer.scene);
    assembly = addShowerAssembly(viewer.scene, viewport, -mm(bath.wetDrop));
    const buttons = new Map();

    function render(shower, tiles) {
      room.updateTiles(tiles, shower.tileLayout);
      room.setNiche(shower.showNiche);
      updatePlumbing?.(shower);
      assembly.update({ ...shower, showGuides: !tilesOnly && selected === 'shower' && shower.showGuides });
      viewer.requestRender();
    }

    function refresh() {
      render(showerOptions, tileOptions);
    }

    for (const [key, view] of Object.entries(views)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'button';
      button.textContent = view.label;
      button.addEventListener('click', () => selectView(key));
      buttons.set(key, button);
      viewButtons.append(button);
    }

    function selectView(key) {
      selected = key;
      room.setCeilingVisible(key === 'entry' || key === 'shower');
      for (const [id, button] of buttons) button.setAttribute('aria-pressed', id === key);
      viewer.setView(views[key]);
      refresh();
    }

    if (tilesOnly) {
      const sync = mountTileControls(panel, (area, key) => {
        tileOptions[area] = key;
        refresh();
      }, (layout) => {
        showerOptions.tileLayout = layout;
        refresh();
      });
      sync(tileOptions, showerOptions.tileLayout);
    } else {
      const roomPanel = document.createElement('div');
      const detailPanel = document.createElement('div');
      roomPanel.innerHTML = `
        <section class="panel-section">
          <h2>卫生间定位</h2>
          <dl class="stat-grid">
            <div><dt>铺贴图内尺寸</dt><dd>${bath.width} × ${bath.length} mm</dd></div>
            <div><dt>实砌淋浴区</dt><dd>${bath.wetLength} × ${bath.windowZ} mm</dd></div>
            <div><dt>C 墙门洞</dt><dd>${bath.door.width} mm</dd></div>
            <div><dt>B 墙窗洞</dt><dd>${bath.window.width} mm</dd></div>
          </dl>
          <p class="bathroom-note">从 C 墙门口进入，左侧为 D 墙包管与马桶位，右侧为 B 墙窗与台盆位，尽头为 A 墙。</p>
          <p class="bathroom-note">商家铺贴图用于参考分砖。湿区和 D 墙按实砌 ${WALL_W} mm，干湿分界以包管阳角为准。</p>
          <p class="bathroom-note">窗台和门洞标高、壁龛、下沉 ${bath.wetDrop} mm、洁具外形均为示意。</p>
          <div class="tile-nav"><a class="tile-link" href="#shower">淋浴区详情</a><a class="tile-link" href="#tiles">瓷砖专栏</a></div>
        </section>`;
      panel.replaceChildren(roomPanel, detailPanel);
      mountPlumbingControls(roomPanel, refresh);
      const sync = mountControls(detailPanel, (key, value) => {
        showerOptions[key] = value;
        refresh();
        sync(showerOptions);
      });
      sync(showerOptions);
    }

    selectView(tilesOnly ? 'top' : 'overview');

    function snapshot() {
      return { shower: { ...showerOptions }, tiles: { ...tileOptions } };
    }

    function capture({ shower, tiles }) {
      render(shower, tiles);
      const sections = Object.entries(tileAreas).map(([area, name]) => `${name}：${tileProducts[tiles[area]].code}`);
      const lines = tilesOnly
        ? [...sections, `D 墙 ${TILE_LAYOUTS[shower.tileLayout].segments} mm · 墙砖 600 × 1200 · 地砖 600 × 600 mm`]
        : [...describeOptions(shower), ...sections];
      return { image: viewer.capture(), lines };
    }

    return {
      getOptions: snapshot,
      captureComparison(reference) {
        const current = snapshot();
        try {
          return [capture(reference), capture(current)];
        } finally {
          refresh();
        }
      },
      dispose: viewer.dispose,
    };
  } catch (error) {
    viewer.dispose();
    throw error;
  }
}

export const mount = (context) => mountRoom(context, false);
export const mountTiles = (context) => mountRoom(context, true);
