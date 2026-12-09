import { BufferGeometry, Group, LineBasicMaterial, LineSegments, Vector3 } from 'three';
import { createViewer, mm, placeLabel } from '../../shared/viewer.js';
import { doorOptions, doorWall, material, styles } from './config.js';
import { buildDoorWall, loadOakSample } from './model.js';
import './styles.css';

function makeGuides(scene, viewport, measures) {
  const geometry = new BufferGeometry();
  const group = new Group();
  const points = [];
  const labels = measures.map(({ text, start, end }) => {
    const [x0, y0] = start;
    const [x1, y1] = end;
    const z = 0.37;
    const horizontal = y0 === y1;
    const tickX = horizontal ? 0 : 13;
    const tickY = horizontal ? 13 : 0;
    points.push(
      new Vector3(mm(x0), mm(y0), z), new Vector3(mm(x1), mm(y1), z),
      new Vector3(mm(x0 - tickX), mm(y0 - tickY), z), new Vector3(mm(x0 + tickX), mm(y0 + tickY), z),
      new Vector3(mm(x1 - tickX), mm(y1 - tickY), z), new Vector3(mm(x1 + tickX), mm(y1 + tickY), z),
    );
    const label = document.createElement('span');
    label.className = 'hud-label hud-offset';
    label.textContent = text;
    label.hidden = true;
    viewport.append(label);
    return { label, anchor: new Vector3(mm((x0 + x1) / 2), mm((y0 + y1) / 2 + (horizontal ? 33 : 0)), z) };
  });
  geometry.setFromPoints(points);
  group.add(new LineSegments(geometry, new LineBasicMaterial({ color: 0xffc47e, depthTest: false })));
  scene.add(group);

  return {
    update(visible, camera) {
      group.visible = visible;
      for (const { label, anchor } of labels) {
        if (visible) placeLabel(label, anchor.clone(), camera, viewport);
        else label.hidden = true;
      }
    },
  };
}

