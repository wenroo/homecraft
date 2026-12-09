import { createViewer, mm } from '../../shared/viewer.js';
import { doorFinish, entryDoor as d, entryOptions as state } from './config.js';
import { buildSecurityEntry, loadEntrySamples } from './model.js';
import './styles.css';

const center = mm(d.width / 2);
const views = {
  inside: { label: '室内正立面', position: [center, 1.29, 4.3], target: [center, 1.29, 0], span: 3.16 },
  outside: { label: '公共侧正立面', position: [center, 1.24, -4.3], target: [center, 1.24, -0.24], span: 3.10 },
  angle: { label: '斜视开合', position: [-2.45, 1.6, -3.7], target: [center, 1.08, -0.25], span: 3.08 },
};

function mount({ viewport, panel, viewButtons }, samples) {
  const viewer = createViewer(viewport, { orthographic: true, maxDistance: 9 });
  try {
    const model = buildSecurityEntry(viewer.scene, samples);
    const viewSize = document.createElement('span');
    viewSize.className = 'entry-view-size';
    viewport.append(viewSize);
    const buttons = new Map();
    for (const [id, view] of Object.entries(views)) {
      const button = document.createElement('button');
      button.className = 'button';
      button.type = 'button';
      button.textContent = view.label;
      button.addEventListener('click', () => selectView(id));
      viewButtons.append(button);
      buttons.set(id, button);
    }

    panel.innerHTML = `
      <section class="panel-section">
        <h2>入户防盗门</h2>
        <dl class="stat-grid">
          <div><dt>公共侧门框 / 高门头</dt><dd>${d.outsideHeight} mm</dd></div>
          <div><dt>室内侧门框</dt><dd>约 ${d.insideHeight} mm</dd></div>
          <div><dt>图纸门洞宽</dt><dd>${d.openingWidth} mm</dd></div>
          <div><dt>室内到顶木饰面</dt><dd>${d.ceiling} mm</dd></div>
        </dl>
        <p class="entry-note">参考图的深灰竖纹门面、外露深色门框和高门头。高门头固定在门洞上方，室内两侧及门头上方为高庭橡木墙板。</p>
      </section>
      <section class="panel-section">
        <div class="section-heading"><label for="entry-angle">按实景示意右铰外开</label><output for="entry-angle"></output></div>
        <input id="entry-angle" type="range" min="0" max="90" step="1">
        <div class="choices">
          <button class="button" type="button" data-entry-angle="0">关闭</button>
          <button class="button" type="button" data-entry-angle="90">打开至 90°</button>
        </div>
        <p class="entry-note">门头两侧高度差约 ${d.outsideHeight - d.insideHeight} mm。门框厚度、锁具和过门石位置用于三维预览。</p>
      </section>`;

    const slider = panel.querySelector('#entry-angle');
    const output = panel.querySelector('output[for="entry-angle"]');
    function sync() {
      slider.value = state.angle;
      output.value = `${state.angle}°`;
      model.update(state);
      viewer.requestRender();
    }

    function selectView(id) {
      for (const [key, button] of buttons) button.setAttribute('aria-pressed', key === id);
      viewSize.textContent = id === 'inside' ? `室内侧 · 约 ${d.insideHeight} mm` : `公共侧 · ${d.outsideHeight} mm`;
      viewer.setView(views[id]);
      sync();
    }

    slider.addEventListener('input', () => { state.angle = slider.valueAsNumber; sync(); });
    for (const button of panel.querySelectorAll('[data-entry-angle]')) {
      button.addEventListener('click', () => { state.angle = Number(button.dataset.entryAngle); sync(); });
    }
    selectView('inside');

    function capture(option) {
      model.update(option);
      return {
        image: viewer.capture(),
        lines: [
          `高门头防盗门 · ${doorFinish.label} · 开合 ${option.angle}°`,
          `公共侧 ${d.outsideHeight} mm · 室内侧约 ${d.insideHeight} mm · 门洞宽 ${d.openingWidth} mm`,
          `室内墙板到顶 ${d.ceiling} mm`,
        ],
      };
    }

    return {
      getOptions: () => ({ ...state }),
      captureComparison(reference) {
        try {
          return [capture(reference), capture(state)];
        } finally {
          sync();
        }
      },
      dispose: viewer.dispose,
    };
  } catch (error) {
    viewer.dispose();
    throw error;
  }
}

export async function loadEntryScene() {
  const samples = await loadEntrySamples();
  return { mount: (context) => mount(context, samples) };
}
