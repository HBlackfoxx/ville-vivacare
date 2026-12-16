// Assemble src/main.js et src/index.template.html en un seul fichier ville-vivacare.html
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const root = import.meta.dirname;
const r = await build({ entryPoints: [join(root, 'src/main.js')], bundle: true, minify: true, format: 'iife', write: false, logLevel: 'warning' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = readFileSync(join(root, 'src/index.template.html'), 'utf8').replace('/*__BUNDLE__*/', () => js);
writeFileSync(join(root, 'ville-vivacare.html'), html);
console.log('ok', (html.length / 1024).toFixed(0) + ' Ko');
