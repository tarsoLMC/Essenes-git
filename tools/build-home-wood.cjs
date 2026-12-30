const esbuild = require('esbuild');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

esbuild.buildSync({
  entryPoints: [path.join(__dirname, 'essenes-wood-scene.js')],
  bundle: true,
  minify: true,
  format: 'esm',
  target: ['es2022'],
  outfile: path.join(root, 'assets/js/essenes-home-wood-v1.js'),
  legalComments: 'linked',
});
