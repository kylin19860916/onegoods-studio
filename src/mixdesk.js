import data from './mixdesk-data.json';

const locale = document.documentElement.lang;
export const pick = (labels) => labels[locale === 'en' ? 2 : locale === 'zh-Hans' ? 1 : 0];
export const t = (...labels) => pick(labels);
export const escapeText = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
export const specFor = (product) => data.goods[product?.id];
export const photoFor = (product) => specFor(product)?.image;
export const cutoutFor = (product) => specFor(product)?.cutout || photoFor(product);
export const priceLabel = (product) => product?.price != null && !(typeof product.price==='string'&&!product.price.trim()) && Number.isFinite(Number(product.price))
  ? 'NT$' + Number(product.price).toLocaleString() : '';
export const materialLabel = (ids=[]) => ids.map(id => pick(data.materials[id].short)).join('＋') + (ids.length ? ' PLA' : '');
export const colorLabel = (ids=[]) => ids.map(id => pick(data.colors[id].label)).join('・');
export const tagLabel = (tag) => tag === 'press' ? t('按壓','按压','Press') : t('吊飾','吊饰','Charms');
export function icon(name) {
  const paths={camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
    lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'};
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}
export const placeholder = () => `<div class="todo">${icon('camera')}<span>${t('實拍待補','实拍待补','Photo coming soon')}</span></div>`;
export function moduleHead(key, title, code, readout='', idle=false) {
  return `<div class="mh"><span class="key ${key==='＝'?'out':''}">${key}</span><h3>${title}</h3><span class="code">${code}</span><span class="rd${idle?' idle':''}"${readout?'':' hidden'}>${escapeText(readout)}</span></div>`;
}
export const join = (separator='×') => `<div class="join" aria-hidden="true">${separator}</div>`;
export const heading = {
  a:()=>pick(data.labels.material), b:()=>pick(data.labels.color),
  c:()=>pick(data.labels.play), text:()=>pick(data.labels.customText),
  out:()=>t('成品','成品','Output'), price:()=>t('價格與提交','价格与提交','Price & submit')
};
export const materialTile = (id, clickable=true) => {
  const material=data.materials[id];
  const content=(material.image ? `<img src="${material.image}" alt="" loading="lazy">` : `<span class="mix-image-placeholder">${icon('camera')}</span>`) + escapeText(pick(material.short));
  return clickable ? `<button type="button" class="mat" data-material="${id}" aria-pressed="false">${content}</button>` : `<div class="mat">${content}</div>`;
};
export function colorsFor(ids, selected=[]) {
  return ids.map(id => `<button type="button" class="knob${selected.includes(id)?' on':''}" aria-pressed="${selected.includes(id)}" data-color="${id}"><i style="background:${data.colors[id].hex}"></i>${escapeText(pick(data.colors[id].label))}</button>`).join('');
}
export const colorDots = (ids) => ids.map(id=>`<i style="background:${data.colors[id].hex}"></i>`).join('');
export function setupHomeMixdesk(items) {
  const deck=document.querySelector('[data-mixdesk]');
  if (!deck) return;
  const products=Object.keys(data.goods).map(id=>items.find(item=>item.id===id && !item.isPlaceholder && item.saleStatus==='available')).filter(Boolean);
  if (!products.length) return;
  const pool=data.heroPool.map(id=>products.find(item=>item.id===id && photoFor(item))).filter(Boolean);
  let current=pool[Math.floor(Math.random()*pool.length)] ?? products[0];
  let material=null, color=null;
  const preload=cutoutFor(current);
  if(preload){
    const link=document.createElement('link');
    Object.assign(link,{rel:'preload',as:'image',href:preload});
    document.head.append(link);
  }
  const sections={
    A:deck.querySelector('[data-panel=A]'), B:deck.querySelector('[data-panel=B]'), C:deck.querySelector('[data-panel=C]')
  };
  sections.A.innerHTML=moduleHead('A',heading.a(),'MATERIAL')+`<div class="mb mix-mats">${Object.keys(data.materials).map(id=>materialTile(id)).join('')}</div>`;
  sections.B.innerHTML=moduleHead('B',heading.b(),'COLOR')+`<div class="mb knobs">${colorsFor(data.heroColors)}</div>`;
  sections.C.innerHTML=moduleHead('C',heading.c(),'PLAY')+`<div class="mb mix-design-list">${products.map(item=>`<button type="button" data-goods="${item.id}">${photoFor(item)?`<img src="${cutoutFor(item)}" alt="" loading="lazy">`:`<span class="mix-image-placeholder">${icon('camera')}</span>`}<span>${escapeText(item.name)}</span><b>${priceLabel(item)}</b></button>`).join('')}</div>`;
  const output=deck.querySelector('[data-mix-output]');
  output.innerHTML=moduleHead('＝',heading.out(),'OUTPUT')+`<div class="mix-output-art"></div><div class="mix-output-foot"><div class="lcd"><span></span><b></b></div><a class="btn s sm"></a></div>`;
  const dialog=deck.querySelector('dialog');
  const mobile=[...deck.querySelectorAll('[data-drawer]')];
  const home=deck.querySelector('.mix-controls');
  let moved, opener, sibling;
  function close() { if(dialog.open) dialog.close(); }
  dialog.addEventListener('close',()=>{
    if(moved) home.insertBefore(moved,sibling);
    document.documentElement.classList.remove('mix-drawer-open');
    opener?.focus();
    moved=null;
  });
  dialog.addEventListener('click', event=>{ if(event.target===dialog) close(); });
  dialog.querySelector('button').addEventListener('click', close);
  mobile.forEach(button=>button.addEventListener('click',()=>{
    opener=button;
    moved=sections[button.dataset.drawer];
    sibling=moved.nextSibling;
    dialog.setAttribute('aria-label',moved.querySelector('h3').textContent);
    dialog.querySelector('.mix-drawer-content').append(moved);
    dialog.showModal();
    document.documentElement.classList.add('mix-drawer-open');
    dialog.querySelector('button').focus();
  }));
  const mobileMedia=matchMedia('(max-width: 740px)');
  mobileMedia.addEventListener('change',e=>{if(!e.matches) close();});
  const read = (panel, value) => {
    const node=panel.querySelector('.rd');
    node.textContent=value;
    node.hidden=!value;
  };
  function sync({changeOutput=false}={}) {
    const spec=specFor(current);
    const count=products.filter(item=>{
      const row=specFor(item);
      return (!material||row.material.includes(material))&&(!color||row.colors.includes(color));
    }).length;
    const selectedMaterial=material ? [material] : spec.material;
    const selectedColor=color ? [color] : spec.colors;
    read(sections.A,materialLabel(selectedMaterial));
    read(sections.B,colorLabel(selectedColor));
    const matches=t(`${count} 件符合`,`${count} 件符合`,`${count} matching`);
    read(sections.C, material||color ? matches : current.name);
    for(const [key,val] of Object.entries({A:materialLabel(selectedMaterial),B:colorLabel(selectedColor),C:material||color?matches:current.name})){
      const node=mobile.find(button=>button.dataset.drawer===key);
      node.querySelector('small').textContent=val;
    }
    for(const button of sections.A.querySelectorAll('button')){
      const active=selectedMaterial.includes(button.dataset.material);
      button.classList.toggle('on',active);button.setAttribute('aria-pressed',active);
    }
    for(const button of sections.B.querySelectorAll('button')){
      const active=selectedColor.includes(button.dataset.color);
      button.classList.toggle('on',active);button.setAttribute('aria-pressed',active);
    }
    for(const button of sections.C.querySelectorAll('button')){
      const row=data.goods[button.dataset.goods];
      const active=button.dataset.goods===current.id;
      button.classList.toggle('on',active);button.setAttribute('aria-current',active?'true':'false');
      button.classList.toggle('dim',Boolean((material&&!row.material.includes(material))||(color&&!row.colors.includes(color))));
    }
    if(!changeOutput)return;
    read(output,current.name);
    output.querySelector('.mix-output-art').innerHTML=photoFor(current)
      ? `<img src="${cutoutFor(current)}" alt="${escapeText(current.name)}" fetchpriority="high" decoding="async">` : placeholder();
    const readout=output.querySelector('.lcd span');
    readout.title=
      readout.textContent=`A ${materialLabel(spec.material)}  B ${colorLabel(spec.colors)}  C ${current.name}`;
    output.querySelector('.lcd b').textContent=priceLabel(current);
    const link=output.querySelector('a');
    link.href=`product.html?id=${encodeURIComponent(current.id)}`;
    link.innerHTML=t('看這件','看这件','View item')+icon('arrow');
  }
  sections.A.addEventListener('click',event=>{
    const option=event.target.closest('[data-material]');
    if(option){material=material===option.dataset.material?null:option.dataset.material;sync();}
  });
  sections.B.addEventListener('click',event=>{
    const option=event.target.closest('[data-color]');
    if(option){color=color===option.dataset.color?null:option.dataset.color;sync();}
  });
  sections.C.addEventListener('click',event=>{
    const option=event.target.closest('[data-goods]');
    if(option){current=products.find(item=>item.id===option.dataset.goods);material=color=null;sync({changeOutput:true});}
  });
  sync({changeOutput:true});
}

export function mixCard(product, fallbackImage) {
  const row=specFor(product);
  const name=escapeText(product.name);
  const amount=priceLabel(product);
  const image=row?.placeholder?placeholder():cutoutFor(product)
    ? `<img src="${cutoutFor(product)}" alt="${name}" loading="lazy" decoding="async">` : fallbackImage;
  const specs=row?`<div class="mix-abc">
    <p><span class="key">A</span><span>${materialLabel(row.material)}</span></p>
    <p><span class="key">B</span><span class="mix-color-text">${colorDots(row.colors)}<span>${colorLabel(row.colors)}</span></span></p>
    <p><span class="key">C</span><span>${escapeText(pick(row.design))}</span></p></div>`:'';
  return `<a class="mod mix-product-card" href="product.html?id=${encodeURIComponent(product.id)}">
    <div class="mix-card-meta"><span class="mono">${row?.code||''}</span>${row?`<span class="tag">${tagLabel(row.tag)}</span>`:''}</div>
    <div class="mix-card-art">${image||''}</div><h3>${name}</h3>${specs}
    <div class="mix-card-price"><strong>${amount}</strong><span>${icon('arrow')}</span></div>
  </a>`;
}

export function colorSwatches(ids, parts={}) {
  return ids.map(id => `<span class="knob on"><i style="background:${data.colors[id].hex}"></i>${escapeText(pick(data.colors[id].label))}${parts[id]?'・'+escapeText(pick(parts[id])):''}</span>`).join('');
}
