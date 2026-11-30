import { markPreset, matchPreset, randomPalette, renderPresets } from './custom-options.js';

function icon(path) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  for(const [name,value] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.75','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'})) svg.setAttribute(name,value);
  const line=document.createElementNS(svg.namespaceURI,'path');
  line.setAttribute('d',path);
  svg.append(line);
  return svg;
}
const paths={
  shuffle:'M3 7h3c6 0 6 10 12 10h3m-4-4 4 4-4 4M3 17h3c6 0 6-10 12-10h3m-4-4 4 4-4 4',
  reset:'M3 12a9 9 0 1 1 3 6.7M3 12V6m0 6h6',
  ruler:'m3 15 12-12 6 6L9 21zM7 11l2 2m2-6 2 2m2-6 2 2',
  chevron:'m6 9 6 6 6-6',
};
const locale=document.documentElement.lang==='en'?2:document.documentElement.lang==='zh-Hans'?1:0;
const t=(...values)=>values[locale];

export function setupWorkbenchOptions(form, getType, getPalette, setPalette) {
  for(const summary of form.querySelectorAll(':is(.keyring-font-picker,.keyring-colour-section,.clicker-colour-picker,.r2-order-review) > summary')){
    const chevron=icon(paths.chevron);
    chevron.classList.add('r2-picker-chevron');
    summary.append(chevron);
  }
  const frame=form.closest('.nameplate-workspace').querySelector('.keyring-preview-frame');
  const actions=document.createElement('div');
  actions.className='r2-preview-actions';
  const shuffle=document.createElement('button'), reset=document.createElement('button');
  shuffle.type=reset.type='button';
  shuffle.append(icon(paths.shuffle),t('隨機配色','随机配色','Shuffle colors'));
  reset.append(icon(paths.reset),t('重置','重置','Reset'));
  actions.append(shuffle,reset);
  frame.append(actions);
  const bar=form.querySelector('.r2-order-bar > div');
  const dispatch=bar.querySelector('.r2-dispatch');
  const badges=document.createElement('div');
  badges.className='r2-preview-specs';
  const size=document.createElement('span');
  const sizeText=document.createElement('span');
  size.className='r2-size-badge';
  size.append(icon(paths.ruler),sizeText);
  const stageSize=size.cloneNode(true);
  badges.append(stageSize,dispatch.cloneNode(true));
  size.hidden=stageSize.hidden=true;
  bar.prepend(size);
  frame.append(badges);

  // Move the existing pickers as a group so all radio names and event handlers stay intact.
  const manual=document.createElement('details');
  manual.className='r2-manual-colors';
  const title=document.createElement('summary');
  title.append(t('自訂顏色','自定颜色','Custom colors'),icon(paths.chevron));
  manual.append(title);
  const palette=document.createElement('div');
  const caption=document.createElement('p');
  caption.className='r2-preset-label';
  caption.textContent=t('配色','配色','Colors');
  const presets=document.createElement('div');
  presets.className='r2-presets';
  palette.append(caption,presets,manual);
  const source=form.querySelector('#keyring-colors');
  if(source){
    source.before(palette);
    manual.append(source);
  }else{
    const mechanical=form.querySelector('#clicker-mechanical-settings');
    const connected=form.querySelector('#clicker-name-settings');
    connected.after(palette);
    for (const [settings,mode] of [[mechanical,'mechanical'],[connected,'name']]) {
      const wrap=document.createElement('div');
      wrap.dataset.manualMode=mode;
      for(const group of [...settings.children].slice(1)) wrap.append(group);
      manual.append(wrap);
    }
  }
  let original, locked=false;
  function apply(values,preset){
    locked=true;
    setPalette(values);
    locked=false;
    markPreset(presets,preset);
  }
  function restart() {
    reset.hidden=true;
    original=null;
    const current=getPalette();
    renderPresets(presets,getType(),current,locale,(values,id)=>apply(values,id));
    for(const wrap of manual.querySelectorAll('[data-manual-mode]')){
      wrap.hidden=wrap.dataset.manualMode!==form.elements.clickerStyle.value;
    }
  }
  shuffle.addEventListener('click',()=>{
    original??=getPalette();
    const values=randomPalette(getType(),getPalette());
    apply(values,matchPreset(getType(),values)?.id);
    reset.hidden=false;
  });
  reset.addEventListener('click',()=>{
    if(!original)return;
    apply(original,matchPreset(getType(),original)?.id);
    reset.hidden=true;
    original=null;
  });
  form.addEventListener('input',event=>{
    if(locked)return;
    if(event.target.name==='clickerStyle')restart();
    else if(manual.contains(event.target))markPreset(presets,null);
  });
  form.addEventListener('ogs:dimensions',event=>{
    const [width,height]=event.detail || [];
    const valid=Number.isFinite(width)&&Number.isFinite(height);
    const label=valid?t('約','约','Approx.')+' '+Math.round(width)+' × '+Math.round(height)+' mm':'';
    sizeText.textContent=stageSize.lastElementChild.textContent=label;
    size.hidden=stageSize.hidden=!valid;
  });
  restart();
  return {restart};
}
