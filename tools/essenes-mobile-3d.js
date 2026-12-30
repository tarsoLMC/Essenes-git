// Móbile 3D da home. As mesmas oito peças acompanham a página e se reorganizam em cada seção.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.querySelector('[data-mobile]');
const slots = [...document.querySelectorAll('[data-comp]')];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let renderer;
try { renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: 'high-performance'}); }
catch (_) { document.documentElement.classList.add('sem-3d'); }
if (renderer) start();

function start() {
  const small = innerWidth < 760;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture;
  scene.environmentIntensity = .5;
  pm.dispose();
  const VIEW = 10, DIST = 26;
  const camera = new THREE.PerspectiveCamera(2 * Math.atan(VIEW / 2 / DIST) * 180 / Math.PI, 1, 1, 60);
  camera.position.z = DIST;

  const sun = new THREE.DirectionalLight(0xfff1dc, 2.15);
  sun.position.set(-7, 10, 13);
  scene.add(sun);
  const WALL = -2.4, LX = 7 / 13, LY = -10 / 13; // direção do sol até a parede

  // Superfície: vidro colorido, madeira e latão.
  const grain = (() => {
    const n = 256, d = new Uint8Array(n * n * 4); let s = 7;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const g = Array.from({length: 33 * 33}, rnd);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x / 8, v = y / 8, i = u | 0, j = v | 0, f = u - i, h = v - j;
      const at = (a, b) => g[(b % 32) * 33 + a % 32];
      const q = (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - h) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * h;
      const o = (y * n + x) * 4; d[o] = d[o + 1] = d[o + 2] = 110 + q * 60 + rnd() * 26; d[o + 3] = 255;
    }
    const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5);
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  })();
  // Vidro: a cor adensa na borda e o que está atrás continua visível.
  const glass = (c, op = .7) => { const m = new THREE.MeshPhysicalMaterial({color: c, roughness: .16, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .62, transparent: true, depthWrite: false, opacity: op});
    m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
      float fr = pow(1. - abs(dot(normalize(vViewPosition), normal)), 1.5);
      vec3 spec = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
      float hi = clamp(max(spec.r, max(spec.g, spec.b)) * .9, 0., .5);
      outgoingLight += diffuseColor.rgb * (.10 + fr * .55);
      diffuseColor.a = clamp(mix(opacity, .97, fr) + hi, 0., 1.);
      #include <opaque_fragment>`); }; return m; };
  const woodMap = new THREE.TextureLoader().load(canvas.dataset.madeira, () => { dirty = true; });
  woodMap.colorSpace = THREE.SRGBColorSpace; woodMap.wrapS = woodMap.wrapT = THREE.RepeatWrapping; woodMap.anisotropy = 8;
  const mats = [
    glass(0xff2408, .86), glass(0x0a2fe0, .82), glass(0xffa800, .82), glass(0x009a5e, .8),
    new THREE.MeshPhysicalMaterial({map: woodMap, color: new THREE.Color(2.3, 1.55, 1.05), roughness: .58, bumpMap: woodMap, bumpScale: .8}),
    glass(0xff4a88, .76), new THREE.MeshStandardMaterial({color: 0xffc04d, metalness: .62, roughness: .3, envMapIntensity: 1.5, bumpMap: grain, bumpScale: .06}), glass(0x6f14bd, .78)
  ];
  const TAU = Math.PI * 2, {sin, cos, abs, max, min, exp, sign} = Math;
  const ell = (a, b, r = 0) => t => a * b / Math.hypot(b * cos(t - r), a * sin(t - r));
  // Contornos orgânicos em coordenadas polares.
  const forms = [
    t => 1.12 + .10 * cos(t - 1) + .07 * cos(2 * t + .5) + .035 * cos(3 * t),
    t => ell(.74, 1.12)(t) * (1 + .10 * cos(t + 1.2) + .05 * cos(3 * t)),
    () => .82,
    t => .86 * (1 + .20 * cos(3 * t + .5) + .05 * cos(t)),
    t => ell(.95, .62, .3)(t) * (1 + .08 * cos(t - .6)),
    t => ell(.60, .92, -.25)(t) * (1 + .12 * cos(t - 1.6)),
    () => .5,
    t => .68 * (1 + .13 * cos(2 * t + .9) + .10 * cos(3 * t - .4))
  ];
  const bends = [.2, -.27, .2, .22, 0, .3, 0, -.24];
  function plate(f, bend, T = .06) {
    const R = 44, A = 168, p = [], uv = [], ix = [];
    for (const side of [1, -1]) for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++) {
      const q = 1 - Math.pow(1 - i / R, 3), t = j / A * TAU, r = f(t) * q, x = r * cos(t), y = r * sin(t);
      p.push(x, y, side * T * Math.pow(max(0, 1 - Math.pow(q, 44)), .5) + bend * (x * x * .7 + x * y * .5));
      uv.push(x * .42 + .5, y * .42 + .5);
    }
    const N = (R + 1) * (A + 1);
    for (let s = 0; s < 2; s++) for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) {
      const a = s * N + i * (A + 1) + j, b = a + A + 1;
      s ? ix.push(a, a + 1, b, a + 1, b + 1, b) : ix.push(a, b, a + 1, a + 1, b, b + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    const n = g.attributes.normal; // costura do contorno
    for (let s = 0; s < 2; s++) for (let i = 0; i <= R; i++) { const a = s * N + i * (A + 1), b = a + A;
      const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
    return g;
  }
  const root = new THREE.Group(); scene.add(root);
  const metal = new THREE.MeshStandardMaterial({color: 0x24132e, metalness: .55, roughness: .42});
  const wireMat = new THREE.MeshStandardMaterial({color: 0x24132e, roughness: .6});
  const wireGeo = new THREE.CylinderGeometry(.011, .011, 1, 6);
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const pieces = forms.map((f, i) => {
    const mesh = new THREE.Mesh(plate(f, bends[i], i === 6 ? .1 : i === 4 ? .085 : .055), mats[i]);
    mesh.userData.i = i; root.add(mesh);
    const wire = new THREE.Mesh(wireGeo, wireMat); root.add(wire);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.05, .013, 8, 20), metal); root.add(ring);
    return {mesh, wire, ring, top: f(Math.PI / 2), off: V(), vel: V(), rot: V(), rv: V(), s: 1, spin: 0, sv: 0, p: V(), end: V()};
  });
  // Hastes: [braço esquerdo, braço direito, filho esquerdo, filho direito, queda, inclinação no início]
  const P = i => ({p: i}), A = i => ({a: i});
  const arms = [
    {l: 2.25, r: 2.1, L: A(1), R: A(4), drop: .5, un: .30},
    {l: 1.45, r: .95, L: P(5), R: A(2), drop: .5, un: .12},
    {l: 1.0, r: .95, L: P(2), R: A(3), drop: .55, un: -.10},
    {l: .7, r: .75, L: P(6), R: P(7), drop: 1.75, un: .14},
    {l: .95, r: 1.5, L: A(5), R: P(0), drop: .5, un: .27},
    {l: 1.05, r: .85, L: P(1), R: A(6), drop: .5, un: -.12},
    {l: .75, r: .85, L: P(3), R: P(4), drop: 2.05, un: .16}
  ].map((a, i) => {
    const c = new THREE.CatmullRomCurve3([V(-a.l, -.10), V(-a.l * .5, .015), V(0, .05), V(a.r * .5, .015), V(a.r, -.10)]);
    a.mesh = new THREE.Mesh(new THREE.TubeGeometry(c, 40, .026, 8), metal); root.add(a.mesh);
    a.wire = new THREE.Mesh(wireGeo, wireMat); root.add(a.wire);
    a.yaw = 0; a.yv = 0; a.tilt = a.un; a.tv = 0; a.i = i; a.pivot = V(); return a;
  });
  arms.forEach(a => ['L', 'R'].forEach(k => { const c = a[k]; if ('a' in c) arms[c.a].parent = a; else pieces[c.p].arm = a, pieces[c.p].side = k === 'R' ? 1 : -1; }));
  const drops = [.45, .55, .35, .4, .55, .4, .5, .35];
  const place = (mesh, a, b, w = 1) => { const d = b.clone().sub(a), l = max(d.length(), .001); mesh.position.copy(a).addScaledVector(d, .5); mesh.scale.set(w, l, w); mesh.quaternion.setFromUnitVectors(V(0, 1), d.divideScalar(l)); };

  // Composições. Devolvem posição, giro e escala de cada peça; "mobile" é calculado pelas hastes.
  const T = (x, y, z = 0, s = 1, ry = 0, rz = 0, rx = 0) => ({x, y, z, s, ry, rz, rx});
  const away = T(0, 22.1, 0, .6);
  const comps = {
    peso: {u: 1, w: 8.9, h: 8.6, cy: -.55}, equilibrio: {u: 0, w: 9.2, h: 7.8, cy: -.2},
    discussao: {w: 6.6, h: 5, f: (i, t) => { const k = sin(t * 5.2) * .05 + sin(t * 8.3) * .025;
      if (i === 0) return T(1.5 - k, .1, .5, 1.3, -.42 + k, k * 1.6); if (i === 1) return T(-1.02 + k, .05, .9, 1.4, .42 - k, -.1 - k * 1.6);
      return [0, 0, T(-2.9, 1.7, -.8, .5), T(2.95, 1.75, -.8, .5), T(-3, -1.75, -.6, .5), T(2.95, -1.65, -.6, .5), T(-.15, 2.2, -1, .55), T(.1, -2.1, -.9, .5)][i]; }},
    repete: {w: 6.4, h: 5.2, f: (i, t) => { const a = i / 8 * TAU + t * .32; return T(cos(a) * 2.45, sin(a) * 1.55, sin(a + .7) * 1.2, .72 + .1 * cos(a), .35 * sin(a), 0); }},
    recomeco: {w: 6.6, h: 5.2, f: (i, t) => i === 0 ? T(1.75, .15 + .12 * sin(t * .8), 1.3, 1.35, -.18 + .1 * sin(t * .5)) :
      [0, T(-2.6, .8, -.7, .62), T(-1.6, 1.35, -1, .6), T(-2.1, -.65, -.5, .62), T(-1.05, -.05, -1.1, .55), T(-2.95, -.35, -1, .55), T(-1.3, -1.25, -.8, .6), T(-2.7, 1.9, -1.1, .55)][i]},
    pertencimento: {w: 5.2, h: 6, cy: .45, f: (i, t) => { const b = 1 + .025 * sin(t * .9); return [T(-.35, .35, -.9, 1.25), T(.95, .35, -.45, 1.05), T(.15, -.75, .5, 1), T(-1.2, -.6, 0, 1), T(.95, -1.1, 1, .9), T(-1.2, .85, .5, .95), T(.2, .55, 1.4, .95), T(.4, 1.4, .05, .95)].map(q => ({...q, x: q.x * b, y: q.y * b, ry: .1 * sin(t * .6 + i)}))[i]; }},
    ordem: {w: 10.6, h: 4.9, f: (i, t) => { const o = [0, 1, 3, 2, 5, 4, 7, 6].indexOf(i), s = [1.2, 1.12, 1.0, .92, .84, .74, .7, .66][o], x = [-3.85, -1.85, -.15, 1.35, 2.55, 3.55, 4.5, 5.2][o] - .35; return T(x, -1.9 + s * pieces[i].top, .32 * (o % 2), s, .14 * sin(t * .5 + o * .45)); }},
    sessao: {w: 6, h: 6.3, cy: .25, f: (i, t) => i === 2 ? T(-1.05, .55, 0, 2.15, .22 * sin(t * .45)) : i === 0 ? T(1.95, -1.15, .5, .92, .3 * sin(t * .55 + 1)) : away},
    moldura: {w: 6.4, h: 6.4, f: (i, t) => { const a = i / 8 * TAU + .3; return T(cos(a) * 2.75, sin(a) * 2.95, -.7, [.95, .95, .9, .95, .9, 1, .95, 1][i], .14 * sin(t * .5 + i), .05 * sin(t * .4 + i)); }},
    roda: {w: 6, h: 5.8, f: (i, t) => { const a = i / 8 * TAU + t * .12; return T(cos(a) * 1.95, sin(a) * 1.95, .1 * (i % 2), [.78, .8, .84, .8, .82, .86, 1.15, .95][i], .1 * sin(t * .6 + i), a - Math.PI / 2); }},
    mapa: {w: 6.4, h: 5.8, f: (i, t) => { const q = [T(0, -1.95, .3, .95), T(-1.15, .15, 0, .82), T(-2.35, 2.05, 0, .72), T(1.2, .15, 0, .85), T(-.75, 2.05, 0, .72), T(.85, 2.05, 0, .8), T(1.75, -1.95, .1, .95), T(2.4, 2.05, 0, .8)][i]; return {...q, ry: .2 * sin(t * .5 + i)}; }},
    fila: {w: 2.6, h: 7.4, f: (i, t) => { const o = [6, 2, 5, 0, 7, 1, 3, 4].indexOf(i); return T(.3 * sin(o * 1.9 + t * .3), 3.1 - o * .9, .22 * (o % 3), .5, .5 * sin(t * .4 + o * .7)); }},
    fora: {w: 6, h: 6, f: () => away}
  };
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.5, -.07), V(-.25, .02), V(0, .05), V(.25, .02), V(.5, -.07)]), 40, .026, 8), metal); root.add(rail);
  // O fio principal some no ar antes de alcançar os textos acima.
  const fade = new THREE.DataTexture(new Uint8Array(Array.from({length: 64}, (_, i) => { const v = Math.round(255 * Math.pow(1 - i / 63, 1.3)); return [v, v, v, 255]; }).flat()), 1, 64);
  fade.magFilter = THREE.LinearFilter; fade.needsUpdate = true;
  const fadeMat = new THREE.MeshBasicMaterial({color: 0x24132e, transparent: true, alphaMap: fade, depthWrite: false});
  const railWire = new THREE.Mesh(wireGeo, fadeMat); root.add(railWire); arms[0].wire.material = fadeMat;
  const rl = {x: 0, w: 1, y: 4, z: 0, k: 0};
  const semFio = (n, i) => n === 'mapa' && (i === 0 || i === 1 || i === 3 || i === 6);
  const links = [[2, 1], [4, 1], [5, 3], [7, 3], [1, 0], [3, 0], [3, 6]].map(([a, b]) => { const m = new THREE.Mesh(wireGeo, metal); m.visible = false; root.add(m); return {a, b, m}; });

  // Luz colorida: cada peça é projetada na parede e filtra o sol. As cores se multiplicam onde se cruzam.
  const proj = new THREE.Scene(), throwM = new THREE.Matrix4().set(1, 0, LX, -WALL * LX, 0, 1, LY, -WALL * LY, 0, 0, 0, WALL, 0, 0, 0, 1);
  const tintMat = (rgb, metalOrWood) => new THREE.ShaderMaterial({uniforms: {c: {value: new THREE.Color(...rgb)}, k: {value: metalOrWood ? 1 : 0}}, side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
    vertexShader: 'attribute float raio; varying float q; varying vec2 u; void main(){ q = raio; u = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 c; uniform float k; varying float q; varying vec2 u; void main(){ float veio = .5 + .5 * sin(u.x * 5. + sin(u.y * 4.) * 1.6 + u.y * 2.); vec3 t = mix(mix(c, vec3(1.), .20 + .16 * veio), c * .86, smoothstep(.72, .98, q)); gl_FragColor = vec4(mix(t, c, k), 1.); }'});
  const tints = [[1, .33, .20], [.28, .46, 1], [1, .78, .22], [.22, .86, .58], [.60, .52, .56], [1, .52, .70], [.62, .54, .52], [.68, .38, .95]];
  pieces.forEach((q, i) => {
    const g = q.mesh.geometry, half = new THREE.BufferGeometry(), n = g.attributes.position.count / 2, R1 = 45, A1 = n / R1, rr = new Float32Array(n * 2);
    for (let a = 0; a < n; a++) rr[a] = 1 - Math.pow(1 - Math.floor(a / A1) / (R1 - 1), 3);
    half.setAttribute('position', g.attributes.position); half.setAttribute('raio', new THREE.BufferAttribute(rr, 1)); half.setIndex(new THREE.BufferAttribute(g.index.array.slice(0, g.index.count / 2), 1));
    q.proj = new THREE.Mesh(half, tintMat(tints[i], i === 4 || i === 6)); q.proj.matrixAutoUpdate = false; q.proj.frustumCulled = false; proj.add(q.proj);
  });
  const barMat = tintMat([.74, .70, .78], true), bars = [];
  const cast = m => { const b = new THREE.Mesh(m.geometry, barMat); b.matrixAutoUpdate = false; b.frustumCulled = false; b.userData.of = m; proj.add(b); bars.push(b); };
  arms.forEach(a => cast(a.mesh)); cast(rail); links.forEach(l => cast(l.m));
  const rtO = {depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter};
  const rtA = new THREE.WebGLRenderTarget(4, 4, rtO), rtB = new THREE.WebGLRenderTarget(4, 4, rtO);
  const quadGeo = new THREE.PlaneGeometry(2, 2), quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), vtx = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const blur = new THREE.ShaderMaterial({uniforms: {t: {value: null}, d: {value: new THREE.Vector2()}}, depthTest: false, depthWrite: false, blending: THREE.NoBlending, vertexShader: vtx,
    fragmentShader: 'uniform sampler2D t; uniform vec2 d; varying vec2 v; void main(){ vec3 s = vec3(0.); float w = 0.; for (int i = -6; i <= 6; i++) { float f = float(i), g = exp(-f * f / 14.); s += texture2D(t, v + d * f).rgb * g; w += g; } gl_FragColor = vec4(s / w, 1.); }'});
  // Junta a cor projetada com a luz da janela e entrega como camada sobre o fundo da página.
  const lightMat = new THREE.ShaderMaterial({uniforms: {t: {value: rtA.texture}, asp: {value: 1}, o: {value: new THREE.Vector3(0, 0, 1)}, h: {value: 0}, noite: {value: 0}, jan: {value: 1}}, transparent: true, depthTest: false, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: vtx,
    fragmentShader: `uniform sampler2D t; uniform float asp, h, noite, jan; uniform vec3 o; varying vec2 v;
      float ha(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 4358.5); }
      float no(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(ha(i), ha(i + vec2(1., 0.)), f.x), mix(ha(i + vec2(0., 1.)), ha(i + 1.), f.x), f.y); }
      float faixa(float x, float a, float b, float s){ return smoothstep(a - s, a + s, x) * (1. - smoothstep(b - s, b + s, x)); }
      void main(){
        vec2 p = vec2((v.x - .5) * 10. * asp, (v.y - .5) * 10.); vec2 q = (p - o.xy) / o.z;
        q.y += q.x * .34; q.x += q.y * .16; float s = .10 + .05 * abs(q.y);
        float w = 0.; for (int i = 0; i < 3; i++) { float x = -4.3 + float(i) * 3.; w += faixa(q.x, x, x + 2.72, s) * (faixa(q.y, .12, 3.5, s) + faixa(q.y, -3.7, -.12, s)); }
        float f = no(q * 1.15 + vec2(h * .10, sin(h * .3) * .25)) * .65 + no(q * 2.7 - vec2(h * .13, 0.)) * .35; w *= mix(.5, 1., smoothstep(.36, .6, f)) * jan;
        vec3 T = texture2D(t, v).rgb; float forca = mix(.8, 1., w); T = mix(vec3(1.), T, forca * mix(1., .72, noite));
        float a = 1. - min(T.r, min(T.g, T.b)); vec3 C = T - (1. - a);
        float l = w * mix(.50, .10, noite) * mix(1., .35, a); vec3 sol = mix(vec3(1., .985, .93), vec3(.72, .74, 1.), noite);
        gl_FragColor = vec4(C * (1. - l) + sol * l, 1. - (1. - a) * (1. - l)); }`});
  const wall = new THREE.Mesh(quadGeo, lightMat); wall.frustumCulled = false; const wallScene = new THREE.Scene(); wallScene.add(wall);
  const inkDay = new THREE.Color(0x24132e), inkNight = new THREE.Color(0xe9dcff);
  const quad = new THREE.Mesh(quadGeo, blur), quadScene = new THREE.Scene(); quad.frustumCulled = false; quadScene.add(quad);
  function draw() {
    root.updateMatrixWorld(true);
    pieces.forEach(q => { q.proj.matrix.multiplyMatrices(throwM, q.mesh.matrixWorld); });
    bars.forEach(b => { b.visible = b.userData.of.visible; b.matrix.multiplyMatrices(throwM, b.userData.of.matrixWorld); });
    renderer.setClearColor(0xffffff, 1); renderer.setRenderTarget(rtA); renderer.clear(); renderer.render(proj, camera);
    const e = .017 * VIEW / 10;
    for (const k of [.45, 1]) { blur.uniforms.t.value = rtA.texture; blur.uniforms.d.value.set(e * k / camera.aspect / 6 * 1.6, 0); renderer.setRenderTarget(rtB); renderer.render(quadScene, quadCam);
      blur.uniforms.t.value = rtB.texture; blur.uniforms.d.value.set(0, e * k / 6 * 1.6); renderer.setRenderTarget(rtA); renderer.render(quadScene, quadCam); }
    renderer.setRenderTarget(null); renderer.setClearColor(0, 0);
    const U = lightMat.uniforms; U.h.value = time; U.asp.value = camera.aspect;
    [metal, wireMat, fadeMat].forEach(m => m.color.copy(inkDay).lerp(inkNight, U.noite.value));
    renderer.render(wallScene, camera); renderer.autoClear = false; renderer.render(scene, camera); renderer.autoClear = true;
  }

  let comp = null, prev = null, rods = 1, u = 1, W = 1, H = 1, dirty = true, forced = null, linkK = 0;
  const frame = {x: 0, y: 0, s: 1}, foff = {x: 0, y: 0, s: 0};
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setPixelRatio(min(devicePixelRatio || 1, small ? 1.6 : 1.75)); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix(); dirty = true;
    const k = min(900 / max(W, H), 1) * (small ? 1.2 : 1); rtA.setSize(Math.round(W * k), Math.round(H * k)); rtB.setSize(rtA.width, rtA.height);
  }
  function pick() {
    let best = null, d = 1e9;
    for (const el of slots) { const r = el.getBoundingClientRect(); if (!r.width) continue; const q = abs(r.top + r.height / 2 - H / 2) - min(r.height, H) * .15; if (q < d) { d = q; best = el; } }
    return best;
  }
  function target(el, c) {
    const r = el.getBoundingClientRect(), k = VIEW / H, pad = .94;
    const vis = el.dataset.sticky ? min(r.height, H) : r.height;
    const s = min(r.width * k * pad / c.w, vis * k * pad / c.h);
    return {x: (r.left + r.width / 2 - W / 2) * k, y: (H / 2 - r.top - r.height / 2) * k - (c.cy || 0) * s, s};
  }
  const tmp = V(), Q = new THREE.Euler();
  function solve(top) {
    for (const a of arms) {
      if (!a.parent) a.pivot.set(0, 2.9, 0);
      else { const q = a.parent, sd = 'a' in q.R && arms[q.R.a] === a ? 1 : -1; end(q, sd, a.pivot); a.hook = a.hook || V(); a.hook.copy(a.pivot); a.pivot.y -= a.drop; }
    }
  }
  function end(a, sd, out) { const L = sd > 0 ? a.r : a.l; out.set(sd * L, -.10, 0).applyEuler(Q.set(0, a.yaw, -a.tilt, 'YXZ')).add(a.pivot); return out; }
  function pose(i, c, t, out) {
    if (c.f) { Object.assign(out, c.f(i, t)); return out; }
    const q = pieces[i]; end(q.arm, q.side, tmp); q.end.copy(tmp);
    out.x = tmp.x; out.y = tmp.y - drops[i] - q.top; out.z = tmp.z; out.s = i === 0 ? 1.25 : 1; if (i === 0) out.y -= .25 * q.top;
    out.ry = q.arm.yaw * .55; out.rz = 0; out.rx = 0; return out;
  }
  const cur = {}, old = {};
  let time = 0, last = performance.now(), slotEl = null;
  function change(el, name, t) {
    const c = comps[name]; const nf = target(el, c);
    const was = {x: frame.x, y: frame.y, s: frame.s};
    if (!comp && !c.f) { u = c.u; arms.forEach(a => { a.tilt = a.un * u; }); solve(); }
    pieces.forEach((q, i) => {
      // guarda a posição de mundo e devolve no novo quadro: a peça voa, não salta
      if (comp) { const wx = q.p.x * was.s + was.x, wy = q.p.y * was.s + was.y, wz = q.p.z * was.s;
        pose(i, c, t, cur); q.off.set((wx - nf.x) / nf.s - cur.x, (wy - nf.y) / nf.s - cur.y, wz / nf.s - cur.z);
        q.so = q.s * was.s / nf.s - cur.s; q.rot.set(q.crx - cur.rx, q.cry - cur.ry, q.crz - cur.rz); q.vel.set(0, 0, 0); q.rv.set(0, 0, 0); q.delay = i * .022; }
      else { q.so = 0; q.delay = 0; }
    });
    prev = comp; comp = c; comp.name = name; slotEl = el; foff.x = foff.y = foff.s = 0;
    if (!c.f && prev && prev.f) rods = 0;
    if (calm.matches) pieces.forEach(q => { q.off.set(0, 0, 0); q.rot.set(0, 0, 0); q.so = 0; });
  }
  const mouse = new THREE.Vector2(9, 9), mv = new THREE.Vector2(), ray = new THREE.Raycaster();
  let grab = null;
  const hit = (x, y) => { mouse.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(mouse, camera); const h = ray.intersectObjects(pieces.map(q => q.mesh), false)[0]; return h ? h.object.userData.i : null; };
  function push(i, dx, dy) {
    const q = pieces[i], lim = v => max(-1.6, min(1.6, v));
    q.sv += lim(dx * .05); q.vel.x += lim(dx * .02); q.vel.y += lim(-dy * .012);
    if (comp.f) { pieces.forEach((o, j) => { if (j === i) return; const d = o.p.distanceTo(q.p); const k = .5 / (1 + d); o.vel.x += lim(dx * .02) * k; o.sv += lim(dx * .05) * k; }); return; }
    let a = q.arm, k = 1, sd = q.side;
    while (a) { a.yv += lim(-dx * .014) * sd * k; a.tv += lim(dy * .008) * sd * k; const n = a.parent; if (n) sd = 'a' in n.R && arms[n.R.a] === a ? 1 : -1; a = n; k *= .62; }
  }
  let lx = 0, ly = 0;
  addEventListener('pointermove', e => {
    const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
    if (calm.matches || e.pointerType === 'touch' || abs(dx) + abs(dy) < 1 || abs(dx) > 200) return;
    if (e.target.closest && e.target.closest('a,button,summary')) return;
    const i = hit(e.clientX, e.clientY); if (i !== null) push(i, dx, dy);
  }, {passive: true});
  addEventListener('pointerdown', e => {
    if (calm.matches || (e.target.closest && e.target.closest('a,button,summary'))) return;
    lx = e.clientX; ly = e.clientY; const i = hit(e.clientX, e.clientY); if (i !== null) push(i, (e.clientX / W < .5 ? 1 : -1) * 55, 40);
  }, {passive: true});

  // Usado nos testes visuais para adiantar o movimento.
  addEventListener('mobile:avancar', e => { for (let i = 0; i < e.detail * 60; i++) step(1 / 60); draw(); });

  function step(dt) {
    time += calm.matches ? 0 : dt;
    const el = pick(); if (!el) return;
    const name = el.dataset.comp;
    solve();
    if (el !== slotEl || !comp || comp.name !== name) change(el, name, time);
    Object.assign(frame, target(el, comp));
    root.position.set(frame.x, frame.y, 0); root.scale.setScalar(frame.s);
    { const U = lightMat.uniforms, f = 1 - exp(-dt * (calm.matches ? 99 : 2.6)), v = U.o.value, z = max(frame.s, .1) * 1.12;
      v.x += (frame.x + LX * 2.4 * frame.s * .9 - v.x) * (v.z === 1 ? 1 : f); v.y = frame.y + LY * 2.0 * frame.s; v.z += (z - v.z) * (v.z === 1 ? 1 : f);
      U.noite.value += ((el.dataset.luz === 'noite' ? 1 : 0) - U.noite.value) * f; U.jan.value += ((comp.name === 'fila' || comp.name === 'fora' ? 0 : 1) - U.jan.value) * f; }
    const isM = !comp.f, e1 = 1 - exp(-dt * (calm.matches ? 99 : 3.2));
    if (isM) u += (comp.u - u) * (1 - exp(-dt * (calm.matches ? 99 : 1.3)));
    rods += ((isM ? 1 : 0) - rods) * e1;
    linkK += ((comp.name === 'mapa' ? 1 : 0) - linkK) * e1;
    for (const a of arms) {
      const ph = a.i * 1.7, tY = .30 * sin(time * (.22 + a.i * .021) + ph) * (a.i ? 1.25 : .8) - (a.parent ? a.parent.yv * .5 : 0);
      a.yv += ((tY - a.yaw) * 1.5 - a.yv * .75) * dt; a.yaw += a.yv * dt;
      const tT = a.un * u + .022 * sin(time * .5 + ph) - (a.parent ? a.parent.tv * .25 : 0);
      a.tv += ((tT - a.tilt) * 9 - a.tv * 1.5) * dt; a.tilt += a.tv * dt; if (calm.matches) { a.yaw = tY; a.tilt = tT; a.yv = a.tv = 0; }
    }
    solve();
    const semTrilho = isM || comp.name === 'roda' || comp.name === 'fora';
    if (!semTrilho) {
      let a = 1e9, b = -1e9, z = 0, n = 0, tp = -1e9;
      pieces.forEach((q, i) => { if (semFio(comp.name, i)) return; const o = comp.f(i, time); if (o.y > 9) return; a = min(a, o.x); b = max(b, o.x); z += o.z; n++; tp = max(tp, o.y + q.top * o.s); });
      const y = min(comp.h / 2 + .55, tp + .7), f = rl.k < .05 ? 1 : 1 - exp(-dt * 5);
      rl.x += ((a + b) / 2 - rl.x) * f; rl.w += (max(b - a, .9) * 1.02 - rl.w) * f; rl.y += (y - rl.y) * f; rl.z += (z / n - rl.z) * f;
    }
    rl.k += ((semTrilho ? 0 : 1) - rl.k) * (1 - exp(-dt * (semTrilho ? 9 : calm.matches ? 99 : 3)));
    rail.visible = railWire.visible = rl.k > .03; rail.position.set(rl.x, rl.y, rl.z); rail.scale.set(max(rl.w * rl.k, .01), 1, 1);
    place(railWire, V(rl.x, rl.y + .05, rl.z), V(rl.x, rl.y + .75, rl.z), rl.k);
    pieces.forEach((q, i) => {
      pose(i, comp, time, cur);
      if (q.delay > 0) q.delay -= dt; else {
        const k = 26, d = 8.2;
        for (const [o, v] of [[q.off, q.vel], [q.rot, q.rv]]) for (const c of 'xyz') { v[c] += (-k * o[c] - d * v[c]) * dt; o[c] += v[c] * dt; }
        q.so *= exp(-dt * 3.6);
      }
      q.sv += (-q.spin * 7 - q.sv * 1.3) * dt; q.spin += q.sv * dt;
      q.p.set(cur.x + q.off.x, cur.y + q.off.y, cur.z + q.off.z);
      q.s = cur.s + (q.so || 0); q.crx = cur.rx + q.rot.x; q.cry = cur.ry + q.rot.y; q.crz = cur.rz + q.rot.z;
      q.mesh.renderOrder = q.p.z; q.mesh.position.copy(q.p); q.mesh.scale.setScalar(max(q.s, .01)); q.mesh.rotation.set(q.crx, q.cry + q.spin, q.crz, 'YXZ');
      const topY = q.p.y + q.top * q.s; const hold = V(q.p.x, topY + .05, q.p.z);
      if (abs(q.crz) > .5) hold.set(q.p.x, q.p.y, q.p.z - .1);
      q.ring.position.copy(hold); q.ring.rotation.y = q.cry; q.ring.visible = abs(q.crz) <= .5 && comp.name !== 'roda' && !semFio(comp.name, i);
      const up = V(q.p.x, rl.y - .02, rl.z);
      if (isM) { const g = max(0, min(1, (rods - .7) / .3)); end(q.arm, q.side, tmp); place(q.wire, hold, tmp, g); q.wire.visible = g > .02; }
      else { place(q.wire, hold, up, rl.k); q.wire.visible = rl.k > .03 && hold.y < rl.y && !semFio(comp.name, i); }
    });
    for (const a of arms) {
      const v = !isM ? 0 : max(0, min(1, (rods - .25) / .6)); a.mesh.visible = a.wire.visible = v > .01;
      a.mesh.position.copy(a.pivot); a.mesh.rotation.set(0, a.yaw, -a.tilt, 'YXZ'); a.mesh.scale.set(v * v * (3 - 2 * v), 1, 1);
      place(a.wire, V().copy(a.pivot).add(V(0, .04, 0)), a.parent ? a.hook : V(0, a.pivot.y + 1.1, 0), max(v, .01));
    }
    links.forEach(l => { l.m.visible = linkK > .85 && comp.name === 'mapa'; if (l.m.visible) {
      const A = pieces[l.a], B = pieces[l.b], dir = B.p.clone().sub(A.p).normalize(), raio = q => { const g = q.mesh.geometry; g.boundingBox || g.computeBoundingBox(); const b = g.boundingBox; return min(b.max.x - b.min.x, b.max.y - b.min.y) * .46 * q.mesh.scale.x; };
      place(l.m, A.p.clone().addScaledVector(dir, raio(A)).add(V(0, 0, -.2)), B.p.clone().addScaledVector(dir, -raio(B)).add(V(0, 0, -.2)), 2.2); } });
  }
  // Posições na tela, usadas pelos testes.
  addEventListener('mobile:posicoes', e => { pieces.forEach(q => { const v = q.mesh.getWorldPosition(V()).project(camera); e.detail.push([Math.round((v.x + 1) * W / 2), Math.round((1 - v.y) * H / 2), +q.spin.toFixed(3)]); }); });
  let lastScroll = -1, settle = 0;
  let acordada = true;
  function loop(now) {
    requestAnimationFrame(loop); if (document.hidden) { last = now; return; }
    let dt = min((now - last) / 1000, .05); last = now;
    if (calm.matches) { const key = scrollY + W + slots.map(s => s.dataset.comp).join(); if (key === lastScroll && !dirty && settle++ > 8) return; if (key !== lastScroll) settle = 0; lastScroll = key; }
    // Longe de qualquer palco a cena dorme, para não gastar bateria durante a leitura.
    const perto = slots.some(s => { const r = s.getBoundingClientRect(); return r.width && r.bottom > -H * .6 && r.top < H * 1.4; });
    if (perto !== acordada) { acordada = perto; canvas.style.visibility = perto ? '' : 'hidden'; } if (!perto) return;
    const n = dt > .022 ? 2 : 1; for (let i = 0; i < n; i++) step(dt / n);
    draw(); dirty = false;
  }
  addEventListener('resize', resize); resize();
  canvas.addEventListener('webglcontextlost', () => document.documentElement.classList.add('sem-3d'));
  document.documentElement.classList.add('com-3d'); requestAnimationFrame(loop);
}
