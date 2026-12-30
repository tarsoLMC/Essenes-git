// Gera o pacote do móbile 3D. Uso: node tools/build-home-mobile.cjs <pasta com node_modules de three e esbuild>
const path = require('path'), root = path.resolve(__dirname, '..'), dep = path.resolve(process.argv[2]);
const r = require(path.join(dep, 'esbuild')).buildSync({entryPoints: [path.join(root, 'tools/essenes-mobile-3d.js')], bundle: true, minify: true, format: 'iife', target: ['es2020'], outfile: path.join(root, 'assets/js/essenes-mobile-3d-v1.js'), nodePaths: [dep], legalComments: 'linked', metafile: true});
console.log(Object.entries(r.metafile.outputs).map(([k, v]) => path.basename(k) + ' ' + v.bytes).join('\n'));
