import{G as W,g as y,m as p,p as x,V as w}from"./viewer-rFCgR3Vm.js";import{S,m as C,W as D,j as O,D as j,k as v,l as L,T as N,n as q,C as A}from"./tile-texture-De7sP99Q.js";import{c as V,i as R,b as _}from"./options--oh2OtJo.js";function U(s,n,d=0){const c=new W;c.position.y=d,s.add(c);const a=["left","right","offset"].map(e=>{const l=document.createElement("span");return l.className=`hud-label hud-${e}`,l.hidden=!0,l.setAttribute("aria-hidden","true"),n.append(l),l});let o,m,u,i,t=!0;return{update(e){const l=!i||["model","cx","cy"].some(h=>i[h]!==e[h]);(l||i.showerColor!==e.showerColor)&&(o&&y(o),o=V(e),c.add(o)),l&&(m&&y(m),m=R(e),c.add(m)),(!i||i.cx!==e.cx||i.model!==e.model)&&(u&&y(u),u=_(e),c.add(u)),o.visible=t,m.visible=e.showGuides&&t,i={...e}},setEquipmentVisible(e){t=e,o.visible=e,m.visible=e&&i.showGuides},drawLabels(e){if(!t||!i?.showGuides){a.forEach(T=>{T.hidden=!0});return}const l=S[i.model],{leftGap:h,rightGap:$,rightEdge:r,offset:g}=C(i),f=d+p(i.cy-l.height/2-80),G=p(l.depth)+.03;a[0].textContent=`左净距 ${h} mm`,a[1].textContent=`右净距 ${$} mm`,a[2].textContent=g===0?"水口居中":`水口${g>0?"右偏":"左偏"} ${Math.abs(g)} mm`,x(a[0],new w(p(h/2),f,G),e,n),x(a[1],new w(p((r+D)/2),f,G),e,n),x(a[2],new w(p((O+i.cx)/2),d+p(i.cy+320),.02),e,n)}}}const H=[[L.cx,"现状不改管"],[O,"改管居中"]],E=[["offset","水口中心偏移"],["dVal","热水口距左阳角 D"],["leftGap","置物架左端净距"],["rightGap","置物架右端净距"]];function k({dVal:s,minD:n,leftGap:d,rightGap:c}){const a=[];return n&&s<n&&a.push(`热水口距左阳角低于厂家要求的 ${n} mm`),d<0&&a.push(`置物架左端超出阳角 ${-d} mm`),c<0?a.push(`置物架右端进入转角墙 ${-c} mm`):c<50&&a.push(`置物架离右侧转角墙仅 ${c} mm`),a}function I(s){return s===0?"居中":`${s>0?"右偏":"左偏"} ${Math.abs(s)} mm`}function F(s){const{model:n,cx:d,cy:c,tileLayout:a,showerColor:o}=s,m=C(s),{dVal:u,leftGap:i,rightGap:t}=m,{x:e,z:l}=q(s);return[`${S[n].label} ${n} mm · ${A[o]} · D 墙${N[a].label}`,`水口中心距左阳角 ${d} mm · 距完成地面 ${c} mm`,`热水口 D 值 ${u} mm · 左净距 ${i} mm · 右净距 ${t} mm`,`地漏中心距左阳角 ${e} mm、距 D 墙 ${l} mm（示意）`,s.showNiche?`有壁龛 · 按净深 ${v.depth} mm 示意`:"无壁龛",...k(m)]}function b(s,n){return`<div class="choices">${n.map(([d,c,a])=>`
    <button class="choice" type="button" data-key="${s}" data-value="${d}" aria-pressed="false">
      <span>${c}</span>${a?`<small>${a}</small>`:""}
    </button>`).join("")}</div>`}function B(s,n){s.innerHTML=`
    <section class="panel-section">
      <div class="section-heading"><h2>尺寸核对</h2><span>D 墙净宽 ${D} mm</span></div>
      <dl class="stat-grid">${E.map(([t,e])=>`
        <div><dt>${e}</dt><dd data-stat="${t}"></dd></div>`).join("")}</dl>
      <ul class="alerts" aria-live="polite"></ul>
    </section>
    <section class="panel-section">
      <h2>花洒款式</h2>
      ${b("model",Object.entries(S).sort(([t],[e])=>+(e===L.model)-+(t===L.model)).map(([t,e])=>[t,`${e.width} mm ${e.label}`,e.barWidth?`顶喷 Ø${e.headDiameter} · 扁杆 ${e.barWidth} mm`:`左 ${e.leftReach} / 右 ${e.rightReach} mm`]))}
    </section>
    <section class="panel-section">
      <h2>地漏与壁龛</h2>
      <p class="guide-key">顶喷下方 · ${j.width} mm 方形地漏 · 回字形切砖示意</p>
      <output class="guide-key" data-drain-position></output>
      <label class="guides-toggle">
        <input type="checkbox" id="toggle-niche"> 预览左侧壁龛
      </label>
      <p class="guide-key">暂按完成面净深 ${v.depth} mm，洞口宽 ${v.width} mm 示意。</p>
    </section>
    <section class="panel-section">
      <div class="section-heading"><label for="slider-cx">水口中心距左阳角</label><output for="slider-cx"></output></div>
      ${b("cx",H.map(([t,e])=>[t,e,`${t} mm`]))}
      <input id="slider-cx" type="range" min="360" max="480" step="5">
      <div class="section-heading range-labels"><span>360 mm</span><span>480 mm</span></div>
      <div class="section-heading"><label for="slider-cy">水口距完成地面</label><output for="slider-cy"></output></div>
      <input id="slider-cy" type="range" min="950" max="1150" step="10">
    </section>
    <section class="panel-section">
      <h2>D 墙瓷砖排版</h2>
      ${b("tileLayout",Object.entries(N).map(([t,e])=>[t,e.label,e.segments]))}
      <h2>花洒颜色</h2>
      ${b("showerColor",Object.entries(A))}
      <label class="guides-toggle">
        <input id="toggle-guides" type="checkbox"> 显示辅助线和净距标注
      </label>
      <p class="guide-key"><span class="line wall-line"></span>墙面中心 <span class="line pipe-line"></span>水口中心</p>
    </section>`;const d=[...s.querySelectorAll("[data-key]")],c=["cx","cy"].map(t=>({key:t,input:s.querySelector(`#slider-${t}`),output:s.querySelector(`output[for="slider-${t}"]`)})),a=s.querySelector("#toggle-guides"),o=s.querySelector("#toggle-niche"),m=s.querySelector("[data-drain-position]"),u=s.querySelector(".alerts"),i=Object.fromEntries(E.map(([t])=>[t,s.querySelector(`[data-stat="${t}"]`)]));return d.forEach(t=>t.addEventListener("click",()=>{const{key:e,value:l}=t.dataset;n(e,e==="cx"?Number(l):l)})),c.forEach(({key:t,input:e})=>e.addEventListener("input",()=>n(t,e.valueAsNumber))),a.addEventListener("change",()=>n("showGuides",a.checked)),o.addEventListener("change",()=>n("showNiche",o.checked)),t=>{const e=C(t);d.forEach(r=>{r.setAttribute("aria-pressed",String(t[r.dataset.key])===r.dataset.value)}),c.forEach(({key:r,input:g,output:f})=>{g.value=t[r],f.value=`${t[r]} mm`}),a.checked=t.showGuides,o.checked=t.showNiche;const l=q(t);m.value=`中心距左阳角 ${l.x} mm，距 D 墙 ${l.z} mm（示意）`,E.forEach(([r])=>{i[r].textContent=r==="offset"?I(e.offset):`${e[r]} mm`}),i.dVal.classList.toggle("warning",e.dVal<e.minD),i.leftGap.classList.toggle("warning",e.leftGap<40),i.rightGap.classList.toggle("warning",e.rightGap<50);const h=k(e),$=h.length?h:[e.minD?"当前净距和 D 值符合已录入的条件。":"当前置物架两侧有余量，水口定位按该款完整安装图复核。"];u.classList.toggle("warning",h.length>0),u.textContent!==$.join("")&&u.replaceChildren(...$.map(r=>{const g=document.createElement("li");return g.textContent=r,g}))}}export{U as a,F as d,B as m};
