import { Group } from 'three';
import { mm } from '../../shared/viewer.js';
import { cutawayFor } from '../home/cutaway.js';
import { isLightOn } from '../lighting/plan.js';
import { doorOptions } from './config.js';
import { buildDoorWall, loadOakSample } from './model.js';

export async function loadDoorOverview() {
  const image = await loadOakSample();
  return {
    buildOverview({ bounds: { north, south }, outerFaces }) {
      const contents = new Group();
      // 从东侧过道向西看门，立面左端落在卫生间南侧的阴角。
      contents.position.set(mm(outerFaces.east), 0, mm(south));
      contents.rotation.y = Math.PI / 2;
      const model = buildDoorWall(contents, image, { width: south - north, context: false });
      const setCutaway = cutawayFor(contents);
      return {
        contents,
        setLayers(options) {
          model.update({
            ...doorOptions, topView: options.topView,
            coveOn: isLightOn('door-strip', options.showLighting && options.lightsOn),
            sharedCeiling: options.showLighting && options.showCeilings,
          });
          setCutaway(options);
        },
      };
    },
  };
}
