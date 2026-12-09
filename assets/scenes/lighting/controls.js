import { estimateIlluminance } from './illuminance.js';
import { ceilingLevels, lightingSelection, lightGroups, lightProducts, skyChannels, skyMoods, skyPositions, skyProjection, stripModel } from './plan.js';

const { spot, down, sky, rail, flood, grille } = lightProducts;

export const lightingViews = {
  'lighting-sky': {
    label: '玄关青空灯对比', position: [7.44, 1.55, 4.10], target: [8.04, 2.35, 5.51], fov: 82, maxPolarAngle: 2.5,
  },
  'lighting-living': {
    label: '客厅悬浮顶', position: [4.35, 1.6, 9.3], target: [5.7, 2.57, 7.35], fov: 76, maxPolarAngle: 2.5,
  },
  'lighting-join': {
    label: '悬浮顶与餐厅梁收口', position: [5.3, 1.52, 6.83], target: [5.43, 2.52, 4.12], fov: 78, maxPolarAngle: 2.5,
  },
  'lighting-hall': {
    label: '走道与玄关', position: [3.58, 1.56, 4.88], target: [7.72, 2.38, 4.81], fov: 70, maxPolarAngle: 2.5,
  },
  'lighting-bath-cove': {
    label: '卫生间门口藏灯槽', position: [3.27, 1.52, 6.18], target: [2.53, 2.50, 4.58], fov: 72, maxPolarAngle: 2.5,
  },
};

function skyComparison(ceilingPage) {
  const choices = Object.entries(skyPositions).map(([id, { label }]) =>
    `<option value="${id}" ${lightingSelection.skyPosition === id ? 'selected' : ''}>${label}</option>`).join('');
  const moods = Object.entries(skyMoods).map(([id, { label }]) =>
    `<option value="${id}" ${lightingSelection.skyMood === id ? 'selected' : ''}>${label}</option>`).join('');
  return `
    <section class="panel-section">
      <h2>青空灯</h2>
      ${skyChannels.map(({ id, label }) => `<label class="guides-toggle"><input type="checkbox" data-light-id="${id}"> ${label}</label>`).join('')}
      <label class="tile-select">玄关灯位 <select data-sky-position>${choices}</select></label>
      <label class="tile-select">青空灯色调 <select data-sky-mood>${moods}</select></label>
      ${ceilingPage ? `
      <button type="button" class="button" data-sky-only>只开青空灯</button>
      <output class="home-region-note" data-sky-readout></output>
      <p class="home-region-note">晴天与暖阳参照两张实装照。墙面上沿较亮，两侧和下方逐渐过渡，蓝天在灯口和附近墙顶形成冷色漫射。</p>
      <a class="tile-link" href="https://page.yeelight.com/skylight.html" target="_blank" rel="noreferrer">易来青空灯光学原理</a>
      <a class="tile-link" href="https://sdj.alighting.com/Product/show/6655.html" target="_blank" rel="noreferrer">易来 190 mm 系列资料</a>`
      : '<a class="tile-link" href="#ceiling">吊顶与青空灯对比</a>'}
    </section>`;
}

export function syncSkyReadout(panel, position) {
  const output = panel.querySelector('[data-sky-readout]');
  if (!output) return;
  const { centerToWall, edgeToWall, upperHeight } = skyProjection(position);
  output.value = `灯中心距南侧实墙 ${centerToWall} mm，框边距墙 ${edgeToWall} mm。主光带上缘过渡约在离地 ${Math.round(upperHeight)} mm 处，实际照度需配光数据或现场实测。`;
}

function lightSwitchPanel(expanded) {
  return `
    <section class="panel-section">
      <h2>独立灯光开关</h2>
      <div class="tile-nav">
        <button type="button" class="button" data-light-all="on">全部打开</button>
        <button type="button" class="button" data-light-all="off">全部关闭</button>
      </div>
      <label class="guides-toggle"><input type="checkbox" data-preview-daylight> 室外日光</label>
      ${lightGroups.map(({ name, fixtures }) => `
        <details class="lighting-switches" ${expanded ? 'open' : ''}>
          <summary>${name}</summary>
          ${fixtures.map(({ id, label }) => `<label class="guides-toggle"><input type="checkbox" data-light-id="${id}"> ${label}</label>`).join('')}
        </details>`).join('')}
      <label class="tile-select">灯带预览亮度 <input data-strip-setting="stripLevel" type="range" min="0" max="100" step="1"><output data-strip-value="stripLevel"></output></label>
      <label class="tile-select">灯带预览色温 <input data-strip-setting="stripKelvin" type="range" min="${stripModel.minKelvin}" max="${stripModel.maxKelvin}" step="100"><output data-strip-value="stripKelvin"></output></label>
    </section>`;
}

