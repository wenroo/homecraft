import { Vector3 } from 'three';
import { paint } from '../../shared/paint.js';
import { loadImage } from '../../shared/sample-texture.js';
import { createViewer, mm, placeLabel } from '../../shared/viewer.js';
import { scenes } from '../catalog.js';
import { lightingPanel, lightingViews, mountLightSwitches, syncIlluminance, syncSkyReadout } from '../lighting/controls.js';
import { lightingSelection } from '../lighting/plan.js';
import { airConditioners } from '../air-conditioning/plan.js';
import { buildAirConditioners } from '../air-conditioning/overview.js';
import { balcony, balconyPassage, balconyViews, curtainModes, curtainSelection } from '../balcony/plan.js';
import { cabinets, deskChair, desks } from '../cabinets/plan.js';
import { buildCabinets, loadCabinetSamples } from '../cabinets/overview.js';
import { buildRoomDoors } from '../room-doors/overview.js';
import { roomDoorOptions, roomDoorViews, roomDoors } from '../room-doors/plan.js';
import timberPhoto from '../room-doors/tatami-wood.webp';
import { buildLighting } from '../lighting/overview.js';
import { mountPlumbingControls } from '../bathroom/plumbing-controls.js';
import { buildHome } from './model.js';
import { beams, plan } from './plan.js';
import { dining } from './dining.js';
import { bedroomPlank } from './wood-floor.js';
import { floorTiles } from './floor-tiles.js';
import sharedTilePhoto from './shared-area-tile.webp';
import balconyTilePhoto from './balcony-tile.webp';
import woodPhoto from './bedroom-floor.webp';
import './styles.css';

const center = [mm(plan.datum.width / 2), 0.25, mm(plan.datum.depth / 2)];
const views = {
  overview: { label: '全屋鸟瞰', target: center, position: [14.2, 16, 18.2], span: 15.2 },
  top: { label: '北向俯视', target: center, position: [center[0], 22, center[2] + 0.001], span: 13.6 },
};
const regions = plan.regions.map((region) => {
  const registered = scenes.filter((scene) => scene.overview?.region === region.id);
  const details = registered.find((scene) => !scene.overview.layer);
  const loaders = registered.map((scene) => scene.overview.load);
  return { ...region, name: details?.room ?? region.name, details, loaders };
});

function labelIn(viewport, text, extraClass = '') {
  const label = document.createElement('span');
  label.className = `hud-label home-label ${extraClass}`;
  label.textContent = text;
  label.hidden = true;
  label.setAttribute('aria-hidden', 'true');
  viewport.append(label);
  return label;
}

function beamWidth(beam) {
  return Math.min(beam.x[1] - beam.x[0], beam.z[1] - beam.z[0]);
}

export async function loadHomeScene(pages = {}) {
  const [wood, shared, balcony] = await Promise.all([woodPhoto, sharedTilePhoto, balconyTilePhoto].map(loadImage));
  return { mount: (context) => mount(context, { wood, shared, balcony }, pages) };
}

