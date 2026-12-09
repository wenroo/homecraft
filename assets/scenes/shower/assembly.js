import { Group, Vector3 } from 'three';
import { disposeTree, mm, placeLabel } from '../../shared/viewer.js';
import { SHOWER_SPECS, WALL_CENTER, WALL_W, measure } from './config.js';
import { buildGuides, buildShower } from './model.js';
import { buildDrain } from './details.js';

export function addShowerAssembly(parent, viewport, baseY = 0) {
  const assembly = new Group();
  assembly.position.y = baseY;
  parent.add(assembly);
  const labels = ['left', 'right', 'offset'].map((name) => {
    const label = document.createElement('span');
    label.className = `hud-label hud-${name}`;
    label.hidden = true;
    label.setAttribute('aria-hidden', 'true');
    viewport.append(label);
    return label;
  });
  let fixture;
  let guides;
  let drain;
  let current;
  let equipmentVisible = true;

  return {
    update(options) {
      const positioned = !current || ['model', 'cx', 'cy'].some((key) => current[key] !== options[key]);
      if (positioned || current.showerColor !== options.showerColor) {
        if (fixture) disposeTree(fixture);
        fixture = buildShower(options);
        assembly.add(fixture);
      }
      if (positioned) {
        if (guides) disposeTree(guides);
        guides = buildGuides(options);
        assembly.add(guides);
      }
      if (!current || current.cx !== options.cx || current.model !== options.model) {
        if (drain) disposeTree(drain);
        drain = buildDrain(options);
        assembly.add(drain);
      }
      fixture.visible = equipmentVisible;
      guides.visible = options.showGuides && equipmentVisible;
      current = { ...options };
    },
    setEquipmentVisible(visible) {
      equipmentVisible = visible;
      fixture.visible = visible;
      guides.visible = visible && current.showGuides;
    },
    drawLabels(camera) {
      if (!equipmentVisible || !current?.showGuides) {
        labels.forEach((label) => { label.hidden = true; });
        return;
      }
      const spec = SHOWER_SPECS[current.model];
      const { leftGap, rightGap, rightEdge, offset } = measure(current);
      const y = baseY + mm(current.cy - spec.height / 2 - 80);
      const z = mm(spec.depth) + 0.03;
      labels[0].textContent = `左净距 ${leftGap} mm`;
      labels[1].textContent = `右净距 ${rightGap} mm`;
      labels[2].textContent = offset === 0 ? '水口居中' : `水口${offset > 0 ? '右偏' : '左偏'} ${Math.abs(offset)} mm`;
      placeLabel(labels[0], new Vector3(mm(leftGap / 2), y, z), camera, viewport);
      placeLabel(labels[1], new Vector3(mm((rightEdge + WALL_W) / 2), y, z), camera, viewport);
      placeLabel(labels[2], new Vector3(mm((WALL_CENTER + current.cx) / 2), baseY + mm(current.cy + 320), 0.02), camera, viewport);
    },
  };
}