export function mountLightSwitches(panel, enableLighting, redraw) {
  const switches = [...panel.querySelectorAll('[data-light-id]')];
  const sliders = [...panel.querySelectorAll('[data-strip-setting]')];
  const daylight = panel.querySelector('[data-preview-daylight]');

  function sync() {
    for (const input of switches) input.checked = lightingSelection.active.has(input.dataset.lightId);
    daylight.checked = lightingSelection.daylight;
    for (const input of sliders) {
      const key = input.dataset.stripSetting;
      input.value = lightingSelection[key];
      panel.querySelector(`[data-strip-value="${key}"]`).value = `${input.value}${key === 'stripLevel' ? '%' : ' K'}`;
    }
  }

  for (const input of switches) input.addEventListener('change', () => {
    if (input.checked) {
      lightingSelection.active.add(input.dataset.lightId);
      enableLighting();
    } else {
      lightingSelection.active.delete(input.dataset.lightId);
    }
    redraw();
  });
  for (const button of panel.querySelectorAll('[data-light-all]')) button.addEventListener('click', () => {
    lightingSelection.active.clear();
    if (button.dataset.lightAll === 'on') {
      for (const input of switches) lightingSelection.active.add(input.dataset.lightId);
      enableLighting();
    }
    sync();
    redraw();
  });
  for (const input of sliders) input.addEventListener('input', () => {
    lightingSelection[input.dataset.stripSetting] = input.valueAsNumber;
    sync();
    redraw();
  });
  daylight.addEventListener('change', () => {
    lightingSelection.daylight = daylight.checked;
    redraw();
  });
  panel.querySelector('[data-sky-mood]').addEventListener('change', ({ target }) => {
    lightingSelection.skyMood = target.value;
    redraw();
  });
  panel.querySelector('[data-sky-only]')?.addEventListener('click', () => {
    lightingSelection.active = new Set(skyChannels.map(({ id }) => id));
    lightingSelection.daylight = false;
    enableLighting();
    sync();
    redraw();
  });
  sync();
}

export function syncIlluminance(panel, master) {
  for (const { id, low, high } of estimateIlluminance(master)) {
    const output = panel.querySelector(`[data-illuminance="${id}"]`);
    if (output) output.value = `${Math.round(low)}–${Math.round(high)} lx`;
  }
}

