const t={width:800,returnDepth:230,hotX:365,portSpacing:150,portHeight:1050,ceilingHeight:2400,finishPortHeight:1e3,finishLeftX:-18,finishRightX:782},f=t.hotX+t.portSpacing,M=t.width/2,y=(t.hotX+f)/2,X=(t.finishLeftX+t.finishRightX)/2,D=y-X;function z(){const r=t.width,l=.26,s=276,e=168,i=s+r*l,a=e+t.ceilingHeight*l,H=t.ceilingHeight-t.portHeight,o=e+H*l,p=a-(t.portHeight-t.finishPortHeight)*l,g=n=>s+l*n,h=g(t.hotX),c=g(f),k=g(M),v=g(y),$=o-58,u=(n,x,d,m)=>`<path class="dim" d="M${n} ${d}H${x}"/><text class="measure" x="${(n+x)/2}" y="${d-9}" text-anchor="middle">${m}</text>`,w=(n,x,d,m)=>`<path class="dim" d="M${n} ${x}V${d}"/><text class="measure" transform="translate(${n-8} ${(x+d)/2}) rotate(-90)" text-anchor="middle">${m}</text>`,b=(n,x)=>`<g class="${x}"><circle cx="${n}" cy="${o}" r="13"/><circle cx="${n}" cy="${o}" r="7"/><path d="M${n-18} ${o}h36m-18 -17v34"/></g>`;return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 794 1123" role="img" aria-labelledby="elevation-title elevation-description">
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
  <text x="${s-12}" y="${e+22}" text-anchor="end">包管外阳角</text>
  <text x="${i+13}" y="${e+22}">右侧阴角</text>
  <path class="witness" d="M${s} 117V${e-3}M${i} 117V${e-3}"/>
  ${u(s,i,132,`${r}（毛坯实测）`)}
  <path class="witness" d="M163 ${e}H${s-5}M163 ${a}H${s-5}M${i+5} ${e}H560M${i+5} ${a}H560M${c+19} ${o}H560"/>
  <rect class="outline" x="${s}" y="${e}" width="${i-s}" height="${a-e}"/>
  ${w(163,e,a,`毛坯地至吊顶线 ≈ ${t.ceilingHeight}`)}
  ${w(549,e,o,`至吊顶线 ≈ ${H}`)}
  ${w(549,o,a,`离毛坯地 ≈ ${t.portHeight}`)}
  <path class="guide rough" d="M${k} ${e+2}V${a-1}"/>
  <path class="guide actual" d="M${v} ${e+2}V${a-1}"/>
  <text class="rough-text" x="${s+11}" y="304">毛坯墙中线</text>
  <text class="rough-text" x="${s+11}" y="326">${M}</text>
  <path class="witness" d="M${s+43} 321H${k}"/>
  <text class="actual-text" x="${i-11}" y="369" text-anchor="end">水口中线</text>
  <text class="actual-text" x="${i-11}" y="391" text-anchor="end">${y}</text>
  <path class="witness" d="M${v} 386H${i-43}"/>
  <path class="witness" d="M${h} ${$-16}V${o-21}M${c} ${$-16}V${o-21}"/>
  ${u(s,h,$,t.hotX)}
  ${u(h,c,$,t.portSpacing)}
  ${u(c,i,$,r-f)}
  ${b(h,"warm")}${b(c,"cold")}
  <path class="witness" d="M${h-9} ${o+15}l-38 30h-28M${c+9} ${o+15}l24 30h15"/>
  <text class="red" x="${h-75}" y="${o+66}" text-anchor="middle">左热</text>
  <text class="blue" x="${c+51}" y="${o+66}" text-anchor="middle">右冷</text>
  <path class="guide finish" d="M${s} ${p}H${i}"/>
  <path class="witness" d="M${i+8} ${p}H557m0 0 28 -23h9"/>
  <text class="note" x="597" y="${p-18}">贴砖完成地面</text>
  <text class="note" x="597" y="${p+4}">水口离完成地 ≈ ${t.finishPortHeight}</text>
  <text class="note" x="${i-8}" y="${a+22}" text-anchor="end">毛坯地面</text>
  <text class="section" x="595" y="229">转角俯视示意</text>
  <path class="outline" d="M604 258v52h110v30"/>
  <path class="witness" d="M601 257h-13m13 53h-13"/>
  ${w(590,258,310,t.returnDepth)}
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
  <text x="43" y="962">毛坯实测</text><text x="218" y="962">${t.hotX}</text><text x="360" y="962">${r-f}</text><text class="actual-text" x="508" y="962">右偏 ${y-M}</text>
  <text x="43" y="1001">现水口保留 · 贴砖估算</text><text x="218" y="1001">约 ${t.hotX-t.finishLeftX}</text><text x="360" y="1001">约 ${t.finishRightX-f}</text><text class="actual-text" x="508" y="1001">右偏约 ${D}（参考 55–60）</text>
  <text class="note" x="36" y="1050">现场复测两侧完成面边线、地砖完成标高，以及冷热水口中心距和水平度。</text>
  <text class="note" x="36" y="1074">由现场测量参考转绘。以标注尺寸和现场复核为准。俯视小图仅示意转角关系。</text>
  </svg>`}function V({viewport:r,viewButtons:l}){const s=document.createElement("article");s.className="shower-elevation",s.innerHTML=z();const e=document.createElement("button");return e.className="button",e.type="button",e.textContent="打印 / 存为 PDF",e.addEventListener("click",()=>window.print()),l.append(e),r.append(s),{dispose(){s.remove(),e.remove()}}}export{V as mount};