function mount({ viewport, panel, viewButtons, view }, images, { lightingPage, ceilingPage, roomDoorsPage, cabinetsPage, balconyPage, airConditioningPage }) {
  const options = {
    fullHeight: false, showBeams: false, showLabels: true, topView: false,
    showCeilings: false, showLighting: true, lightsOn: lightingSelection.master,
    skyPosition: lightingSelection.skyPosition, roomDoorsOpen: roomDoorOptions.open,
    curtainMode: curtainSelection.mode,
  };
  let activeRegion;
  let activeView;
  let navigate;
  let disposed = false;
  const regionTags = regions.map((region) => labelIn(
    viewport, region.name, region.retainedFloor ? 'home-label-retained' : '',
  ));
  const beamTags = beams.map((beam) => labelIn(viewport, `${beamWidth(beam)} × ${beam.height} mm`, 'home-label-beam'));
  const compass = document.createElement('div');
  compass.className = 'home-overlay';
  compass.innerHTML = '<span class="home-north" aria-hidden="true">↑</span><span>北</span>';
  viewport.append(compass);
  const arrow = compass.querySelector('.home-north');

  const viewer = createViewer(viewport, {
    orthographic: true, maxDistance: 40, minAspect: 0.95, localClipping: true, exposure: 1.32, onFrame: updateOverlays,
  });
  try {
    const model = buildHome(viewer.scene, images);
    const updateLighting = buildLighting(viewer.scene);
    buildAirConditioners(viewer.scene);
    const buttons = new Map();
    const regionButtons = new Map();
    const detailLayers = [];

    function updateLayers() {
      model.setLayers(options);
      updateLighting(options);
      syncIlluminance(panel, options.lightsOn && options.showLighting);
      detailLayers.forEach((setLayers) => setLayers(options));
    }

    function selectView(id, view, region) {
      activeView = id;
      activeRegion = region;
      options.topView = id === 'top';
      for (const [key, button] of buttons) button.setAttribute('aria-pressed', key === id);
      for (const [key, button] of regionButtons) button.setAttribute('aria-pressed', key === id);
      updateLayers();
      viewer.setView(view);
    }

    const sceneViews = { ...views, 'lighting-sky': lightingViews['lighting-sky'] };
    if (!lightingPage && !cabinetsPage && !roomDoorsPage && !airConditioningPage) {
      sceneViews['balcony-arch'] = balconyViews['balcony-arch'];
    }
    if (lightingPage) Object.assign(sceneViews, lightingViews);
    if (roomDoorsPage) Object.assign(sceneViews, roomDoorViews);
    if (balconyPage) Object.assign(sceneViews, balconyViews);
    if (airConditioningPage) {
      for (const [id, { name, view }] of Object.entries(airConditioners)) sceneViews[`ac-${id}`] = { ...view, label: name };
    }
    if (cabinetsPage) {
      for (const [id, { name, view }] of Object.entries({ ...cabinets, ...desks })) sceneViews[`cabinet-${id}`] = { ...view, label: name };
    }
    for (const [id, view] of Object.entries(sceneViews)) {
      const button = document.createElement('button');
      button.className = 'button';
      button.type = 'button';
      button.textContent = view.label;
      button.addEventListener('click', () => {
        if (id in roomDoorViews || id in balconyViews || id.startsWith('cabinet-') || id.startsWith('ac-')) {
          options.fullHeight = true;
          panel.querySelector('[data-layer="fullHeight"]').checked = true;
        }
        if (id === 'balcony-arch') {
          options.showCeilings = true;
          panel.querySelector('[data-layer="showCeilings"]').checked = true;
        }
        if (id in lightingViews) {
          for (const key of ['fullHeight', 'showCeilings', 'showLighting']) {
            options[key] = true;
            panel.querySelector(`[data-layer="${key}"]`).checked = true;
          }
        }
        selectView(id, view);
      });
      viewButtons.append(button);
      buttons.set(id, button);
    }

    panel.innerHTML = `
      <section class="panel-section">
        <h2>柜体与桌位</h2>
        ${cabinetsPage ? `
        <dl class="stat-grid">
          ${Object.values(cabinets).map(({ name, location, width, depth, height, estimatedDepth }) => `<div>
            <dt>${name} · ${location}</dt><dd>${width} × ${depth} × ${height} mm${estimatedDepth ? '，深度暂定' : ''}</dd>
          </div>`).join('')}
          <div><dt>${desks.secondary.name} · ${desks.secondary.location}</dt><dd>${desks.secondary.width} × ${desks.secondary.depth} × ${desks.secondary.height} mm，暂定</dd></div>
          <div><dt>${desks.living.name} · ${desks.living.location}</dt><dd>每桌 ${desks.living.width} × ${desks.living.depth} × ${desks.living.height} mm，共 ${desks.living.positions.length} 桌。进深和高度暂定。</dd></div>
          <div><dt>客厅电脑椅 × 2</dt><dd>扶手宽 ${deskChair.armWidth} mm，底座直径 ${deskChair.casterDiameter} mm，预览总高 ${deskChair.height} mm。</dd></div>
        </dl>
        <p class="home-region-note">尺寸按宽 × 深 × 高。主卧电视柜沿东墙向南移，避开内开门。客厅双工位按北侧双屏、南侧单屏摆放。</p>
        ` : '<a class="tile-link" href="#cabinets">查看柜体与桌位近景</a>'}
      </section>
      ${lightingPanel(lightingPage, ceilingPage)}
      <section class="panel-section">
        <h2>室内门</h2>
        <label class="guides-toggle"><input type="checkbox" data-layer="roomDoorsOpen" ${options.roomDoorsOpen ? 'checked' : ''}> 打开室内门</label>
        ${roomDoorsPage ? `
        <p class="home-region-note">主卧、次卧为米白窄竖槽门，配金色执手。洞口宽分别为 ${roomDoors.primary.to - roomDoors.primary.from} 和 ${roomDoors.secondary.to - roomDoors.secondary.from} mm。</p>
        <p class="home-region-note">榻榻米为浅木格栅双扇移门，带半透面板和下部木板，洞口宽 ${roomDoors.tatami.to - roomDoors.tatami.from} mm。</p>
        <p class="home-region-note">门洞高度暂按 ${roomDoors.primary.head} mm。站在走道看，主卧门左侧铰接、右侧锁，向内开 ${roomDoors.primary.openAngle}° 后靠东墙。</p>
        ` : '<a class="tile-link" href="#room-doors">查看室内门分栏</a>'}
      </section>
      <section class="panel-section">
        <h2>阳台梦幻帘</h2>
        <div role="group" aria-label="梦幻帘模式">
          ${Object.entries(curtainModes).map(([mode, label]) => `<label class="guides-toggle"><input type="radio" name="balcony-curtain-mode" value="${mode}" ${options.curtainMode === mode ? 'checked' : ''}> ${label}</label>`).join('')}
        </div>
        ${balconyPage
          ? `<p class="home-region-note">客厅通口宽 ${balconyPassage.width} mm，按 P-01 墙厚 ${balconyPassage.thickness} mm 做两侧 R${balconyPassage.radius} 圆角，平顶齐客厅吊顶 ${balconyPassage.head} mm。完成面实测后可微调。</p>
            <p class="home-region-note">深灰框，中央整片固定玻璃，两侧上下分扇。窗上沿在室内侧按 ${balcony.headerProjection} mm 进深渲染，梦幻帘轨道置于下方。拉开时帘片收在两侧。</p>`
          : '<a class="tile-link" href="#balcony">查看阳台封窗与梦幻帘近景</a>'}
      </section>
      <section class="panel-section">
        <h2>空调</h2>
        ${airConditioningPage ? `
        <dl class="stat-grid">
          ${Object.values(airConditioners).map(({ name, width, height, depth, bottom }) => `<div><dt>${name}</dt><dd>${width} × ${height} × ${depth} mm，底离地 ${bottom} mm</dd></div>`).join('')}
        </dl>
        <p class="home-region-note">尺寸按宽 × 高 × 深。主卧挂机在东墙靠南端，次卧挂机在东墙靠北端。侧边留 305 mm，机底按产品图的下限 2300 mm。大金悬角机按白色款预览。</p>
        ` : '<a class="tile-link" href="#air-conditioning">查看空调近景</a>'}
      </section>
      <section class="panel-section">
        <h2>分区查看</h2>
        <div class="home-region-list"></div>
        <p class="home-region-note">主卧、次卧木地板宽 ${bedroomPlank.width} mm，长度暂按 ${bedroomPlank.length} mm，南北向错缝铺设。</p>
        <p class="home-region-note">已建模的分区可打开详细场景，其余分区可放大查看。</p>
        <p class="home-region-note" data-preview-status role="status" hidden></p>
      </section>
      <section class="panel-section">
        <h2>公区地砖</h2>
        <p class="home-region-note">客厅、餐厅和走道通铺${floorTiles.shared.label}，按 ${floorTiles.shared.width} × ${floorTiles.shared.depth} mm 排版。</p>
        <p class="home-region-note">南阳台与原拉门洞口铺 ${floorTiles.balcony.label} ${floorTiles.balcony.code}，${floorTiles.balcony.depth} × ${floorTiles.balcony.width} mm ${floorTiles.balcony.finish}。换砖线对齐洞口客厅侧。</p>
      </section>
      <section class="panel-section">
        <h2>墙面与天花</h2>
        <p class="home-region-note">乳胶漆墙面用 ${paint.wall.label} ${paint.wall.code}，天花用 ${paint.ceiling.label}。厨房、榻榻米为保留区。</p>
      </section>
      <section class="panel-section">
        <h2>餐厅尺寸</h2>
        <dl class="stat-grid">
          <div><dt>餐厅净宽 × 进深</dt><dd>${dining.width} × 约 ${dining.depth} mm</dd></div>
          <div><dt>厨房通口（暂估）</dt><dd>约 ${Math.round((dining.kitchenOpening.to - dining.kitchenOpening.from) / 10) * 10} × ${dining.kitchenOpening.head} mm</dd></div>
          <div><dt>玻璃洞宽 × 高</dt><dd>约 ${Math.round((dining.divider.to - dining.divider.from) / 10) * 10} × ${dining.divider.head - dining.divider.sill} mm</dd></div>
          <div><dt>玻璃下方矮墙（暂估）</dt><dd>约 ${dining.divider.sill} mm</dd></div>
        </dl>
        <p class="home-region-note">平面以墙体定位图 P-01 为基准。通口尺寸、玻璃标高和木格框按实景照片估算。</p>
      </section>
      <section class="panel-section">
        <h2>模型显示</h2>
        <label class="guides-toggle"><input type="checkbox" data-layer="fullHeight"> 完整墙高</label>
        <label class="guides-toggle"><input type="checkbox" data-layer="showCeilings"> 天花</label>
        <label class="guides-toggle"><input type="checkbox" data-layer="showLabels" checked> 分区标注</label>
        <label class="guides-toggle"><input type="checkbox" data-layer="showBeams"> 梁位与宽高</label>
        <p class="home-region-note home-legend">
          <span class="home-swatch" aria-hidden="true"></span>窗与玻璃
          <span class="home-swatch home-swatch-beam" aria-hidden="true"></span>梁位
          <span class="home-swatch home-swatch-retained" aria-hidden="true"></span>保留区
        </p>
      </section>
      <section class="panel-section">
        <h2>图纸与暂定尺寸</h2>
        <p class="home-region-note">基准跨度 ${plan.datum.width} × ${plan.datum.depth} mm，以 P-01 标注为准。已细化分区的墙窗、门洞与饰面读取各自详图。</p>
        <p class="home-region-note">草图区默认墙高 ${plan.heights.wall} mm、门洞高 ${plan.heights.door} mm。已细化分区的暂定尺寸见详情。</p>
      </section>`;

    for (const region of regions) {
      const { details } = region;
      const button = document.createElement(details ? 'a' : 'button');
      button.className = 'choice';
      if (details) button.href = `#${details.id}`;
      else button.type = 'button';
      const name = document.createElement('span');
      name.textContent = region.name;
      const size = document.createElement('small');
      size.textContent = region.sizes;
      button.append(name, size);
      if (!details) button.addEventListener('click', () => {
        const [x, z] = region.label.map(mm);
        selectView(region.id, region.view ?? {
          target: [x, 0.15, z],
          position: [x + 9.7, 16, z + 12.6],
          span: region.span,
        }, region.id);
      });
      panel.querySelector('.home-region-list').append(button);
      if (details?.id === 'bathroom') {
        const brief = document.createElement('a');
        brief.className = 'choice';
        brief.href = '#shower-alignment';
        brief.textContent = '花洒偏位 · 工长沟通';
        panel.querySelector('.home-region-list').append(brief);
      }
      if (!details) regionButtons.set(region.id, button);
      if (region.interiorView) {
        const focus = document.createElement('button');
        focus.type = 'button';
        focus.className = 'button';
        focus.textContent = region.interiorLabel ?? `总览中查看${region.name}内侧`;
        focus.addEventListener('click', () => {
          options.fullHeight = true;
          options.showCeilings = true;
          panel.querySelector('[data-layer="showCeilings"]').checked = true;
          panel.querySelector('[data-layer="fullHeight"]').checked = true;
          selectView(`${region.id}-interior`, region.interiorView, region.id);
        });
        panel.querySelector('.home-region-list').append(focus);
        regionButtons.set(`${region.id}-interior`, focus);
      }
    }

    panel.querySelector('[data-sky-position]').addEventListener('change', ({ target }) => {
      options.skyPosition = lightingSelection.skyPosition = target.value;
      syncSkyReadout(panel, target.value);
      updateLayers();
      viewer.requestRender();
    });
    syncSkyReadout(panel, options.skyPosition);

    panel.querySelectorAll('[name="balcony-curtain-mode"]').forEach((input) => input.addEventListener('change', () => {
      options.curtainMode = curtainSelection.mode = input.value;
      updateLayers();
      viewer.requestRender();
    }));

    function redrawLighting() {
      updateLayers();
      viewer.requestRender();
    }

    mountLightSwitches(panel, () => {
      options.showLighting = true;
      options.lightsOn = lightingSelection.master = true;
      panel.querySelector('[data-layer="showLighting"]').checked = true;
      panel.querySelector('[data-layer="lightsOn"]').checked = true;
    }, redrawLighting);

    panel.querySelectorAll('[data-layer]').forEach((input) => {
      input.addEventListener('change', () => {
        options[input.dataset.layer] = input.checked;
        if (input.dataset.layer === 'roomDoorsOpen') roomDoorOptions.open = input.checked;
        if (input.dataset.layer === 'lightsOn') {
          lightingSelection.master = input.checked;
          if (input.checked) {
            options.showLighting = true;
            panel.querySelector('[data-layer="showLighting"]').checked = true;
          }
        }
        if (input.dataset.layer === 'showLighting' && !input.checked) {
          options.lightsOn = lightingSelection.master = false;
          panel.querySelector('[data-layer="lightsOn"]').checked = false;
        }
        updateLayers();
        viewer.requestRender();
      });
    });

    mountPlumbingControls(panel, () => {
      updateLayers();
      viewer.requestRender();
    });
    const defaultView = balconyPage ? 'balcony-arch'
      : airConditioningPage ? 'ac-living'
      : cabinetsPage ? 'cabinet-display'
      : roomDoorsPage ? 'door-tatami'
      : ceilingPage ? 'lighting-sky'
      : lightingPage ? 'top' : 'overview';
    navigate = (id) => (buttons.get(id) ?? regionButtons.get(id) ?? buttons.get(defaultView)).click();
    navigate(view);

    const previewStatus = panel.querySelector('[data-preview-status]');
    function addDetails(promise, build) {
      promise.then((data) => {
        if (disposed) return;
        const setLayers = build(data);
        if (setLayers) detailLayers.push(setLayers);
        updateLayers();
        viewer.requestRender();
      }).catch((error) => {
        if (disposed) return;
        console.error(error);
        previewStatus.hidden = false;
        previewStatus.textContent = '部分分区模型加载失败，仍可打开详细场景。';
      });
    }
    addDetails(loadImage(timberPhoto), (timber) => buildRoomDoors(viewer.scene, timber));
    addDetails(loadCabinetSamples(), (samples) => buildCabinets(viewer.scene, samples));
    for (const region of regions) {
      for (const load of region.loaders) addDetails(load(), ({ buildOverview }) => {
        const { walls, contents, setLayers } = buildOverview(region);
        if (walls?.length) model.addRegionWalls(region.draftWalls, walls);
        if (contents) viewer.scene.add(contents);
        return setLayers;
      });
    }
  } catch (error) {
    disposed = true;
    viewer.dispose();
    throw error;
  }

  function updateOverlays(camera) {
    regions.forEach(({ id, label: [x, z] }, i) => {
      const show = options.showLabels && !activeView?.startsWith('cabinet-') && !activeView?.startsWith('ac-') && !(activeView in balconyViews) && !(activeView in lightingViews) && !(activeView in roomDoorViews) && activeView !== 'north-interior' && (!activeRegion || activeRegion === id);
      if (show) {
        const showPlan = options.topView && options.showLighting;
        const labelX = showPlan && (id === 'south' || id === 'north') ? x - 760 : x;
        const labelZ = showPlan && id === 'entry' ? z + 325 : z;
        placeLabel(regionTags[i], new Vector3(mm(labelX), 0.03, mm(labelZ)), camera, viewport);
      }
      else regionTags[i].hidden = true;
    });
    beams.forEach(({ x, z }, i) => {
      if (!options.showBeams) {
        beamTags[i].hidden = true;
        return;
      }
      const y = options.fullHeight && !options.topView ? mm(plan.heights.wall) : 0.05;
      placeLabel(beamTags[i], new Vector3(mm((x[0] + x[1]) / 2), y, mm((z[0] + z[1]) / 2)), camera, viewport);
    });
    const origin = new Vector3(...center).project(camera);
    const north = new Vector3(center[0], center[1], center[2] - 1).project(camera);
    const dx = (north.x - origin.x) * viewport.clientWidth;
    const dy = (north.y - origin.y) * viewport.clientHeight;
    arrow.style.transform = `rotate(${Math.atan2(dx, dy)}rad)`;
  }

  return {
    navigate,
    dispose() {
      disposed = true;
      viewer.dispose();
    },
  };
}
