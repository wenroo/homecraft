import { SHOWER_SPECS } from './config.js';
import { showerSurvey } from './field-layout.js';
import '../documents/styles.css';
import './alignment.css';

const { width, hotX, portSpacing, finishLeftX, finishRightX } = showerSurvey;
const shower = SHOWER_SPECS['413'];
const finishWidth = finishRightX - finishLeftX;
const waterCenter = hotX + portSpacing / 2;
const roughOffset = waterCenter - width / 2;
const finishOffset = waterCenter - (finishLeftX + finishRightX) / 2;
const finishLeftGap = waterCenter - finishLeftX - shower.leftReach;
const finishRightGap = finishRightX - waterCenter - shower.rightReach;
const centeredGap = (finishWidth - shower.width) / 2;

function diagramRow(label, left, right) {
  return `<div class="alignment-diagram-row">
    <span>${label}</span>
    <div class="alignment-bar" style="grid-template-columns:${left}fr ${shower.width}fr ${right}fr">
      <span>≈${Math.round(left)}</span><strong>花洒 ${shower.width}</strong><span>≈${Math.round(right)}</span>
    </div>
  </div>`;
}

export function mount({ viewport, viewButtons }) {
  const sheet = document.createElement('article');
  sheet.className = 'alignment-brief';
  sheet.innerHTML = `
    <header>
      <p class="alignment-location">西侧卫生间 · D 墙 · 面对花洒看左右</p>
      <h2>淋浴花洒水口定位确认单</h2>
    </header>
    <section aria-labelledby="alignment-measures">
      <h3 id="alignment-measures">现状尺寸</h3>
      <dl class="alignment-measures">
        <div><dt>毛坯墙净宽</dt><dd>${width} mm</dd></div>
        <div><dt>毛坯水口中线</dt><dd>右偏 ${roughOffset} mm</dd></div>
        <div><dt>贴砖后水口中线</dt><dd>估算右偏 ${finishOffset} mm</dd></div>
      </dl>
      <figure class="alignment-diagram">
        <figcaption>正对墙面，按 ${shower.width} mm 花洒控制台比较左右留白（单位 mm）</figcaption>
        ${diagramRow('保留现状', finishLeftGap, finishRightGap)}
        ${diagramRow('完成面居中', centeredGap, centeredGap)}
      </figure>
      <p>现位左右留白估算相差 <strong>${Math.round(finishLeftGap - finishRightGap)} mm</strong>。贴砖后尺寸以现场复尺为准。</p>
    </section>
    <section aria-labelledby="alignment-options">
      <h3 id="alignment-options">请工长现场确认并回复</h3>
      <ol>
        <li><strong>放线复尺。</strong> 请按两侧贴砖完成面标出墙中线和现有水口中点，填下方实际偏差。</li>
        <li><strong>优先评估双口一同左移至完成面中线。</strong> 保持左热右冷，中心距 ${portSpacing} mm，核对水平、标高和出墙深度。请说明改动范围、回水与防水处理、费用、工期及复验办法。若建议保留，请现场摆出花洒供确认。</li>
        <li><strong>玻璃隔断单独确认。</strong> 若建议加玻璃挡水，请标出玻璃边线与通行净宽。花洒定位先确认，再安排封贴或玻璃打孔。</li>
      </ol>
    </section>
    <section aria-labelledby="alignment-record">
      <h3 id="alignment-record">现场结论</h3>
      <p>完成面净宽 ____ mm　距左完成面 ____ mm　距右完成面 ____ mm</p>
      <p>实际偏向 ____　偏移 ____ mm　处理方案 ____________________</p>
      <p>费用及工期 __________　负责人 __________　复验日期 __________</p>
    </section>`;

  const elevation = document.createElement('a');
  elevation.className = 'button download-link';
  elevation.href = '#shower-layout';
  elevation.textContent = '核对定位立面';
  const print = document.createElement('button');
  print.className = 'button';
  print.type = 'button';
  print.textContent = '打印 / 存为 PDF';
  print.addEventListener('click', () => window.print());
  viewButtons.append(elevation, print);
  viewport.append(sheet);
  return { dispose() { sheet.remove(); elevation.remove(); print.remove(); } };
}
