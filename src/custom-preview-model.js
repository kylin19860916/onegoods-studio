import { parseKeyringFont, generateKeyring } from '../server/keyring-geometry.mjs';
import { keyringFonts } from './keyring-font-picker.js';

const fontCache = new Map();
export function loadPreviewFont(key) {
  if (!fontCache.has(key)) {
    const pending=fetch('/assets/fonts/keyring/'+keyringFonts[key])
      .then(response=>{ if(!response.ok) throw new Error('Font unavailable'); return response.arrayBuffer(); })
      .then(buffer=>parseKeyringFont(new Uint8Array(buffer)))
      .catch(error=>{ fontCache.delete(key); throw error; });
    fontCache.set(key,pending);
    if(fontCache.size>5) fontCache.delete(fontCache.keys().next().value);
  }
  return fontCache.get(key);
}

export function makeKeyringPreview(font, name, articulated, [baseColor,textColor]) {
  return generateKeyring(font,name,{
    baseMm:3, letteringMm:1, holeMm:4, rimMm:1.8,
    widthMm:Infinity, heightMm:27, shape:articulated?'articulated':'contour', baseColor,textColor,
  });
}
