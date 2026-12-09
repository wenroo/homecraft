import { pipeStyles, plumbingOptions } from './plumbing.js';

export function mountPlumbingControls(panel, onChange, { showerOnly = false } = {}) {
  const section = document.createElement('section');
  section.className = 'panel-section';
  const legend = Object.values(pipeStyles).map(({ color, label }) =>
    `<span><span aria-hidden="true" style="color:${color}">●</span> ${label}</span>`).join('');
  section.innerHTML = `
    <h2>卫生间水路</h2>
    <label class="guides-toggle"><input type="checkbox" data-pipes> 显示水管走向</label>
    <p class="guide-key">${legend}</p>
    <p class="guide-key">包管内有热水供水、热水回水和冷水。热水在淋浴 D 墙背后接入专用回水管，沿橙色箭头方向回到卫生间外的热水器，形成零冷水循环。</p>
    ${showerOnly ? '' : '<p class="guide-key">面盆预留冷热水口及独立排水。冷水从包管下部沿 D 墙向左分支至马桶。</p>'}
    <p class="guide-key">暗管位置、管径和标高按示意绘制，图中未标热水器机位。</p>`;
  panel.append(section);

  const toggle = section.querySelector('[data-pipes]');
  toggle.checked = plumbingOptions.visible;
  toggle.addEventListener('change', () => {
    plumbingOptions.visible = toggle.checked;
    onChange();
  });
}