function mount({ viewport, panel, viewButtons }, image) {
  const d = doorWall;
  const state = doorOptions;
  const displayHeight = d.height;
  const openingLabel = '左铰链内开';
  const center = mm(d.width / 2);
  const views = {
    front: { label: '正立面', position: [center, 1.31, 4.4], target: [center, 1.31, 0], span: 3.1 },
    angle: { label: '过道斜视', position: [3.5, 1.78, 3.8], target: [center, 1.23, 0], span: 3.1 },
    top: { label: '俯视开合', position: [center, 5.3, 0.18], target: [center, 0, 0.175], span: 3.15 },
  };
  const right = d.leftReturn + d.openingWidth;
  const rightWidth = d.width - right;
  const measures = [
    { text: `总宽 ${d.width} mm`, start: [0, -115], end: [d.width, -115] },
    { text: `立面高 ${displayHeight} mm`, start: [d.width + 190, 0], end: [d.width + 190, displayHeight] },
    { text: `门洞 ${d.openingWidth} mm`, start: [d.leftReturn, d.openingHeight + 74], end: [right, d.openingHeight + 74] },
    { text: `洞高 ${d.openingHeight} mm`, start: [right + 110, 0], end: [right + 110, d.openingHeight] },
  ];
  let viewId = 'front';
  let dimensions = false;
  const viewer = createViewer(viewport, {
    orthographic: true,
    maxDistance: 9,
    onFrame(camera) { guides?.update(dimensions && viewId !== 'top', camera); },
  });
  let guides;
  try {
    const model = buildDoorWall(viewer.scene, image, { dimensions: d });
    guides = makeGuides(viewer.scene, viewport, measures);
    const buttons = new Map();
    for (const [id, view] of Object.entries(views)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'button';
      button.textContent = view.label;
      button.addEventListener('click', () => selectView(id));
      viewButtons.append(button);
      buttons.set(id, button);
    }

    panel.innerHTML = `
      <section class="panel-section">
        <div class="section-heading"><h2>门墙做法</h2><span>${material.label} ${material.code}</span></div>
        <div class="choices">${Object.entries(styles).map(([id, label]) => `
          <button class="choice" type="button" data-style="${id}" aria-pressed="false">${label}</button>`).join('')}</div>
        <div class="section-heading"><label for="door-angle">${openingLabel}</label><output for="door-angle"></output></div>
        <input id="door-angle" type="range" min="0" max="90" step="1">
        <div class="choices">
          <button class="button" type="button" data-angle="0">关闭</button>
          <button class="button" type="button" data-angle="90">打开至 90°</button>
        </div>
        <label class="guides-toggle"><input type="checkbox" data-door-dimensions> 显示立面尺寸</label>
      </section>

      <section class="panel-section">
        <h2>毛坯尺寸</h2>
        <dl class="stat-grid">
          <div><dt>墙面宽 × 高</dt><dd>${d.width} × ${d.height} mm</dd></div>
          <div><dt>门洞宽 × 高</dt><dd>${d.openingWidth} × ${d.openingHeight} mm</dd></div>
          <div><dt>左侧墙垛</dt><dd>${d.leftReturn} mm</dd></div>
          <div><dt>右墙建模宽度</dt><dd>${rightWidth} mm</dd></div>
          <div><dt>毛坯墙厚</dt><dd>${d.masonry} mm</dd></div>
          <div><dt>门扇目标厚度</dt><dd>${d.leafMin}–${d.leafMax} mm</dd></div>
        </dl>
        <p class="door-note">PDF 右墙记为 ${d.reportedRight} mm。按总宽、左垛和门洞闭合后为 ${rightWidth} mm，差 ${d.reportedRight - rightWidth} mm待复尺。</p>
      </section>
      <section class="panel-section">
        <h2>立面与现场定位</h2>
        <p class="door-note">骨骼线顶横缝齐 ${d.openingHeight} mm 门头。左侧为阴角，右墙预留 86 开关位，竖缝避开开关。</p>
        <p class="door-note">护墙板加基层凸出目标 ≤${d.maxBuildout} mm。吊顶、下横缝、开关精确位置及门缝为示意。</p>
      </section>`;

    const slider = panel.querySelector('#door-angle');
    const output = panel.querySelector('output[for="door-angle"]');
    const styleButtons = panel.querySelectorAll('[data-style]');
    function render(next) {
      model.update({ ...next, topView: viewId === 'top' });
      viewer.requestRender();
    }

    function sync() {
      render(state);
      slider.value = state.angle;
      output.value = `${state.angle}°`;
      for (const button of styleButtons) button.setAttribute('aria-pressed', button.dataset.style === state.style);
    }

    function selectView(id) {
      viewId = id;
      for (const [key, button] of buttons) button.setAttribute('aria-pressed', key === id);
      viewer.setView(views[id]);
      sync();
    }

    slider.addEventListener('input', () => { state.angle = slider.valueAsNumber; sync(); });
    for (const button of styleButtons) button.addEventListener('click', () => { state.style = button.dataset.style; sync(); });
    for (const button of panel.querySelectorAll('[data-angle]')) {
      button.addEventListener('click', () => { state.angle = Number(button.dataset.angle); sync(); });
    }
    panel.querySelector('[data-door-dimensions]').addEventListener('change', (event) => {
      dimensions = event.target.checked;
      viewer.requestRender();
    });
    selectView('front');

    function capture(option) {
      render(option);
      return {
        image: viewer.capture(),
        lines: [
          `${styles[option.style]} · ${material.label} ${material.code} · ${openingLabel} ${option.angle}°`,
          `墙面 ${d.width} × ${displayHeight} mm · 门洞 ${d.openingWidth} × ${d.openingHeight} mm`,
          `左垛 ${d.leftReturn} mm · 右墙按 ${rightWidth} mm 建模 · 门扇预览厚度 ${d.leafThickness} mm`,
        ],
      };
    }

    return {
      getOptions: () => ({ ...state }),
      captureComparison(reference) {
        try {
          return [capture(reference), capture(state)];
        } finally {
          render(state);
        }
      },
      dispose: viewer.dispose,
    };
  } catch (error) {
    viewer.dispose();
    throw error;
  }
}

export async function loadDoorScene() {
  const sample = await loadOakSample();
  return { mount: (context) => mount(context, sample) };
}
