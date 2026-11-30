import { createKeyringViewer } from './keyring-viewer.js';
import { createClickerViewer } from './clicker-viewer.js';
import { defaultCustomFont, nameCharacters } from './custom-options.js';
import { loadPreviewFont, makeKeyringPreview } from './custom-preview-model.js';

export function createHomeViewer(type, canvas, host) {
  const control=document.createElement('button');
  const press=type!=='nameplate';
  const viewer=press ? createClickerViewer(canvas,host,control,document.createElement('button'))
    : createKeyringViewer(canvas,host,control);
  if(!viewer) return null;
  let version=0;
  return {
    async render(name, colors) {
      const id=++version;
      const font=await loadPreviewFont(defaultCustomFont(type,document.documentElement.lang));
      if(id!==version) return null;
      const [base,text,fill]=colors;
      if(press){
        const connected=type==='press';
        const letters=connected?[name]:Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(name.replace(/\s/gu,'')), ({segment})=>segment);
        if(nameCharacters(name).some(char=>!font.charToGlyphIndex(char))) throw new Error('Unsupported character');
        const keys=letters.map(value=>({text:value,font,cap:base,ink:text}));
        return viewer.update({keys, style:connected?'name':'mechanical', base:connected?base:fill, cap:fill, ink:text});
      }
      const model=makeKeyringPreview(font,name,type==='articulated',[base,text]);
      if(type==='nameplate' && model.dimensions[0]>80) throw new RangeError('Width');
      viewer.setMeshes(model.meshes,{fit:true});
      return model.dimensions;
    },
    dispose() { ++version; viewer.dispose(); },
  };
}
