import { Group } from 'three';
import { mm } from '../../shared/viewer.js';
import { cutawayFor } from '../home/cutaway.js';
import { buildSecurityEntry, loadEntrySamples } from './model.js';
import { entryOptions, entryWall } from './config.js';

export async function loadEntryOverview() {
  const samples = await loadEntrySamples();
  return {
    buildOverview() {
      const contents = new Group();
      // 室内看向东墙。立面左端在北，木饰面朝室内。
      contents.position.set(mm(entryWall.inner), 0, mm(entryWall.from));
      contents.rotation.y = -Math.PI / 2;
      const model = buildSecurityEntry(contents, samples, { context: false });
      const setCutaway = cutawayFor(contents);
      return {
        contents,
        setLayers(options) {
          model.update(entryOptions);
          setCutaway(options);
        },
      };
    },
  };
}
