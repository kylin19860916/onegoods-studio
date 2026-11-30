import { HttpError } from './catalog';

export const maxCustomPreviewLength = 65536;

export function readCustomPreview(value: unknown) {
  if (typeof value !== 'string' || value.length > maxCustomPreviewLength) throw new HttpError(400, '請重新儲存客製預覽圖。');
  const match = /^data:image\/png;base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  const bytes = match && Buffer.from(match[1], 'base64');
  if (!bytes || bytes.length < 45 || bytes.toString('hex', 0, 16) !== '89504e470d0a1a0a0000000d49484452' ||
      bytes.toString('hex', bytes.length - 12) !== '0000000049454e44ae426082' ||
      ![bytes.readUInt32BE(16), bytes.readUInt32BE(20)].every(size => size >= 1 && size <= 192)) {
    throw new HttpError(400, '請重新儲存客製預覽圖。');
  }
  return bytes;
}
