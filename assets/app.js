import { scenes } from './scenes/catalog.js';
import { navigation } from './scenes/navigation.js';

const sidebar = document.querySelector('.sidebar');
const sidebarToggle = document.querySelector('#sidebar-toggle');
const menu = document.querySelector('#scene-menu');
const panelToggle = document.querySelector('#panel-toggle');
const panel = document.querySelector('#scene-panel');
const viewport = document.querySelector('#viewport');
const main = document.querySelector('#main');
const preview = viewport.closest('.preview');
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

const sceneById = new Map(scenes.map((entry) => [entry.id, entry]));
const links = new Map();

function menuNode({ id, view, label, children }, ancestors = []) {
  if (children) {
    const branch = document.createElement('details');
    branch.className = 'menu-branch';
    branch.open = ancestors.length === 0;
    const summary = document.createElement('summary');
    summary.textContent = label;
    const list = document.createElement('ul');
    for (const child of children) {
      const row = document.createElement('li');
      row.append(menuNode(child, [...ancestors, branch]));
      list.append(row);
    }
    branch.append(summary, list);
    return branch;
  }

  const link = document.createElement('a');
  link.href = `#${id}${view ? `/${view}` : ''}`;
  link.className = 'scene-link';
  link.textContent = label ?? sceneById.get(id).title;
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (narrow.matches) setSidebar(false);
    title.focus({ preventScroll: true });
  });
  links.set(link.hash, { link, ancestors });
  return link;
}
menu.append(menuNode(navigation));

function currentRoute() {
  const [id, view] = location.hash.slice(1).split('/');
  const entry = sceneById.get(id) ?? scenes[0];
  return { entry, view: entry.id === id ? view : undefined };
}

function showMenuSelection(entry, view) {
  const selected = links.get(view ? `#${entry.id}/${view}` : `#${entry.id}`) ?? links.get(`#${entry.id}`);
  for (const { link } of links.values()) link.removeAttribute('aria-current');
  selected.link.setAttribute('aria-current', 'page');
  for (const branch of selected.ancestors) branch.open = true;
}

function syncComparison() {
  const hasReference = references.has(scene.id);
  saveReference.disabled = exporting;
  exportButton.disabled = !hasReference || exporting;
  saveReference.textContent = hasReference ? '更新方案 A' : '设为方案 A';
  compareStatus.textContent = hasReference ? '当前参数作为方案 B，导出时两张图使用当前视角。' : '';
}

async function loadScene() {
  const { entry: next, view } = currentRoute();
  showMenuSelection(next, view);
  if (next.id === pendingId) return;
  if (next.id === shownId) {
    mounted.navigate?.(view);
    return;
  }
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
  const isDocuments = Boolean(next.documentView);
  main.classList.toggle('is-documents', isDocuments);
  preview.setAttribute('aria-label', isDocuments ? next.title : '3D 预览');
  room.textContent = next.room;
  title.textContent = next.title;
  description.textContent = next.description;
  document.title = `${next.room} · ${next.title} | 家装方案`;
  setPanel(false);
  sceneStatus.textContent = '正在加载场景…';

  let stage = 'load';
  try {
    const { mount } = await next.load();
    if (loading !== loadId) return;
    stage = 'mount';
    mounted = mount({ viewport, panel, viewButtons, view: currentRoute().view });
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
    const { createComparisonImage } = await import('./shared/comparison.js');
    if (mounted !== active) return;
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
