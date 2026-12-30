const esbuild = require('esbuild');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

esbuild.buildSync({
  entryPoints: [path.join(__dirname, 'essenes-home-scene.js')],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020'],
  outfile: path.join(root, 'assets/js/essenes-home-3d-v1.js'),
  legalComments: 'linked',
});
fs.copyFileSync(
  path.join(__dirname, 'node_modules/three/LICENSE'),
  path.join(root, 'assets/js/three-LICENSE.txt'),
);
