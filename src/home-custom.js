import { articulatedPriceFor, customOptions, markPreset, matchPreset, nameCharacters, randomPalette, renderPresets } from './custom-options.js';

import { quoteConnectedClicker } from './clicker-test-pricing.js';

const card=document.querySelector('[data-home-custom]');
const locale=document.documentElement.lang==='en'?2:document.documentElement.lang==='zh-Hans'?1:0;
const types=window.OGSCustomTypes;
const field=card.querySelector('input');
const tabs=card.querySelector('[role="tablist"]');
const host=card.querySelector('[data-custom-visual]');
const poster=host.querySelector('img');
const canvas=host.querySelector('canvas');
const dimensions=host.querySelector('[data-custom-dimensions]');
const presets=card.querySelector('[data-presets]');
const reset=card.querySelector('[data-reset-colors]');
const counter=card.querySelector('[data-name-count]');
const hint=card.querySelector('[data-name-hint]');
const amount=card.querySelector('[data-custom-price]');
const detail=card.querySelector('[data-price-details]');
const buttons=[...card.querySelectorAll('[role="tab"]')];
const links=[...card.querySelectorAll('[data-open-editor]')];
let type=types[0], colors, activePreset, original, viewer, viewerType, lazy, canLoad=false, generation=0, timer;
const format=(value,count)=>value.replace('{n}',count);
function validation() {
  const text=field.value.trim();
  const n=nameCharacters(text).length;
  const latin=/^[\p{Script=Latin}\p{N}\s.'’\-]*$/u.test(text);
  const units=[...text.normalize('NFC').replace(/\s/gu,'')].reduce((sum,c)=>sum+(/[\p{Script=Latin}\p{N}.’'-]/u.test(c)?5:8),0);
  const limit=type.id==='articulated'?8:type.id==='press'?(latin?8:5):0;
  const over=type.id==='press'?units>40:!!limit&&n>limit;
  return {text,n,limit,over};
}
function updateLinks(text) {
  const prefix=location.pathname.startsWith('/en/')?'/en/':location.pathname.startsWith('/zh-cn/')?'/zh-cn/':'/';
  for(const link of links){
    const params=new URLSearchParams({type:type.id});
    if(text)params.set('name',text);
    if(activePreset)params.set('preset',activePreset);
    else colors.forEach((color,i)=>params.set('c'+(i+1),color));
    if(link.dataset.openEditor==='order')params.set('go','order');
    link.href=prefix+'custom.html?'+params;
  }
}
function disableBuy(disabled) {
  links[1].setAttribute('aria-disabled',String(disabled));
  if(disabled) links[1].removeAttribute('href');
}

function refresh() {
  const {text,n,limit,over}=validation();
  counter.textContent=limit?n+' / '+limit:'';
  counter.dataset.state=over?'invalid':limit&&n===limit?'max':'';
  field.setAttribute('aria-invalid',String(over));
  hint.textContent=over ? (type.id==='press'?hint.dataset.press:hint.dataset.articulated)
    : limit&&n===limit ? format(hint.dataset.max,limit) : '';
  const id=type.id;
  const pressQuote=id==='press'?quoteConnectedClicker(text):null;
  amount.hidden=id==='nameplate'||over||(id==='press'&&!pressQuote);
  amount.textContent=id==='press'?(pressQuote?'NT$'+pressQuote.amount:'') : n ? 'NT$'+articulatedPriceFor(n) : amount.dataset.estimate;
  detail.hidden=id!=='articulated'||!n||over;
  detail.textContent=format(detail.dataset.format,n);
  markPreset(presets,activePreset);
  reset.hidden=!original;
  updateLinks(text);
  const pendingNameplate=id==='nameplate'&&Boolean(text);
  disableBuy(over||pendingNameplate);
  if(over) dimensions.parentElement.hidden=true;
  const version=++generation;
  clearTimeout(timer);
  if(canLoad&&!over) timer=setTimeout(()=>void render(version,text),90);
}
async function render(version, text) {
  try{
    lazy??=import('/home-custom-viewer.js');
    const module=await lazy;
    if(version!==generation) return;
    if(viewerType!==type.id){
      viewer?.dispose();
      viewer=module.createHomeViewer(type.id,canvas,host);
      viewerType=type.id;
    }
    if(!viewer) throw new Error('Preview unavailable');
    const size=await viewer.render(text||customOptions[type.id].sample,colors,!!text&&type.id==='press');
    if(version!==generation||!size) return;
    dimensions.textContent=dimensions.dataset.format.replace('{size}',size.slice(0,2).map(Math.round).join(' × '));
    dimensions.parentElement.hidden=false;
    host.classList.add('is-live');
    if(type.id==='nameplate'&&text) {
      updateLinks(text);
      disableBuy(false);
    }
  }catch{
    if(version!==generation) return;
    dimensions.parentElement.hidden=true;
    if(type.id==='nameplate'&&text){
      field.setAttribute('aria-invalid','true');
      hint.textContent=hint.dataset.nameplate;
      disableBuy(true);
    }
  }
}
function show(next) {
  type=next;
  const first=customOptions[type.id].presets[0];
  colors=first.colors;
  activePreset=first.id;
  original=null;
  host.classList.remove('is-live');
  viewer?.dispose();
  viewer=null;
  viewerType=null;
  dimensions.parentElement.hidden=true;
  poster.src='/assets/'+type.image;
  poster.alt=type.text[locale];
  card.querySelector('[role=tabpanel]').setAttribute('aria-labelledby','home-tab-'+type.id);
  buttons.forEach(button=>{
    const selected=button.dataset.type===type.id;
    button.setAttribute('aria-selected',String(selected));
    button.tabIndex=selected?0:-1;
  });
  renderPresets(presets,type.id,colors,locale,(values,id)=>{colors=values;activePreset=id;refresh();});
  refresh();
}
tabs.addEventListener('click',event=>{
  const button=event.target.closest('[data-type]');
  if(button && button.dataset.type!==type.id) show(types.find(item=>item.id===button.dataset.type));
});
tabs.addEventListener('keydown',event=>{
  const i=buttons.indexOf(event.target);
  if(i<0)return;
  const next={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[event.key];
  if(next===undefined)return;
  event.preventDefault();
  show(types[next]);
  buttons[next].focus();
});
field.addEventListener('input',event=>{if(!event.isComposing)refresh();});
field.addEventListener('compositionend',refresh);
card.querySelector('[data-shuffle-colors]').addEventListener('click',()=>{
  original??=colors;
  colors=randomPalette(type.id,colors);
  activePreset=matchPreset(type.id,colors)?.id;
  refresh();
});
reset.addEventListener('click',()=>{
  colors=original;
  original=null;
  activePreset=matchPreset(type.id,colors)?.id;
  refresh();
});
links[1].addEventListener('click',event=>{
  if(links[1].getAttribute('aria-disabled')!=='true')return;
  event.preventDefault();
  if(!canLoad && type.id==='nameplate' && field.value.trim()) enable();
});
links[1].addEventListener('keydown',event=>{
  if(event.key==='Enter'&&links[1].getAttribute('aria-disabled')==='true'){
    event.preventDefault();
    links[1].click();
  }
});
function enable(){
  canLoad=true;
  host.removeAttribute('tabindex');
  host.setAttribute('aria-label',host.dataset.rotate);
  refresh();
}
if(navigator.connection?.saveData){
  host.tabIndex=0;
  host.addEventListener('click',enable,{once:true});
  host.addEventListener('keydown',event=>{if(event.target===host&&['Enter',' '].includes(event.key)){event.preventDefault();enable();}});
}else{
  const observer=new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();enable();}
  },{rootMargin:'200px'});
  observer.observe(card);
}
show(types[0]);
