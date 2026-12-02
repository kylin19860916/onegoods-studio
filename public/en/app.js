let products=[];
let mixdesk;
let storePayment = { enabled: false };
async function paymentConfig() {
 if (!qs('#store-checkout') && !qs('[data-shipping]')) return storePayment;
 try {
   const testRequested = new URLSearchParams(location.search).get('shipping-test')==='1';
   const response = await fetch(testRequested?'/api/checkout-preview/config':'/api/store-payment/config', { cache: 'no-store' });
   if (response.ok) return await response.json();
   if(testRequested) return {enabled:false,testRequested:true};
 } catch {}
 return { enabled: false };
}
const qs=s=>document.querySelector(s);
const escapeHtml=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const locale=document.documentElement.lang;
const optionalText=v=>typeof v==='string'?v.trim():'';
const validSpecs=rows=>(Array.isArray(rows)?rows:[]).filter(s=>optionalText(s?.label)&&optionalText(s?.value));
const localize=p=>{const t=p.translations?.[locale]||{};const field=k=>optionalText(t[k])||optionalText(p[k]);return {...p,name:field('name'),desc:field('description'),detail:field('detail'),included:locale==='en'?optionalText(t.included):p.included,en:field('tagline'),specs:validSpecs(t.specs).length?validSpecs(t.specs):validSpecs(p.specs),license:field('license'),printingNotes:field('printingNotes'),type:p.category,format:p.kind==='design'?'Digital files':'Printed object',image:p.images?.[0]?.url};};
function assetUrl(path){if(path.startsWith('/media/')||path.startsWith('https://'))return path;return (/\/(en|zh-cn)\//.test(location.pathname)?'../':'')+(path.startsWith('assets/')?path:'assets/'+path);}
function priceLabel(p){return p.price!==null&&p.price!==undefined&&!(typeof p.price==='string'&&!p.price.trim())&&Number.isFinite(Number(p.price))?'NT$'+Number(p.price).toLocaleString():'';}
function art(p){if(p.image)return `<img class="real-product-image" src="${escapeHtml(assetUrl(p.image))}" alt="${escapeHtml(p.images?.[0]?.alt||p.name)}" loading="lazy" decoding="async">`;return '<span class="photo-slot" aria-hidden="true"></span>';}
let filter='all';
let categories=[];
function renderCategoryFilters(){if(qs('.r2-listing') || qs('[data-mixdesk]'))return;const group=qs('.shop-tools .filters');if(!group||document.body.dataset.catalog==='digital')return;group.innerHTML='<button data-filter="all" class="active" aria-pressed="true">All</button>'+categories.filter(c=>products.some(p=>p.kind==='physical'&&!p.isPlaceholder&&p.type===c.id)).map(c=>`<button data-filter="${escapeHtml(c.id)}" aria-pressed="false">${escapeHtml(locale==='en'?(c.nameEn||c.name):locale==='zh-Hans'?(c.nameZhHans||c.name):c.name)}</button>`).join('');if(filter!=='all'&&!categories.some(c=>c.id===filter))filter='all';setFilter(filter);}

function canOrder(p){
 return p?.kind==='physical'&&!p.isPlaceholder&&p.saleStatus==='available'&&Number.isSafeInteger(Number(p.price))&&Number(p.price)>0;
}
function buyAction(p,{ iconsOnly=false }={}){
 const official=canOrder(p)?`<div class="store-order-entry"><a class="button yellow" href="checkout.html?product=${encodeURIComponent(p.id)}">Buy</a></div>`:'';
 if(p.saleStatus!=='available')return '<span class="sale-status">Not yet on sale</span>';
 const channels=[p.purchaseUrl?{id:'myship',url:p.purchaseUrl,logo:'platforms/seven-eleven.svg',label:'MyShip',note:'uniopen account needed'}:null,p.shopeeUrl?{id:'shopee',url:p.shopeeUrl,logo:'platforms/shopee-transparent.png',label:'Shopee'}:null].filter(Boolean);
 if(!channels.length)return official;
 if(iconsOnly){
   const label=mixdesk.t('其他購買管道','其他购买渠道','Other places to buy');
   return `<div class="mix-purchase-channels" role="group" aria-label="${label}"><span>${label}</span>
     ${channels.map(channel=>`<a class="btn s sm ${channel.id}" href="${escapeHtml(channel.url)}" target="_blank" rel="noopener noreferrer" aria-label="${channel.id==='myship'?mixdesk.t('賣貨便','卖货便','MyShip'):mixdesk.t('蝦皮','虾皮','Shopee')}"><span class="mix-channel-icon"><img src="${assetUrl(channel.logo)}" alt=""></span></a>`).join('')}</div>`+official;
 }
 return `<div class="purchase-platforms" role="group" aria-label="Also on"><div class="purchase-platforms-heading"><p class="purchase-platforms-title">Also on</p></div><div class="purchase-platforms-grid">${channels.map(c=>`<a class="btn-secondary platform-purchase ${c.id}" href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer"${c.note ? ` title="${c.note}"` : ''}><span class="platform-logo"><img src="${assetUrl(c.logo)}" alt="" width="96" height="48"></span><span class="platform-copy">${c.label}</span></a>`).join('')}</div></div>`+official;
}
const customCardItems = window.OGSCustomTypes || [];
const customLocaleIndex=locale==='en'?2:locale==='zh-Hans'?1:0;
function customImage(item, { sizes = '(max-width:767px) 100vw, 420px', alt = item.text[customLocaleIndex] } = {}) {
  const small=assetUrl(item.image);
  const large=small.replace('-1024.webp','.webp');
  return `<img src="${small}" srcset="${small} 1024w, ${large} 2048w" sizes="${sizes}" alt="${alt}" width="1024" height="1024" loading="lazy" decoding="async">`;
}
function customStartingPrice(item) {
  if (!item.startingPrice) return '';
  const label = item.priceLabel?.[customLocaleIndex] ?? `NT$${item.startingPrice}+`;
  return `<span class="r2-dispatch">${label}</span>`;
}
function customCatalogCard(item) {
  return `<a class="r2-product-card" href="custom?type=${item.id}">
    ${item.image ? `<div class="r2-product-art">${customImage(item)}</div>` : '<div class="r2-product-art" aria-hidden="true"></div>'}
    <h3>${item.text[customLocaleIndex]}</h3><div><span class="r2-dispatch">Ships in 3 days</span>${customStartingPrice(item)}</div><span class="btn-secondary">Customize</span></a>`;
}
function renderProducts(){
 const grid=qs('#products');
 if(!grid)return;
 if(document.body.dataset.catalog==='digital')return;
 let list=products.filter(p=>!p.isPlaceholder&&p.kind==='physical'&&(filter==='all'||p.type===filter));
 const sort=qs('#product-sort');
 const count=qs('#product-count');
 if(sort?.value==='price') list.sort((a,b)=>(priceLabel(a)?Number(a.price):Infinity)-(priceLabel(b)?Number(b.price):Infinity));
 const isHome=document.body.dataset.page==='home';
 if(isHome)list=list.slice(0,5);
 if(count)count.value=count.dataset.format.replace('{count}',String(filter==='custom'?customCardItems.length:list.length));
 grid.classList.add('r2-product-grid');
 grid.innerHTML=filter==='custom'?customCardItems.map(customCatalogCard).join('')+'<p class="r2-image-note r2-grid-note">3D preview</p>':
   list.length?list.map(product=>mixdesk.mixCard(product,art(product))).join(''):'<p class="catalog-note">Nothing here yet.</p>';
}
qs('#product-sort')?.addEventListener('change',renderProducts);
function setFilter(value){filter=value;document.querySelectorAll('[data-filter]').forEach(b=>{const active=b.dataset.filter===value;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active)});renderProducts();}
function paragraphs(s){return String(s||'').split('\n').map(s=>s.trim()).filter(Boolean).map(s=>`<p>${escapeHtml(s)}</p>`).join('');}
function detail(id){
  if(products.some(p=>p.id===id && p.kind==='physical')){
    location.href='product.html?id='+encodeURIComponent(id);
  }
}
let galleryPhotos=[];
function renderFullProduct(){
 const target=qs('#full-product');
 if(!target)return;
 const id=new URLSearchParams(location.search).get('id');
 const product=products.find(p=>p.id===(id==='good-key'?'keynade-mx':id)&&p.kind==='physical');
 if(!product){target.innerHTML='<h1>Product not found.</h1><a class="btn-secondary" href="products.html">Back to shop</a>';return;}
 const name=escapeHtml(product.name);
 document.title=product.name+' — One Goods Studio';
 const meta=document.querySelector('meta[name="description"]');
 if(meta)meta.content=product.desc||product.name;
 const row=mixdesk.specFor(product);
 const {moduleHead, heading, join, t}=mixdesk;
 galleryPhotos=row?.placeholder?[]:(product.images||[]).filter(im=>!/(?:AI 輔助|AI 場景|AI 背景)/i.test(im.alt||'')).slice(0,4);
 const preferred=mixdesk.photoFor(product);
 const preferredPhoto = (image) => new URL(assetUrl(image.url),location.href).pathname === preferred;
 galleryPhotos.sort((a,b)=>Number(preferredPhoto(b))-Number(preferredPhoto(a)));
 const photo=galleryPhotos[0];
 const stepIcon=plus=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M5 12h14 ${plus?'M12 5v14':''}"/></svg>`;
 const gallery=photo?`<figure><img id="keynade-main-photo" src="${escapeHtml(assetUrl(photo.url))}" alt="${name}"></figure><div class="gallery-thumbs" role="group" aria-label="${t('商品實拍','product photograph','Product photos')}">${galleryPhotos.map((im,i)=>`<button type="button" data-gallery-index="${i}" aria-label="${t('照片','照片','Photo')} ${i+1}" aria-pressed="${i===0}"><img src="${escapeHtml(assetUrl(im.url))}" alt="" loading="lazy"></button>`).join('')}</div>`:
   `<div class="mix-missing-gallery">${mixdesk.placeholder()}<div class="mix-missing-thumbs">${Array.from({length:4},mixdesk.placeholder).join('')}</div></div>`;
 const purchase=buyAction(product,{iconsOnly:true});
 const platformLinks=purchase.replace(/<div class="store-order-entry">[\s\S]*?<\/div>/,'');
 const checkout=`checkout.html?product=${encodeURIComponent(product.id)}`;
 const buying=canOrder(product)?`<div class="r2-buy-row"><div class="r2-quantity">
   <button type="button" data-quantity="-1" aria-label="Decrease quantity">${stepIcon(false)}</button>
   <input id="r2-quantity" type="number" min="1" max="10" value="1" aria-label="Quantity">
   <button type="button" data-quantity="1" aria-label="Increase quantity">${stepIcon(true)}</button></div>
   <a class="btn-primary" id="r2-official-order" href="${checkout}&amp;qty=1">Buy</a></div>`:'';
 const mobileBuy=canOrder(product) ? `<div class="r2-mobile-buy" hidden><strong>${priceLabel(product)}</strong><a class="btn-primary" href="${checkout}&amp;qty=1">Buy</a></div>` : '';
 const specRows=product.specs.map(({label,value})=>{
   const [localLabel,englishLabel]=label.split(' / ');
   if(!englishLabel)return {label,value};
   const split=value.lastIndexOf(' / ');
   if(englishLabel==='Material' && row)return {label:heading.a(),value:mixdesk.materialLabel(row.material)};
   if(englishLabel==='Size')return {label:t('Size','Size','Size'),value:locale==='en'?value.replace(/^約 /,'Approx. '):locale==='zh-Hans'?value.replace(/^約 /,'约 '):value};
   const localValue=split===-1?value:value.slice(0,split);
   if(locale==='en')return {label:englishLabel,value:split===-1?value:value.slice(split+3)};
   if(locale==='zh-Hans')return {label:localLabel.replace(/[壓結構掛隨]/g,char=>({'壓':'压','結':'结','構':'构','掛':'挂','隨':'随'}[char])),value:localValue.replace(/[機鍵軸鑰鏈掛]/g,char=>({'機':'机','鍵':'键','軸':'轴','鑰':'钥','鏈':'链','掛':'挂'}[char]))};
   return {label:localLabel,value:localValue};
 });
 const playFacts=product.keynadeFacts ? [
   {label:t('獨立按鍵','Independent keys','Independent keys'),value:'12'},
   {label:t('機械鍵軸','Mechanical switches','Mechanical switches'),value:'MX'},
   {label:t('隨附珠鏈','随Chain included','Included ball chain'),value:'1'},
 ] : product.id==='cai-shi-yun'?specRows.slice(0,3):[];
 const play=playFacts.length?`<dl class="mix-play-facts">${playFacts.map(({label,value})=>`<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl>`:
   row?`<p class="mix-play-description">${escapeHtml(mixdesk.pick(row.design))}</p>`:'';
 const detail=product.keynadeFacts?'<p>All 12 large panels are independent mechanical keys. The top pin pulls out and back in — just for fun.</p><p>Print layers and gold sparkle stay visible. Sound and feel depend on the switches.</p>':'';
 const notes=product.keynadeFacts?'<p>Props in the photos are not included.</p>':'';
 const specs=specRows.length?`<dl>${specRows.map(s=>`<div><dt>${escapeHtml(s.label)}</dt><dd>${escapeHtml(s.value)}</dd></div>`).join('')}</dl>`:'';
 const other=products.filter(p=>p.kind==='physical'&&!p.isPlaceholder&&p.id!==product.id).slice(0,4);
 const detailChevron='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
 const materialImage=galleryPhotos.length>=4?galleryPhotos[3]:null;
 const specsMaterial=row?'':specRows.filter(spec=>/Material|材質|材质|material/i.test(spec.label)).map(spec=>spec.value).join(' · ');
 const colorOptions=row?mixdesk.colorSwatches(row.colorParts?Object.keys(row.colorParts):row.colors,row.colorParts):'';
 const photoCount=galleryPhotos.length;
 const photoReadout=photoCount?t(`實拍 ${photoCount} 張`,`实拍 ${photoCount} 张`,`${photoCount} photos`):'';
 const materialDescription=product.keynadeFacts?t('3D 列印的層紋與金色閃點，保留在真實物件的表面。','3D 打印的层纹与金色闪点，保留在真实物件的表面。','The 3D-printed surface retains its layer lines and gold flecks.'):'';
 const productColorNote=row?.colors.length===1?t('這件目前只有這一組Colors。','这件目前只有这一组Colors。','This piece currently comes in one colorway.'):'';
 target.innerHTML=`<nav class="r2-breadcrumb" aria-label="Breadcrumb"><a href="products.html">Goods</a><span aria-hidden="true">/</span><span>${name}</span><span class="mono mix-product-code">${row?.code||''}</span></nav>
 <div class="mix-product-layout">
   <section class="mod mix-product-gallery${product.keynadeFacts?' mix-keynade-gallery':''}">${moduleHead('＝',heading.out(),'',photoReadout)}<div class="mb keynade-gallery">${gallery}</div></section>
   <div class="mix-product-summary">
     <section class="mod mb mix-product-title"><p class="mix-en">${escapeHtml(product.en)}</p><h1>${name}</h1>${product.keynadeFacts?'<p class="keynade-subtitle">12-Key Mechanical Fidget Grenade</p>':''}${paragraphs(product.detail||product.desc)}</section>
     <p class="mono mix-formula-caption">${t('這一件由三組組成','这一件由三组组成','Three parts make this piece')}</p>
     <section class="mod">${moduleHead('A',heading.a(),'')}<div class="mb mix-material-detail">
       ${materialImage?`<button type="button" data-gallery-index="3" aria-label="${t('View Material特寫','View Material特写','View material close-up')}"><img src="${escapeHtml(assetUrl(materialImage.url))}" alt=""></button>`:''}
       <div>${row?`<strong>${mixdesk.materialLabel(row.material)}</strong>`:''}${paragraphs([specsMaterial,materialDescription].filter(Boolean).join("\n"))}</div></div></section>
     ${join()}
     <section class="mod">${moduleHead('B',heading.b(),'')}<div class="mb"><div class="knobs mix-product-colors">${colorOptions || ''}</div>${productColorNote?`<p class="hint">${productColorNote}</p>`:''}</div></section>
     ${join()}
     <section class="mod">${moduleHead('C',heading.c(),'')}<div class="mb">${play}</div></section>
     ${join('＝')}
     <section class="mod">${moduleHead('NT$',t('購買','购买','Buy'),'')}<div class="mb mix-buy-module">
       ${priceLabel(product)?`<div class="lcd"><span>A ${row?mixdesk.materialLabel(row.material):''}　B ${row?mixdesk.colorLabel(row.colors):''}　C ${name}</span><b>${priceLabel(product)}</b></div>`:''}
       ${buying}${platformLinks}
       <div class="r2-product-shipping"><p>Returns within 7 days of delivery <a href="purchase-policy.html">Returns &amp; policy</a></p></div>
     </div></section>
   </div>
 </div>
 <section class="mod mix-product-details"><div class="mb"><p class="mono">${t('商品細節','商品细节','The little details')}</p><div class="mix-feature">${detail||paragraphs(product.desc)}${notes}</div><div class="mix-detail-photos">${galleryPhotos.slice(1,3).map(im=>`<img src="${escapeHtml(assetUrl(im.url))}" alt="${name}" loading="lazy">`).join('')}</div>
   <div class="r2-product-details">
     <details><summary><span>About</span>${detailChevron}</summary>${detail||paragraphs(product.desc)}${notes}</details>
     ${specs||product.included?`<details><summary><span>Specs</span>${detailChevron}</summary>${specs}${paragraphs(product.included)}</details>`:''}
     <details><summary><span>Shipping and returns</span>${detailChevron}</summary><p>For Shopee or MyShip orders, shipping is set at their checkout.</p><a class="btn-text" href="purchase-policy.html">Returns &amp; policy</a></details>
   </div></div></section>
 ${other.length?`<section class="r2-block r2-related"><div class="r2-section-head"><h2>More goods</h2><a href="products.html" class="btn-text">View all</a></div><div class="r2-product-grid">${other.map(product=>mixdesk.mixCard(product,art(product))).join('')}</div></section>`:''}`;
 target.insertAdjacentHTML('beforeend', mobileBuy);
 const quantity=qs('#r2-quantity');
 const order=qs('#r2-official-order');
 if(quantity&&order){
   const clamp=value=>Number.isFinite(value)?Math.max(1,Math.min(10,Math.trunc(value))):1;
   const mobile=qs('.r2-mobile-buy');
   const mobileOrder=mobile.querySelector('a');
   const sync=value=>{
     quantity.value=String(clamp(value));
     const href=checkout+'&qty='+quantity.value;
     order.setAttribute('href',href);
     mobileOrder.setAttribute('href',href);
   };
   document.body.classList.add('r2-has-mobile-buy');
   if ('IntersectionObserver' in window) {
     const watcher=new IntersectionObserver(([entry])=>{mobile.hidden=entry.isIntersecting;});
     watcher.observe(order.closest('.r2-buy-row'));
   } else mobile.hidden=false;
   quantity.addEventListener('change',()=>sync(quantity.valueAsNumber));
   order.addEventListener('click',()=>sync(quantity.valueAsNumber));
   mobileOrder.addEventListener('click',()=>sync(quantity.valueAsNumber));
   target.querySelectorAll('[data-quantity]').forEach(button=>button.addEventListener('click',()=>sync((quantity.valueAsNumber||1)+Number(button.dataset.quantity))));
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-open-policy'))qs('#info-dialog')?.showModal();if(b.dataset.filter)setFilter(b.dataset.filter);if(b.dataset.detail)detail(b.dataset.detail);if(b.hasAttribute('data-close'))b.closest('dialog').close();if(b.dataset.galleryIndex!==undefined){const i=Number(b.dataset.galleryIndex),p=galleryPhotos[i];if(!p)return;const main=qs('#keynade-main-photo');main.src=assetUrl(p.url);qs('#keynade-main-photo').alt=document.title.split(' — ')[0];document.querySelectorAll('[data-gallery-index]').forEach(x=>x.setAttribute('aria-pressed',Number(x.dataset.galleryIndex)===i));}});
if(qs('#open-info'))qs('#open-info').onclick=()=>qs('#info-dialog').showModal();
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
if(qs('#year'))qs('#year').textContent=new Date().getFullYear();
const pages={home:'index.html',products:'products.html',designs:'design-files.html',about:'about.html',product:'products.html'};document.querySelectorAll('header nav:not(.language-switch) a,.catalog-nav a').forEach(a=>{if(a.getAttribute('href')===pages[document.body.dataset.page])a.setAttribute('aria-current','page');});
async function loadCatalog(){
 try {
   const [r,payment]=await Promise.all([fetch('/api/catalog',{cache:'no-store'}),paymentConfig()]);
   storePayment=payment;
   renderShippingFees();
   if(!r.ok)throw Error('catalog');
   const data=await r.json();
   categories=data.categories||[];
   if (qs('#products') || qs('#full-product')) mixdesk=await import('/mixdesk.js');
   products=data.items.map(localize);
   if (qs('[data-mixdesk]')) mixdesk.setupHomeMixdesk(products);
   renderCategoryFilters();
   renderProducts();
   renderFullProduct();
   renderStoreCheckout();
 } catch {
   const target=qs('#products')||qs('#full-product');
   const checkout=qs('#store-checkout');
   if(target)target.innerHTML='<p role="alert">Could not load the product. Refresh to try again.</p>';
   else if(checkout)checkout.innerHTML='<p role="alert">Product information could not be loaded. Please refresh the page.</p>';
 }
}
function renderShippingFees(){
  document.querySelectorAll('[data-shipping]').forEach(node=>{
    const fee=node.dataset.shipping==='pickup'?storePayment.pickupShipping:storePayment.shipping;
    node.textContent=Number.isSafeInteger(fee)?'NT$'+fee:'';
  });
}
function renderStoreCheckout(){
 const checkout=qs('#store-checkout');
 if(!checkout)return;
 const checkoutUrl=new URL(location.href);
 const test=storePayment.test === true;
 const livePickup=storePayment.enabled && !test && storePayment.pickupEnabled === true;
 if(storePayment.testRequested){checkout.innerHTML='<p role="alert">This test checkout requires an OGS administrator sign-in.</p><a class="button cream" href="/signin-with-chatgpt?return_to='+encodeURIComponent(location.pathname+location.search)+'">Administrator sign-in</a>';return;}
 let mapToken=checkoutUrl.searchParams.get('store');
 const draftKey='ogs-pickup-stage-test';
 let draft;
 try {
   const saved=JSON.parse(sessionStorage.getItem(draftKey));
   if(mapToken && saved?.token===mapToken) draft=saved;
 } catch {}
 const id=checkoutUrl.searchParams.get('product') || draft?.product;
 let custom;
 const customProductId=checkoutUrl.searchParams.get('custom');
 const keyboard=customProductId==='keyboard-clicker';
 if((keyboard||customProductId==='connected-name-clicker')&&!test&&storePayment.customClickerEnabled){
   try {
     const candidate=JSON.parse(sessionStorage.getItem('ogs-connected-checkout')||'null');
     if(candidate?.kind==='custom'&&candidate.design&&(keyboard?candidate.design.style==='keyboard'&&candidate.design.keys?.length:candidate.design.style==='press'||candidate.design.style===undefined)&&Number.isSafeInteger(candidate.price)&&candidate.price>0)custom=candidate;
   } catch {}
 }
 const customNames=keyboard
   ? {en:'Keyboard clicker','zh-Hans':'Keyboard clicker','zh-Hant':'鍵盤按壓款'}
   : {en:'Name clicker','zh-Hans':'Joined name clicker','zh-Hant':'連字按壓款'};
 const customName=customNames[locale]||customNames['zh-Hant'];
 const product=custom?{id:customProductId,name:customName,price:custom.price}:products.find(p=>p.id===id);
 if(!custom&&!canOrder(product)){
   checkout.innerHTML='<p role="status">This item is currently unavailable for direct ordering.</p><a class="button cream" href="products.html">Back to shop</a>';
   return;
 }
 const price=Number(product.price);
 const form=qs('#store-order-form');
 const quantity=qs('#store-quantity');
 const initialQuantity=checkoutUrl.searchParams.get('qty')||'';
 if(!custom&&!test&&/^(?:[1-9]|10)$/.test(initialQuantity))quantity.value=initialQuantity;
 const delivery=qs('#store-delivery');
 const pickupCarrier='UNIMARTC2C';
 const store=qs('#store-pickup-fields');
 const directory=qs('#store-branch-directory');
 const query=qs('#store-branch-query');
 const chooseBranch=qs('#store-choose-branch');
 directory.hidden=!livePickup;
 chooseBranch.hidden=!test;
 const branchResult=qs('#store-branch-result');
 const branchError=qs('#store-branch-error');
 const mapApi='/api/checkout-delivery-preview/';
 let selectedBranch;
 let selectingBranch=false;
 const confirmation=qs('#store-confirmation');
 const sections=[qs('#store-bag'),qs('#store-shipping'),confirmation];
 const address = qs('#store-address-fields');
 window.OGSTaiwanAddress.setup(form);
 window.OGSAddressSearch.setup(form);
 const pay = qs('#store-pay');
 const spelling = qs('#store-spelling-check');
 const error = qs('#store-payment-error');
 const reviewAddress = qs('#store-review-address');
 const toReview = qs('#store-to-review');
 let showCustomSize;
 let submission;
 if (storePayment.enabled) {
   qs('#store-preview-note').hidden = true;
   if(test) {
     delivery.value='pickup';
     qs('#store-preview-note').hidden=false;qs('#store-preview-note').textContent=checkoutUrl.searchParams.get('map')==='live'?'The live map is for store-selection verification only. Use a sandbox store for the complete test.':'Internal test · Uses an ECPay sandbox store. No real charge or shipment.';
   }
   delivery.querySelector('[value=home]').textContent = '黑貓宅配 · NT$' + storePayment.shipping;
   address.hidden = address.disabled = false;
   pay.textContent = test?'Continue to ECPay test payment':'Continue to ECPay';
 }
 if (!test) delivery.value='home';
 if (!livePickup && !test) delivery.querySelector('[value=pickup]').remove();
 else {
   delivery.querySelector('[value=pickup]').textContent='7-ELEVEN 超商取貨 · NT$'+storePayment.pickupShipping;
 }
 if(!storePayment.enabled)pay.textContent='View buying options';
 const shippingFee=()=>delivery.value==='pickup'?storePayment.pickupShipping:(storePayment.shipping??100);
 const money=amount=>'NT$'+amount.toLocaleString('en-TW');

 qs('#store-back').href=custom?'custom?type='+(keyboard?'keyboard':'press')+'&custom-order=1':'product.html?id='+encodeURIComponent(product.id);
 if(custom){
   quantity.readOnly=true;
   const item=qs('#store-custom-design');
   const review=qs('#store-review-design');
   const [firstColor,secondColor,ink]=Array.isArray(custom.paletteNames)?custom.paletteNames:[];
   const {colors, keys, base}=custom.design;
   const keyboardLabels=[['鍵帽色','底座色','鍵數'],['键帽色','底座色','键数'],['Keycap color','Base color','Keys']][customLocaleIndex];
   const colorRows=keyboard
     ? [[keyboardLabels[0],firstColor||keys[0].cap],[keyboardLabels[1],secondColor||base],['Letter color',ink||keys[0].ink]]
     : [['Border color',firstColor||colors?.border],['Inset color',secondColor||colors?.fill],['Letter color',ink||colors?.ink]];
   const dimensions=document.createElement('dd');
   const details=document.createElement('dl');
   const rows=[
     ['Style',product.name],['Name',custom.design.text],['Typeface',custom.fontName||(keyboard?keys[0].font:custom.design.font)],
     ...(keyboard?[[keyboardLabels[2],keys.length]]:[]),...colorRows,
     ['Size',dimensions],['Unit price',money(price)],
   ];
   for(const [label,value] of rows){
     const term=document.createElement('dt');
     term.textContent=label;
     const description=value===dimensions?dimensions:document.createElement('dd');
     if(description!==dimensions)description.textContent=value||'';
     details.append(term,description);
   }
   showCustomSize=size=>{
     if(!Array.isArray(size)||size.length!==2||!size.every(Number.isFinite))return;
     dimensions.textContent=size.join(' × ')+' mm';
     review.replaceChildren(...Array.from(item.children,el=>el.cloneNode(true)));
   };
   if(typeof custom.thumbnail==='string'&&custom.thumbnail.length<=65536&&/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(custom.thumbnail)){
     const image=document.createElement('img');
     image.src=custom.thumbnail;
     image.alt='Custom design preview';
     item.append(image);
   }
   item.append(details);
   review.replaceChildren(...Array.from(item.children,el=>el.cloneNode(true)));
   item.hidden=review.hidden=false;
   showCustomSize(custom.sizeMm);
   qs('#store-custom-spelling').hidden=false;
   pay.disabled=true;
   spelling.addEventListener('change',()=>{pay.disabled=!spelling.checked;});
 }
 const itemDetails=()=>({productId:product.id,quantity:quantity.valueAsNumber,...(custom?{kind:'custom',design:custom.design}:{})});
 qs('#store-name').textContent=product.name;
 qs('#store-unit-price').textContent=money(price);
 if(product.image){
   const image=qs('#store-photo');
   image.src=assetUrl(product.image);
   image.hidden=false;
 }
 function refresh(){
   const subtotal=price*Number(quantity.value);
   const isPickup=delivery.value==='pickup';
   const fee=shippingFee();
   if(storePayment.enabled){
     const home=qs('#store-home-fields');home.hidden=isPickup;
     home.querySelectorAll('input,select').forEach(field=>{field.disabled=isPickup || (field.name==='district'&&!form.elements.city.value);});
   }
   store.hidden=!isPickup;
   const branch=isPickup ? selectedBranch : null;
   branchResult.hidden=!branch;
   if(test)chooseBranch.textContent=branch?'Change pickup store':'Choose pickup store';
   const branchLabel=branch ? branch.name+'（'+branch.id+'）' : '';
   qs('#store-branch-name').textContent=branchLabel;
   qs('#store-branch-address').textContent=branch?.address || '';
   if(!storePayment.enabled){
     reviewAddress.hidden=!branch;
     reviewAddress.textContent=branch?.address || '';
   }
   qs('#store-subtotal').textContent=money(subtotal);
   qs('#store-fee').textContent=money(fee);
   qs('#store-total').textContent=money(subtotal+fee);
   qs('#store-review-item').textContent=product.name+' × '+quantity.value;
   qs('#store-review-shipping').textContent=isPickup?delivery.selectedOptions[0].text.split(' · ')[0]+(branch?' · '+branchLabel:''):delivery.selectedOptions[0].text.split(' · ')[0];
 }
 function showStep(step){
   sections.forEach((section,index)=>{section.hidden=index!==step;});
   sections[step].querySelector('h2').focus();
 }
 function showBranchError(message){
   branchError.textContent=message;
   branchError.hidden=false;
 }
 delivery.addEventListener('change',()=>{ branchError.hidden=true; });
 if (livePickup) {
   const search=qs('#store-branch-search');
   const searchStatus=qs('#store-branch-search-status');
   const results=qs('#store-branch-options');
   search.addEventListener('click',async()=>{
     const term=query.value.trim();
     results.replaceChildren();
     results.hidden=true;
     if(term.length<2){searchStatus.textContent='Enter at least two characters.';return;}
     search.disabled=true;
     searchStatus.textContent='Searching stores…';
     try {
       const response=await fetch(mapApi+'public-branches?q='+encodeURIComponent(term),{cache:'no-store'});
       if(!response.ok)throw new Error();
       const {branches}=await response.json();
       if(query.value.trim()!==term){searchStatus.textContent='';return;}
       searchStatus.textContent=branches.length?'Select a pickup store.':'No stores found. Try a different keyword.';
       for(const branch of branches){
         const item=document.createElement('li');
         const button=document.createElement('button');
         button.type='button';
         button.className='button cream';
         button.textContent=branch.name+'（'+branch.id+'） · '+branch.address;
         button.addEventListener('click',async()=>{
           selectingBranch=true;
           search.disabled=true;
           results.querySelectorAll('button').forEach(button=>button.disabled=true);
           try {
             const response=await fetch(mapApi+'public-store-start',{method:'POST',headers:{'Content-Type':'application/json'},
               body:JSON.stringify({carrier:pickupCarrier,branchId:branch.id})});
             const selection=await response.json();
             if(!response.ok || !selection.branch || !selection.token)throw new Error();
             if(delivery.value!=='pickup' || sections[1].hidden)return;
             mapToken=selection.token;
             selectedBranch=selection.branch;
             query.value=selectedBranch.name;
             results.replaceChildren();
             results.hidden=true;
             searchStatus.textContent='';
             branchError.hidden=true;
             refresh();
             query.focus();
           } catch { searchStatus.textContent='Could not select this store. Try again.'; }
           finally {
             selectingBranch=false;
             search.disabled=false;
             results.querySelectorAll('button').forEach(button=>button.disabled=false);
           }
         });
         item.append(button);
         results.append(item);
       }
       results.hidden=!branches.length;
     } catch { searchStatus.textContent='Store search is unavailable. Try again.'; }
     finally { search.disabled=false; }
   });
   query.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();search.click();}});
 }
 if(test) chooseBranch.addEventListener('click',async()=>{
   if(!quantity.reportValidity())return;
   chooseBranch.disabled=true;
   branchError.hidden=true;
   try {
     const response=await fetch(mapApi+'store-start',{
       method:'POST',headers:{'Content-Type':'application/json'},
       body:JSON.stringify({carrier:pickupCarrier,mobile:matchMedia('(max-width: 680px)').matches,language:document.documentElement.lang,flow:'storefront-test',map:checkoutUrl.searchParams.get('map')}),
     });
     const selection=await response.json();
     if(!response.ok || !['https://logistics.ecpay.com.tw/Express/map','https://logistics-stage.ecpay.com.tw/Express/map'].includes(selection.action))throw new Error();
     if(delivery.value!=='pickup' || sections[1].hidden)return;
     sessionStorage.setItem(draftKey,JSON.stringify({
       token:selection.token,product:product.id,quantity:quantity.value,carrier:pickupCarrier,
       contact:form.elements.contact.value,phone:form.elements.phone.value,email:form.elements.email.value,
     }));
     const mapForm=document.createElement('form');
     mapForm.method='POST';
     mapForm.action=selection.action;
     for(const [name,value] of Object.entries(selection.fields)){
       const field=document.createElement('input');
       Object.assign(field,{type:'hidden',name,value});
       mapForm.append(field);
     }
     document.body.append(mapForm);
     mapForm.submit();
   } catch {
     showBranchError('Store selection is temporarily unavailable. Please try again.');
   } finally {
     chooseBranch.disabled=false;
   }
 });
 async function restoreBranch(){
   if(!test || draft?.product!==product.id || draft.carrier!==pickupCarrier)return;
   checkoutUrl.searchParams.set('product',product.id);
   history.replaceState(null,'',checkoutUrl);
   delivery.value='pickup';
   quantity.value=draft.quantity;
   if(test) for(const name of ['contact','phone','email'])form.elements[name].value=draft[name]||'';
   refresh();
   showStep(1);
   chooseBranch.disabled=true;
   try {
     const response=await fetch(mapApi+'public-store?token='+encodeURIComponent(mapToken),{cache:'no-store'});
     const {store:branch}=await response.json();
     if(!response.ok || !branch)throw new Error();
     selectedBranch={...branch,carrier:draft.carrier};
     refresh();
   } catch {
     showBranchError('Choose your pickup store again.');
   } finally {
     chooseBranch.disabled=false;
   }
 }
 quantity.addEventListener('input',refresh);
 form.addEventListener('change',refresh);
 qs('#store-to-shipping').addEventListener('click',()=>{
   if(quantity.reportValidity())showStep(1);
 });
 qs('#store-to-bag').addEventListener('click',()=>showStep(0));
 qs('#store-edit-shipping').addEventListener('click',()=>showStep(1));
 form.addEventListener('submit', async event => {
   event.preventDefault();
   refresh();
   if (!sections[1].hidden) {
     if(delivery.value==='pickup' && selectingBranch)return;
     if(delivery.value==='pickup' && !selectedBranch){
       showBranchError('Choose a pickup store to continue.');
       (test?chooseBranch:query).focus();
       return;
     }
     if (storePayment.enabled) {
       const fields = form.elements;
       reviewAddress.textContent = [fields.contact.value, fields.phone.value, fields.email.value,
         delivery.value==='pickup'?qs('#store-branch-address').textContent:fields.postalCode.value + ' ' + fields.city.value + fields.district.value + fields.street.value + fields.unit.value].join(' · ');
       reviewAddress.hidden = false;
     }
     if (storePayment.enabled && !test) {
       const method=delivery.value;
       const count=quantity.valueAsNumber;
       const storeToken=method==='pickup'?mapToken:null;
       const expectedTotal=price*count+shippingFee();
       toReview.disabled=true;
       branchError.hidden=true;
       try {
         const response=await fetch('/api/store-payment/quote',{
           method:'POST',headers:{'Content-Type':'application/json'},
           body:JSON.stringify({...itemDetails(),method,storeToken}),
         });
         const quote=await response.json();
         if(!response.ok)throw new Error(quote.error||'Could not verify the shipping fee. Try again.');
         if(sections[1].hidden || delivery.value!==method || quantity.valueAsNumber!==count || (method==='pickup' && (selectingBranch || storeToken!==mapToken)))return;
         if(quote.amount!==expectedTotal || quote.shipping!==shippingFee())throw new Error('The item price or shipping fee changed. Refresh and review your order.');
         showCustomSize?.(quote.sizeMm);
       } catch (failure) {
         showBranchError(failure.message);
         return;
       } finally { toReview.disabled=false; }
     }
     showStep(2);
     return;
   }
   if (confirmation.hidden || (custom && !spelling.checked)) return;
   if (!storePayment.enabled) {
     error.textContent='Online card payments are being set up. You can currently buy on Shopee or MyShip.';
     error.hidden=false;
     const channels = document.createElement('div');
     channels.innerHTML=buyAction(product).replace(/<div class="store-order-entry">[\s\S]*?<\/div>/, '');
     error.replaceChildren(document.createTextNode(error.textContent),channels);
     return;
   }
   const payload = { ...Object.fromEntries(new FormData(form)), ...itemDetails(),method:delivery.value,storeToken:delivery.value==='pickup'?mapToken:null,
     total: price * quantity.valueAsNumber + shippingFee(),
     ...(custom ? { spellingConfirmed: true, thumbnail: custom.thumbnail } : {}) };
   const snapshot = JSON.stringify(payload);
   if (submission?.snapshot !== snapshot) submission = { snapshot, requestId: crypto.randomUUID() };
   pay.disabled = true;
   error.hidden = true;
   try {
     const testPayload={requestId:submission.requestId,provider:'ecpay',flow:'storefront-test',total:payload.total,item:{kind:'physical',id:product.id,quantity:quantity.valueAsNumber},method:delivery.value==='pickup'?'store':'home',storeToken:payload.storeToken,contact:payload.contact,phone:payload.phone,address:{city:payload.city,district:payload.district,postalCode:payload.postalCode,street:payload.street,unit:payload.unit}};
     const response = await fetch(test?'/api/checkout-preview':'/api/store-payment/checkout', {
       method: 'POST', headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify(test?testPayload:{ ...payload, requestId: submission.requestId }),
     });
     const result = await response.json();
     if (!response.ok) throw new Error(result.error || 'Payment is temporarily unavailable.');
     if(test){if(!/^\/api\/checkout-preview\/payment\/OGS-DEMO-[A-F0-9]{12}$/.test(result.checkoutUrl||''))throw new Error('Payment is temporarily unavailable.');location.assign(result.checkoutUrl);return;}
     if (result.receipt) {
       location.assign(result.receipt);
       return;
     }
     if (result.action !== 'https://payment.ecpay.com.tw/Cashier/AioCheckOut/V5') throw new Error('Payment is temporarily unavailable.');
     const paymentForm = document.createElement('form');
     paymentForm.method = 'POST';
     paymentForm.action = result.action;
     for (const [name, value] of Object.entries(result.fields)) {
       const field = document.createElement('input');
       Object.assign(field, { type: 'hidden', name, value });
       paymentForm.append(field);
     }
     document.body.append(paymentForm);
     paymentForm.submit();
   } catch (failure) {
     error.textContent = failure.message;
     error.hidden = false;
     pay.disabled = false;
   }
 });
 refresh();
 qs('#store-loading').hidden=true;
 form.hidden=false;
 restoreBranch();
}
loadCatalog();
