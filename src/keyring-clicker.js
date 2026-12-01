import { defaultCustomFont, defaultCustomPreset } from './custom-options.js';
import { exceedsClickerTextLimit, keyboardKeyLimit, keyboardLetters, quoteConnectedClicker, quoteKeyboardClicker } from './clicker-test-pricing.js';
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
  const base = setupColour(form.elements.base, saved?.base ?? '#393142');
  const [defaultBorder, defaultInk, defaultFill] = document.getElementById('r2-type-tabs')
    ? defaultCustomPreset('press').colors : ['#f2c879', '#fffcf5', '#efb39e'];
  const nameInk = setupColour(form.elements.nameInk, saved?.colors?.ink ?? defaultInk);
  const nameFill = setupColour(form.elements.nameFill, saved?.colors?.fill ?? defaultFill);
  const nameBorder = setupColour(form.elements.nameBorder, saved?.colors?.border ?? defaultBorder);
  const { clickerStyle, clickerName } = form.elements;
  if (params.get('custom-order') === '1') clickerStyle.value = saved?.style === 'keyboard' ? 'mechanical' : 'name';
  const mechanicalSettings = document.querySelector('#clicker-mechanical-settings');
  const nameSettings = document.querySelector('#clicker-name-settings');
  const hint = document.querySelector('#clicker-hint');
  const textLimit = document.querySelector('#clicker-name-limit-error');
  const keyLimit = document.querySelector('#clicker-key-limit');
  const nameLimit = document.querySelector('#clicker-name-limit');
  const keyCap = setupColour(form.elements.keyCap, saved?.keys?.[0]?.cap ?? '#a087c1');
  const keyInk = setupColour(form.elements.keyInk, saved?.keys?.[0]?.ink ?? '#fffcf5');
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
  keyFont.value = saved?.keys?.[0]?.font ?? defaultCustomFont('keyboard',document.documentElement.lang);
  setupFontPicker(nameFont);
  setupFontPicker(keyFont);
  const previewDimensions = document.querySelector('#clicker-dimensions');
  let version = 0;

  function mechanicalKeys(letters) {
    return letters.map(text => ({ text, font: keyFont.value, cap: keyCap.value, ink: keyInk.value }));
  }

  let renderedVersion = 0;
  let renderedSize;
  async function render() {
    const currentVersion = ++version;
    if (active) {
      previewFrame.classList.remove('is-preview-ready', 'is-preview-invalid');
      previewDimensions.textContent = '';
      form.dispatchEvent(new CustomEvent('ogs:dimensions'));
    }
    showOrderPrice();
    orderError.hidden = true;
    const style = clickerStyle.value;
    const wholeName = style === 'name';
    mechanicalSettings.hidden = wholeName;
    nameSettings.hidden = !wholeName;
    hint.textContent = wholeName ? hint.dataset.name : hint.dataset.keys;
    keyLimit.hidden = wholeName;
    nameLimit.hidden = !wholeName;
    for (const colour of [base, keyCap, keyInk, nameInk, nameFill, nameBorder]) colour.sync();
    const letters = keyboardLetters(clickerName.value);
    const tooLong = wholeName ? exceedsClickerTextLimit(clickerName.value) : letters.length > keyboardKeyLimit;
    textLimit.hidden = !tooLong;
    clickerName.setCustomValidity(tooLong ? textLimit.textContent : '');
    const visibleName = form.querySelector('#r2-shared-name') || clickerName;
    visibleName.setAttribute('aria-invalid', String(tooLong));
    if (!active) return;
    function rejectPreview(message) {
      previewFrame.classList.add('is-preview-ready', 'is-preview-invalid');
      status.textContent = message;
    }
    if (tooLong) { rejectPreview(''); return; }
    if (!viewer) { rejectPreview(status.dataset.noWebgl); return; }
    status.textContent = '';
    try {
      const sources = wholeName
        ? [{ text: clickerName.value.trim() || nameFont.selectedOptions[0].dataset.sample || clickerName.placeholder, font: nameFont.value }]
        : mechanicalKeys(letters.length ? letters : ['A', 'B', 'C']);
      const entries = await Promise.all(sources.map(async entry => ({
        ...entry, text: entry.text.normalize('NFC'), font: await loadPreviewFont(entry.font),
      })));
      if (currentVersion !== version) return;
      if (entries.some(entry => [...entry.text].some(char => char !== ' ' && !entry.font.charToGlyphIndex(char)))) {
        rejectPreview(status.dataset.unsupported);
        return;
      }
      const palette = wholeName
        ? { base: nameBorder.value, cap: nameFill.value, ink: nameInk.value }
        : { base: base.value };
      const size = viewer.update({ keys: entries, style, ...palette });
      renderedSize = size.slice(0, 2).map(n => Number(n.toFixed(1)));
      renderedVersion = currentVersion;
      showOrderPrice();
      previewFrame.classList.add('is-preview-ready');
      previewDimensions.textContent = previewDimensions.dataset.label + ' · ' + size.map(n => Number(n.toFixed(1))).join(' × ') + ' mm';
      form.dispatchEvent(new CustomEvent('ogs:dimensions',{detail:size}));
    } catch {
      if (currentVersion === version) rejectPreview(status.dataset.error);
    }
  }
  clickerName.addEventListener('compositionend', render);
  form.addEventListener('input', event => { if (!event.isComposing) render(); });
  form.addEventListener('submit', event => event.preventDefault());
  function readOrderDesign() {
    if (clickerStyle.value === 'name') {
      return {
        text: clickerName.value.trim(),
        font: nameFont.value,
        colors: { border: nameBorder.value, fill: nameFill.value, ink: nameInk.value },
      };
    }
    const letters = keyboardLetters(clickerName.value);
    if (!letters.length || letters.length > keyboardKeyLimit) return null;
    return { style: 'mechanical', base: base.value, keys: mechanicalKeys(letters) };
  }
  setupClickerOrderTest(form, readOrderDesign);
  const orderPanel = document.querySelector('#connected-order');
  const startingPrice = form.querySelector('.r2-press-start');
  const orderPrice = document.querySelector('#connected-order-price');
  const orderStart = document.querySelector('#connected-order-start');
  const orderError = document.querySelector('#connected-order-error');
  let orderEnabled = false;
  function showOrderPrice() {
    const connected = clickerStyle.value === 'name';
    const quote = (connected ? quoteConnectedClicker : quoteKeyboardClicker)(clickerName.value);
    const canOrder = orderEnabled;
    startingPrice.textContent = startingPrice.dataset.joined;
    startingPrice.hidden = Boolean(clickerName.value.trim());
    orderPanel.hidden = !quote || (connected && renderedVersion !== version);
    orderPrice.textContent = quote ? 'NT$' + quote.amount : '';
    orderStart.textContent = canOrder ? orderStart.dataset.open : orderStart.dataset.closed;
    orderStart.disabled = !canOrder || !quote || renderedVersion !== version;
  }
  fetch('/api/store-payment/config', { cache: 'no-store' }).then(response =>
    response.ok ? response.json() : null
  ).then(config => {
    orderEnabled = config?.customClickerEnabled === true;
    showOrderPrice();
  }).catch(() => {});
  orderStart.addEventListener('click', () => {
    if (orderStart.disabled) return;
    const connected = clickerStyle.value === 'name';
    const design = readOrderDesign();
    const quote = (connected ? quoteConnectedClicker : quoteKeyboardClicker)(clickerName.value);
    if (!design || !quote) return;
    try {
      const thumbnail = viewer?.thumbnail();
      if(!thumbnail) throw new Error();
      sessionStorage.setItem('ogs-connected-checkout', JSON.stringify({
        kind: 'custom', design: { ...design, style: connected ? 'press' : 'keyboard', text: quote.text }, price: quote.amount,
        sizeMm: renderedSize, thumbnail,
        fontName: (connected ? nameFont : keyFont).selectedOptions[0].textContent.trim(),
        paletteNames: (connected ? [nameBorder, nameFill, nameInk] : [keyCap, base, keyInk]).map(color => color.label()),
      }));
      location.assign('checkout.html?custom=' + (connected ? 'connected-name-clicker' : 'keyboard-clicker'));
    } catch {
      orderError.textContent = orderError.dataset.previewError;
      orderError.hidden = false;
    }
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
