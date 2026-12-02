export const customFonts = ['sans-tc','gensen-tw','huninn','tw-kai','lilita','nunito','chewy'];

export const latinOnlyCustomFonts = new Set(['lilita', 'nunito', 'chewy']);

export function containsCjk(name) {
  return /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Bopomofo}]/u.test(name);
}

export function defaultCustomFont(type, language, name = '') {
  if (type !== 'nameplate') return 'sans-tc';
  return language === 'en' && !containsCjk(name) ? 'lilita' : 'gensen-tw';
}

const colors = {
  white:'#fffcf5', lavender:'#a087c1', mint:'#b8d6bd', peach:'#efb39e',
  honey:'#f2c879', charcoal:'#393142',
};

const colorLabels = {
  white: ['奶油白', '奶油白', 'Cream'],
  lavender: ['薰衣草紫', '薰衣草紫', 'Lavender'],
  mint: ['薄荷綠', '薄荷绿', 'Mint'],
  peach: ['蜜桃粉', '蜜桃粉', 'Peach'],
  honey: ['蜂蜜金', '蜂蜜金', 'Honey gold'],
  charcoal: ['炭灰', '炭灰', 'Charcoal'],
};

// Display names from the approved Style 7 samples, keyed by the existing preset IDs.
const presetNames = {
  honeyButter: ['蜂蜜奶油','蜂蜜奶油','Honey butter'],
  lavenderMilk: ['薰衣草牛奶','薰衣草牛奶','Lavender milk'],
  mintCream: ['薄荷奶白','薄荷奶白','Mint cream'],
  peachCream: ['蜜桃奶霜','蜜桃奶霜','Peach cream'],
  honeyLavender: ['蜂蜜薰衣草','蜂蜜薰衣草','Honey lavender'],
  toastedMarshmallow: ['棉花糖炭烤','棉花糖炭烤','Toasted marshmallow'],
  mintChoc: ['薄荷巧克力','薄荷巧克力','Mint chocolate'],
  peachSoda: ['蜜桃汽水','蜜桃汽水','Peach soda'],
  grapeNight: ['葡萄夜','葡萄夜','Grape night'],
};

const entries = rows => rows.map(([id,...values])=>({
  id, name: presetNames[id], colors: values.map(key=>colors[key]), labels: values.map(key=>colorLabels[key]),
}));

// Field order is contour and letters, or cap/border, letters and base/inset for press.
export const customOptions = {
  nameplate: { sample:'Mia', presets:entries([
    ['lavenderMilk','lavender','white'], ['mintCream','mint','white'], ['peachCream','peach','white'],
    ['honeyLavender','lavender','honey'], ['toastedMarshmallow','charcoal','white'], ['mintChoc','charcoal','mint'],
  ]) },
  press: { sample:'ABC', presets:entries([
    ['honeyButter','honey','white','white'], ['lavenderMilk','lavender','white','white'], ['mintCream','mint','white','white'],
    ['peachSoda','peach','white','white'], ['grapeNight','lavender','white','charcoal'], ['mintChoc','mint','white','charcoal'],
  ]) },
  articulated: { sample:'LEO', presets:entries([
    ['mintForest','mint','charcoal'], ['lavenderMilk','lavender','white'], ['peachCream','peach','white'],
    ['honeyCharcoal','charcoal','honey'], ['mintCream','mint','white'], ['grapeNight','charcoal','lavender'],
  ]) },
};
customOptions.keyboard = customOptions.press;

export function defaultCustomPreset(type) {
  const presets = customOptions[type].presets;
  return type === 'press' ? presets.find(preset => preset.id === 'peachSoda') : presets[0];
}

const stock = Object.values(colors).slice(0,6);
export function paletteFields(type) {
  return Array.from({length:['press','keyboard'].includes(type)?3:2},()=>stock);
}
export function presetFromQuery(type, params) {
  const preset=customOptions[type].presets.find(item=>item.id===params.get('preset'));
  if(preset) return preset.colors;
  return paletteFields(type).map((choices,i)=>{
    const value=params.get('c'+(i+1))?.toLowerCase();
    return choices.includes(value)?value:null;
  });
}
export function matchPreset(type, values) {
  return customOptions[type].presets.find(preset=>preset.colors.every((value,i)=>value===values[i]));
}
export function randomPalette(type, current) {
  const candidates=paletteFields(type).reduce((all,field)=>all.flatMap(values=>
    field.filter(color=>!values.includes(color)).map(color=>[...values,color])),[[]])
    .filter(values=>values.some((value,i)=>value!==current[i]));
  return candidates[Math.floor(Math.random()*candidates.length)];
}
export function renderPresets(panel, type, values, locale, select, { showName=true }={}) {
  const presets=customOptions[type].presets;
  panel.replaceChildren(...presets.map(preset=>{
    const chip=document.createElement('button');
    chip.type='button';
    chip.className='r2-preset';
    chip.dataset.preset=preset.id;
    chip.setAttribute('aria-pressed',String(preset.colors.every((color,i)=>color===values[i])));
    const colorNames=preset.labels.map(label=>label[locale]).join(locale===2?', ':'、');
    const name=preset.name?.[locale];
    chip.setAttribute('aria-label',name ? name + ': ' + colorNames : colorNames);
    const dots=document.createElement('span');
    dots.className='r2-preset-colors';
    dots.setAttribute('aria-hidden','true');
    for(const color of preset.colors){
      const dot=document.createElement('i');
      dot.style.backgroundColor=color;
      dots.append(dot);
    }
    chip.append(dots);
    if(showName && name){
      chip.title=name;
      const label=document.createElement('span');
      label.className='mix-preset-name';
      label.textContent=name;
      chip.append(label);
    }
    chip.addEventListener('click',()=>select(preset.colors,preset.id));
    return chip;
  }));
}
export function markPreset(panel, id) {
  for(const chip of panel.children) chip.setAttribute('aria-pressed',String(chip.dataset.preset===id));
}
export const articulatedFirstPrice=80;
export const articulatedExtraPrice=40;
export function articulatedPriceFor(count) {
  return articulatedFirstPrice+Math.max(0,count-1)*articulatedExtraPrice;
}
export function nameCharacters(text) {
  return [...text.trim().normalize('NFC').replace(/ +/g,'')];
}
