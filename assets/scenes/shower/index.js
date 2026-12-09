import { createViewer } from '../../shared/viewer.js';
import { VIEWS } from './config.js';
import { showerOptions } from './options.js';
import { addLighting, buildBathroomRoom, setWallLayout } from './model.js';
import { addShowerAssembly } from './assembly.js';
import { describeOptions, mountControls } from './controls.js';
import { addPlumbing } from '../bathroom/plumbing.js';
import { mountPlumbingControls } from '../bathroom/plumbing-controls.js';
import { getTileMaterial, tileOptions } from '../tiles/config.js';

export function mount({ viewport, panel, viewButtons }) {
  const options = showerOptions;

  const viewTabs = Object.values(VIEWS).map((view) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button';
    button.textContent = view.label;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => applyView(view, button));
    viewButtons.append(button);
    return button;
  });
  const elevation = document.createElement('a');
  elevation.className = 'button download-link';
  elevation.href = '#shower-layout';
  elevation.textContent = '现场定位图';
  viewButtons.append(elevation);

  const viewer = createViewer(viewport, {
    orthographic: true,
    onFrame: (camera) => assembly.drawLabels(camera),
    onOrbit: () => viewTabs.forEach((button) => button.setAttribute('aria-pressed', 'false')),
  });
  const { scene } = viewer;
  const assembly = addShowerAssembly(scene, viewport);
  const updatePlumbing = addPlumbing(scene, { showerOnly: true });
  let room;
  let renderedLayout;

  function renderOptions(next) {
    if (next.tileLayout !== renderedLayout) setWallLayout(room.wall, next.tileLayout, getTileMaterial(tileOptions.wetWall));
    renderedLayout = next.tileLayout;
    room.setNiche(next.showNiche);
    assembly.update(next);
    updatePlumbing(next);
    viewer.requestRender();
  }

  function applyView(view, activeButton) {
    viewTabs.forEach((button) => button.setAttribute('aria-pressed', button === activeButton));
    room.setCeilingVisible(view !== VIEWS.top);
    assembly.setEquipmentVisible(view !== VIEWS.top);
    viewer.setView(view);
  }

  try {
    addLighting(scene);
    room = buildBathroomRoom(scene, { dry: getTileMaterial(tileOptions.dry), wetFloor: getTileMaterial(tileOptions.wetFloor) });
    const syncControls = mountControls(panel, (key, value) => {
      options[key] = value;
      renderOptions(options);
      syncControls(options);
    });

    mountPlumbingControls(panel, () => renderOptions(options), { showerOnly: true });
    renderOptions(options);
    syncControls(options);
    applyView(VIEWS.front, viewTabs[0]);
  } catch (error) {
    viewer.dispose();
    throw error;
  }

  return {
    getOptions: () => ({ ...options }),
    captureComparison(reference) {
      // 两个方案沿用当前视角和当前标尺开关，只有方案参数发生变化。
      let a;
      try {
        renderOptions({ ...reference, showGuides: options.showGuides });
        a = viewer.capture();
      } finally {
        renderOptions(options);
      }
      return [
        { image: a, lines: describeOptions(reference) },
        { image: viewer.capture(), lines: describeOptions(options) },
      ];
    },
    dispose: viewer.dispose,
  };
}
