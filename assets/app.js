import { scenes } from './scenes/catalog.js';
import { createComparisonImage } from './shared/comparison.js';

const sidebar = document.querySelector('.sidebar');
const sidebarToggle = document.querySelector('#sidebar-toggle');
const menu = document.querySelector('#scene-menu');
const panelToggle = document.querySelector('#panel-toggle');
const panel = document.querySelector('#scene-panel');
const viewport = document.querySelector('#viewport');
const viewButtons = document.querySelector('#view-buttons');
const room = document.querySelector('#room-name');
const title = document.querySelector('#scene-title');
const description = document.querySelector('#scene-description');
const sceneStatus = document.querySelector('#scene-status');
const compareToolbar = document.querySelector('#compare-toolbar');
const compareStatus = document.querySelector('#compare-status');
const saveReference = document.querySelector('#save-reference');
const exportButton = document.querySelector('#export-comparison');
const downloadLink = document.querySelector('#download-comparison');
const touch = matchMedia('(any-pointer: coarse)');
const narrow = matchMedia('(max-width: 820px), (max-width: 1100px) and (any-pointer: coarse)');

let scene;
let mounted;
let shownId;
let pendingId;
let loading = 0;
let exporting = false;
const references = new Map();

function clearDownload() {
  if (downloadLink.hasAttribute('href')) URL.revokeObjectURL(downloadLink.href);
  downloadLink.removeAttribute('href');
  downloadLink.hidden = true;
}

function setSidebar(open) {
  sidebar.classList.toggle('is-open', open);
  sidebarToggle.setAttribute('aria-expanded', open);
  sidebarToggle.setAttribute('aria-label', open ? '收起左侧菜单' : '展开左侧菜单');
  menu.hidden = !open;
}

function setPanel(open) {
  panel.hidden = narrow.matches && !open;
  panelToggle.setAttribute('aria-expanded', open);
  panelToggle.textContent = open ? '收起参数' : '参数与尺寸';
}

function resetLayout() {
  setSidebar(!narrow.matches);
  setPanel(false);
}

sidebarToggle.addEventListener('click', () => setSidebar(menu.hidden));
panelToggle.addEventListener('click', () => setPanel(panel.hidden));
narrow.addEventListener('change', resetLayout);
resetLayout();

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !narrow.matches) return;
  if (sidebar.classList.contains('is-open')) {
    setSidebar(false);
    sidebarToggle.focus();
  } else if (!panel.hidden && !panelToggle.hidden) {
    setPanel(false);
    panelToggle.focus();
  }
});

const links = scenes.map((entry) => {
  const link = document.createElement('a');
  link.href = `#${entry.id}`;
  link.className = 'scene-link';
  const name = document.createElement('span');
  name.textContent = entry.title;
  const group = document.createElement('small');
  group.textContent = entry.room;
  link.append(name, group);
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (narrow.matches) setSidebar(false);
    title.focus({ preventScroll: true });
  });
  menu.append(link);
  return link;
});

function syncComparison() {
  const hasReference = references.has(scene.id);
  saveReference.disabled = exporting;
  exportButton.disabled = !hasReference || exporting;
  saveReference.textContent = hasReference ? '更新方案 A' : '设为方案 A';
  compareStatus.textContent = hasReference ? '当前参数作为方案 B，导出时两张图使用当前视角。' : '';
}

async function loadScene() {
  const next = scenes.find(({ id }) => location.hash === `#${id}`) ?? scenes[0];
  if (next.id === pendingId || next.id === shownId) return;
  const loadId = ++loading;
  pendingId = next.id;
  shownId = undefined;
  mounted?.dispose();
  mounted = null;
  exporting = false;
  viewport.replaceChildren();
  panel.replaceChildren();
  viewButtons.replaceChildren();
  clearDownload();
  compareToolbar.hidden = true;
  panelToggle.hidden = true;
  scene = next;
  room.textContent = next.room;
  title.textContent = next.title;
  description.textContent = next.description;
  document.title = `${next.room} · ${next.title} | 家装方案`;
  links.forEach((link) => {
    if (link.hash === `#${next.id}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  setPanel(false);
  sceneStatus.textContent = '正在加载场景…';

  let stage = 'load';
  try {
    const { mount } = await next.load();
    if (loading !== loadId) return;
    stage = 'mount';
    mounted = mount({ viewport, panel, viewButtons });
    compareToolbar.hidden = !mounted.captureComparison;
    panelToggle.hidden = !panel.childElementCount;
    if (mounted.captureComparison) syncComparison();
    sceneStatus.textContent = '';
    shownId = next.id;
  } catch (error) {
    if (loading !== loadId) return;
    console.error(error);
    viewport.replaceChildren();
    viewButtons.replaceChildren();
    panel.replaceChildren();
    sceneStatus.textContent = stage === 'load'
      ? '场景资源加载失败，请刷新页面重试。'
      : '3D 场景初始化失败。请确认浏览器支持 WebGL 2，再刷新页面。';
  } finally {
    if (loading === loadId) pendingId = undefined;
  }
}

saveReference.addEventListener('click', () => {
  references.set(scene.id, mounted.getOptions());
  syncComparison();
});

exportButton.addEventListener('click', async () => {
  const active = mounted;
  clearDownload();
  exporting = true;
  syncComparison();
  try {
    const { blob, filename } = await createComparisonImage(scene, active.captureComparison(references.get(scene.id)));
    if (mounted !== active) return;
    downloadLink.href = URL.createObjectURL(blob);
    downloadLink.download = filename;
    downloadLink.hidden = false;
    compareStatus.textContent = touch.matches ? '对比图已生成，点「保存 PNG」下载。' : '已生成 A/B 对比图。';
    if (!touch.matches) downloadLink.click();
  } catch (error) {
    console.error(error);
    if (mounted === active) compareStatus.textContent = '导出失败，请重试。';
  } finally {
    if (mounted === active) {
      exporting = false;
      saveReference.disabled = false;
      exportButton.disabled = false;
    }
  }
});

window.addEventListener('hashchange', loadScene);
loadScene();
