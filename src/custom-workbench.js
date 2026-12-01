import { keyboardKeyLimit, quoteConnectedClicker, quoteKeyboardClicker } from './clicker-test-pricing.js';
import { markPreset, matchPreset, nameCharacters, randomPalette, renderPresets } from './custom-options.js';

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
};
const locale=document.documentElement.lang==='en'?2:document.documentElement.lang==='zh-Hans'?1:0;
const t=(...values)=>values[locale];

export function setupWorkbenchOptions(form, getType, getPalette, setPalette) {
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
  const previewHint=document.createElement('p');
  previewHint.className='mix-rotate-hint';
  previewHint.textContent=t('拖曳旋轉 · 雙指縮放','拖动旋转 · 双指缩放','Drag to rotate · Pinch to zoom');
  frame.append(badges,previewHint);

  const palette=document.createElement('div');
  const caption=document.createElement('p');
  caption.className='r2-preset-label';
  caption.textContent=t('配色','配色','Colors');
  const presets=document.createElement('div');
  presets.className='r2-presets';
  palette.append(caption,presets);
  const source=form.querySelector('#keyring-colors');
  if(source){
    source.before(palette);
    source.hidden=true;
  }else{
    const mechanical=form.querySelector('#clicker-mechanical-settings');
    const connected=form.querySelector('#clicker-name-settings');
    connected.after(palette);
    for(const settings of [mechanical,connected]){
      for(const group of [...settings.children].slice(1)) group.hidden=true;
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
  });
  form.addEventListener('ogs:dimensions',event=>{
    const [width,height]=event.detail || [];
    const valid=Number.isFinite(width)&&Number.isFinite(height);
    const label=valid?t('約','约','Approx.')+' '+Math.round(width)+' × '+Math.round(height)+' mm':'';
    sizeText.textContent=stageSize.lastElementChild.textContent=label;
    size.hidden=stageSize.hidden=!valid;
  });
  restart();
  const mix=setupMixWorkspace(form,palette,frame,getType,getPalette);
  return {restart, ...mix};
}

