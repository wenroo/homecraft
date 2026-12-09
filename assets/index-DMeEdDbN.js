import{G as le,M as A,c as ce,H as de,g as me,f as he,m as M,w as ue,a as pe,v as we,S as fe,b as be}from"./paint-BxL97MxI.js";import{a as ge,m as ve,d as ye}from"./controls-BSI4Mnaq.js";import{W as te,T as oe}from"./config-D6AjNd0s.js";import{j as $e,k as Le,a as Se,w as u,f as Te,d as K,s as T}from"./options-BGNRo78b.js";import{t as se,b as ne,g as Me,a as Z}from"./app-C21kFLkw.js";import{c as Pe,a as Ce,b as m,w as xe,e as je,h as De,d as N,g as Ie,f as Oe}from"./tile-texture-CPPfxbpo.js";import{b as $,a as Ae}from"./fixtures-xz1f5LfP.js";import{m as _e}from"./plumbing-controls-DUEuSyg3.js";function Xe(l,o,b){const d=Object.entries(se);l.innerHTML=`
    <section class="panel-section">
      <h2>铺贴材料</h2>
      <div class="tile-products">${d.map(([i,e])=>`
        <div class="tile-product">
          <canvas class="tile-swatch" data-product="${i}" width="64" height="80" aria-hidden="true"></canvas>
          <div><strong>${e.label}</strong><small>${e.code}</small></div>
        </div>`).join("")}</div>
      <p class="bathroom-note">砖面来自上传的色卡。点选下方区域可比较三款瓷砖。</p>
    </section>
    <section class="panel-section">
      <h2>各面用砖</h2>
      ${Object.entries(ne).map(([i,e])=>`
        <label class="tile-select">${e}
          <select data-area="${i}">${d.map(([h,g])=>`
            <option value="${h}">${g.label}</option>`).join("")}</select>
        </label>`).join("")}
      <label class="tile-select">D 墙竖缝排法
        <select data-tile-layout>${Object.entries(oe).map(([i,e])=>`
          <option value="${i}">${e.label}（${e.segments}）</option>`).join("")}</select>
      </label>
    </section>
    <section class="panel-section">
      <h2>铺贴规格</h2>
      <p class="bathroom-note">墙砖 600 × 1200 mm 竖铺，地砖按图加工为 600 × 600 mm。</p>
      <p class="bathroom-note">商家图参考分砖；湿区和 D 墙按实砌 ${te} mm。湿区地砖 ${$e} mm（由干湿分界往里），干区 ${Le} mm（从门侧起）。</p>
      <a class="tile-link" href="#shower">查看花洒与净距</a>
    </section>`;for(const[i,e]of d){const h=l.querySelector(`[data-product="${i}"]`);h.style.backgroundColor=e.baseColor;const{sample:g}=Me(i);h.getContext("2d").drawImage(g.image,...g.rect,0,0,h.width,h.height)}const f=[...l.querySelectorAll("[data-area]")],a=l.querySelector("[data-tile-layout]");for(const i of f)i.addEventListener("change",()=>o(i.dataset.area,i.value));return a.addEventListener("change",()=>b(a.value)),(i,e)=>{for(const h of f)h.value=i[h.dataset.area];a.value=e}}const{entryX:x,farX:V,dryZ:G,windowZ:L,wetStartX:J,height:Fe,wetDrop:q,door:p,window:s,niche:R}=m;function Q(l,o,b,d,f=!1){const a=f?new we:new fe;return a.moveTo(l,o),a.lineTo(l+b,o),a.lineTo(l+b,o+d),a.lineTo(l,o+d),a.closePath(),a}function ke(l){const o=new le;l.add(o);const b=[],d=new A({color:Pe,roughness:.6}),f=new A({color:10854546,roughness:.85}),a=new A({color:Ce,emissive:5864320,emissiveIntensity:.45,roughness:.35}),i=new A({color:8748915,roughness:.7});function e({pattern:c,origin:F,angle:w=0,floor:k=!1,hole:D}){const{w:Y,h:z}=c,B=Q(0,0,Y,z);D&&B.holes.push(Q(...D,!0));const E=new ue(B),H=E.attributes.position,re=E.attributes.uv;for(let O=0;O<H.count;O++)re.setXY(O,H.getX(O)/Y,H.getY(O)/z);E.scale(.001,.001,.001);const U=new A({roughness:.75}),I=new pe(E,U);return I.rotation.set(k?-Math.PI/2:0,w,0,"YXZ"),I.position.fromArray(F.map(M)),I.receiveShadow=!0,o.add(I),b.push({material:U,pattern:c}),I}e({pattern:u.a,origin:[V,u.a.bottom,0],angle:-Math.PI/2}),e({pattern:u.b,origin:[V,u.b.bottom,L],angle:Math.PI,hole:[s.fromA,s.sill-u.b.bottom,s.width,s.head-s.sill]}),e({pattern:u.c,origin:[x,u.c.bottom,L],angle:Math.PI/2,hole:[m.width-p.offset-p.width,0,p.width,p.head]}),e({pattern:u.dryD,origin:[x,u.dryD.bottom,G]});const h={pattern:u.niche,origin:[0,u.niche.bottom,G],angle:-Math.PI/2},g=e(h),_=e({...h,hole:[R.offset,R.sill,R.width,R.height]}),v=Se();o.add(v),e({pattern:u.wetD,origin:[0,u.wetD.bottom,0]}),e({pattern:K.dry,origin:[x,0,G],angle:-Math.PI/2,floor:!0}),e({pattern:K.wet,origin:[J,-q,0],angle:-Math.PI/2,floor:!0}),$(o,[12,q,L],[J-6,-q/2,L/2],i);const y=V-s.fromA-s.width/2,S=s.head-s.sill,P=s.sill+S/2,t=L+s.recess-Ie;for(const c of[y-s.width/2,y+s.width/2])$(o,[19,S,s.recess],[c,P,L+s.recess/2],f),$(o,[34,S,38],[c,P,t],d);for(const c of[s.sill,s.head])$(o,[s.width,18,s.recess],[y,c,L+s.recess/2],f);for(const c of[s.sill,...xe,s.head])$(o,[s.width,32,38],[y,c,t],d);$(o,[s.width-25,S-25,12],[y,P,t],a);const n=G+p.offset;for(const c of[n,n+p.width])$(o,[62,p.head,24],[x-N,p.head/2,c],d);$(o,[62,28,p.width+24],[x-N,p.head,n+p.width/2],d),$(o,[95,16,p.width],[x-N,3,n+p.width/2],i),Ae(o);const r=ce(je,Fe);r.visible=!1,o.add(r);const j=new de(16774889,5792093,1.95),C=new me(14872826,1.25);C.position.set(-2,5,3.5);const X=new he(14413560,8,4);return X.position.set(M(y),1.8,M(L-300)),l.add(j,C,X),{setCeilingVisible(c){r.visible=c},setNiche(c){g.visible=!c,_.visible=v.visible=c},updateTiles(c,F){for(const w of b){const k=c[w.pattern.area],D=w.pattern.area==="wetWall"?F:"";w.key===k&&w.layout===D||(w.material.map?.dispose(),w.material.map=De(Te(w.pattern,c,F)),w.material.needsUpdate=!0,w.key=k,w.layout=D)}}}}const W=[M((m.farX+m.entryX)/2),.68,M((m.windowZ+m.dryZ)/2)],ee={overview:{label:"卫生间全景",position:[-3.3,4.15,3.8],target:W,span:4.35},entry:{label:"从门口看",position:[M(m.entryX+100),1.56,.27],target:[.49,1.14,.81],fov:64},top:{label:"顶视排布",position:[W[0],6,W[2]+.001],target:W,span:3.2},shower:{label:"淋浴 D 墙",position:[.42,1.62,3.2],target:[.4,1.12,0],span:2.92}};function ae({viewport:l,panel:o,viewButtons:b},d){let f="overview";const a=be(l,{orthographic:!0,onFrame:e=>i?.drawLabels(e)});let i;try{let _=function(t,n){e.updateTiles(n,t.tileLayout),e.setNiche(t.showNiche),h?.(t),i.update({...t,showGuides:!d&&f==="shower"&&t.showGuides}),a.requestRender()},v=function(){_(T,Z)},y=function(t){f=t,e.setCeilingVisible(t==="entry"||t==="shower");for(const[n,r]of g)r.setAttribute("aria-pressed",n===t);a.setView(ee[t]),v()},S=function(){return{shower:{...T},tiles:{...Z}}},P=function({shower:t,tiles:n}){_(t,n);const r=Object.entries(ne).map(([C,X])=>`${X}：${se[n[C]].code}`),j=d?[...r,`D 墙 ${oe[t.tileLayout].segments} mm · 墙砖 600 × 1200 · 地砖 600 × 600 mm`]:[...ye(t),...r];return{image:a.capture(),lines:j}};const e=ke(a.scene),h=d?null:Oe(a.scene);i=ge(a.scene,l,-M(m.wetDrop));const g=new Map;for(const[t,n]of Object.entries(ee)){const r=document.createElement("button");r.type="button",r.className="button",r.textContent=n.label,r.addEventListener("click",()=>y(t)),g.set(t,r),b.append(r)}if(d)Xe(o,(n,r)=>{Z[n]=r,v()},n=>{T.tileLayout=n,v()})(Z,T.tileLayout);else{const t=document.createElement("div"),n=document.createElement("div");t.innerHTML=`
        <section class="panel-section">
          <h2>卫生间定位</h2>
          <dl class="stat-grid">
            <div><dt>铺贴图内尺寸</dt><dd>${m.width} × ${m.length} mm</dd></div>
            <div><dt>实砌淋浴区</dt><dd>${m.wetLength} × ${m.windowZ} mm</dd></div>
            <div><dt>C 墙门洞</dt><dd>${m.door.width} mm</dd></div>
            <div><dt>B 墙窗洞</dt><dd>${m.window.width} mm</dd></div>
          </dl>
          <p class="bathroom-note">从 C 墙门口进入，左侧为 D 墙包管与马桶位，右侧为 B 墙窗与台盆位，尽头为 A 墙。</p>
          <p class="bathroom-note">商家铺贴图用于参考分砖。湿区和 D 墙按实砌 ${te} mm，干湿分界以包管阳角为准。</p>
          <p class="bathroom-note">窗台和门洞标高、壁龛、下沉 ${m.wetDrop} mm、洁具外形均为示意。</p>
          <div class="tile-nav"><a class="tile-link" href="#shower">淋浴区详情</a><a class="tile-link" href="#tiles">瓷砖专栏</a></div>
        </section>`,o.replaceChildren(t,n),_e(t,v);const r=ve(n,(j,C)=>{T[j]=C,v(),r(T)});r(T)}return y(d?"top":"overview"),{getOptions:S,captureComparison(t){const n=S();try{return[P(t),P(n)]}finally{v()}},dispose:a.dispose}}catch(e){throw a.dispose(),e}}const Ee=l=>ae(l,!1),ie=l=>ae(l,!0),Ye=Object.freeze(Object.defineProperty({__proto__:null,mount:Ee,mountTiles:ie},Symbol.toStringTag,{value:"Module"})),ze=Object.freeze(Object.defineProperty({__proto__:null,mount:ie},Symbol.toStringTag,{value:"Module"}));export{ze as a,Ye as i};
