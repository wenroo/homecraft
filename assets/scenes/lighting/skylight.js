import { Color, Vector2, Vector3 } from 'three';
import { mm } from '../../shared/viewer.js';
import { isLightOn, lightProducts, lightingSelection, skyMoods, skyOptics, skyProjection, skyReference } from './plan.js';

// 将倾斜主光、宽角散射和墙顶反射叠加到原材质，保留表面法线和颜色。
export function addSkylightPreview(...materials) {
  const origin = { value: new Vector3() };
  const modes = { value: new Vector2() };
  const sunlight = { value: new Color() };
  const skylight = { value: new Color() };
  const wall = mm(skyReference.wallZ).toFixed(3);
  const halfWidth = mm(lightProducts.sky.apertureWidth / 2).toFixed(3);
  const halfDepth = mm(lightProducts.sky.apertureDepth / 2).toFixed(3);
  const mainSlope = skyOptics.mainSlope.toFixed(4);
  const upperSlope = skyOptics.upperSlope.toFixed(4);
  const lateralSlope = skyOptics.lateralSlope.toFixed(4);

  function install(shader) {
    Object.assign(shader.uniforms, { skyOrigin: origin, skyModes: modes, skySun: sunlight, skyAmbient: skylight });
    shader.vertexShader = `varying vec3 skyWorld;\n${shader.vertexShader}`.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n skyWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;',
    );
    shader.fragmentShader = `
      varying vec3 skyWorld;
      uniform vec3 skyOrigin;
      uniform vec2 skyModes;
      uniform vec3 skySun;
      uniform vec3 skyAmbient;
      float skyBell(float x) { return exp(-x * x); }
      ${shader.fragmentShader}
    `.replace('#include <lights_fragment_end>', `
      #include <lights_fragment_end>
      if (skyModes.x + skyModes.y > 0.0 && skyWorld.z <= ${wall} + 0.004) {
        vec3 rel = skyWorld - skyOrigin;
        vec3 worldNormal = normalize(vec3(dot(normal, viewMatrix[0].xyz),
          dot(normal, viewMatrix[1].xyz), dot(normal, viewMatrix[2].xyz)));
        float wallFacing = max(0.0, -worldNormal.z);
        float ceilingFacing = max(0.0, -worldNormal.y);
        float wallDistance = ${wall} - skyOrigin.z;
        float forward = max(0.0, rel.z);
        float spread = ${halfWidth} + forward * ${lateralSlope};
        float lateral = skyBell(rel.x / spread);
        // 主光带只有上缘较清晰，下缘与横向逐渐衰减。
        float edge = (forward - ${halfDepth}) * ${upperSlope};
        edge += 0.12 * (1.0 - lateral);
        float belowEdge = -rel.y - edge;
        float direct = lateral * smoothstep(-0.05, 0.19, belowEdge);
        direct *= skyBell((-rel.y - forward * ${mainSlope}) / 0.67) * wallFacing * smoothstep(0.12, 0.60, forward);
        // 散射和反射跨过墙顶交界，强度随距离连续衰减。
        float scatter = skyBell(length(vec2(rel.x / 1.10, (rel.z - 0.29) / 1.06)));
        scatter *= skyBell((rel.y + 0.28) / 1.08);
        float wallBounce = skyBell(rel.x / 0.95) * skyBell((rel.z - wallDistance) / 0.68);
        wallBounce *= (0.42 * ceilingFacing + 0.24 * wallFacing) * skyBell((rel.y + 0.55) / 1.05);
        vec3 diffuse = skySun * skyModes.x * (1.72 * direct + wallBounce);
        diffuse += skyAmbient * skyModes.y * scatter * (0.30 + 0.30 * wallFacing + 0.17 * ceilingFacing);
        reflectedLight.directDiffuse += diffuseColor.rgb * diffuse;
      }
    `);
  }

  for (const material of materials) material.onBeforeCompile = install;
  return ({ lightsOn, showLighting, skyPosition }) => {
    const { x, height, z } = skyProjection(skyPosition);
    const mood = skyMoods[lightingSelection.skyMood];
    origin.value.set(mm(x), mm(height), mm(z));
    modes.value.set(Number(isLightOn('skylight-sun', lightsOn && showLighting)),
      Number(isLightOn('skylight-blue', lightsOn && showLighting)));
    sunlight.value.set(mood.sun);
    skylight.value.set(mood.sky).lerp(new Color(0xc1deff), 0.63);
  };
}
