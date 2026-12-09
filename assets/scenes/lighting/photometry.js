import { Color, MathUtils } from 'three';

// 预览曝光系数同时作用于射灯、筒灯、格栅和泛光，保留光通量及出光角之间的相对关系。
const exposure = 0.035;

export function previewCandela(lumens, angle) {
  const solidAngle = 2 * Math.PI * (1 - Math.cos(MathUtils.degToRad(angle / 2)));
  return exposure * lumens / solidAngle;
}

export function stripColor(kelvin) {
  const warm = new Color(0xffb86b);
  const neutral = new Color(0xffe8ce);
  const cool = new Color(0xe0edff);
  return kelvin <= 4000
    ? warm.lerp(neutral, (kelvin - 2700) / (4000 - 2700))
    : neutral.lerp(cool, (kelvin - 4000) / (6500 - 4000));
}
