import {
  COLORS, DEFAULT_OPTIONS, DRAIN, SHOWER_NICHE, SHOWER_SPECS, TILE_LAYOUTS, WALL_CENTER, WALL_W, drainPosition, measure,
} from './config.js';

const cxPresets = [
  [DEFAULT_OPTIONS.cx, '现状不改管'],
  [WALL_CENTER, '改管居中'],
];

const statCards = [
  ['offset', '水口中心偏移'],
  ['dVal', '热水口距左阳角 D'],
  ['leftGap', '置物架左端净距'],
  ['rightGap', '置物架右端净距'],
];

function getWarnings({ dVal, minD, leftGap, rightGap }) {
  const warnings = [];
  if (minD && dVal < minD) warnings.push(`热水口距左阳角低于厂家要求的 ${minD} mm`);
  if (leftGap < 0) warnings.push(`置物架左端超出阳角 ${-leftGap} mm`);
  if (rightGap < 0) warnings.push(`置物架右端进入转角墙 ${-rightGap} mm`);
  else if (rightGap < 50) warnings.push(`置物架离右侧转角墙仅 ${rightGap} mm`);
  return warnings;
}

function formatOffset(offset) {
  if (offset === 0) return '居中';
  return `${offset > 0 ? '右偏' : '左偏'} ${Math.abs(offset)} mm`;
}

export function describeOptions(options) {
  const { model, cx, cy, tileLayout, showerColor } = options;
  const metrics = measure(options);
  const { dVal, leftGap, rightGap } = metrics;
  const { x, z } = drainPosition(options);
  return [
    `${SHOWER_SPECS[model].label} ${model} mm · ${COLORS[showerColor]} · D 墙${TILE_LAYOUTS[tileLayout].label}`,
    `水口中心距左阳角 ${cx} mm · 距完成地面 ${cy} mm`,
    `热水口 D 值 ${dVal} mm · 左净距 ${leftGap} mm · 右净距 ${rightGap} mm`,
    `地漏中心距左阳角 ${x} mm、距 D 墙 ${z} mm（示意）`,
    options.showNiche ? `有壁龛 · 按净深 ${SHOWER_NICHE.depth} mm 示意` : '无壁龛',
    ...getWarnings(metrics),
  ];
}

function choices(key, entries) {
  return `<div class="choices">${entries.map(([value, label, detail]) => `
    <button class="choice" type="button" data-key="${key}" data-value="${value}" aria-pressed="false">
      <span>${label}</span>${detail ? `<small>${detail}</small>` : ''}
    </button>`).join('')}</div>`;
}

