// 参数曲线仅作页面纹理，不代表摄影作品。运行 node bin/curves.mjs 可重新生成。
import { writeFileSync } from 'node:fs';
const paths = Array.from({length: 42}, (_, i) => {
  const t = i / 41;
  const y = x => Math.round(x);
  return '<path d="M-10 ' + y(283 + t * 82) +
    ' C120 ' + y(308 - t * 79) + ' 180 ' + y(47 + 180 * t) + ' 377 ' + y(155 + 90 * t) +
    ' S620 ' + y(345 - 354 * t) + ' 785 ' + y(141 - 54 * t) +
    ' S1010 ' + y(36 + t * 303) + ' 1190 131"/>';
}).join('\n');
writeFileSync(new URL('../assets/img/curves.svg', import.meta.url),
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1050 410" fill="none" stroke="black" stroke-width="0.8">\n' +
  paths + '\n</svg>\n');