export function lightingPanel(lightingPage, ceilingPage) {
  return `
    <section class="panel-section">
      <h2>吊顶与灯光</h2>
      <label class="guides-toggle"><input type="checkbox" data-layer="showLighting" checked> 显示灯位与吊顶造型</label>
      <label class="guides-toggle"><input type="checkbox" data-layer="lightsOn" ${lightingSelection.master ? 'checked' : ''}> 点亮灯具</label>
      ${lightingPage ? '<a class="tile-link" href="#home">返回户型总览</a>' : '<a class="tile-link" href="#lighting">查看吊顶与灯光分栏</a>'}
    </section>
    ${skyComparison(ceilingPage)}
    ${lightSwitchPanel(lightingPage)}
    ${lightingPage ? `<section class="panel-section">
      <h2>当前组合 · 照度预估</h2>
      <dl class="stat-grid">
        ${estimateIlluminance().map(({ id, name, area, plane }) => `<div>
          <dt>${name} · ${area.toFixed(2)} m²<small> · ${plane}</small></dt>
          <dd><output data-illuminance="${id}"></output></dd>
        </div>`).join('')}
      </dl>
      <p class="home-region-note">流明法估算维持平均照度，按当前灯具开关和灯带亮度计算，日光单独预览。筒射灯及轨道灯按当前型号参考流明，灯带 700 lm/m 待核实。</p>
    </section>` : ''}
    ${ceilingPage ? `<section class="panel-section">
      <h2>悬浮顶收口</h2>
      <p class="home-region-note">客厅顶板延伸至走廊尽头。左右灯带各自直线到墙，阳台侧留横向反光槽，靠餐厅梁和墙的转角以顶板封闭收口。</p>
      <p class="home-region-note">卫生间门口做满吊顶，只沿卫生间墙保留约 150 mm 的反光槽，灯带藏在顶板挡边后。</p>
    </section>` : ''}
    ${lightingPage && !ceilingPage ? `
    <section class="panel-section">
      <h2>定位与款式</h2>
      <p class="home-region-note"><strong>客厅</strong> 3 盏 ${spot.model} 射灯，中心距 375 mm。悬浮顶 U 形反光槽沿左右和阳台侧三边铺设，左右贯通至走廊尽头，餐厅梁侧收口包住水管。</p>
      <p class="home-region-note"><strong>客厅右侧</strong> E20 ${rail.length} mm 隐藏轨道，距东墙 650 mm，北、南各一条 ${flood.model} 泛光灯，中间一条 ${grille.model} 六头格栅灯。</p>
      <p class="home-region-note"><strong>餐厅</strong> 3 盏 ${down.model} 筒灯，中心距 425 mm，和客厅灯组南北同轴。玻璃侧灯带 1970 mm，距玻璃墙 335 mm。</p>
      <p class="home-region-note"><strong>走道</strong> 2 盏 ${spot.model} 射灯，中心距 475 mm，与卫门口北侧筒灯东西同轴。卫门口增设两盏餐厅同款 ${down.model}，沿原预留位置竖排，中心距 450 mm。筒射灯开孔均为 Φ${spot.hole} mm。</p>
      <p class="home-region-note"><strong>主卧</strong> 西墙单眼皮灯带沿墙绘制，离原顶约 90 mm。左侧床头以出线点示意，距西墙 275 mm、南墙 425 mm。</p>
      <p class="home-region-note"><strong>玄关</strong> ${sky.model} 青空灯，灯体 ${sky.width} × ${sky.depth} × ${sky.height} mm。原顶 2800 mm、洞口梁高 195 mm，玄关和卫生间门口吊顶完成面按 ${ceilingLevels.entry} mm，预览留空 ${sky.clearance} mm。</p>
      <p class="home-region-note">俯视中橙点是射灯，青点是筒灯，紫色十字是预留线，蓝框是青空灯。未标明的完成面暂按客厅 ${ceilingLevels.living} mm、餐厅 ${ceilingLevels.dining} mm、走道 ${ceilingLevels.hall} mm。点亮用于查看光束与色调。</p>
    </section>
    <section class="panel-section">
      <h2>易来款式参考</h2>
      <p class="home-region-note">报价单中的 ${spot.model} 是 ${spot.angle}° 射灯，${down.model} 是 ${down.angle}° 筒灯。射灯外观参考报价图和 D 系列同类款。</p>
      <p class="home-region-note">公开资料每盏：${down.model} ${down.lumens} lm，E20 泛光 ${flood.lumens} lm，六头格栅 ${grille.lumens} lm。射灯 ${spot.model} 暂借同系列 24° 款的 ${spot.lumens} lm 估光。</p>
      <p class="home-region-note">普瑞 96 灯珠的成品光通量待铭牌，暂用 ${stripModel.lumensPerMeter} lm/m 作参考，隐藏灯带按间接反射预览。</p>
      <p class="home-region-note">新报价为 ${spot.quotedQuantity} 盏射灯、${down.quotedQuantity} 盏筒灯。5 盏筒灯用于餐厅 3 盏和卫生间门口 2 盏。客厅与走道合计仍需 5 盏射灯，较新报价多 2 盏。</p>
      <div class="tile-nav">
        <a class="tile-link" href="https://en.yeelight.com/d-series-spotlight-downlight/" target="_blank" rel="noreferrer">D 系列筒射灯</a>
        <a class="tile-link" href="https://cn.yeelight.com/zh_CN/pro-detail?id=49" target="_blank" rel="noreferrer">E20 磁吸格栅</a>
        <a class="tile-link" href="https://page.yeelight.com/skylight.html" target="_blank" rel="noreferrer">青空灯</a>
      </div>
    </section>` : ''}`;
}