export function setupMixWorkspace(form, palette, frame, getType, getPalette) {
  const workspace=form.closest('.nameplate-workspace');
  const preview=frame.closest('.keyring-preview');
  const legacyBar=form.querySelector('.r2-order-bar');
  const orderButton=legacyBar.querySelector('button');
  const priceBox=legacyBar.querySelector('#connected-order');
  const livePrice=legacyBar.querySelector('#connected-order-price');
  const startingPrice=legacyBar.querySelector('.r2-press-start');
  const keyring=Boolean(form.querySelector('.keyring-shared'));
  const settings=keyring ? [form.querySelector('.keyring-shared')] :
    [...form.querySelectorAll('.clicker-style-settings')];
  const textTitle=t('文字與字體','文字与字体','Text & font');
  const closed=t('即將開放','即将开放','Coming soon');
  const noPrice=t('價格尚未公佈','价格尚未公布','Price pending');
  const matte=t('霧面 PLA','雾面 PLA','Matte PLA');
  function heading(parent,key,title,code,value) {
    const node=document.createElement('div');
    node.className='mh';
    for(const [className,content,tag] of [['key'+(key==='＝'?' out':''),key,'span'],['',title,'h3'],['code',code,'span'],['rd',value,'span']]){
      const child=document.createElement(tag);child.className=className;child.textContent=content;
      if(className==='rd'&&!content)child.hidden=true;
      node.append(child);
    }
    parent.prepend(node);
    return node.querySelector('.rd');
  }
  function module(key,title,code,value) {
    const section=document.createElement('section'), body=document.createElement('div');
    section.className='mod';
    body.className='mb';section.append(body);
    return {section,body,readout:heading(section,key,title,code,value)};
  }
  function join(value) {
    const div=document.createElement('div');div.className='join';div.setAttribute('aria-hidden','true');div.textContent=value;
    return div;
  }
  function lcd() {
    const screen=document.createElement('div');screen.className='lcd';
    screen.append(document.createElement('span'),document.createElement('b'));
    return screen;
  }
  workspace.classList.add('mix-workspace');
  preview.classList.add('mod','mix-editor-output');
  const previewReadout=heading(preview,'＝',t('成品','成品','Output'),'OUTPUT','');
  const previewScreen=lcd();
  preview.append(previewScreen);
  const a=module('A',t('材料','材料','Material'),'MATERIAL',matte);
  const sample=document.createElement('img');sample.src='/assets/mixdesk/matte.webp';sample.alt='';
  const sampleCopy=document.createElement('span');
  sampleCopy.textContent=t('客製三款目前都用這種材料。新材料上線就在這裡多一格。','客制三款目前都用这种材料。新材料上线就在这里多一格。','All three styles currently use this material. New materials will get a slot here.');
  const materialTile=document.createElement('div');materialTile.className='mat mix-custom-matte';
  const materialName=document.createElement('strong');materialName.textContent=matte;
  materialTile.append(sample,materialName);a.body.append(materialTile,sampleCopy);
  const b=module('B',t('配色','配色','Color'),'COLOR','');
  b.body.append(palette);
  const c=module('C',textTitle,'TEXT · FONT','');
  c.body.append(...settings);
  const price=module('NT$',t('價格與提交','价格与提交','Price & submit'),'CHECKOUT','');
  const priceScreen=lcd(), staircase=document.createElement('ol'), comingCopy=document.createElement('p');
  staircase.className='mix-price-stair';
  comingCopy.className='hint mix-coming-copy';
  comingCopy.textContent=t('預覽、改名字、換配色都能先玩；價格公佈後就能下單。','预览、改名字、换配色都能先玩；价格公布后就能下单。','Try the preview, names and colors. Ordering opens once pricing is announced.');
  for(let count=1;count<=8;count++){
    const tier=quoteConnectedClicker('A'.repeat(count));
    const item=document.createElement('li');
    const character=document.createElement('span'),amount=document.createElement('b');
    character.textContent=t(count+' 字',count+' 字',count+' char.');
    amount.textContent='NT$'+tier.amount;item.append(character,amount);staircase.append(item);
  }
  const mobileAmount=document.createElement('output');mobileAmount.className='mix-mobile-amount';
  legacyBar.prepend(mobileAmount);
  price.body.append(priceScreen,staircase,comingCopy,legacyBar);
  const oldPanel=form.querySelector('.keyring-step-panel');
  oldPanel.classList.add('mix-legacy-panel');
  form.insertBefore(a.section,oldPanel);
  form.insertBefore(join('×'),oldPanel);
  form.insertBefore(b.section,oldPanel);
  form.insertBefore(join('×'),oldPanel);
  form.insertBefore(c.section,oldPanel);
  form.insertBefore(join('＝'),oldPanel);
  form.insertBefore(price.section,oldPanel);
  function sync() {
    const type=getType();
    const connected=type==='press';
    const keyboard=type==='keyboard';
    const priced=connected||keyboard;
    const value=form.querySelector('#r2-shared-name')?.value.trim()||'';
    const quote=connected?quoteConnectedClicker(value):keyboard?quoteKeyboardClicker(value):null;
    const select=keyring?form.elements.style:form.elements[connected?'clickerNameFont':'clickerKeyFont'];
    const font=select?.selectedOptions[0]?.textContent.trim()||'';
    const caption=palette.querySelector('.r2-preset-label');
    caption.textContent=type==='nameplate'?t('輪廓色／字色','轮廓色／字色','Outline / lettering')
      :connected?t('外框色／字色／內底色','外框色／字色／内底色','Outline / lettering / inset')
        :t('鍵帽色／字色／底座色','键帽色／字色／底座色','Keycap / lettering / base');
    const preset=matchPreset(type,getPalette());
    caption.textContent+=t(' ・只能選預設配色',' ・只能选预设配色',' · Presets only');
    const color=preset?.name?.[locale]||'';
    const validAmount=livePrice&&!priceBox.hidden?livePrice.textContent:'';
    const amount=priced?(validAmount||(!startingPrice.hidden?startingPrice.textContent:'')):closed;
    const pieces=quote?(keyboard?quote.letters.length:nameCharacters(quote.text).length):0;
    for(const [node,label] of [[previewReadout,value],[b.readout,color],[c.readout,[value,font].filter(Boolean).join(' · ')],[price.readout,amount]]){
      node.textContent=label;node.hidden=!label;
    }
    price.readout.classList.toggle('idle',!priced);
    const previewLabel=priced?'A '+matte+(color?'　B '+color:'')+(value?'　C '+value:''):noPrice;
    previewScreen.firstChild.title=previewScreen.firstChild.textContent=previewLabel;
    previewScreen.lastChild.textContent=amount;
    const countLabel=keyboard?t(pieces+' 鍵',pieces+' 键',pieces===1?'1 key':pieces+' keys'):t(pieces+' 字',pieces+' 字',pieces+' chars');
    priceScreen.firstChild.textContent=priced?(pieces?countLabel+' · '+matte:matte):noPrice;
    priceScreen.lastChild.textContent=amount;
    mobileAmount.textContent=amount;
    staircase.hidden=!priced;comingCopy.hidden=priced;
    [...staircase.children].forEach((item,index)=>{
      item.hidden=keyboard&&index>=keyboardKeyLimit;
      item.firstChild.textContent=keyboard?t((index+1)+' 鍵',(index+1)+' 键',index===0?'1 key':(index+1)+' keys'):t((index+1)+' 字',(index+1)+' 字',(index+1)+' char.');
      item.classList.toggle('on',index+1===pieces&&Boolean(validAmount));
    });
    orderButton.setAttribute('aria-disabled',String(orderButton.disabled));
    orderButton.classList.toggle('off',orderButton.disabled);
    orderButton.classList.toggle('s',!orderButton.disabled);
    if(orderButton.disabled&&!priced&&!orderButton.querySelector('svg')) orderButton.prepend(icon('M5 11h14v10H5z M8 11V8a4 4 0 0 1 8 0v3'));
  }
  const observer=new MutationObserver(sync);
  for(const node of [orderButton,priceBox,livePrice,startingPrice].filter(Boolean)){
    observer.observe(node,{childList:node===livePrice||node===orderButton,attributes:true,attributeFilter:['hidden','disabled']});
  }
  return {sync, placeName: field=>c.body.prepend(field)};
}
