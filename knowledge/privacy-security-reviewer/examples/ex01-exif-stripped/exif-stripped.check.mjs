import { runPage, assert } from '../../../_shared/tools/browser.mjs';
import { segments, hasExif, hasGps } from './jpeg-markers.mjs';
const { result: r } = await runPage('knowledge/privacy-security-reviewer/examples/ex01-exif-stripped/index.html');
const input = Buffer.from(r.input, 'base64'), output = Buffer.from(r.output, 'base64');
const show = (b) => segments(b).map((s) => s.marker + (s.kind ? `(${s.kind})` : '')).join(' ');
console.log('  input :', show(input)); console.log('  output:', show(output));
assert(hasExif(input) && hasGps(input) && input.includes('ExampleCam'), 'the camera file carries EXIF with a GPS position and the camera make');
assert(!hasExif(output) && !hasGps(output) && !output.includes('ExampleCam'), 'the canvas re-encode has no EXIF/XMP segment, no GPS IFD and no camera make');
assert(r.w === 32 && r.h === 64, 'orientation was applied to the pixels before EXIF was dropped (32×64 upright), so nothing visible is lost');
