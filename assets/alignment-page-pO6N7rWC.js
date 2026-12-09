import{S as g}from"./config-D6AjNd0s.js";import{a as f}from"./field-layout-C6fvLywQ.js";/* empty css               */const{width:p,hotX:u,portSpacing:h,finishLeftX:_,finishRightX:r}=f,e=g[413],v=r-_,a=u+h/2,$=a-p/2,w=a-(_+r)/2,d=a-_-e.leftReach,m=r-a-e.rightReach,l=(v-e.width)/2;function c(s,o,t){return`<div class="alignment-diagram-row">
    <span>${s}</span>
    <div class="alignment-bar" style="grid-template-columns:${o}fr ${e.width}fr ${t}fr">
      <span>≈${Math.round(o)}</span><strong>花洒 ${e.width}</strong><span>≈${Math.round(t)}</span>
    </div>
  </div>`}function R({viewport:s,viewButtons:o}){const t=document.createElement("article");t.className="alignment-brief",t.innerHTML=`
    <header>
      <p class="alignment-location">西侧卫生间 · D 墙 · 面对花洒看左右</p>
      <h2>淋浴花洒水口定位确认单</h2>
    </header>
    <section aria-labelledby="alignment-measures">
      <h3 id="alignment-measures">现状尺寸</h3>
      <dl class="alignment-measures">
        <div><dt>毛坯墙净宽</dt><dd>${p} mm</dd></div>
        <div><dt>毛坯水口中线</dt><dd>右偏 ${$} mm</dd></div>
        <div><dt>贴砖后水口中线</dt><dd>估算右偏 ${w} mm</dd></div>
      </dl>
      <figure class="alignment-diagram">
        <figcaption>正对墙面，按 ${e.width} mm 花洒控制台比较左右留白（单位 mm）</figcaption>
        ${c("保留现状",d,m)}
        ${c("完成面居中",l,l)}
      </figure>
      <p>现位左右留白估算相差 <strong>${Math.round(d-m)} mm</strong>。贴砖后尺寸以现场复尺为准。</p>
    </section>
    <section aria-labelledby="alignment-options">
      <h3 id="alignment-options">请工长现场确认并回复</h3>
      <ol>
        <li><strong>放线复尺。</strong> 请按两侧贴砖完成面标出墙中线和现有水口中点，填下方实际偏差。</li>
        <li><strong>优先评估双口一同左移至完成面中线。</strong> 保持左热右冷，中心距 ${h} mm，核对水平、标高和出墙深度。请说明改动范围、回水与防水处理、费用、工期及复验办法。若建议保留，请现场摆出花洒供确认。</li>
        <li><strong>玻璃隔断单独确认。</strong> 若建议加玻璃挡水，请标出玻璃边线与通行净宽。花洒定位先确认，再安排封贴或玻璃打孔。</li>
      </ol>
    </section>
    <section aria-labelledby="alignment-record">
      <h3 id="alignment-record">现场结论</h3>
      <p>完成面净宽 ____ mm　距左完成面 ____ mm　距右完成面 ____ mm</p>
      <p>实际偏向 ____　偏移 ____ mm　处理方案 ____________________</p>
      <p>费用及工期 __________　负责人 __________　复验日期 __________</p>
    </section>`;const i=document.createElement("a");i.className="button download-link",i.href="#shower-layout",i.textContent="核对定位立面";const n=document.createElement("button");return n.className="button",n.type="button",n.textContent="打印 / 存为 PDF",n.addEventListener("click",()=>window.print()),o.append(i,n),s.append(t),{dispose(){t.remove(),i.remove(),n.remove()}}}export{R as mount};
