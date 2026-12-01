import { articulatedNameCharacters, articulatedNameLimit } from '../server/keyring-geometry.mjs';
import { loadPreviewFont, makeKeyringPreview } from './custom-preview-model.js';
import { articulatedPriceFor, containsCjk, customFonts, defaultCustomFont, presetFromQuery } from './custom-options.js';
import { setupWorkbenchOptions } from './custom-workbench.js';
import { exceedsClickerTextLimit, keyboardKeyLimit, keyboardLetters } from './clicker-test-pricing.js';
import { createKeyringViewer } from './keyring-viewer.js';
import { setupClicker } from './keyring-clicker.js';
import { expandChoices } from './keyring-choices.js';
import { restrictCustomFont, setupFontPicker } from './keyring-font-picker.js';

const form = document.querySelector('#nameplate-form');
const preview = document.querySelector('#plate-preview');
const canvas = document.querySelector('#plate-canvas');
const host = document.querySelector('#plate-view');
const reset = document.querySelector('#plate-reset-view');
const customTabs = document.querySelector('#r2-type-tabs');
const params = new URLSearchParams(location.search);
const customTypes = window.OGSCustomTypes || [];
if (!customTabs && customTypes.length) {
  const oldStyle = params.get('style') || location.hash.slice(1);
  params.delete('style');
  params.set('type', oldStyle === 'name-clicker' ? 'press' : 'nameplate');
  location.replace('custom?' + params.toString());
}
const language = document.documentElement.lang;
let viewer = null;
function showKeyringViewer() {
  if (viewer) return;
  viewer = createKeyringViewer(canvas, host, reset);
  if (!viewer) return;
  canvas.hidden = false;
  preview.setAttribute('hidden', '');
  reset.hidden = false;
  document.querySelector('#plate-view-hint').hidden = false;
}
const previewStatus = document.querySelector('#plate-preview-status');
const previewFrame = host.closest('.keyring-preview-frame');
const dimensions = document.querySelector('#keyring-dimensions');
const headings = document.querySelectorAll('[data-keyring-intro]');
const keyringPanel = document.querySelector('#name-tag');
const clickerPanel = document.querySelector('#name-clicker');
const nameTagOptions = form.querySelectorAll('[data-name-tag-only]');
const articulatedOptions = form.querySelectorAll('[data-articulated-only]');
const swatches = document.querySelector('#plate-swatch-options');
for (const select of form.querySelectorAll('[data-swatch]')) {
  select.append(swatches.content.cloneNode(true));
  select.value = select.dataset.default;
  expandChoices(select, { colours: true });
}
const { nameText, style, baseColor, textColor } = form.elements;
const articulatedPrice = document.querySelector('#articulated-price');
const articulatedAmount = articulatedPrice.querySelector('output');
const articulatedDetail = articulatedPrice.querySelector('[data-price-details]');
let showNameState = () => {};

const refreshFontPicker = setupFontPicker(style);
const nameplateFonts = customFonts;
const articulatedFonts = new Set(['sans-tc', 'gensen-tw', 'tw-kai', 'lilita', 'nunito', 'chewy']);
const defaultNameplateFont = defaultCustomFont('nameplate', language);
const selectedFonts = { 'name-tag': defaultNameplateFont, 'name-articulated': 'sans-tc' };
const nameplateMaxWidthMm = 80; // Existing largest nameplate width.
let fontMode;
let previewVersion = 0;
let timer;
let articulated = false;

function shade(color) {
  const parts = color.slice(1).match(/../g);
  return '#' + parts.map(part => Math.round(parseInt(part, 16) * 0.72).toString(16).padStart(2, '0')).join('');
}

async function render(version) {
  previewStatus.textContent = previewStatus.dataset.loading;
  try {
    const font = await loadPreviewFont(style.value);
    if (version !== previewVersion) return;
    const base = baseColor.value;
    const ink = textColor.value;
    const enteredName = nameText.value.trim();
    const sample = style.selectedOptions[0].dataset.sample ? 'Mia' : '小飛';
    const name = enteredName || (articulated ? 'LEO' : sample);
    const model = makeKeyringPreview(font, name, articulated, [base, ink]);
    if (!articulated && model.dimensions[0] > nameplateMaxWidthMm) {
      throw new RangeError(previewStatus.dataset.nameplateLength);
    }
    const colors = { base, side: shade(base), ink, shadow: shade(ink) };
    for (const [part, color] of Object.entries(colors)) {
      preview.style.setProperty('--plate-' + part, color);
    }
    preview.setAttribute('viewBox', model.preview.viewBox.join(' '));
    preview.querySelectorAll('[data-outline]').forEach(path => {
      path.setAttribute('d', model.preview[path.dataset.outline]);
    });
    viewer?.setMeshes(model.meshes, { fit: true });
    const numbers = model.dimensions.map(value => Number(value.toFixed(1)));
    dimensions.textContent = articulated
      ? dimensions.dataset.label + ' · ' + numbers.join(' × ') + ' mm'
      : previewStatus.dataset.approximate + ' ' + numbers.slice(0, 2).join(' × ') + ' mm';
    previewStatus.textContent = '';
    previewFrame.classList.add('is-preview-ready');
    form.dispatchEvent(new CustomEvent('ogs:dimensions',{detail:model.dimensions}));
    showNameState(false);
  } catch (error) {
    if (version !== previewVersion) return;
    previewFrame.classList.add('is-preview-ready', 'is-preview-invalid');
    dimensions.textContent = '';
    form.dispatchEvent(new CustomEvent('ogs:dimensions'));
    if (error.message === '有字元不在此款支援的字型中。') previewStatus.textContent = previewStatus.dataset.unsupported;
    else previewStatus.textContent = error.message === previewStatus.dataset.nameplateLength
      ? previewStatus.dataset.nameplateLength : previewStatus.dataset.error;
    showNameState(Boolean(nameText.value.trim()));
  }
}