export function mountControls(panel, onChange) {
  panel.innerHTML = `
    <section class="panel-section">
      <div class="section-heading"><h2>尺寸核对</h2><span>D 墙净宽 ${WALL_W} mm</span></div>
      <dl class="stat-grid">${statCards.map(([key, label]) => `
        <div><dt>${label}</dt><dd data-stat="${key}"></dd></div>`).join('')}</dl>
      <ul class="alerts" aria-live="polite"></ul>
    </section>
    <section class="panel-section">
      <h2>花洒款式</h2>
      ${choices('model', Object.entries(SHOWER_SPECS).sort(([a], [b]) => Number(b === DEFAULT_OPTIONS.model) - Number(a === DEFAULT_OPTIONS.model)).map(([model, spec]) =>
        [model, `${spec.width} mm ${spec.label}`, spec.barWidth
          ? `顶喷 Ø${spec.headDiameter} · 扁杆 ${spec.barWidth} mm`
          : `左 ${spec.leftReach} / 右 ${spec.rightReach} mm`]))}
    </section>
    <section class="panel-section">
      <h2>地漏与壁龛</h2>
      <p class="guide-key">顶喷下方 · ${DRAIN.width} mm 方形地漏 · 回字形切砖示意</p>
      <output class="guide-key" data-drain-position></output>
      <label class="guides-toggle">
        <input type="checkbox" id="toggle-niche"> 预览左侧壁龛
      </label>
      <p class="guide-key">暂按完成面净深 ${SHOWER_NICHE.depth} mm，洞口宽 ${SHOWER_NICHE.width} mm 示意。</p>
    </section>
    <section class="panel-section">
      <div class="section-heading"><label for="slider-cx">水口中心距左阳角</label><output for="slider-cx"></output></div>
      ${choices('cx', cxPresets.map(([value, label]) => [value, label, `${value} mm`]))}
      <input id="slider-cx" type="range" min="360" max="480" step="5">
      <div class="section-heading range-labels"><span>360 mm</span><span>480 mm</span></div>
      <div class="section-heading"><label for="slider-cy">水口距完成地面</label><output for="slider-cy"></output></div>
      <input id="slider-cy" type="range" min="950" max="1150" step="10">
    </section>
    <section class="panel-section">
      <h2>D 墙瓷砖排版</h2>
      ${choices('tileLayout', Object.entries(TILE_LAYOUTS).map(([value, tile]) => [value, tile.label, tile.segments]))}
      <h2>花洒颜色</h2>
      ${choices('showerColor', Object.entries(COLORS))}
      <label class="guides-toggle">
        <input id="toggle-guides" type="checkbox"> 显示辅助线和净距标注
      </label>
      <p class="guide-key"><span class="line wall-line"></span>墙面中心 <span class="line pipe-line"></span>水口中心</p>
    </section>`;

  const buttons = [...panel.querySelectorAll('[data-key]')];
  const sliders = ['cx', 'cy'].map((key) => ({
    key,
    input: panel.querySelector(`#slider-${key}`),
    output: panel.querySelector(`output[for="slider-${key}"]`),
  }));
  const toggle = panel.querySelector('#toggle-guides');
  const nicheToggle = panel.querySelector('#toggle-niche');
  const drain = panel.querySelector('[data-drain-position]');
  const alerts = panel.querySelector('.alerts');
  const stats = Object.fromEntries(statCards.map(([key]) => [key, panel.querySelector(`[data-stat="${key}"]`)]));

  buttons.forEach((button) => button.addEventListener('click', () => {
    const { key, value } = button.dataset;
    onChange(key, key === 'cx' ? Number(value) : value);
  }));
  sliders.forEach(({ key, input }) => input.addEventListener('input', () => onChange(key, input.valueAsNumber)));
  toggle.addEventListener('change', () => onChange('showGuides', toggle.checked));
  nicheToggle.addEventListener('change', () => onChange('showNiche', nicheToggle.checked));

  return (options) => {
    const metrics = measure(options);
    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', String(options[button.dataset.key]) === button.dataset.value);
    });
    sliders.forEach(({ key, input, output }) => {
      input.value = options[key];
      output.value = `${options[key]} mm`;
    });
    toggle.checked = options.showGuides;
    nicheToggle.checked = options.showNiche;
    const position = drainPosition(options);
    drain.value = `中心距左阳角 ${position.x} mm，距 D 墙 ${position.z} mm（示意）`;
    statCards.forEach(([key]) => {
      stats[key].textContent = key === 'offset' ? formatOffset(metrics.offset) : `${metrics[key]} mm`;
    });
    stats.dVal.classList.toggle('warning', metrics.dVal < metrics.minD);
    stats.leftGap.classList.toggle('warning', metrics.leftGap < 40);
    stats.rightGap.classList.toggle('warning', metrics.rightGap < 50);
    const warnings = getWarnings(metrics);
    const messages = warnings.length ? warnings : [
      metrics.minD ? '当前净距和 D 值符合已录入的条件。' : '当前置物架两侧有余量，水口定位按该款完整安装图复核。',
    ];
    alerts.classList.toggle('warning', warnings.length > 0);
    if (alerts.textContent !== messages.join('')) {
      alerts.replaceChildren(...messages.map((message) => {
        const item = document.createElement('li');
        item.textContent = message;
        return item;
      }));
    }
  };
}
