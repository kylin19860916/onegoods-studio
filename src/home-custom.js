import { customOptions, defaultCustomFont, defaultCustomPreset, markPreset, matchPreset, nameCharacters, randomPalette, renderPresets } from './custom-options.js';

import { keyboardKeyLimit, keyboardLetters, quoteConnectedClicker, quoteKeyboardClicker } from './clicker-test-pricing.js';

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
const buttons=[...card.querySelectorAll('[role="tab"]')];
const link=card.querySelector('[data-open-editor]');
let type=types[0], colors, activePreset, original, viewer, viewerType, lazy, canLoad=false, generation=0, timer;
const format=(value,count)=>value.replace('{n}',count);
const previewName=(text)=>text||(type.id==='press'?'好物':customOptions[type.id].sample);
function validation() {
  const text=field.value.trim();
  const n=type.id==='keyboard'?keyboardLetters(text).length:nameCharacters(text).length;
  const latin=/^[\p{Script=Latin}\p{N}\s.'’\-]*$/u.test(text);
  const units=[...text.normalize('NFC').replace(/\s/gu,'')].reduce((sum,c)=>sum+(/[\p{Script=Latin}\p{N}.’'-]/u.test(c)?5:8),0);
  const limit=type.id==='press'?(latin?8:5):type.id==='keyboard'?keyboardKeyLimit:0;
  const over=type.id==='press'?units>40:!!limit&&n>limit;
  return {text,n,limit,over};
}
function updateLinks(text) {
  const prefix=/^\/en(?:\/|$)/.test(location.pathname)?'/en/':/^\/zh-cn(?:\/|$)/.test(location.pathname)?'/zh-cn/':'/';
  const params=new URLSearchParams({type:type.id,font:defaultCustomFont(type.id,document.documentElement.lang,text)});
  if(text)params.set('name',text);
  if(activePreset)params.set('preset',activePreset);
  else colors.forEach((color,i)=>params.set('c'+(i+1),color));
  link.href=prefix+'custom.html?'+params;
}

function refresh() {
  const {text,n,limit,over}=validation();
  counter.textContent=limit?n+' / '+limit:'';
  counter.dataset.state=over?'invalid':limit&&n===limit?'max':'';
  field.setAttribute('aria-invalid',String(over));
  hint.textContent=over ? hint.dataset[type.id]
    : type.id==='keyboard'&&n===limit ? format(hint.dataset.max,limit) : '';
  const id=type.id;
  const quote = id==='press' ? quoteConnectedClicker(text) : id==='keyboard' ? quoteKeyboardClicker(text) : null;
  amount.hidden=Boolean(text&&id==='press') || (id==='keyboard'&&Boolean(text)&&!quote);
  amount.textContent=id==='nameplate' ? amount.dataset.closed : quote ? 'NT$'+quote.amount : !text ? amount.dataset.estimate : '';
  card.querySelector('[data-home-lcd-price]').textContent=amount.hidden?'':amount.textContent;
  markPreset(presets,activePreset);
  card.querySelector('[data-home-lcd-name]').textContent=previewName(text);
  const preset=customOptions[id].presets.find(item=>item.id===activePreset);
  card.querySelector('[data-home-lcd-color]').textContent=preset?.name?.[locale]||'';
  reset.hidden=!original;
  updateLinks(text);
  link.setAttribute('aria-disabled',String(over));
  host.classList.remove('is-live');
  host.classList.toggle('is-preview-invalid',over);
  dimensions.parentElement.hidden=true;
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
    const name=previewName(text);
    const font=defaultCustomFont(type.id,document.documentElement.lang,text);
    const size=await viewer.render(name,colors,font);
    if(version!==generation||!size) return;
    dimensions.textContent=dimensions.dataset.format.replace('{size}',size.slice(0,2).map(Math.round).join(' × '));
    dimensions.parentElement.hidden=false;
    host.classList.add('is-live');
    amount.hidden=!amount.textContent;
    card.querySelector('[data-home-lcd-price]').textContent=amount.textContent;
  }catch{
    if(version!==generation) return;
    host.classList.add('is-preview-invalid');
    if(text){
      field.setAttribute('aria-invalid','true');
      link.setAttribute('aria-disabled','true');
      hint.textContent=type.id==='nameplate'?hint.dataset.nameplate:hint.dataset.previewError;
    }
  }
}
function show(next) {
  type=next;
  const first=defaultCustomPreset(type.id);
  colors=first.colors;
  activePreset=first.id;
  original=null;
  host.classList.remove('is-live');
  viewer?.dispose();
  viewer=null;
  viewerType=null;
  dimensions.parentElement.hidden=true;
  if(type.image)poster.src='/assets/'+type.image;
  else poster.removeAttribute('src');
  poster.hidden=canLoad||type.id!=='nameplate';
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
link.addEventListener('click',event=>{if(link.getAttribute('aria-disabled')==='true') event.preventDefault();});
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
function enable(){
  canLoad=true;
  poster.hidden=true;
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
