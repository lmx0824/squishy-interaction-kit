import { copyFile } from 'node:fs/promises';
import { build } from 'esbuild';

await build({
  entryPoints: ['assets/demo/src/main.js'],
  bundle: true,
  format: 'esm',
  minify: true,
  legalComments: 'inline',
  outfile: 'dist/demo.js',
});
await Promise.all([
  copyFile('assets/demo/index.html', 'dist/index.html'),
  copyFile('assets/demo/demo.css', 'dist/demo.css'),
  copyFile('assets/demo/src/vendor/three.LICENSE.txt', 'dist/three.LICENSE.txt'),
]);
