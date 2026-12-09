import * as THREE from 'three';
import { createCeiling, createCeilingMaterial } from '../../shared/paint.js';
import { mm } from '../../shared/viewer.js';
import { plan } from '../home/plan.js';
import { bathroomDoorCove, ceilingLevels, droppedCeilings, ledRuns, isLightOn, lightingSelection, lightProducts, rail, railLights, recessedLights, skyMoods, skyProjection, stripModel, wiringPoints } from './plan.js';
import { estimateIlluminance } from './illuminance.js';
import { previewCandela, stripColor } from './photometry.js';

export function buildLighting(scene) {
  const ceilings = new THREE.Group();
  const fixtures = new THREE.Group();
  const positions = new THREE.Group();
  const lights = new THREE.Group();
  scene.add(ceilings, fixtures, positions, lights);

  const trim = new THREE.MeshStandardMaterial({ color: 0xeeeae2, roughness: 0.72 });
  const fascia = createCeilingMaterial();
  const black = new THREE.MeshStandardMaterial({ color: 0x202328, roughness: 0.66 });
  const channels = new Map();
  function channel(id, isStrip = false, lens = new THREE.MeshStandardMaterial({ color: 0xfff4df, emissive: 0xffe7c2, roughness: 0.55 })) {
    const light = new THREE.Group();
    lights.add(light);
    channels.set(id, { light, lens, isStrip });
    return { light, lens };
  }
  const marks = {
    spot: new THREE.MeshBasicMaterial({ color: 0xde7837 }),
    down: new THREE.MeshBasicMaterial({ color: 0x008196 }),
    wiring: new THREE.MeshBasicMaterial({ color: 0x9059a4 }),
    strip: new THREE.MeshBasicMaterial({ color: 0xf4b746 }),
    rail: new THREE.MeshBasicMaterial({ color: 0x292c35 }),
    sky: new THREE.MeshBasicMaterial({ color: 0x438ec6 }),
  };

  function box(parent, x, y, z, w, h, d, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(mm(w), mm(h), mm(d)), material);
    mesh.position.set(mm(x), mm(y), mm(z));
    parent.add(mesh);
    return mesh;
  }

  function disc(parent, x, y, z, diameter, depth, material) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(mm(diameter / 2), mm(diameter / 2), mm(depth), 24), material);
    mesh.position.set(mm(x), mm(y), mm(z));
    parent.add(mesh);
  }

  function line(parent, a, b, y, width, material) {
    const [x, z] = a;
    const [x1, z1] = b;
    const horizontal = z === z1;
    box(parent, (x + x1) / 2, y, (z + z1) / 2, horizontal ? Math.abs(x - x1) : width,
      3, horizontal ? width : Math.abs(z - z1), material);
  }

  function illuminate(parent, x, y, z, angle, lumens, targetZ = z) {
    // 标称角用于半峰值范围，给实际预览的光束外缘保留渐变。
    const outerAngle = angle * 1.38;
    const source = new THREE.SpotLight(
      0xffecd7, previewCandela(lumens * 0.72, outerAngle), 6, THREE.MathUtils.degToRad(outerAngle / 2), 0.54,
    );
    source.position.set(mm(x), mm(y - 18), mm(z));
    source.target.position.set(mm(x), 0, mm(targetZ));
    parent.add(source, source.target);
  }

  for (const { id, height, outline, floatingEdge } of droppedCeilings) {
    const face = createCeiling(outline, height);
    face.name = id;
    ceilings.add(face);
    if (floatingEdge) {
      // 三面保留边沿，北侧平接餐厅梁，跨越走廊的板面保持连续。
      for (let i = 1; i < floatingEdge.length; i++) {
        const [x0, z0] = floatingEdge[i - 1];
        const [x1, z1] = floatingEdge[i];
        box(ceilings, (x0 + x1) / 2, height + 23, (z0 + z1) / 2,
          Math.max(12, Math.abs(x1 - x0)), 46, Math.max(12, Math.abs(z1 - z0)), fascia);
      }
    }
  }
  const cove = bathroomDoorCove;
  box(ceilings, cove.edge + 5, cove.height + 27, (cove.north + cove.south) / 2,
    10, 54, cove.south - cove.north, fascia);
  for (const z of [cove.north + 8, cove.south - 8]) {
    box(ceilings, (cove.wall + cove.edge) / 2, cove.height + 27, z, cove.edge - cove.wall, 54, 16, fascia);
  }
  const returnHeight = plan.heights.wall - cove.height;
  // 走廊吊顶的另一边用竖板封到原顶，客厅一侧仍有自己的反光槽。
  box(ceilings, cove.east - 7, cove.height + returnHeight / 2, (cove.north + cove.south) / 2,
    14, returnHeight, cove.south - cove.north, fascia);
  box(ceilings, 62, ceilingLevels.primary - 9, (6495 + 10104) / 2, 124, 22, 10104 - 6495, fascia);

  const markerY = 2880;
  for (const { id, product, room, x, z, height } of recessedLights) {
    const { light, lens } = channel(id);
    const spec = lightProducts[product];
    disc(fixtures, x, height - 2, z, spec.diameter, 5, trim);
    disc(fixtures, x, height - 5, z, product === 'spot' ? 49 : 65, 5, black);
    disc(fixtures, x, height - 8, z, product === 'spot' ? 24 : 48, 3, lens);
    disc(positions, x, markerY, z, 142, 5, marks[product]);
    illuminate(light, x, height, z, spec.angle, spec.lumens, room === 'hall' ? z - 500 : z);
  }

  for (const { x, z, height } of wiringPoints) {
    for (const [parent, y] of [[positions, markerY], [fixtures, height - 3]]) {
      box(parent, x, y, z, 110, 3, 15, marks.wiring);
      box(parent, x, y, z, 15, 3, 110, marks.wiring);
    }
  }

  const { faceWidth, faceDepth, apertureWidth, apertureDepth, recessDepth } = lightProducts.sky;
  const skyFixture = new THREE.Group();
  fixtures.add(skyFixture);
  const sky = new THREE.MeshBasicMaterial({ color: 0x36404b, toneMapped: false });
  const skyTrim = new THREE.MeshBasicMaterial({ color: 0xc0c2c4, toneMapped: false });
  const reveal = Array.from({ length: 4 }, () => new THREE.MeshBasicMaterial({ color: 0xa5aeb9, side: THREE.DoubleSide, toneMapped: false }));
  const rimW = (faceWidth - apertureWidth) / 2;
  const rimD = (faceDepth - apertureDepth) / 2;
  for (const side of [-1, 1]) {
    box(skyFixture, side * (apertureWidth + rimW) / 2, -1, 0, rimW, 3, faceDepth, skyTrim);
    box(skyFixture, 0, -1, side * (apertureDepth + rimD) / 2, apertureWidth, 3, rimD, skyTrim);
  }
  const corners = (w, d, y) => [[-w / 2, y, -d / 2], [w / 2, y, -d / 2], [w / 2, y, d / 2], [-w / 2, y, d / 2]];
  const base = corners(apertureWidth, apertureDepth, -2);
  const innerWidth = apertureWidth - 24;
  const innerDepth = apertureDepth - 26;
  const well = corners(innerWidth, innerDepth, recessDepth);
  for (let i = 0; i < 4; i++) {
    const next = (i + 1) % 4;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute([base[i], base[next], well[next], well[i]].flat().map(mm), 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    skyFixture.add(new THREE.Mesh(geometry, reveal[i]));
  }
  box(skyFixture, 0, recessDepth + 1, 0, innerWidth + 1, 3, innerDepth + 1, sky);
  const skyMarker = box(positions, 0, markerY, 0, faceWidth, 5, faceDepth, marks.sky);
  const darkWell = new THREE.Color(0x777d85);
  const litRim = new THREE.Color();

  const { length } = lightProducts.rail;
  box(fixtures, rail.x, rail.height - 2, rail.z, 30, 5, length, black);
  box(positions, rail.x, markerY, rail.z, 75, 5, length, marks.rail);
  for (const { id, product, offset } of railLights) {
    const { light, lens } = channel(id);
    const spec = lightProducts[product];
    const z = rail.z + offset;
    box(fixtures, rail.x, rail.height - 5, z, spec.width, 8, spec.length, black);
    box(positions, rail.x, markerY + 4, z, 61, 5, spec.length, marks.strip);
    if (product === 'grille') {
      for (let i = 0; i < 6; i++) disc(fixtures, rail.x, rail.height - 10, z + (i - 2.5) * 22, 11, 3, lens);
    } else {
      box(fixtures, rail.x, rail.height - 10, z, spec.width - 5, 3, spec.length - 12, lens);
    }
    illuminate(light, rail.x, rail.height, z, spec.angle, spec.lumens);
  }

  for (const { id, points, height, width, reflected, recessed } of ledRuns) {
    const { light, lens } = channel(id, true);
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      line(fixtures, a, b, height - 2, width, lens);
      const markerOffset = recessed ? (cove.edge - cove.wall) / 2 + 8 : 0;
      line(positions, [a[0] - markerOffset, a[1]], [b[0] - markerOffset, b[1]], markerY, Math.max(34, width), marks.strip);
      const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const samples = Math.ceil(span / 1850);
      for (let index = 0; index < samples; index++) {
        const t = (index + 0.5) / samples;
        const lumens = stripModel.lumensPerMeter * mm(span) / samples;
        // 暗槽按一次反射后的宽分布预览，明装线性灯按向下的宽光束预览。
        const glow = reflected
          ? new THREE.PointLight(0xffffff, previewCandela(lumens * 0.46, 180), 3.0)
          : new THREE.SpotLight(0xffffff, previewCandela(lumens, 118), 4.5, THREE.MathUtils.degToRad(59), 0.68);
        glow.position.set(mm(THREE.MathUtils.lerp(a[0], b[0], t) - markerOffset),
          mm(height + (reflected ? 48 : -45)), mm(THREE.MathUtils.lerp(a[1], b[1], t)));
        light.add(glow);
        if (glow.isSpotLight) {
          glow.target.position.set(glow.position.x, 0, glow.position.z);
          light.add(glow.target);
        }
      }
    }
  }

  // 用少量区域补光近似白墙、白砖的二次反射，保持单灯开关和阴影预算。
  const indirect = new Map(estimateIlluminance().map(({ id, bounce, reach }) => {
    const light = new THREE.PointLight(0xffefd9, 0, reach);
    light.position.fromArray(bounce);
    lights.add(light);
    return [id, light];
  }));

  return function setLayers({ showLighting, showCeilings, topView, lightsOn, skyPosition }) {
    const { x, z, height } = skyProjection(skyPosition);
    skyFixture.position.set(mm(x), mm(height), mm(z));
    skyMarker.position.x = mm(x);
    skyMarker.position.z = mm(z);
    const blueOn = isLightOn('skylight-blue', lightsOn && showLighting);
    const sunOn = isLightOn('skylight-sun', lightsOn && showLighting);
    const mood = skyMoods[lightingSelection.skyMood];
    sky.color.set(blueOn ? mood.sky : sunOn ? mood.sun : 0x222a33);
    litRim.set(sunOn ? mood.rim : blueOn ? mood.sky : 0x777d85);
    reveal.forEach((material, index) => {
      material.color.copy(darkWell).lerp(litRim, !sunOn && !blueOn ? 0 : [0.37, 0.79, 1, 0.62][index]);
    });
    positions.visible = showLighting && (topView || !showCeilings && !lightsOn);
    fixtures.visible = showLighting && !topView && showCeilings;
    ceilings.visible = fixtures.visible;
    lights.visible = showLighting && lightsOn;
    for (const { id, low, high } of estimateIlluminance(lightsOn && showLighting)) {
      const bounce = indirect.get(id);
      bounce.intensity = (low + high) * 0.036;
      bounce.visible = bounce.intensity > 0;
    }
    const ledTint = stripColor(lightingSelection.stripKelvin);
    for (const [id, { light, lens, isStrip }] of channels) {
      const on = isLightOn(id, lightsOn && showLighting);
      light.visible = on;
      const level = isStrip ? lightingSelection.stripLevel / 100 : 1;
      lens.emissiveIntensity = on ? 0.8 * level : 0;
      if (isStrip) {
        lens.emissive.copy(ledTint);
        for (const source of light.children.filter((child) => child.isLight)) {
          source.userData.fullIntensity ??= source.intensity;
          source.intensity = source.userData.fullIntensity * level;
          source.color.copy(ledTint);
        }
      }
    }
  };
}
