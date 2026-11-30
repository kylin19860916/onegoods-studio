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

export function setupFontPicker(select) {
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
  const quick = document.createElement('div');
  quick.className = 'r2-font-chips';
  const quickChoices = ['gensen-tw','huninn','tw-kai','lilita','nunito','chewy'];
  const workbench = Boolean(select.closest('.r2-custom-editor'));
  function sample(option) {
    const element = document.createElement('span');
    element.className = 'keyring-font-sample';
    element.style.fontFamily = '"OGS Preview ' + option.value + '"';
    element.textContent = option.textContent.trim();
    return element;
  }
  function update() {
    const option = select.selectedOptions[0];
    selected.replaceChildren(sample(option));
    radios.forEach(input => { input.checked = input.value === select.value; });
    for (const button of quick.children) button.setAttribute('aria-pressed', String(button.value === select.value));
  }
  function refresh(allowed) {
    menu.replaceChildren();
    radios.length = 0;
    picker.open = false;
    if (workbench) {
      const visibleChoices = allowed ? [...allowed] : quickChoices;
      quick.replaceChildren(...visibleChoices.map(key => {
        const option = [...select.options].find(option => option.value === key);
        const button = document.createElement('button');
        button.type = 'button';
        button.value = key;
        button.append(sample(option));
        button.addEventListener('click', () => {
          select.value = key;
          update();
          select.dispatchEvent(new Event('input', { bubbles: true }));
        });
        return button;
      }));
      picker.hidden = Boolean(allowed);
    }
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
  select.after(...(workbench ? [quick, picker] : [picker]));
  refresh();
  return refresh;
}
