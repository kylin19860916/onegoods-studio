import { containsCjk, customFonts, latinOnlyCustomFonts } from './custom-options.js';

export const keyringFonts = {
  huninn: 'Huninn-Regular.woff',
  'sans-tc': 'NotoSansTC-Bold.woff',
  'serif-tc': 'NotoSerifTC-Bold.woff',
  'chiron-round': 'ChironGoRoundTC-700B.woff',
  'gensen-tw': 'GenSenRounded2TW-B.woff',
  'tw-kai': 'TW-Kai.woff',
  'genwan-tw': 'GenWanMin2TW-SB.woff',
  'sans-sc': 'NotoSansSC-Bold.woff',
  'serif-sc': 'NotoSerifSC-Bold.woff',
  wenkai: 'wenkai.woff', kuaile: 'kuaile.woff',
  lucky: 'lucky.woff', nunito: 'nunito.woff', lobster: 'lobster.woff',
  lilita: 'lilita.woff', chewy: 'chewy.woff', yellowtail: 'yellowtail.woff', blackops: 'blackops.woff',
};

function sample(option) {
  const element = document.createElement('span');
  element.className = 'keyring-font-sample';
  element.style.fontFamily = '"OGS Preview ' + option.value + '"';
  element.textContent = option.textContent.trim();
  return element;
}

function setupFontChips(select) {
  const caption = select.parentElement.querySelector('label');
  caption.removeAttribute('for');
  caption.id = select.id + '-label';
  select.hidden = true;
  select.tabIndex = -1;
  const group = document.createElement('div');
  group.className = 'r2-font-chips';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-labelledby', caption.id);
  select.after(group);

  const options = new Map([...select.options].map(option => [option.value, option]));
  function syncSelection() {
    for (const button of group.children) button.setAttribute('aria-pressed', String(button.value === select.value));
  }
  function refresh(allowed) {
    const choices = [...(allowed ?? customFonts)];
    if (!choices.includes(select.value)) choices.unshift(select.value);
    group.replaceChildren(...choices.map(key => {
      const button = document.createElement('button');
      button.type = 'button';
      button.value = key;
      const option = options.get(key);
      button.setAttribute('aria-label', option.textContent.trim());
      button.append(sample(option));
      if (latinOnlyCustomFonts.has(key)) {
        const badge = document.createElement('span');
        badge.className = 'r2-font-latin-only';
        badge.textContent = { 'zh-Hant':'英文專用', 'zh-Hans':'英文专用', en:'Latin only' }[document.documentElement.lang];
        badge.hidden = true;
        button.dataset.latinOnly = '';
        button.append(badge);
      }
      button.addEventListener('click', () => {
        select.value = key;
        select.dispatchEvent(new Event('input', { bubbles: true }));
      });
      return button;
    }));
    syncSelection();
  }
  select.addEventListener('input', syncSelection);
  refresh();
  return refresh;
}

export function restrictCustomFont(select, name, fallback) {
  const restricted = containsCjk(name);
  for (const chip of select.nextElementSibling.querySelectorAll('[data-latin-only]')) {
    chip.disabled = restricted;
    const badge = chip.querySelector('.r2-font-latin-only');
    badge.hidden = !restricted;
    const label = chip.querySelector('.keyring-font-sample').textContent;
    chip.setAttribute('aria-label', restricted ? label + ', ' + badge.textContent : label);
  }
  if (!restricted || !latinOnlyCustomFonts.has(select.value)) return null;
  const from = select.selectedOptions[0].textContent.trim();
  select.value = fallback;
  select.dispatchEvent(new Event('input'));
  return { from, to: select.selectedOptions[0].textContent.trim() };
}

export function setupFontPicker(select) {
  if (select.closest('.r2-custom-editor')) return setupFontChips(select);

  const picker = document.createElement('details');
  picker.className = 'keyring-font-picker';
  const summary = document.createElement('summary');
  const selected = document.createElement('span');
  summary.append(selected);
  picker.append(summary);
  const menu = document.createElement('div');
  menu.className = 'keyring-font-menu';
  picker.append(menu);
  const radios = [];
  function update() {
    const option = select.selectedOptions[0];
    selected.replaceChildren(sample(option));
    radios.forEach(input => { input.checked = input.value === select.value; });
  }
  function refresh(allowed) {
    menu.replaceChildren();
    radios.length = 0;
    picker.open = false;
    for (const group of select.querySelectorAll('optgroup:not([hidden])')) {
      const options = [...group.children].filter(option => allowed ? allowed.has(option.value) : !option.hidden);
      if (!options.length) continue;
      const field = document.createElement('fieldset');
      const legend = document.createElement('legend');
      legend.textContent = group.label;
      field.append(legend);
      for (const option of options) {
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = select.name + 'PreviewChoice';
        input.value = option.value;
        input.setAttribute('aria-label', option.textContent);
        radios.push(input);
        const badge = document.createElement('span');
        badge.className = 'keyring-font-language';
        badge.textContent = option.dataset.sample ? 'English' : document.documentElement.lang==='en' ? 'Chinese' : '中文';
        label.append(input, sample(option), badge);
        field.append(label);
        input.addEventListener('input', event => {
          event.stopPropagation();
          select.value = input.value;
          update();
          picker.open = false;
          summary.focus();
          select.dispatchEvent(new Event('input', { bubbles: true }));
        });
      }
      menu.append(field);
    }
    update();
  }
  picker.addEventListener('keydown', event => {
    if (event.key === 'Escape') { picker.open = false; summary.focus(); }
  });
  picker.addEventListener('focusout', event => {
    if (event.relatedTarget && !picker.contains(event.relatedTarget)) picker.open = false;
  });
  document.addEventListener('pointerdown', event => {
    if (!picker.contains(event.target)) picker.open = false;
  });
  const caption = select.parentElement.querySelector('label');
  caption.removeAttribute('for');
  caption.id = select.id + '-label';
  selected.id = select.id + '-selected-font';
  summary.setAttribute('aria-labelledby', caption.id + ' ' + selected.id);
  select.hidden = true;
  select.after(picker);
  refresh();
  return refresh;
}
