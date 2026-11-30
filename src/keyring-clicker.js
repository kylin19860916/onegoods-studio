import { defaultCustomFont } from './custom-options.js';
import { quoteConnectedClicker } from './clicker-test-pricing.js';
import { exceedsClickerTextLimit } from './clicker-test-pricing.js';
import { setupClickerOrderTest } from './clicker-order-test.js';
import { expandChoices } from './keyring-choices.js';
import { setupFontPicker } from './keyring-font-picker.js';
import { loadPreviewFont } from './custom-preview-model.js';
import { createClickerViewer } from './clicker-viewer.js';

export function setupClicker({ active = true } = {}) {
  const form = document.querySelector('#clicker-form');
  const swatches = document.querySelector('#plate-swatch-options');
  const status = document.querySelector('#clicker-status');
  const previewFrame = status.closest('.keyring-preview').querySelector('.keyring-preview-frame');
  const makeViewer = () => createClickerViewer(document.querySelector('#clicker-canvas'), document.querySelector('#clicker-view'), document.querySelector('#clicker-reset'), document.querySelector('#clicker-inspect'));
  let viewer = active ? makeViewer() : null;
  form.addEventListener('toggle', event => {
    const picker = event.target;
    if (!picker.open || !picker.matches('.keyring-font-picker, [data-compact-colour]')) return;
    for (const other of form.querySelectorAll('.keyring-font-picker[open], [data-compact-colour][open]')) {
      if (other !== picker) other.open = false;
    }
  }, true);
  function setupColour(select, initial) {
    const field = select.parentElement;
    const picker = field.closest('details');
    const current = picker.querySelector('[data-clicker-current]');
    select.append(swatches.content.cloneNode(true));
    select.value = initial;
    expandChoices(select, { colours: true });
    if (picker.hasAttribute('data-compact-colour')) {
      const summary = picker.querySelector('summary');
      const close = () => { picker.open = false; };
      field.addEventListener('change', () => { close(); summary.focus(); });
      picker.addEventListener('keydown', event => {
        if (event.key === 'Escape' && picker.open) { close(); summary.focus(); }
      });
      picker.addEventListener('focusout', event => {
        if (event.relatedTarget && !picker.contains(event.relatedTarget)) close();
      });
      document.addEventListener('pointerdown', event => {
        if (picker.open && !picker.contains(event.target)) close();
      });
    }

    const selected = () => field.querySelector('input:checked');
    return {
      get value() { return selected().value; },
      select(value) {
        const option = [...field.querySelectorAll('input')].find(option=>option.value===value);
        if(option) option.checked=true;
      },
      label() { return selected().closest('label').querySelector('span').textContent; },
      sync() {
        const radio = selected();
        current.querySelector('i').style.backgroundColor = radio.value;
        current.querySelector('span').textContent = radio.closest('label').querySelector('span').textContent;
      },
    };
  }
  const params = new URLSearchParams(location.search);
  let previewDraft;
  try {
    if (params.get('order-preview') === '1') previewDraft = JSON.parse(sessionStorage.getItem('ogs-order-preview') || 'null');
    if (params.get('custom-order') === '1') previewDraft = JSON.parse(sessionStorage.getItem('ogs-connected-checkout') || 'null');
  } catch {}
  const saved = previewDraft?.kind === 'custom' && !previewDraft.submitted ? previewDraft.design : null;
  const base = setupColour(form.elements.base, '#393142');
  const nameInk = setupColour(form.elements.nameInk, saved?.colors?.ink ?? '#fffcf5');
  const nameFill = setupColour(form.elements.nameFill, saved?.colors?.fill ?? '#efb39e');
  const nameBorder = setupColour(form.elements.nameBorder, saved?.colors?.border ?? '#f2c879');
  const { clickerStyle, clickerName } = form.elements;
  if (params.get('custom-order') === '1') clickerStyle.value = 'name';
  const mechanicalSettings = document.querySelector('#clicker-mechanical-settings');
  const nameSettings = document.querySelector('#clicker-name-settings');
  const hint = document.querySelector('#clicker-hint');
  const textLimit = document.querySelector('#clicker-name-limit-error');
  const keyLimit = document.querySelector('#clicker-key-limit');
  const nameLimit = document.querySelector('#clicker-name-limit');
  const contactDesign = document.querySelector('#clicker-contact-design');
  const keyCap = setupColour(form.elements.keyCap, '#a087c1');
  const keyInk = setupColour(form.elements.keyInk, '#fffcf5');
  function setupFont(mode) {
    const select = document.querySelector('#plate-style').cloneNode(true);
    select.id = 'clicker-' + mode + '-font';
    select.name = mode === 'name' ? 'clickerNameFont' : 'clickerKeyFont';
    document.querySelector('#' + select.id + '-field').append(select);
    return select;
  }
  const nameFont = setupFont('name');
  const keyFont = setupFont('key');
  if (saved?.text) clickerName.value = saved.text;
  if (saved?.font && Array.from(nameFont.options).some(option => option.value === saved.font)) nameFont.value = saved.font;
  if (!saved?.font) nameFont.value = defaultCustomFont('press',document.documentElement.lang);
  keyFont.value = defaultCustomFont('keyboard',document.documentElement.lang);
  setupFontPicker(nameFont);
  setupFontPicker(keyFont);
  const previewDimensions = document.querySelector('#clicker-dimensions');
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  const mechanicalLimit = 6;
  let version = 0;

  function mechanicalLetters() {
    const text = clickerName.value.normalize('NFC').replace(/\s/gu, '');
    return Array.from(segmenter.segment(text), item => item.segment);
  }

  function mechanicalKeys(letters) {
    return letters.map(text => ({ text, font: keyFont.value, cap: keyCap.value, ink: keyInk.value }));
  }

  async function render() {
    const currentVersion = ++version;
    const style = clickerStyle.value;
    const wholeName = style === 'name';
    mechanicalSettings.hidden = wholeName;
    nameSettings.hidden = !wholeName;
    hint.textContent = wholeName ? hint.dataset.name : hint.dataset.keys;
    keyLimit.hidden = wholeName;
    nameLimit.hidden = !wholeName;
    for (const colour of [base, keyCap, keyInk, nameInk, nameFill, nameBorder]) colour.sync();
    const letters = mechanicalLetters();
    const fontChoice = wholeName ? nameFont : keyFont;
    const tooLong = wholeName ? exceedsClickerTextLimit(clickerName.value) : letters.length > mechanicalLimit;
    textLimit.hidden = !tooLong;
    clickerName.setCustomValidity(tooLong ? textLimit.textContent : '');
    const visibleName = form.querySelector('#r2-shared-name') || clickerName;
    visibleName.setAttribute('aria-invalid', String(tooLong));
    contactDesign.disabled = !form.querySelector('[data-r2-spelling]').checked || tooLong || (!wholeName && !letters.length);
    if (tooLong) { previewFrame.classList.add('is-preview-ready'); form.dispatchEvent(new CustomEvent('ogs:dimensions')); return; }
    if (!active) return;
    if (!viewer) { previewFrame.classList.add('is-preview-ready'); status.textContent = status.dataset.noWebgl; return; }
    try {
      const sources = wholeName
        ? [{ text: clickerName.value.trim() || nameFont.selectedOptions[0].dataset.sample || clickerName.placeholder, font: nameFont.value }]
        : mechanicalKeys(letters.length ? letters : ['A', 'B', 'C']);
      const entries = await Promise.all(sources.map(async entry => ({
        ...entry, text: entry.text.normalize('NFC'), font: await loadPreviewFont(entry.font),
      })));
      if (currentVersion !== version) return;
      let unsupported = false;
      for (const entry of entries) {
        if ([...entry.text].some(char => char !== ' ' && !entry.font.charToGlyphIndex(char))) {
          entry.text = '';
          unsupported = true;
        }
      }
      const palette = wholeName
        ? { base: nameBorder.value, cap: nameFill.value, ink: nameInk.value }
        : { base: base.value };
      const size = viewer.update({ keys: entries, style, ...palette });
      previewFrame.classList.add('is-preview-ready');
      const dimensions = document.querySelector('#clicker-dimensions');
      dimensions.textContent = dimensions.dataset.label + ' · ' + size.map(n => Number(n.toFixed(1))).join(' × ') + ' mm';
      form.dispatchEvent(new CustomEvent('ogs:dimensions',{detail:size}));
      status.textContent = unsupported ? status.dataset.unsupported : '';
    } catch {
      if (currentVersion === version) {
        previewFrame.classList.add('is-preview-ready');
        status.textContent = status.dataset.error;
        form.dispatchEvent(new CustomEvent('ogs:dimensions'));
      }
    }
  }
  clickerName.addEventListener('compositionend', render);
  form.addEventListener('input', event => { if (!event.isComposing) render(); });
  form.addEventListener('submit', event => event.preventDefault());
  function readContactDesign() {
    if (clickerStyle.value === 'name') {
      return {
        text: clickerName.value.trim(),
        font: nameFont.value,
        colors: { border: nameBorder.value, fill: nameFill.value, ink: nameInk.value },
      };
    }
    const letters = mechanicalLetters();
    if (!letters.length || letters.length > mechanicalLimit) return null;
    return { style: 'mechanical', base: base.value, keys: mechanicalKeys(letters) };
  }
  setupClickerOrderTest(form, readContactDesign);
  const orderPanel = document.querySelector('#connected-order');
  const startingPrice = form.querySelector('.r2-press-start');
  const orderPrice = document.querySelector('#connected-order-price');
  const orderStart = document.querySelector('#connected-order-start');
  const spelling = form.querySelector('[data-r2-spelling]');
  let orderEnabled = false;
  function showOrderPrice() {
    const quote = quoteConnectedClicker(clickerName.value);
    const connected = clickerStyle.value === 'name';
    const canOrder = orderEnabled && connected;
    startingPrice.textContent = startingPrice.dataset.joined;
    startingPrice.hidden = !connected || Boolean(quote) || Boolean(clickerName.value.trim());
    orderPanel.hidden = !connected || !quote;
    orderStart.hidden = !canOrder;
    contactPanel.hidden = canOrder;
    orderPrice.textContent = quote ? 'NT$' + quote.amount : '';
    orderStart.disabled = !quote || !spelling.checked;
    contactDesign.disabled = !spelling.checked || (clickerStyle.value === 'name' ? exceedsClickerTextLimit(clickerName.value) : !mechanicalLetters().length || mechanicalLetters().length > mechanicalLimit);
  }
  const contactPanel = document.querySelector('#design-contact');
  form.addEventListener('input', showOrderPrice);
  form.addEventListener('change', showOrderPrice);
  form.addEventListener('compositionend', showOrderPrice);
  fetch('/api/store-payment/config', { cache: 'no-store' }).then(response =>
    response.ok ? response.json() : null
  ).then(config => {
    orderEnabled = config?.customClickerEnabled === true;
    showOrderPrice();
  }).catch(() => {});
  orderStart.addEventListener('click', () => {
    const design = readContactDesign();
    const quote = quoteConnectedClicker(design?.text);
    if (!orderEnabled || clickerStyle.value !== 'name' || !quote || !spelling.checked) return;
    sessionStorage.setItem('ogs-connected-checkout', JSON.stringify({
      kind: 'custom', design: { ...design, text: quote.text }, price: quote.amount,
      fontName: nameFont.selectedOptions[0].textContent.trim(),
      paletteNames: [nameBorder, nameFill, nameInk].map(color => color.label()),
    }));
    location.assign('checkout.html?custom=connected-name-clicker');
  });
  contactDesign.addEventListener('click', () => {
    const content = JSON.stringify(readContactDesign(), null, 2);
    location.href = 'mailto:aka051118@gmail.com?subject=' + encodeURIComponent(({ en: 'OGS custom design', 'zh-Hans': 'OGS 客制设计', 'zh-Hant': 'OGS 客製設計' })[document.documentElement.lang]) + '&body=' + encodeURIComponent(content);
    document.querySelector('#design-contact-status').textContent = document.documentElement.lang === 'en'
      ? "Hit send in your email app and you're done."
      : document.documentElement.lang === 'zh-Hans' ? '在邮件 App 按发送就完成了。' : '在郵件 App 按寄出就完成了。';
  });
  render();
  return {
    setActive(next) {
      if (active === next) return;
      active = next;
      version++;
      if (active) {
        previewFrame.classList.remove('is-preview-ready');
        viewer = makeViewer();
        void render();
      } else {
        viewer?.dispose();
        viewer = null;
      }
    },
    setName(text) {
      if(clickerName.value!==text)spelling.checked=false;
      clickerName.value = text;
      clickerName.dispatchEvent(new Event('input',{ bubbles: true }));
    },
    setFont(mode, font) {
      const select = mode === 'name' ? nameFont : keyFont;
      select.value = font;
      select.dispatchEvent(new Event('input',{ bubbles: true }));
    },
    setStyle(mode) {
      if(clickerStyle.value===mode)return;
      previewFrame.classList.remove('is-preview-ready');
      clickerStyle.value = mode;
      form.dispatchEvent(new Event('input',{ bubbles: true }));
    },
    getName() { return clickerName.value; },
    getPalette() {
      return (clickerStyle.value==='name'?[nameBorder,nameInk,nameFill]:[keyCap,keyInk,base]).map(slot=>slot.value);
    },
    setPalette(values) {
      const slots = clickerStyle.value==='name' ? [nameBorder,nameInk,nameFill] : [keyCap,keyInk,base];
      slots.forEach((slot,index)=>slot.select(values[index]));
      form.dispatchEvent(new Event('input',{bubbles:true}));
    },
  };
}
