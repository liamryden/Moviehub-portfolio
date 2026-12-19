import { readFileSync, writeFileSync } from 'node:fs';

const read = name => readFileSync('dist/moviehub-app/browser/' + name, 'utf8');
const index = read('index.html').replace(/<base [^>]+>/, '');
const js = index.match(/<script src="(main-[\w-]+\.js)"/)?.[1];
const css = index.match(/href="(styles-[\w-]+\.css)"/)?.[1];
if (!js || !css) throw new Error('Expected a single application bundle and stylesheet');
const script = read(js).replaceAll(/<\/script/gi, '<\\/script');
const html = index.slice(0, index.indexOf('<style>')) +
  '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; connect-src \'none\'">' +
  '<style>' + read(css) + '</style></head><body><app-root></app-root>' +
  '<script type="module">' + script + '</script></body></html>';
writeFileSync('dist/MovieHub.html', html);
