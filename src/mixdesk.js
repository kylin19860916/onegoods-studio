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
  return `<div class="mh"><span class="key ${key==='＝'?'out':''}">${key}</span><h3>${title}</h3>${code?`<span class="code">${code}</span>`:''}<span class="rd${idle?' idle':''}"${readout?'':' hidden'}>${escapeText(readout)}</span></div>`;
}
export const join = (separator='×') => `<div class="join" aria-hidden="true">${separator}</div>`;
export const heading = {
  material:()=>pick(data.labels.material), color:()=>pick(data.labels.color),
  play:()=>pick(data.labels.play), text:()=>pick(data.labels.customText),
  out:()=>t('成品','成品','Output'), price:()=>t('價格與提交','价格与提交','Price & submit')
};
export const colorDots = (ids) => ids.map(id=>`<i style="background:${data.colors[id].hex}"></i>`).join('');
export function setupHomeMixdesk(items) {
  const deck=document.querySelector('[data-mixdesk]');
  if (!deck) return;
  const products=Object.keys(data.goods).map(id=>items.find(item=>item.id===id && !item.isPlaceholder && item.saleStatus==='available')).filter(Boolean);
  if (!products.length) return;
  const pool=data.heroPool.map(id=>products.find(item=>item.id===id && photoFor(item))).filter(Boolean);
  const current=pool[Math.floor(Math.random()*pool.length)] ?? products[0];
  const spec=specFor(current);
  const image=photoFor(current) ? cutoutFor(current) : '';
  const name=escapeText(current.name);
  const output=deck.querySelector('[data-mix-output]');
  output.innerHTML=moduleHead('＝',heading.out(),'')+`
    <div class="mix-output-art">${image
      ? `<img src="${image}" alt="${name}" fetchpriority="high" decoding="async">`
      : placeholder()}</div>`;
  const footer=deck.querySelector('[data-mix-output-foot]');
  footer.innerHTML=`
    <div class="lcd mix-featured-price"><span title="${name}">${name}</span><b>${priceLabel(current)}</b></div>
    <a class="btn s sm" href="product.html?id=${encodeURIComponent(current.id)}">${t('看這件','看这件','View item')}${icon('arrow')}</a>
  `;
  footer.hidden=false;
  const materials=spec.material.map(id=>{
    const material=data.materials[id];
    return `<span class="mix-material-sample">
      <span class="mix-material-swatch" aria-hidden="true">${material.image
        ? `<img src="${material.image}" alt="" decoding="async">` : ''}</span>
      <span>${escapeText(pick(material.label))}</span>
    </span>`;
  }).join('');
  const colors=spec.colors.map(id=>{
    const color=data.colors[id];
    return `<span class="mix-color-sample">
      <span class="mix-color-swatch" style="background:${color.hex}" aria-hidden="true"></span>
      <span>${escapeText(pick(color.label))}</span>
    </span>`;
  }).join('');
  deck.querySelector('[data-mix-specs]').innerHTML=[
    ['M',heading.material(),materials],
    ['C',heading.color(),colors],
    ['P',heading.play(),escapeText(pick(spec.design))]
  ].map(([key,label,value])=>`<div class="mod">
    <dt><span class="key" aria-hidden="true">${key}</span>${label}</dt>
    <dd>${value}</dd>
  </div>`).join('');
}

export function mixCard(product, fallbackImage) {
  const row=specFor(product);
  const name=escapeText(product.name);
  const amount=priceLabel(product);
  const image=row?.placeholder?placeholder():cutoutFor(product)
    ? `<img src="${cutoutFor(product)}" alt="${name}" loading="lazy" decoding="async">` : fallbackImage;
  const specs=row?`<div class="mix-card-specs">
    <p><span class="key">M</span><span>${materialLabel(row.material)}</span></p>
    <p><span class="key">C</span><span class="mix-color-text">${colorDots(row.colors)}<span>${colorLabel(row.colors)}</span></span></p>
    <p><span class="key">P</span><span>${escapeText(pick(row.design))}</span></p></div>`:'';
  return `<a class="mod mix-product-card" href="product.html?id=${encodeURIComponent(product.id)}">
    <div class="mix-card-meta"><span class="mono">${row?.code||''}</span>${row?`<span class="tag">${tagLabel(row.tag)}</span>`:''}</div>
    <div class="mix-card-art">${image||''}</div><h3>${name}</h3>${specs}
    <div class="mix-card-price"><strong>${amount}</strong><span>${icon('arrow')}</span></div>
  </a>`;
}

export function colorSwatches(ids, parts={}) {
  return ids.map(id => `<span class="knob on"><i style="background:${data.colors[id].hex}"></i>${escapeText(pick(data.colors[id].label))}${parts[id]?'・'+escapeText(pick(parts[id])):''}</span>`).join('');
}
