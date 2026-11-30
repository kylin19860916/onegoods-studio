import { createKeyringViewer } from './keyring-viewer.js';
import { createClickerViewer } from './clicker-viewer.js';
import { loadPreviewFont, makeKeyringPreview } from './custom-preview-model.js';

export function createHomeViewer(type, canvas, host) {
  const control=document.createElement('button');
  const press=type==='press';
  const viewer=press ? createClickerViewer(canvas,host,control,document.createElement('button'))
    : createKeyringViewer(canvas,host,control);
  if(!viewer) return null;
  let version=0;
  return {
    async render(name, colors, namedPress) {
      const id=++version;
      const latin=/^[\p{Script=Latin}\p{N}\s.'’\-]+$/u.test(name);
      const font=await loadPreviewFont(type==='nameplate' ? (latin?'lilita':'gensen-tw') : 'sans-tc');
      if(id!==version) return null;
      const [base,text,fill]=colors;
      if(press){
        const keys=(namedPress?[name]:[...name]).map(value=>({text:value,font,cap:base,ink:text}));
        return viewer.update({keys, style:namedPress?'name':'mechanical', base:namedPress?base:fill, cap:fill, ink:text});
      }
      const model=makeKeyringPreview(font,name,type==='articulated',[base,text]);
      if(type==='nameplate' && model.dimensions[0]>80) throw new RangeError('Width');
      viewer.setMeshes(model.meshes,{fit:true});
      return model.dimensions;
    },
    dispose() { ++version; viewer.dispose(); },
  };
}