function queuePreview() {
  if (keyringPanel.hidden) return;
  const version = ++previewVersion;
  previewFrame.classList.remove('is-preview-ready', 'is-preview-invalid');
  dimensions.textContent = '';
  form.dispatchEvent(new CustomEvent('ogs:dimensions'));
  const tooLong = articulated
    && articulatedNameCharacters(nameText.value.trim()).length > articulatedNameLimit;
  nameText.setCustomValidity(tooLong ? previewStatus.dataset.articulatedLength : '');
  for (const [name, field] of Object.entries({ baseColor, textColor })) {
    const current = form.querySelector('[data-keyring-current="' + name + '"]');
    const selected = form.querySelector('input[name="' + name + '"]:checked');
    current.querySelector('i').style.backgroundColor = field.value;
    current.querySelector('span').textContent = selected.closest('label').querySelector('span').textContent;
  }
  clearTimeout(timer);
  const count = articulatedNameCharacters(nameText.value.trim()).length;
  articulatedPrice.hidden = !articulated || tooLong;
  articulatedAmount.value = count
    ? 'NT$' + articulatedPriceFor(count)
    : articulatedAmount.dataset.start;
  articulatedDetail.hidden = !count || tooLong;
  articulatedDetail.textContent = articulatedDetail.dataset.format.replace('{n}',count);
  if (tooLong) {
    previewFrame.classList.add('is-preview-ready', 'is-preview-invalid');
    previewStatus.textContent = '';
    showNameState(true);
  } else {
    timer = setTimeout(() => render(version), 120);
  }
}

form.addEventListener('input', queuePreview);
form.addEventListener('submit', event => event.preventDefault());
function requestedProduct() {
  if (customTabs) {
    return customTypes.find(type => type.id === new URLSearchParams(location.search).get('type'))?.style || 'name-tag';
  }
  const styles = ['name-tag', 'name-clicker', 'name-articulated'];
  const requested = location.hash.slice(1);
  const queryStyle = new URLSearchParams(location.search).get('style');
  if (styles.includes(requested)) return requested;
  return styles.includes(queryStyle) ? queryStyle : 'name-tag';
}

function showProduct() {
  const selected = requestedProduct();
  articulated = selected === 'name-articulated';
  articulatedPrice.hidden = true;
  keyringPanel.hidden = selected === 'name-clicker';
  clickerPanel.hidden = !keyringPanel.hidden;
  for (const heading of headings) heading.hidden = heading.dataset.keyringIntro !== selected;
  for (const option of nameTagOptions) option.hidden = articulated;
  for (const option of articulatedOptions) option.hidden = !articulated;
  for (const group of form.querySelectorAll('.keyring-colour-section')) {
    const label = group.querySelector(articulated ? 'summary [data-articulated-only]' : 'summary [data-name-tag-only]');
    group.querySelector('legend').textContent = label.textContent;
  }
  if (keyringPanel.hidden) {
    previewVersion++;
    viewer?.dispose();
    viewer = null;
  } else {
    showKeyringViewer();
    if (fontMode !== selected) {
      if (fontMode) selectedFonts[fontMode] = style.value;
      fontMode = selected;
      style.value = selectedFonts[selected];
      refreshFontPicker(articulated ? articulatedFonts : nameplateFonts);
    }
    queuePreview();
  }
}

