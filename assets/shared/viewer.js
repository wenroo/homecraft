import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export const mm = (value) => value / 1000;

// 调用方拥有该节点树内的几何、材质和纹理，跨场景共享的资源需另行管理。
export function disposeTree(root) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  root.traverse((object) => {
    if (object.geometry) geometries.add(object.geometry);
    if (object.material) [object.material].flat().forEach((material) => materials.add(material));
    object.shadow?.dispose();
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => {
    Object.values(material).filter((value) => value?.isTexture).forEach((texture) => textures.add(texture));
    material.dispose();
  });
  textures.forEach((texture) => texture.dispose());
  root.removeFromParent();
}

export function createViewer(container, {
  onFrame, onOrbit, orthographic = false, maxDistance = 4.5, minAspect = 0.82, localClipping = false, exposure = 1.08,
} = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x101918);
  const perspectiveCamera = new THREE.PerspectiveCamera(42, 1, 0.05, 20);
  const orthographicCamera = orthographic
    ? new THREE.OrthographicCamera(-1, 1, 1, -1, 0.05, 100)
    : null;
  let camera = orthographicCamera ?? perspectiveCamera;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.localClippingEnabled = localClipping;
  const touch = matchMedia('(any-pointer: coarse)').matches;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, touch ? 1.5 : 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  const canvas = renderer.domElement;
  const recovery = document.createElement('div');
  recovery.className = 'render-recovery';
  recovery.hidden = true;
  const recoveryStatus = document.createElement('span');
  recoveryStatus.setAttribute('role', 'status');
  recoveryStatus.textContent = '3D 渲染暂时中断。若画面没有恢复，可重新加载页面。';
  const reload = document.createElement('button');
  reload.className = 'button';
  reload.type = 'button';
  reload.textContent = '重新加载';
  reload.addEventListener('click', () => location.reload());
  recovery.append(recoveryStatus, reload);
  container.append(canvas, recovery);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 0.55;
  controls.maxDistance = maxDistance;
  const defaultPolarAngle = orthographic ? Math.PI * 0.475 : Math.PI * 0.49;
  controls.maxPolarAngle = defaultPolarAngle;
  controls.minZoom = 0.55;
  controls.maxZoom = 3.5;
  let frame = 0;
  let viewSpan = 15;
  let viewFov = 42;

  function requestRender() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      controls.update();
      renderer.render(scene, camera);
      onFrame?.(camera);
    });
  }

  controls.addEventListener('change', requestRender);
  controls.addEventListener('start', () => onOrbit?.());

  function showRecovery() {
    recovery.hidden = false;
  }
  function restoreView() {
    recovery.hidden = true;
    requestRender();
  }
  canvas.addEventListener('webglcontextlost', showRecovery);
  canvas.addEventListener('webglcontextrestored', restoreView);

  function fitCamera() {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    const aspect = width / height;
    const narrowFit = Math.max(1, minAspect / aspect);
    if (camera.isOrthographicCamera) {
      camera.top = viewSpan * narrowFit / 2;
      camera.bottom = -camera.top;
      camera.right = camera.top * aspect;
      camera.left = -camera.right;
    } else {
      camera.aspect = aspect;
      // 在窄屏扩展垂直 FOV，保留墙面的水平取景范围。
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(viewFov / 2)) * narrowFit));
    }
    camera.updateProjectionMatrix();
  }

  function resize() {
    fitCamera();
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    requestRender();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  return {
    scene,
    requestRender,
    setView({ position, target, span, fov, maxPolarAngle = defaultPolarAngle }) {
      controls.enableDamping = false;
      controls.update();
      controls.enableDamping = true;
      camera = fov ? perspectiveCamera : (orthographicCamera ?? perspectiveCamera);
      controls.object = camera;
      controls.maxPolarAngle = maxPolarAngle;
      camera.position.fromArray(position);
      controls.target.fromArray(target);
      viewSpan = span ?? 15;
      viewFov = fov ?? 42;
      camera.zoom = 1;
      fitCamera();
      controls.update();
      requestRender();
    },
    capture() {
      // 同一帧内复制 WebGL 画布，无需持续保留绘图缓冲区。
      renderer.render(scene, camera);
      const source = renderer.domElement;
      const image = document.createElement('canvas');
      const scale = Math.min(1, 1200 / Math.max(source.width, source.height));
      image.width = Math.max(1, Math.round(source.width * scale));
      image.height = Math.max(1, Math.round(source.height * scale));
      image.getContext('2d').drawImage(source, 0, 0, image.width, image.height);
      return image;
    },
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      controls.dispose();
      canvas.removeEventListener('webglcontextlost', showRecovery);
      canvas.removeEventListener('webglcontextrestored', restoreView);
      disposeTree(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      recovery.remove();
    },
  };
}

export function placeLabel(label, point, camera, viewport) {
  point.project(camera);
  label.hidden = Math.abs(point.x) > 1 || Math.abs(point.y) > 1 || Math.abs(point.z) > 1;
  if (label.hidden) return;
  const x = (point.x + 1) * viewport.clientWidth / 2;
  const y = (1 - point.y) * viewport.clientHeight / 2;
  const halfWidth = label.offsetWidth / 2;
  const halfHeight = label.offsetHeight / 2;
  label.style.left = `${Math.max(halfWidth, Math.min(x, viewport.clientWidth - halfWidth))}px`;
  label.style.top = `${Math.max(halfHeight, Math.min(y, viewport.clientHeight - halfHeight))}px`;
}
