import{m as n,c as M,h as O,G as B,V as b,L as D,i as G,p as N}from"./viewer-rFCgR3Vm.js";import{a as j,m as L,s as V,d as C}from"./config-DBZOMzbG.js";import{l as F,b as T}from"./model-BbqjXzNx.js";import"./sample-texture-7XBU7K3L.js";import"./photometry-BYxPbOC6.js";import"./dining-fKN8cJyd.js";function z($,a,H){const x=new O,t=new B,o=[],v=H.map(({text:g,start:c,end:h})=>{const[i,d]=c,[y,u]=h,r=.37,s=d===u,f=s?0:13,l=s?13:0;o.push(new b(n(i),n(d),r),new b(n(y),n(u),r),new b(n(i-f),n(d-l),r),new b(n(i+f),n(d+l),r),new b(n(y-f),n(u-l),r),new b(n(y+f),n(u+l),r));const m=document.createElement("span");return m.className="hud-label hud-offset",m.textContent=g,m.hidden=!0,a.append(m),{label:m,anchor:new b(n((i+y)/2),n((d+u)/2+(s?33:0)),r)}});return x.setFromPoints(o),t.add(new D(x,new G({color:16761982,depthTest:!1}))),$.add(t),{update(g,c){t.visible=g;for(const{label:h,anchor:i}of v)g?N(h,i.clone(),c,a):h.hidden=!0}}}function P({viewport:$,panel:a,viewButtons:H},x){const t=j,o=C,v=t.height,g="左铰链内开",c=n(t.width/2),h={front:{label:"正立面",position:[c,1.31,4.4],target:[c,1.31,0],span:3.1},angle:{label:"过道斜视",position:[3.5,1.78,3.8],target:[c,1.23,0],span:3.1},top:{label:"俯视开合",position:[c,5.3,.18],target:[c,0,.175],span:3.15}},i=t.leftReturn+t.openingWidth,d=t.width-i,y=[{text:`总宽 ${t.width} mm`,start:[0,-115],end:[t.width,-115]},{text:`立面高 ${v} mm`,start:[t.width+190,0],end:[t.width+190,v]},{text:`门洞 ${t.openingWidth} mm`,start:[t.leftReturn,t.openingHeight+74],end:[i,t.openingHeight+74]},{text:`洞高 ${t.openingHeight} mm`,start:[i+110,0],end:[i+110,t.openingHeight]}];let u="front",r=!1;const s=M($,{orthographic:!0,maxDistance:9,onFrame(l){f?.update(r&&u!=="top",l)}});let f;try{let S=function(e){l.update({...e,topView:u==="top"}),s.requestRender()},k=function(){S(o),R.value=o.angle,A.value=`${o.angle}°`;for(const e of q)e.setAttribute("aria-pressed",e.dataset.style===o.style)},E=function(e){u=e;for(const[w,p]of m)p.setAttribute("aria-pressed",w===e);s.setView(h[e]),k()},W=function(e){return S(e),{image:s.capture(),lines:[`${V[e.style]} · ${L.label} ${L.code} · ${g} ${e.angle}°`,`墙面 ${t.width} × ${v} mm · 门洞 ${t.openingWidth} × ${t.openingHeight} mm`,`左垛 ${t.leftReturn} mm · 右墙按 ${d} mm 建模 · 门扇预览厚度 ${t.leafThickness} mm`]}};const l=T(s.scene,x,{dimensions:t});f=z(s.scene,$,y);const m=new Map;for(const[e,w]of Object.entries(h)){const p=document.createElement("button");p.type="button",p.className="button",p.textContent=w.label,p.addEventListener("click",()=>E(e)),H.append(p),m.set(e,p)}a.innerHTML=`
      <section class="panel-section">
        <div class="section-heading"><h2>门墙做法</h2><span>${L.label} ${L.code}</span></div>
        <div class="choices">${Object.entries(V).map(([e,w])=>`
          <button class="choice" type="button" data-style="${e}" aria-pressed="false">${w}</button>`).join("")}</div>
        <div class="section-heading"><label for="door-angle">${g}</label><output for="door-angle"></output></div>
        <input id="door-angle" type="range" min="0" max="90" step="1">
        <div class="choices">
          <button class="button" type="button" data-angle="0">关闭</button>
          <button class="button" type="button" data-angle="90">打开至 90°</button>
        </div>
        <label class="guides-toggle"><input type="checkbox" data-door-dimensions> 显示立面尺寸</label>
      </section>

      <section class="panel-section">
        <h2>毛坯尺寸</h2>
        <dl class="stat-grid">
          <div><dt>墙面宽 × 高</dt><dd>${t.width} × ${t.height} mm</dd></div>
          <div><dt>门洞宽 × 高</dt><dd>${t.openingWidth} × ${t.openingHeight} mm</dd></div>
          <div><dt>左侧墙垛</dt><dd>${t.leftReturn} mm</dd></div>
          <div><dt>右墙建模宽度</dt><dd>${d} mm</dd></div>
          <div><dt>毛坯墙厚</dt><dd>${t.masonry} mm</dd></div>
          <div><dt>门扇目标厚度</dt><dd>${t.leafMin}–${t.leafMax} mm</dd></div>
        </dl>
        <p class="door-note">PDF 右墙记为 ${t.reportedRight} mm。按总宽、左垛和门洞闭合后为 ${d} mm，差 ${t.reportedRight-d} mm待复尺。</p>
      </section>
      <section class="panel-section">
        <h2>立面与现场定位</h2>
        <p class="door-note">骨骼线顶横缝齐 ${t.openingHeight} mm 门头。左侧为阴角，右墙预留 86 开关位，竖缝避开开关。</p>
        <p class="door-note">护墙板加基层凸出目标 ≤${t.maxBuildout} mm。吊顶、下横缝、开关精确位置及门缝为示意。</p>
      </section>`;const R=a.querySelector("#door-angle"),A=a.querySelector('output[for="door-angle"]'),q=a.querySelectorAll("[data-style]");R.addEventListener("input",()=>{o.angle=R.valueAsNumber,k()});for(const e of q)e.addEventListener("click",()=>{o.style=e.dataset.style,k()});for(const e of a.querySelectorAll("[data-angle]"))e.addEventListener("click",()=>{o.angle=Number(e.dataset.angle),k()});return a.querySelector("[data-door-dimensions]").addEventListener("change",e=>{r=e.target.checked,s.requestRender()}),E("front"),{getOptions:()=>({...o}),captureComparison(e){try{return[W(e),W(o)]}finally{S(o)}},dispose:s.dispose}}catch(l){throw s.dispose(),l}}async function U(){const $=await F();return{mount:a=>P(a,$)}}export{U as loadDoorScene};
