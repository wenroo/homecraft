import{c as $,m as w}from"./viewer-rFCgR3Vm.js";import{b as e,e as i,d as H}from"./config-DhheEVtZ.js";import{l as E,b as S}from"./model-CWMAC8iv.js";import"./config-DBZOMzbG.js";import"./sample-texture-7XBU7K3L.js";const a=w(e.width/2),b={inside:{label:"室内正立面",position:[a,1.29,4.3],target:[a,1.29,0],span:3.16},outside:{label:"公共侧正立面",position:[a,1.24,-4.3],target:[a,1.24,-.24],span:3.1},angle:{label:"斜视开合",position:[-2.45,1.6,-3.7],target:[a,1.08,-.25],span:3.08}};function x({viewport:r,panel:s,viewButtons:v},h){const o=$(r,{orthographic:!0,maxDistance:9});try{let c=function(){u.value=i.angle,f.value=`${i.angle}°`,d.update(i),o.requestRender()},g=function(t){for(const[m,n]of p)n.setAttribute("aria-pressed",m===t);l.textContent=t==="inside"?`室内侧 · 约 ${e.insideHeight} mm`:`公共侧 · ${e.outsideHeight} mm`,o.setView(b[t]),c()},y=function(t){return d.update(t),{image:o.capture(),lines:[`高门头防盗门 · ${H.label} · 开合 ${t.angle}°`,`公共侧 ${e.outsideHeight} mm · 室内侧约 ${e.insideHeight} mm · 门洞宽 ${e.openingWidth} mm`,`室内墙板到顶 ${e.ceiling} mm`]}};const d=S(o.scene,h),l=document.createElement("span");l.className="entry-view-size",r.append(l);const p=new Map;for(const[t,m]of Object.entries(b)){const n=document.createElement("button");n.className="button",n.type="button",n.textContent=m.label,n.addEventListener("click",()=>g(t)),v.append(n),p.set(t,n)}s.innerHTML=`
      <section class="panel-section">
        <h2>入户防盗门</h2>
        <dl class="stat-grid">
          <div><dt>公共侧门框 / 高门头</dt><dd>${e.outsideHeight} mm</dd></div>
          <div><dt>室内侧门框</dt><dd>约 ${e.insideHeight} mm</dd></div>
          <div><dt>图纸门洞宽</dt><dd>${e.openingWidth} mm</dd></div>
          <div><dt>室内到顶木饰面</dt><dd>${e.ceiling} mm</dd></div>
        </dl>
        <p class="entry-note">参考图的深灰竖纹门面、外露深色门框和高门头。高门头固定在门洞上方，室内两侧及门头上方为高庭橡木墙板。</p>
      </section>
      <section class="panel-section">
        <div class="section-heading"><label for="entry-angle">按实景示意右铰外开</label><output for="entry-angle"></output></div>
        <input id="entry-angle" type="range" min="0" max="90" step="1">
        <div class="choices">
          <button class="button" type="button" data-entry-angle="0">关闭</button>
          <button class="button" type="button" data-entry-angle="90">打开至 90°</button>
        </div>
        <p class="entry-note">门头两侧高度差约 ${e.outsideHeight-e.insideHeight} mm。门框厚度、锁具和过门石位置用于三维预览。</p>
      </section>`;const u=s.querySelector("#entry-angle"),f=s.querySelector('output[for="entry-angle"]');u.addEventListener("input",()=>{i.angle=u.valueAsNumber,c()});for(const t of s.querySelectorAll("[data-entry-angle]"))t.addEventListener("click",()=>{i.angle=Number(t.dataset.entryAngle),c()});return g("inside"),{getOptions:()=>({...i}),captureComparison(t){try{return[y(t),y(i)]}finally{c()}},dispose:o.dispose}}catch(d){throw o.dispose(),d}}async function C(){const r=await E();return{mount:s=>x(s,r)}}export{C as loadEntryScene};
