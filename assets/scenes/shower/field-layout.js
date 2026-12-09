// 保留用户上传的现场测量基准，供更换花洒或调整 3D 预览位置时核对。
export const showerSurvey = {
  width: 800,
  returnDepth: 230,
  hotX: 365,
  portSpacing: 150,
  portHeight: 1050,
  ceilingHeight: 2400,
  finishPortHeight: 1000,
  finishLeftX: -18,
  finishRightX: 782,
};

const survey = showerSurvey;
const coldX = survey.hotX + survey.portSpacing;
const roughCenter = survey.width / 2;
const waterCenter = (survey.hotX + coldX) / 2;
const finishCenter = (survey.finishLeftX + survey.finishRightX) / 2;
const finishOffset = waterCenter - finishCenter;

export function showerElevation() {
  const width = survey.width;
  const k = 0.26;
  const left = 276;
  const top = 168;
  const right = left + width * k;
  const floor = top + survey.ceilingHeight * k;
  const heightToCeiling = survey.ceilingHeight - survey.portHeight;
  const pipeY = top + heightToCeiling * k;
  const finishFloor = floor - (survey.portHeight - survey.finishPortHeight) * k;
  const x = (value) => left + k * value;
  const hot = x(survey.hotX), cold = x(coldX);
  const rough = x(roughCenter), actual = x(waterCenter);
  const dimY = pipeY - 58;
  const hDim = (a, b, y, label) => `<path class="dim" d="M${a} ${y}H${b}"/><text class="measure" x="${(a+b)/2}" y="${y-9}" text-anchor="middle">${label}</text>`;
  const vDim = (at, y1, y2, label) => `<path class="dim" d="M${at} ${y1}V${y2}"/><text class="measure" transform="translate(${at-8} ${(y1+y2)/2}) rotate(-90)" text-anchor="middle">${label}</text>`;
  const port = (at, style) => `<g class="${style}"><circle cx="${at}" cy="${pipeY}" r="13"/><circle cx="${at}" cy="${pipeY}" r="7"/><path d="M${at-18} ${pipeY}h36m-18 -17v34"/></g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 794 1123" role="img" aria-labelledby="elevation-title elevation-description">
  <title id="elevation-title">D 墙花洒冷热水口定位立面</title>
  <desc id="elevation-description">正对淋浴花洒墙，标出毛坯阳角至冷热水口，以及左右留白及贴砖后偏移。</desc>
  <style>
    svg {width:100%; height:auto; display:block; background:#fff; color:#1b292c; font-family:system-ui,"PingFang SC","Microsoft YaHei",sans-serif}
    text {fill:#1b292c; font-size:15px} .title{font-size:29px;font-weight:700} .sub{font-size:15px;fill:#506368}
    .section{font-size:16px;font-weight:700} .measure{font-weight:650;font-size:15px;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round}
    .outline{fill:none;stroke:#213238;stroke-width:1.7} .witness{fill:none;stroke:#89979b;stroke-width:.9}
    .dim{fill:none;stroke:#26393d;stroke-width:1;marker-start:url(#arrow);marker-end:url(#arrow)}
    .guide{fill:none;stroke-width:1.2;stroke-dasharray:6 4} .rough{stroke:#2b776d} .actual{stroke:#b66d21}
    .rough-text{fill:#24675d} .actual-text{fill:#96510e} .finish{stroke:#477782}
    .warm,.cold{fill:#fff;stroke-width:1.7} .warm{stroke:#a02f2b} .cold{stroke:#185983}
    .red{fill:#9b2624} .blue{fill:#185983} .note{fill:#506368;font-size:13px}
  </style>
  <defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 10 5 0 9z" fill="#26393d"/></marker></defs>
  <rect width="794" height="1123" fill="#fff"/>
  <text class="title" x="36" y="57">D 墙花洒冷热水口定位立面</text>
  <text class="sub" x="36" y="84">西侧卫生间 · 正对花洒墙 · 现场核对用 · 单位 mm</text>
  <path class="witness" d="M36 102H758"/>
  <text x="${left-12}" y="${top+22}" text-anchor="end">包管外阳角</text>
  <text x="${right+13}" y="${top+22}">右侧阴角</text>
  <path class="witness" d="M${left} 117V${top-3}M${right} 117V${top-3}"/>
  ${hDim(left,right,132,`${width}（毛坯实测）`)}
  <path class="witness" d="M163 ${top}H${left-5}M163 ${floor}H${left-5}M${right+5} ${top}H560M${right+5} ${floor}H560M${cold+19} ${pipeY}H560"/>
  <rect class="outline" x="${left}" y="${top}" width="${right-left}" height="${floor-top}"/>
  ${vDim(163,top,floor,`毛坯地至吊顶线 ≈ ${survey.ceilingHeight}`)}
  ${vDim(549,top,pipeY,`至吊顶线 ≈ ${heightToCeiling}`)}
  ${vDim(549,pipeY,floor,`离毛坯地 ≈ ${survey.portHeight}`)}
  <path class="guide rough" d="M${rough} ${top+2}V${floor-1}"/>
  <path class="guide actual" d="M${actual} ${top+2}V${floor-1}"/>
  <text class="rough-text" x="${left+11}" y="304">毛坯墙中线</text>
  <text class="rough-text" x="${left+11}" y="326">${roughCenter}</text>
  <path class="witness" d="M${left+43} 321H${rough}"/>
  <text class="actual-text" x="${right-11}" y="369" text-anchor="end">水口中线</text>
  <text class="actual-text" x="${right-11}" y="391" text-anchor="end">${waterCenter}</text>
  <path class="witness" d="M${actual} 386H${right-43}"/>
  <path class="witness" d="M${hot} ${dimY-16}V${pipeY-21}M${cold} ${dimY-16}V${pipeY-21}"/>
  ${hDim(left,hot,dimY,survey.hotX)}
  ${hDim(hot,cold,dimY,survey.portSpacing)}
  ${hDim(cold,right,dimY,width-coldX)}
  ${port(hot,'warm')}${port(cold,'cold')}
  <path class="witness" d="M${hot-9} ${pipeY+15}l-38 30h-28M${cold+9} ${pipeY+15}l24 30h15"/>
  <text class="red" x="${hot-75}" y="${pipeY+66}" text-anchor="middle">左热</text>
  <text class="blue" x="${cold+51}" y="${pipeY+66}" text-anchor="middle">右冷</text>
  <path class="guide finish" d="M${left} ${finishFloor}H${right}"/>
  <path class="witness" d="M${right+8} ${finishFloor}H557m0 0 28 -23h9"/>
  <text class="note" x="597" y="${finishFloor-18}">贴砖完成地面</text>
  <text class="note" x="597" y="${finishFloor+4}">水口离完成地 ≈ ${survey.finishPortHeight}</text>
  <text class="note" x="${right-8}" y="${floor+22}" text-anchor="end">毛坯地面</text>
  <text class="section" x="595" y="229">转角俯视示意</text>
  <path class="outline" d="M604 258v52h110v30"/>
  <path class="witness" d="M601 257h-13m13 53h-13"/>
  ${vDim(590,258,310,survey.returnDepth)}
  <text class="note" x="607" y="334">包管侧面</text>
  <text class="note" x="607" y="353">230 为垂直 D 墙的进深</text>
  <path class="witness" d="M36 831H758"/>
  <text class="section" x="36" y="861">贴砖前后中心与两边留白</text>
  <text class="sub" x="36" y="883">两边留白分别量至热、冷水口中心。贴砖后按参考收口各向左移约 18 估算。</text>
  <text class="section" x="43" y="925">参照面</text>
  <text class="section" x="218" y="925">左边留白</text>
  <text class="section" x="360" y="925">右边留白</text>
  <text class="section" x="508" y="925">水口中线相对墙中线</text>
  <path class="witness" d="M36 938H758M36 977H758M36 1016H758"/>
  <text x="43" y="962">毛坯实测</text><text x="218" y="962">${survey.hotX}</text><text x="360" y="962">${width-coldX}</text><text class="actual-text" x="508" y="962">右偏 ${waterCenter-roughCenter}</text>
  <text x="43" y="1001">现水口保留 · 贴砖估算</text><text x="218" y="1001">约 ${survey.hotX-survey.finishLeftX}</text><text x="360" y="1001">约 ${survey.finishRightX-coldX}</text><text class="actual-text" x="508" y="1001">右偏约 ${finishOffset}（参考 55–60）</text>
  <text class="note" x="36" y="1050">现场复测两侧完成面边线、地砖完成标高，以及冷热水口中心距和水平度。</text>
  <text class="note" x="36" y="1074">由现场测量参考转绘。以标注尺寸和现场复核为准。俯视小图仅示意转角关系。</text>
  </svg>`;
}
