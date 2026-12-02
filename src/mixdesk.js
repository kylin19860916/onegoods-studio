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
    play:'<path d="m8 5 12 7-12 7z"/>',pause:'<path d="M9 5v14m6-14v14"/>',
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
function featuredSpecs(spec) {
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
  return [
    ['M',heading.material(),materials],
    ['C',heading.color(),colors],
    ['P',heading.play(),escapeText(pick(spec.design))]
  ].map(([key,label,value])=>`<div class="mod">
    <dt><span class="key" aria-hidden="true">${key}</span>${label}</dt>
    <dd>${value}</dd>
  </div>`).join('');
}

export function setupHomeMixdesk(items) {
  const featured=document.querySelector('[data-mixdesk] .mix-featured');
  if (!featured) return;
  const products=items.filter(item=>specFor(item) && !item.isPlaceholder && item.saleStatus==='available');
  const pool=data.heroPool.map(id=>products.find(item=>item.id===id && photoFor(item))).filter(Boolean);
  const slides=pool.length ? pool : products.slice(0,1);
  if (!slides.length) return;

  const output=featured.querySelector('[data-mix-output]');
  const specs=featured.querySelector('[data-mix-specs]');
  const footer=featured.querySelector('[data-mix-output-foot]');
  const multiple=slides.length>1;
  const button=(className,label,glyph)=>`<button type="button" class="${className}" aria-label="${label}">${icon(glyph)}</button>`;
  output.innerHTML=moduleHead('＝',heading.out(),'')+`
    <div class="mix-output-art">${slides.map((item,index)=>{
      const src=photoFor(item) && cutoutFor(item);
      const art=src ? `<img src="${escapeText(src)}" alt="${escapeText(item.name)}" fetchpriority="${index?'low':'high'}" decoding="async">` : placeholder();
      return `<div class="mix-output-slide"${index?' hidden':''}>${art}</div>`;
    }).join('')}</div>`;
  if (multiple) {
    featured.setAttribute('role','region');
    featured.setAttribute('aria-label',t('推薦商品','推荐商品','Featured products'));
    output.querySelector('.mh').insertAdjacentHTML('beforeend',`
      <div class="mix-carousel-controls">
        ${button('mix-carousel-toggle',t('暫停自動輪播','暂停自动轮播','Pause autoplay'),'pause')}
        ${button('mix-carousel-prev',t('上一件商品','上一件商品','Previous product'),'arrow')}
        <span class="mix-carousel-position" aria-hidden="true"></span>
        ${button('mix-carousel-next',t('下一件商品','下一件商品','Next product'),'arrow')}
      </div>
      <span class="mix-carousel-status" role="status"></span>`);
  }
  footer.innerHTML=`
    <div class="lcd mix-featured-price"><span></span><b></b></div>
    <a class="btn s sm">${t('看這件','看这件','View item')}${icon('arrow')}</a>`;
  const art=output.querySelectorAll('.mix-output-slide');
  const productName=footer.querySelector('.lcd span');
  const price=footer.querySelector('.lcd b');
  const link=footer.querySelector('a');
  const position=output.querySelector('.mix-carousel-position');
  const status=output.querySelector('.mix-carousel-status');
  let current=0;
  function render(manual=false) {
    const product=slides[current];
    art.forEach((slide,index)=>{slide.hidden=index!==current;});
    specs.innerHTML=featuredSpecs(specFor(product));
    productName.textContent=productName.title=product.name;
    price.textContent=priceLabel(product);
    link.href='product.html?id='+encodeURIComponent(product.id);
    if (position) position.textContent=`${current+1} / ${slides.length}`;
    if (manual) status.textContent=`${current+1} / ${slides.length} · ${product.name}`;
  }
  render();
  footer.hidden=false;
  if (!multiple) return;

  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  const toggle=output.querySelector('.mix-carousel-toggle');
  let paused=preference.matches;
  let hovering=false;
  let timer;
  function schedule() {
    window.clearTimeout(timer);
    if (paused || hovering || featured.contains(document.activeElement) || document.hidden) return;
    timer=window.setTimeout(()=>step(1),6500);
  }
  function step(delta,manual=false) {
    current=(current+delta+slides.length)%slides.length;
    render(manual);
    schedule();
  }
  function setPaused(value) {
    paused=value;
    const label=paused ? t('播放自動輪播','播放自动轮播','Start autoplay') : t('暫停自動輪播','暂停自动轮播','Pause autoplay');
    toggle.setAttribute('aria-label',label);
    toggle.innerHTML=icon(paused?'play':'pause');
    schedule();
  }
  toggle.addEventListener('click',()=>setPaused(!paused));
  output.querySelector('.mix-carousel-prev').addEventListener('click',()=>step(-1,true));
  output.querySelector('.mix-carousel-next').addEventListener('click',()=>step(1,true));
  featured.addEventListener('pointerenter',event=>{
    if (event.pointerType!=='mouse') return;
    hovering=true;
    schedule();
  });
  featured.addEventListener('pointerleave',()=>{
    hovering=false;
    schedule();
  });
  featured.addEventListener('focusin',schedule);
  featured.addEventListener('focusout',()=>queueMicrotask(schedule));
  document.addEventListener('visibilitychange',schedule);
  preference.addEventListener('change',event=>setPaused(event.matches));
  setPaused(paused);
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
