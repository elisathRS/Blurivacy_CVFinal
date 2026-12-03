// Lists the segments of a JPEG file (marker, length, and what an APP1 carries) without any library.
export function segments(buf) {
  const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  if (b[0] !== 0xff || b[1] !== 0xd8) throw new Error('not a JPEG (no SOI)');
  const out = []; let i = 2;
  while (i + 4 <= b.length && b[i] === 0xff) {
    const m = b[i + 1];
    if (m === 0xda) { out.push({ marker: 'SOS' }); break; }            // image data follows
    const len = (b[i + 2] << 8) | b[i + 3];
    const body = b.subarray(i + 4, i + 2 + len);
    const ascii = Buffer.from(body.subarray(0, 64)).toString('latin1');
    out.push({ marker: m >= 0xe0 && m <= 0xef ? `APP${m - 0xe0}` : '0x' + m.toString(16), len, kind: ascii.startsWith('Exif\0') ? 'Exif' : ascii.startsWith('JFIF\0') ? 'JFIF' : ascii.startsWith('http://ns.adobe.com/xap') ? 'XMP' : '', body });
    i += 2 + len;
  }
  return out;
}
export function hasExif(buf) { return segments(buf).some((s) => s.kind === 'Exif' || s.kind === 'XMP'); }
// GPS IFD tag 0x8825 appears in the TIFF structure of the Exif APP1 (either byte order).
export function hasGps(buf) {
  return segments(buf).filter((s) => s.kind === 'Exif').some((s) => { const t = Buffer.from(s.body); return t.includes(Buffer.from([0x88, 0x25])) || t.includes(Buffer.from([0x25, 0x88])); });
}