const clicker = setupClicker({ active: requestedProduct() === 'name-clicker' });
showProduct();
if (customTabs) {
  const panel = document.querySelector('#r2-custom-panel');
  const shared = document.querySelector('#r2-shared-name');
  const sharedField = shared.closest('.r2-shared-field');
  const pressForm = clickerPanel.querySelector('form');
  const counter = document.querySelector('#r2-name-counter');
  const feedback = document.querySelector('#r2-name-feedback');
  const lengthHint = document.querySelector('#r2-name-length-hint');
  const defaultLengthHint = lengthHint.textContent;
  const fontNotice = document.querySelector('#r2-font-notice');
  const keyColors = [baseColor,textColor];
  function setKeyPalette(values) {
    keyColors.forEach((group,index)=>{
      const choice=[...group].find(option=>option.value===values[index]);
      if(choice)choice.checked=true;
    });
    queuePreview();
  }
  const keyControls=setupWorkbenchOptions(form,()=> 'nameplate',()=>keyColors.map(group=>group.value),setKeyPalette);
  let activeType;
  const pressControls=setupWorkbenchOptions(pressForm,()=> activeType === 'keyboard' ? 'keyboard' : 'press',clicker.getPalette,clicker.setPalette);
  showNameState = invalid => {
    if(!activeType)return;
    const text=shared.value.trim();
    const count=activeType==='keyboard'?keyboardLetters(text).length:articulatedNameCharacters(text).length;
    const mode=pressForm.elements.clickerStyle.value;
    const latin=/^[\p{Script=Latin}\p{N} .’'-]*$/u.test(text);
    const max=activeType==='press'?(latin?8:5):activeType==='keyboard'?keyboardKeyLimit:0;
    if(activeType!=='nameplate')invalid=mode==='name'?exceedsClickerTextLimit(text):count>max;
    counter.textContent=max?count+' / '+max:'';
    counter.dataset.state=invalid?'invalid':count===max&&max?'max':'';
    shared.setAttribute('aria-invalid',String(invalid));
    const invalidMessage=activeType==='nameplate'
      ? previewStatus.textContent||feedback.dataset.nameplate : feedback.dataset[activeType];
    feedback.textContent=invalid
      ? invalidMessage
      : activeType==='keyboard'&&count===max?feedback.dataset.max.replace('{n}',max):'';
  };
  pressForm.addEventListener('input',()=>{if(activeType && activeType!=='nameplate')showNameState(false);});

  const localeIndex = document.documentElement.lang === 'en' ? 2 : document.documentElement.lang === 'zh-Hans' ? 1 : 0;
  shared.value = params.get('name')?.trim() || (params.has('custom-order') ? clicker.getName() : '');
  const tabs = customTypes.map(type => {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'r2-tab-' + type.id;
    button.setAttribute('role','tab');
    button.setAttribute('aria-controls',panel.id);
    button.setAttribute('aria-label', type.text[localeIndex]);
    const title=document.createElement('span'),state=document.createElement('small');
    title.textContent=type.text[localeIndex];
    state.textContent=type.priceLabel?.[localeIndex] || ['即將開放','即将开放','Coming soon'][localeIndex];
    button.append(title,state);
    customTabs.append(button);
    button.addEventListener('click',() => choose(type));
    return button;
  });
  function mirrorName() {
    const fontSelect = activeType === 'nameplate' ? style :
      activeType === 'keyboard' ? pressForm.elements.clickerKeyFont : pressForm.elements.clickerNameFont;
    const replacement = restrictCustomFont(fontSelect, shared.value, defaultCustomFont(activeType, language, shared.value));
    if (replacement) {
      fontNotice.textContent = fontNotice.dataset.format.replace('{font}', replacement.from).replace('{fallback}', replacement.to);
    } else if (!containsCjk(shared.value)) {
      fontNotice.textContent = '';
    }
    nameText.value = shared.value;
    nameText.dispatchEvent(new Event('input',{ bubbles: true }));
    clicker.setName(shared.value);
  }
  function choose(type, { focus = false, incoming = [] } = {}) {
    const previousType = activeType;
    activeType = type.id;
    lengthHint.textContent = lengthHint.dataset[activeType] ?? defaultLengthHint;
    if (previousType !== activeType) fontNotice.textContent = '';
    const url = new URL(location.href);
    const switched = url.searchParams.get('type') !== type.id;
    if(switched && previousType) ['preset','c1','c2','c3','font','go'].forEach(key=>url.searchParams.delete(key));
    url.searchParams.set('type',type.id);
    if (shared.value.trim()) url.searchParams.set('name',shared.value.trim());
    else url.searchParams.delete('name');
    history.replaceState(null,'',url);
    (type.id==='nameplate'?keyControls:pressControls).placeName(sharedField);
    shared.setAttribute('aria-describedby', 'r2-name-length-hint r2-font-notice r2-name-feedback');
    shared.removeAttribute('aria-invalid');
    showProduct();
    if(type.id === 'nameplate'){
      if(incoming.some(Boolean)) setKeyPalette(keyColors.map((group,index) => incoming[index] ?? group.value));
    }else{
      clicker.setStyle(type.id === 'press' ? 'name' : 'mechanical');
      if(incoming.some(Boolean)) clicker.setPalette(incoming);
    }
    clicker.setActive(type.id !== 'nameplate');
    tabs.forEach((button,index) => {
      const selected = customTypes[index] === type;
      button.tabIndex = selected ? 0 : -1;
      button.setAttribute('aria-selected',String(selected));
      if (selected) {
        panel.setAttribute('aria-labelledby',button.id);
        if (focus) button.focus();
      }
    });
    if (switched && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      panel.animate([{opacity:.65},{opacity:1}],{duration:150});
    }
    mirrorName();
    showNameState(false);
    if(previousType!==type.id)(type.id==='nameplate'?keyControls:pressControls).restart();
    (type.id==='nameplate'?keyControls:pressControls).sync();
  }
  customTabs.addEventListener('keydown',event => {
    const current = tabs.indexOf(event.target);
    if (current < 0) return;
    const next = {ArrowRight:(current+1)%tabs.length, ArrowLeft:(current+tabs.length-1)%tabs.length, Home:0, End:tabs.length-1}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(customTypes[next],{focus:true});
  });
  function updateSharedName() {
    mirrorName();
    showNameState(false);
    (activeType==='nameplate'?keyControls:pressControls).sync();
  }
  shared.addEventListener('input', event => {
    event.stopPropagation();
    if (!event.isComposing) updateSharedName();
  });
  shared.addEventListener('compositionend', event => {
    event.stopPropagation();
    updateSharedName();
  });
  const comparison = document.querySelector('#r2-custom-comparison');
  const comparisonLabels = [
    ['形式','B 配色','價格'], ['形式','B 配色','价格'], ['Format','B Colors','Price'],
  ][localeIndex];
  const comparisonColors = {
    nameplate: ['輪廓色／字色','轮廓色／字色','Outline / lettering'],
    keyboard: ['鍵帽色／字色／底座色','键帽色／字色／底座色','Keycap / lettering / base'],
    press: ['外框色／字色／內底色','外框色／字色／内底色','Outline / lettering / inset'],
  };
  const comparisonCodes = {nameplate:'NAME TAG',keyboard:'KEYBOARD',press:'NAME CLICKER'};
  customTypes.forEach(type => {
    const card=document.createElement('article');
    const status=type.priceLabel?.[localeIndex]||['即將開放','即将开放','Coming soon'][localeIndex];
    card.className='mod mix-comparison-card';
    card.dataset.type=type.id;
    card.innerHTML='<div class="mh"><span class="key">C</span><h3><button type="button"></button></h3><span class="code"></span><span class="rd"></span></div><div class="mix-comparison-art"><img alt="" loading="lazy"></div><dl class="mb"></dl>';
    card.querySelector('img').src='/assets/'+(type.image||'mixdesk/keyboard.webp');
    const button=card.querySelector('button');
    button.textContent=type.text[localeIndex];
    button.addEventListener('click',()=>{choose(type,{focus:true});customTabs.scrollIntoView({block:'nearest'});});
    card.querySelector('.code').textContent=comparisonCodes[type.id];
    card.querySelector('.rd').textContent=status;
    const details=card.querySelector('dl');
    [type.play[localeIndex],comparisonColors[type.id][localeIndex],status].forEach((value,index)=>{
      const row=document.createElement('div'),label=document.createElement('dt'),item=document.createElement('dd');
      label.textContent=comparisonLabels[index];
      item.textContent=value;
      row.append(label,item);
      details.append(row);
    });
    comparison.append(card);
  });
  for(const [target,controls] of [[form,keyControls],[pressForm,pressControls]]){
    target.addEventListener('input',()=>controls.sync());
    target.addEventListener('click',()=>queueMicrotask(()=>controls.sync()));
  }
  const initial = customTypes.find(type => type.id === params.get('type')) || customTypes[0];
  const requestedFont=params.get('font');
  if(customFonts.includes(requestedFont)){
    if(initial.id==='nameplate') {
      style.value=requestedFont;
      style.dispatchEvent(new Event('input',{bubbles:true}));
    } else {
      clicker.setFont(initial.id==='press' ? 'name' : 'mechanical',requestedFont);
    }
  }
  choose(initial, { incoming: presetFromQuery(initial.id,params) });
  if(params.get('go')==='order') {
    requestAnimationFrame(()=>{
      const bar = panel.querySelector(initial.id!=='nameplate' ? '#clicker-form .r2-order-bar' : '#nameplate-form .r2-order-bar');
      bar.scrollIntoView({block:'center'});
      const button=[...bar.querySelectorAll('.btn-primary')].find(button=>button.getClientRects().length);
      if(button?.disabled) { bar.tabIndex=-1; bar.focus({preventScroll:true}); }
      else button?.focus({preventScroll:true});
    });
  }
} else {
  window.addEventListener('hashchange', showProduct);
}
