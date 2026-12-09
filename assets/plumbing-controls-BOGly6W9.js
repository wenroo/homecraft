import{p as o,i as a}from"./tile-texture-BA7ir_D6.js";function u(n,p,{showerOnly:t=!1}={}){const e=document.createElement("section");e.className="panel-section";const i=Object.values(o).map(({color:l,label:c})=>`<span><span aria-hidden="true" style="color:${l}">●</span> ${c}</span>`).join("");e.innerHTML=`
    <h2>卫生间水路</h2>
    <label class="guides-toggle"><input type="checkbox" data-pipes> 显示水管走向</label>
    <p class="guide-key">${i}</p>
    <p class="guide-key">包管内有热水供水、热水回水和冷水。热水在淋浴 D 墙背后接入专用回水管，沿橙色箭头方向回到卫生间外的热水器，形成零冷水循环。</p>
    ${t?"":'<p class="guide-key">面盆预留冷热水口及独立排水。冷水从包管下部沿 D 墙向左分支至马桶。</p>'}
    <p class="guide-key">暗管位置、管径和标高按示意绘制，图中未标热水器机位。</p>`,n.append(e);const s=e.querySelector("[data-pipes]");s.checked=a.visible,s.addEventListener("change",()=>{a.visible=s.checked,p()})}export{u as m};
