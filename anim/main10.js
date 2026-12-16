import * as THREE from './node_modules/three/build/three.module.js';

const W = 720, H = 1280;
const DATA = window.LINES_DATA;
const L = DATA.lines;
const TAIL = 1.6;
const TOTAL = DATA.total + TAIL;

// ---------- renderer ----------
const glc = document.createElement('canvas'); glc.width = W; glc.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const out = document.getElementById('out'); out.width = W; out.height = H;
const ctx = out.getContext('2d');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, 0.3, 600);

const hemi = new THREE.HemisphereLight(0xdfefff, 0x6a8a4a, 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dd, 2.6);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
const sc = sun.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 40; sc.bottom = -40; sc.near = 1; sc.far = 200;
sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.02;
scene.add(sun); scene.add(sun.target);
const glowLight = new THREE.PointLight(0xffc650, 0, 80, 1.2); scene.add(glowLight);
const lampLight = new THREE.PointLight(0xffd9a0, 0, 25, 1.5); scene.add(lampLight);

// ---------- helpers ----------
const matCache = {};
function mat(c, opts = {}) {
  const k = c + JSON.stringify(opts);
  if (!matCache[k]) matCache[k] = new THREE.MeshLambertMaterial({ color: c, ...opts });
  return matCache[k];
}
function box(w, h, d, m, cast = true) {
  const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  me.castShadow = cast; me.receiveShadow = true; return me;
}
function at(o, x, y, z) { o.position.set(x, y, z); return o; }
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
const lerp = (a, b, t) => a + (b - a) * t;
const lerpV = (a, b, t) => new THREE.Vector3(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

// ---------- faces ----------
function faceTex(kind, dark = false) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const ink = dark ? '#ffffff' : '#1c1c1c';
  g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round'; g.lineWidth = 14;
  const eye = (x, y, r = 16) => { g.beginPath(); g.ellipse(x, y, r * .8, r * 1.25, 0, 0, 7); g.fill(); };
  const closed = (x, y) => { g.beginPath(); g.arc(x, y - 8, 22, .25 * Math.PI, .75 * Math.PI); g.stroke(); };
  if (kind === 'smile') { eye(88, 108); eye(168, 108); g.beginPath(); g.arc(128, 150, 44, .15 * Math.PI, .85 * Math.PI); g.stroke(); }
  if (kind === 'grin') { eye(88, 104); eye(168, 104); g.beginPath(); g.moveTo(74, 150); g.quadraticCurveTo(128, 230, 182, 150); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(90, 152, 76, 14); }
  if (kind === 'shock') { eye(88, 100, 20); eye(168, 100, 20); g.beginPath(); g.ellipse(128, 178, 22, 28, 0, 0, 7); g.fill(); }
  if (kind === 'sleep') { closed(88, 112); closed(168, 112); g.beginPath(); g.ellipse(128, 170, 12, 15, 0, 0, 7); g.fill(); }
  if (kind === 'annoyed') { g.beginPath(); g.moveTo(66, 100); g.lineTo(108, 100); g.moveTo(148, 100); g.lineTo(190, 100); g.stroke(); eye(88, 120, 11); eye(168, 120, 11); g.beginPath(); g.moveTo(100, 172); g.lineTo(156, 168); g.stroke(); }
  if (kind === 'eyes') { // shadow open eyes
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(86, 112, 22, 30, 0, 0, 7); g.ellipse(170, 112, 22, 30, 0, 0, 7); g.fill();
  }
  if (kind === 'sleepy') { g.strokeStyle = '#fff'; g.lineWidth = 12; closed(86, 120); closed(170, 120); }
  if (kind === 'happyEyes') { g.strokeStyle = '#fff'; g.lineWidth = 14; g.beginPath(); g.arc(86, 128, 24, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); g.beginPath(); g.arc(170, 128, 24, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const FACES = {};
for (const k of ['smile', 'grin', 'shock', 'sleep', 'annoyed']) FACES[k] = faceTex(k);
for (const k of ['eyes', 'sleepy', 'happyEyes']) FACES[k] = faceTex(k, true);

// ---------- characters ----------
function makeChar(o) {
  const g = new THREE.Group();
  const skin = o.shadow ? new THREE.MeshLambertMaterial({ color: 0x15151d, transparent: true }) : mat(o.skin || 0xf2c48d);
  const shirt = o.shadow ? skin : mat(o.shirt);
  const pants = o.shadow ? skin : mat(o.pants);
  const mk = (w, h, d, m) => box(w, h, d, m);
  const leg = (x) => { const p = at(new THREE.Group(), x, 2, 0); const m = mk(.98, 2, 1, pants); m.position.y = -1; p.add(m); g.add(p); p.mesh = m; return p; };
  const legL = leg(-.5), legR = leg(.5);
  const torso = at(mk(2, 2, 1, shirt), 0, 3, 0); g.add(torso);
  if (o.hood && !o.shadow) { const hp = at(box(.9, .55, .08, mat(o.hood)), 0, 2.85, .52); g.add(hp); }
  const arm = (x) => { const p = at(new THREE.Group(), x, 3.85, 0); const m = mk(.98, 1.95, 1, o.shadow ? skin : (o.sleeves === false ? skin : shirt)); m.position.y = -.85; p.add(m); g.add(p); p.mesh = m; return p; };
  const armL = arm(-1.5), armR = arm(1.5);
  const head = at(new THREE.Group(), 0, 4, 0); g.add(head);
  const hc = at(mk(1.45, 1.45, 1.45, skin), 0, .725, 0); head.add(hc);
  const faceMat = o.shadow ? new THREE.MeshBasicMaterial({ map: FACES.sleepy, transparent: true }) : new THREE.MeshLambertMaterial({ map: FACES.smile, transparent: true });
  const face = at(new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), faceMat), 0, .725, .735); head.add(face);
  if (o.cap) { head.add(at(box(1.55, .45, 1.55, mat(o.cap)), 0, 1.5, 0)); head.add(at(box(1.3, .14, .8, mat(o.cap)), 0, 1.33, 1.05)); }
  if (o.hair) { head.add(at(box(1.55, .35, 1.55, mat(o.hair)), 0, 1.55, 0)); head.add(at(box(1.55, 1.1, .3, mat(o.hair)), 0, 1.05, -.65)); }
  if (o.bun) { head.add(at(box(1.55, .3, 1.55, mat(o.bun)), 0, 1.55, 0)); head.add(at(box(.7, .6, .7, mat(o.bun)), 0, 1.95, -.2)); }
  if (o.longHair) { head.add(at(box(1.6, .35, 1.6, mat(o.longHair)), 0, 1.55, 0)); head.add(at(box(1.6, 1.9, .35, mat(o.longHair)), 0, .6, -.68)); }
  const party = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.3, 16), mat(0xff3d8b)); party.position.set(.15, 2.25, 0); party.rotation.z = -.15; party.castShadow = true; head.add(party); party.visible = false;
  const pom = at(new THREE.Mesh(new THREE.SphereGeometry(.18, 10, 8), mat(0xffe14d)), .05, .7, 0); party.add(pom);
  const c = { g, legL, legR, armL, armR, head, face, party, skin, faceMat, shadow: !!o.shadow };
  c.setFace = k => { faceMat.map = FACES[k]; };
  c.reset = () => {
    g.visible = true; g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1);
    for (const p of [legL, legR, armL, armR, head]) { p.rotation.set(0, 0, 0); }
    armL.mesh.scale.y = 1; armR.mesh.scale.y = 1;
    party.visible = false;
    if (c.shadow) { skin.opacity = 1; skin.color.set(0x15151d); skin.emissive.set(0x000000); faceMat.opacity = 1; c.setFace('sleepy'); }
    else c.setFace('smile');
  };
  c.walk = (t, sp = 9, amp = .65) => { const s = Math.sin(t * sp) * amp; legL.rotation.x = s; legR.rotation.x = -s; armL.rotation.x = -s * .8; armR.rotation.x = s * .8; };
  c.sit = () => { legL.rotation.x = legR.rotation.x = -Math.PI / 2; };
  c.lieBack = () => { g.rotation.x = -Math.PI / 2; };
  c.opacity = a => { skin.opacity = a; faceMat.opacity = a; };
  scene.add(g); return c;
}

// ---------- props ----------
const zzzTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'); g.font = '900 96px "Archivo Black"'; g.fillStyle = '#fff'; g.strokeStyle = '#1b2a6b'; g.lineWidth = 10; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('Z', 64, 68); g.fillText('Z', 64, 68); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const zzz = []; for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zzzTex, transparent: true, depthTest: false })); s.renderOrder = 10; scene.add(s); zzz.push(s); }
function showZzz(base, t, size = 1) {
  zzz.forEach((s, i) => {
    const ph = ((t * .7 + i / 3) % 1);
    s.visible = true; s.position.set(base.x + ph * 1.6 * size, base.y + ph * 2.6 * size, base.z + ph * .4);
    const sz = (.6 + ph * .9) * size; s.scale.set(sz, sz, 1); s.material.opacity = Math.sin(ph * Math.PI);
  });
}

function tree(x, z, s = 1) {
  const g = at(new THREE.Group(), x, 0, z);
  g.add(at(box(.9 * s, 3 * s, .9 * s, mat(0x7a5232)), 0, 1.5 * s, 0));
  const leaf = [0x4f9e3c, 0x5cae46, 0x468f36][Math.floor(rnd(x * 3 + z) * 3)];
  g.add(at(box(4 * s, 2.6 * s, 4 * s, mat(leaf)), 0, 4 * s, 0));
  g.add(at(box(2.8 * s, 1.6 * s, 2.8 * s, mat(leaf)), 0, 5.8 * s, 0));
  scene.add(g); return g;
}
const windowMats = [];
function house(x, z, colorWall, colorRoof, face = 1) {
  const g = at(new THREE.Group(), x, 0, z);
  g.add(at(box(10, 6.5, 8, mat(colorWall)), 0, 3.25, 0));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(7.6, 4, 4), mat(colorRoof)); roof.rotation.y = Math.PI / 4; roof.scale.z = .82; roof.position.y = 8.5; roof.castShadow = true; g.add(roof);
  g.add(at(box(1.8, 3.2, .3, mat(0x7b4a2c)), 0, 1.6, 4.05));
  for (const wx of [-3, 3]) {
    const wm = new THREE.MeshLambertMaterial({ color: 0xbfe3ff, emissive: 0x000000 }); windowMats.push(wm);
    g.add(at(box(2, 1.9, .2, wm, false), wx, 3.9, 4.06));
    g.add(at(box(2.4, .3, .35, mat(0xffffff)), wx, 2.85, 4.1));
  }
  g.add(at(box(1.2, 2.5, 1.2, mat(0x8b4a3a)), 2.8, 9.5, -1));
  // fence + bushes
  for (let i = -5; i <= 5; i++) g.add(at(box(.25, 1.2, .25, mat(0xffffff)), i, .6, 7));
  g.add(at(box(10.5, .2, .15, mat(0xffffff)), 0, .95, 7));
  g.add(at(box(2.2, 1.2, 1.4, mat(0x3f8f3a)), -4, .6, 4.9));
  g.add(at(box(2.2, 1.2, 1.4, mat(0x3f8f3a)), 4, .6, 4.9));
  if (face < 0) g.rotation.y = Math.PI;
  scene.add(g); return g;
}
const streetLamps = [];
function lamp(x, z) {
  const g = at(new THREE.Group(), x, 0, z);
  g.add(at(box(.35, 7, .35, mat(0x3a3f4a)), 0, 3.5, 0));
  g.add(at(box(1.8, .3, .35, mat(0x3a3f4a)), .8, 7, 0));
  const lm = new THREE.MeshLambertMaterial({ color: 0xfff1c0, emissive: 0x000000 });
  g.add(at(box(.9, .35, .7, lm, false), 1.5, 6.75, 0));
  streetLamps.push(lm); scene.add(g); return g;
}
function car(x, z, color, rotY = 0) {
  const g = at(new THREE.Group(), x, 0, z); g.rotation.y = rotY;
  g.add(at(box(6, 1.6, 2.8, mat(color)), 0, 1.2, 0));
  g.add(at(box(3.4, 1.3, 2.6, mat(color)), -.3, 2.6, 0));
  g.add(at(box(3.2, 1, 2.65, mat(0x9fd4ee)), -.3, 2.6, 0));
  for (const [wx, wz] of [[-1.9, 1.4], [1.9, 1.4], [-1.9, -1.4], [1.9, -1.4]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, .5, 14), mat(0x222222)); w.rotation.x = Math.PI / 2; w.position.set(wx, .6, wz); g.add(w); }
  scene.add(g); return g;
}

// ---------- town ----------
const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), mat(0x6cbf4f)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const road = box(260, .1, 9, mat(0x50545c), false); road.position.y = .05; scene.add(road);
for (let x = -120; x < 120; x += 6) scene.add(at(box(2.6, .12, .35, mat(0xf3d34a), false), x, .07, 0));
for (const z of [-6.5, 6.5]) scene.add(at(box(260, .3, 4, mat(0xc9c5bd), false), 0, .15, z));
for (const z of [-28, 28]) { const r2 = box(9, .1, 260, mat(0x50545c), false); r2.position.set(z === -28 ? -50 : 50, .05, 0); scene.add(r2); }
const wallCols = [0xf4c95d, 0x8fc1e8, 0xf29e7d, 0xd7b4f3, 0xffffff, 0xa6dfb0, 0xf7a8c4];
const roofCols = [0xb2423a, 0x3d4f7a, 0x6a4a3a, 0x3e6b48, 0x9a3f6a];
let hi = 0;
for (let x = -84; x <= 84; x += 14) {
  house(x, -16, wallCols[hi % 7], roofCols[hi % 5], 1); hi++;
  house(x, 16, wallCols[(hi + 3) % 7], roofCols[(hi + 2) % 5], -1); hi++;
}
for (let x = -91; x <= 91; x += 14) { tree(x, -11.5, .8); tree(x + 3, 11.5, .8); }
for (let i = 0; i < 40; i++) tree(-110 + rnd(i) * 220, -32 - rnd(i + 9) * 50, .9 + rnd(i + 4) * .5);
for (let i = 0; i < 40; i++) tree(-110 + rnd(i + 50) * 220, 32 + rnd(i + 59) * 50, .9 + rnd(i + 54) * .5);
for (let x = -77; x <= 77; x += 22) { lamp(x, -8.8); lamp(x + 11, 8.8).rotation.y = Math.PI; }
car(-20, -2.3, 0xe94b3c); car(14, 2.3, 0x3a7bd5, Math.PI); car(40, -2.3, 0xf5c542); car(-46, 2.3, 0x2ecc71, Math.PI);
// hills
for (let i = 0; i < 6; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(40, 16, 10), mat(0x5aa846)); h.position.set(-130 + i * 52, -22, -150); h.scale.y = .8; scene.add(h); }

// ---------- rain ----------
const RAIN = 1400;
const rainGeo = new THREE.BufferGeometry(); const rainPos = new Float32Array(RAIN * 6);
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xbfd6ff, transparent: true, opacity: .55 })); scene.add(rain);
function updRain(t, cx, cz) {
  for (let i = 0; i < RAIN; i++) {
    const x = cx + (rnd(i) - .5) * 40, z = cz + (rnd(i + 7.7) - .5) * 30;
    const y = 22 - ((t * 26 + rnd(i + 3.3) * 22) % 22);
    rainPos.set([x, y, z, x - .1, y + 1.1, z], i * 6);
  }
  rainGeo.attributes.position.needsUpdate = true; rain.visible = true;
}

// ---------- rooms ----------
function room(ox, wall, floor) {
  const g = at(new THREE.Group(), ox, 0, 0);
  g.add(at(box(24, .3, 18, mat(floor), false), 0, .15, 0));
  g.add(at(box(24, 12, .5, mat(wall), false), 0, 6, -9));
  g.add(at(box(.5, 12, 18, mat(wall), false), -12, 6, 0));
  g.add(at(box(24, .5, .6, mat(0xffffff), false), 0, .5, -8.7));
  const win = new THREE.MeshBasicMaterial({ color: 0x9fd8ff });
  g.add(at(box(6, 5, .2, win, false), 3, 6.5, -8.7));
  g.add(at(box(6.6, .4, .5, mat(0xffffff)), 3, 3.9, -8.6));
  g.add(at(box(.3, 5, .3, mat(0xffffff)), 3, 6.5, -8.55));
  g.add(at(box(6, .3, .3, mat(0xffffff)), 3, 6.5, -8.55));
  scene.add(g); g.win = win; return g;
}
function couch(par, x, z, col) {
  const g = at(new THREE.Group(), x, 0, z);
  g.add(at(box(8, 1.6, 3.4, mat(col)), 0, 1.1, 0));
  g.add(at(box(8, 2.8, 1, mat(col)), 0, 2.6, -1.4));
  g.add(at(box(1, 2.4, 3.4, mat(col)), -4.3, 1.6, 0));
  g.add(at(box(1, 2.4, 3.4, mat(col)), 4.3, 1.6, 0));
  g.add(at(box(1.6, 1, .5, mat(0xffe08a)), -2.6, 2.4, -.7));
  par.add(g); return g;
}
// Kevin's room
const rK = room(200, 0x9ec8f0, 0xc89a6a);
rK.add(at(box(4.5, 1.6, 8, mat(0xffffff)), -8.5, 1.1, -3.5)); rK.add(at(box(4.5, 2.6, .6, mat(0x7a5232)), -8.5, 1.6, -7.6));
rK.add(at(box(4.4, .35, 7.4, mat(0xe8483e)), -8.5, 2.05, -2.9));
rK.add(at(box(6, .4, 3, mat(0x8a5a35)), 4, 3.4, -6.5));
for (const [lx, lz] of [[1.4, -7.6], [6.6, -7.6], [1.4, -5.4], [6.6, -5.4]]) rK.add(at(box(.35, 3.2, .35, mat(0x8a5a35)), lx, 1.6, lz));
rK.add(at(box(1.8, .1, 1.3, mat(0xffffff)), 3.6, 3.65, -6.1));
rK.add(at(box(.15, 2.2, .15, mat(0x333333)), 6.4, 4.7, -7.3)); rK.add(at(box(1, .6, .8, mat(0xffd86b, { emissive: 0x996611 })), 6.4, 5.9, -7.1));
const pencil = at(box(.12, .12, 1.1, mat(0xffd21f)), 3.6, 3.9, -6); rK.add(pencil);
// Grandma's room
const rG = room(300, 0xf3d9b1, 0x9c6b4a);
const chair = at(new THREE.Group(), -6, 0, -5); chair.add(at(box(4, 1.8, 3.6, mat(0x7d3c98)), 0, 1.2, 0)); chair.add(at(box(4, 3.4, 1, mat(0x7d3c98)), 0, 3.1, -1.4)); chair.add(at(box(.8, 2.6, 3.6, mat(0x6c2f86)), -2.2, 1.6, 0)); chair.add(at(box(.8, 2.6, 3.6, mat(0x6c2f86)), 2.2, 1.6, 0)); rG.add(chair);
rG.add(at(box(9, .08, 6, mat(0xd05a5a), false), 3, .33, 1));
rG.add(at(box(2.2, 3, 2.2, mat(0x6b4a2c)), 9, 1.5, -6)); rG.add(at(box(1.4, 1.4, 1.4, mat(0x3f8f3a)), 9, 3.7, -6));
// Main living room
const rM = room(400, 0xffe7a8, 0xb07a4f);
couch(rM, -3, -5.6, 0x3d7bd9);
rM.add(at(box(4.5, 1.3, 2.4, mat(0x8a5a35)), -3, .8, -.8));
const bowl = at(new THREE.Group(), -4, 1.6, -.8); bowl.add(box(1.4, .5, 1.4, mat(0xffffff))); for (let i = 0; i < 6; i++) bowl.add(at(box(.4, .3, .4, mat(0xf5a623)), (rnd(i) - .5) * .9, .35, (rnd(i + 3) - .5) * .9)); rM.add(bowl);
const cake = at(new THREE.Group(), -1.6, 1.45, -.8); cake.add(at(box(1.5, .8, 1.5, mat(0xffffff)), 0, .4, 0)); cake.add(at(box(1.55, .2, 1.55, mat(0xff7eb6)), 0, .85, 0));
const flames = [];
for (let i = 0; i < 3; i++) { cake.add(at(box(.1, .5, .1, mat(0x5ad1ff)), -.4 + i * .4, 1.2, 0)); const f = at(box(.14, .22, .14, new THREE.MeshBasicMaterial({ color: 0xffb020 })), -.4 + i * .4, 1.55, 0); cake.add(f); flames.push(f); }
rM.add(cake);
rM.add(at(box(.4, 3, 5, mat(0x222222)), -11.6, 4.8, 0));
// mess
const mess = new THREE.Group(); rM.add(mess);
const messCols = [0xe74c3c, 0x2ecc71, 0xf1c40f, 0x9b59b6, 0x1abc9c, 0xe67e22];
for (let i = 0; i < 14; i++) { const b = box(.6 + rnd(i) * 1.4, .3 + rnd(i + 1) * .7, .6 + rnd(i + 2) * 1.2, mat(messCols[i % 6])); b.position.set(2 + rnd(i + 3) * 8, .5, -3 + rnd(i + 4) * 9); b.rotation.y = rnd(i + 5) * 3; mess.add(b); }

// ---------- characters ----------
const kid = makeChar({ shirt: 0xff7a1a, hood: 0xe0600c, pants: 0x2f3e5c, cap: 0x23a455 });
const kidSh = makeChar({ shadow: true });
const kevin = makeChar({ shirt: 0xe53935, pants: 0x37474f, hair: 0x3b2416 });
const kevinSh = makeChar({ shadow: true });
const linda = makeChar({ shirt: 0x8e44ad, pants: 0x34495e, longHair: 0xf0c050 });
const lindaSh = makeChar({ shadow: true });
const granny = makeChar({ shirt: 0x4fa3a5, pants: 0x6d5a8e, bun: 0xd6d6d6 });
const grannySh = makeChar({ shadow: true });
const extras = [];
const exCols = [[0x2b9bd8, 0x333333, 0x5a3a1a], [0xf2b134, 0x2c3e50, 0x111111], [0x27ae60, 0x7f8c8d, 0xa0522d], [0xe84393, 0x2d3436, 0x2d1b0e]];
for (let i = 0; i < 4; i++) extras.push(makeChar({ shirt: exCols[i][0], pants: exCols[i][1], hair: exCols[i][2] }));
const exSh = []; for (let i = 0; i < 4; i++) exSh.push(makeChar({ shadow: true }));
const ALLCH = [kid, kidSh, kevin, kevinSh, linda, lindaSh, granny, grannySh, ...extras, ...exSh];

function makeDog(col, shadowMat) {
  const g = new THREE.Group(); const m = shadowMat || mat(col);
  g.add(at(box(1, 1, 2.2, m), 0, 1.3, 0)); g.add(at(box(.9, .9, .9, m), 0, 2, 1.3)); g.add(at(box(.5, .4, .5, m), 0, 1.8, 1.9));
  const legs = []; for (const [x, z] of [[-.3, .8], [.3, .8], [-.3, -.8], [.3, -.8]]) { const p = at(new THREE.Group(), x, .9, z); const l = box(.3, .9, .3, m); l.position.y = -.45; p.add(l); g.add(p); legs.push(p); }
  const tail = at(box(.2, .2, .8, m), 0, 1.8, -1.3); tail.rotation.x = -.6; g.add(tail);
  g.add(at(box(.3, .35, .2, m), -.3, 2.55, 1.2)); g.add(at(box(.3, .35, .2, m), .3, 2.55, 1.2));
  g.legs = legs; g.tail = tail; scene.add(g); return g;
}
const dogShMat = new THREE.MeshLambertMaterial({ color: 0x15151d, transparent: true });
const dog = makeDog(0, dogShMat);
const leashGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
const leash = new THREE.Line(leashGeo, new THREE.LineBasicMaterial({ color: 0xff4444 })); scene.add(leash);

// ---------- sky ----------
const SKY = { day: [0x8fd3ff, 0xdff3ff], dusk: [0x4a3a6b, 0xff9a6b], storm: [0x2c3140, 0x4c5466], night: [0x0b1030, 0x1c2550], sunset: [0xff9f5a, 0xffd9a0] };
let skyTop = new THREE.Color(), skyBot = new THREE.Color();
function setSky(k, k2, t = 0) {
  const a = SKY[k], b = SKY[k2 || k];
  skyTop.set(a[0]).lerp(new THREE.Color(b[0]), t); skyBot.set(a[1]).lerp(new THREE.Color(b[1]), t);
  scene.background = skyBot.clone(); scene.fog = new THREE.Fog(skyBot.clone(), 90, 260);
}
function setLights({ sunI = 2.6, hemiI = 1.6, sunCol = 0xfff2dd, hemiSky = 0xdfefff, hemiGround = 0x6a8a4a, windows = false, lamps = false, windowSky = 0x9fd8ff }) {
  sun.intensity = sunI; sun.color.set(sunCol); hemi.intensity = hemiI; hemi.color.set(hemiSky); hemi.groundColor.set(hemiGround);
  windowMats.forEach(w => { w.emissive.set(windows ? 0xffc864 : 0x000000); w.color.set(windows ? 0xffe2a0 : 0xbfe3ff); });
  streetLamps.forEach(l => l.emissive.set(lamps ? 0xffe6a0 : 0x000000));
  for (const r of [rK, rG, rM]) r.win.color.set(windowSky);
}
function aimSun(focus, off = [18, 30, 14]) {
  sun.position.set(focus.x + off[0], focus.y + off[1], focus.z + off[2]); sun.target.position.copy(focus); sun.target.updateMatrixWorld();
}
function cam(p, look) { camera.position.copy(p); camera.lookAt(look); }

const EXTRA_RESETS = [];
// ---------- part 2 props ----------
dogShMat.color.set(0x9a6a3a);
function glow(c, p = 1) {
  c.skin.color.set(new THREE.Color(0x15151d).lerp(new THREE.Color(0xffa520), p));
  c.skin.emissive.setRGB(.85 * p, .55 * p, .08 * p); c.setFace(p > .3 ? 'happyEyes' : 'sleepy');
}
// sunglasses on Kevin
const shades = new THREE.Group();
shades.add(at(box(.55, .35, .08, mat(0x111111)), -.35, .85, .78)); shades.add(at(box(.55, .35, .08, mat(0x111111)), .35, .85, .78)); shades.add(at(box(1.4, .1, .08, mat(0x111111)), 0, .98, .78));
kevin.head.add(shades);
// mayor
const mayor = makeChar({ shirt: 0x1f2a44, pants: 0x1f2a44 });
ALLCH.push(mayor);
const tophat = new THREE.Group(); tophat.add(at(box(1.9, .15, 1.9, mat(0x111111)), 0, 1.5, 0)); tophat.add(at(box(1.2, 1.4, 1.2, mat(0x111111)), 0, 2.25, 0)); tophat.add(at(box(1.22, .25, 1.22, mat(0xc0392b)), 0, 1.75, 0));
mayor.head.add(tophat);
mayor.g.add(at(box(.5, .9, .1, mat(0xc0392b)), 0, 3.2, .52));
const signTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d');
  g.fillStyle = '#fff8e1'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#c0392b'; g.lineWidth = 18; g.strokeRect(9, 9, 494, 366);
  g.textAlign = 'center'; g.fillStyle = '#c0392b'; g.font = '64px "Archivo Black"'; g.fillText('NEW RULE', 256, 90);
  g.fillStyle = '#1b1b1b'; g.font = '40px "Archivo Black"'; ['ONLY ONE', 'SHADOW MAY', 'SLEEP ALL DAY'].forEach((s, i) => g.fillText(s, 256, 170 + i * 66));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const sign = new THREE.Group();
sign.add(at(new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.9), new THREE.MeshLambertMaterial({ map: signTex })), 0, 0, .06));
sign.add(at(box(5.4, 4.1, .1, mat(0x7a5232)), 0, 0, 0)); sign.add(at(box(.3, 3, .3, mat(0x7a5232)), 0, -3, -.1));
scene.add(sign);
const podium = at(new THREE.Group(), 0, 0, 0); podium.add(at(box(3, 3.4, 2, mat(0x7a5232)), 0, 1.7, 0)); podium.add(at(box(1.4, .9, .1, mat(0xf1c40f)), 0, 2.4, 1.02)); scene.add(podium);
// books
const books = new THREE.Group(); [0xe74c3c, 0x3498db, 0x2ecc71, 0xf1c40f, 0x9b59b6].forEach((c, i) => books.add(at(box(1.8, .35, 1.3, mat(c)), (rnd(i) - .5) * .3, i * .36, 0))); scene.add(books);
const groceries = new THREE.Group(); groceries.add(box(1.6, 1.6, 1.2, mat(0xc8a26b))); groceries.add(at(box(.4, .9, .4, mat(0x2ecc71)), -.3, 1, 0)); groceries.add(at(box(.35, .7, .35, mat(0xe74c3c)), .35, .9, .1)); scene.add(groceries);
// dog bed in grandma's room
const dogBed = at(new THREE.Group(), 300 + 4, 0, 3); dogBed.add(at(box(7, .7, 3.4, mat(0x8e5a3a)), 0, .5, 0)); dogBed.add(at(box(6.4, .5, 2.8, mat(0xf3c6d4)), 0, .9, 0)); scene.add(dogBed);
// bucket
const bucket = new THREE.Group(); const bk = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.5, 6.8, 20, 1, true), new THREE.MeshLambertMaterial({ color: 0x9aa4ad, side: THREE.DoubleSide })); bk.position.y = 3.4; bk.castShadow = true; bucket.add(bk);
const bkTop = at(new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, .15, 20), mat(0x8a949d)), 0, 6.8, 0); bucket.add(bkTop);
const ring = at(new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, .06, 24), new THREE.MeshBasicMaterial({ color: 0xffc040, transparent: true, opacity: .8 })), 0, .36, 0); bucket.add(ring);
const handle = new THREE.Mesh(new THREE.TorusGeometry(2.2, .08, 6, 24, Math.PI), mat(0x666666)); handle.position.y = 6.9; bucket.add(handle); scene.add(bucket);
// money
const money = new THREE.Group();
for (let i = 0; i < 9; i++) money.add(at(box(1.5, .3, .8, mat(0x4caf50)), (i % 3) * 1.6 - 1.6, .3 + Math.floor(i / 3) * .32, (rnd(i) - .5) * .3));
for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .12, 14), mat(0xffc72c, { emissive: 0x553300 })); c.position.set(-2.5 + rnd(i + 20) * 5, .2 + rnd(i + 30) * .3, 1 + rnd(i + 40) * 1.5); c.castShadow = true; money.add(c); }
money.position.set(400 - 3, 1.4, -1.6); scene.add(money);

function resetAll() {
  ALLCH.forEach(c => { c.reset(); c.g.visible = false; });
  zzz.forEach(z => z.visible = false); rain.visible = false; dog.visible = false; leash.visible = false;
  glowLight.intensity = 0; glowLight.distance = 80; lampLight.intensity = 0; lampLight.color.set(0xffd9a0); dogShMat.opacity = 1;
  mess.visible = false; cake.visible = false; shades.visible = false; sign.visible = false; podium.visible = false;
  books.visible = false; groceries.visible = false; bucket.visible = false; money.visible = false;
  setSky('day'); setLights({});
  camera.fov = 50; camera.updateProjectionMatrix();
  EXTRA_RESETS.forEach(f => f());
}
function place(c, x, y, z, ry = 0) { c.g.visible = true; c.g.position.set(x, y, z); c.g.rotation.y = ry; return c; }
function couchShadow(o, t, face = 'sleepy') {
  place(kidSh, o + .2, 2.05, -5.0, 0); kidSh.g.rotation.order = 'YXZ'; kidSh.g.rotation.y = Math.PI / 2; kidSh.g.rotation.x = -Math.PI / 2;
  kidSh.setFace(face);
}
function nightLights(extra = {}) { setSky('night'); scene.background = new THREE.Color(0x0b1030); setLights({ sunI: .2, hemiI: .9, sunCol: 0x8fa6ff, hemiSky: 0x6070b0, hemiGround: 0x444a3a, windows: true, ...extra }); }
function pushups(c, o, x, z, t, ry) {
  const b = lerp(.48, .3, (Math.sin(t * 7) + 1) / 2);
  place(c, x, .35, z, ry); c.g.rotation.order = 'YXZ'; c.g.rotation.x = Math.PI / 2 - b;
  const cc = -(Math.PI / 2 - b); c.armL.rotation.x = cc; c.armR.rotation.x = cc;
  const sc = clamp(3.9 * Math.sin(b) / 1.85, .4, 1); c.armL.mesh.scale.y = c.armR.mesh.scale.y = sc;
  c.armL.mesh.position.y = c.armR.mesh.position.y = -.85 * sc; c.head.rotation.x = -.5;
}
function carry(c, prop, t) { c.armL.rotation.x = c.armR.rotation.x = -1.35; prop.visible = true; const p = new THREE.Vector3(0, 2.7, 2.1).applyEuler(c.g.rotation).add(c.g.position); prop.position.copy(p); prop.rotation.y = c.g.rotation.y; }
function walkLegs(c, t) { const s = Math.sin(t * 9) * .6; c.legL.rotation.x = s; c.legR.rotation.x = -s; }


function drawTitle(t) {
  if (!TITLE || t > 2.6) return;
  const a = clamp(Math.min(t / .15, (2.6 - t) / .3)); const s = .8 + .2 * ease(t / .25);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, H * .16); ctx.rotate(-.04); ctx.scale(s, s);
  ctx.fillStyle = '#ffe135'; ctx.strokeStyle = '#000'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.roundRect(-170, -60, 340, 120, 22); ctx.fill(); ctx.stroke();
  ctx.font = '84px "Archivo Black"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#111'; ctx.fillText(TITLE, 0, 6);
  ctx.restore();
}

// ---------- extra props for standalone stories ----------
EXTRA_RESETS.push(() => {
  dogBed.visible = false; dog.rotation.set(0, 0, 0); dog.scale.setScalar(1);
  books.scale.setScalar(1);
  ALLCH.forEach(c => { c.g.rotation.x = 0; c.g.rotation.z = 0; c.g.rotation.order = 'XYZ'; });
});
// clouds
const clouds = new THREE.Group();
for (let i = 0; i < 14; i++) {
  const c = new THREE.Group(); const n = 3 + Math.floor(rnd(i) * 3);
  for (let k = 0; k < n; k++) c.add(at(box(6 + rnd(i * 7 + k) * 6, 3 + rnd(i * 5 + k) * 2.5, 5 + rnd(i * 3 + k) * 4, mat(0xffffff, { emissive: 0x333333 }), false), k * 4 - n * 2, rnd(i + k) * 1.5, rnd(i * 2 + k) * 3));
  c.position.set(-60 + rnd(i + 100) * 120, 46 + rnd(i + 200) * 10, -40 + rnd(i + 300) * 50); clouds.add(c);
}
scene.add(clouds);
// mailbox in front of my house
const mailbox = at(new THREE.Group(), 3.5, 0, -8.4);
mailbox.add(at(box(.3, 3, .3, mat(0x6b4a2c)), 0, 1.5, 0)); mailbox.add(at(box(1.1, 1, 1.6, mat(0x2d6cdf)), 0, 3.4, 0)); mailbox.add(at(box(.1, .8, .3, mat(0xe74c3c)), .6, 3.9, .4));
scene.add(mailbox);
const stringGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
const stringLine = new THREE.Line(stringGeo, new THREE.LineBasicMaterial({ color: 0xffffff })); scene.add(stringLine);
// floating car
const fcar = car(8, 2.3, 0xff6b9d, Math.PI);
// pool behind the mayor's house
const POOL = new THREE.Vector3(28, 0, -27);
const pool = at(new THREE.Group(), POOL.x, 0, POOL.z);
pool.add(at(box(14, .6, 9, mat(0xf2efe8), false), 0, .3, 0));
const water = new THREE.MeshLambertMaterial({ color: 0x3fb7f0, transparent: true, opacity: .85 });
pool.add(at(box(12, .2, 7, water, false), 0, .62, 0));
const lounger = at(new THREE.Group(), 0, 0, 6.2); lounger.add(at(box(2.4, .8, 5, mat(0xffffff)), 0, .8, 0)); lounger.add(at(box(2.4, 2, .4, mat(0xffffff)), 0, 1.8, -2.3)); pool.add(lounger);
scene.add(pool);
// grocery store
const store = at(new THREE.Group(), -98, 0, -17);
store.add(at(box(16, 8, 9, mat(0xf5e6c8)), 0, 4, 0)); store.add(at(box(16.4, 1, 9.4, mat(0x2e8b57)), 0, 8.4, 0));
store.add(at(box(5, 4.5, .3, mat(0x9fd8ff)), 0, 2.3, 4.55));
const storeSignTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#2e8b57'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#fff'; g.font = '80px "Archivo Black"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GROCERY', 256, 70); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
store.add(at(new THREE.Mesh(new THREE.PlaneGeometry(10, 2.5), new THREE.MeshLambertMaterial({ map: storeSignTex })), 0, 6.3, 4.6));
for (let i = 0; i < 3; i++) store.add(at(box(2.6, 1.2, 1.6, mat([0xe74c3c, 0xf1c40f, 0x2ecc71][i])), -6 + i * 3, .6, 5.6));
scene.add(store);
// poof clouds
const poofs = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); poofs.push(m); }
let poofIdx = 0;
EXTRA_RESETS.push(() => { poofs.forEach(p => p.visible = false); poofIdx = 0; });
function poof(pos, k, size = 1, col = 0xffffff) {
  if (k < 0 || k > 1) return;
  for (let i = 0; i < 6 && poofIdx < poofs.length; i++) {
    const p = poofs[poofIdx++]; const a = i / 6 * Math.PI * 2;
    p.visible = true; p.material.color.set(col); p.material.opacity = (1 - k) * .95;
    const r = (.5 + k * 2.2) * size;
    p.position.set(pos.x + Math.cos(a) * r, pos.y + Math.sin(a * 2) * .6 * size + k * .8, pos.z + Math.sin(a) * r * .6);
    p.scale.setScalar((.9 + k * 1.3) * size);
  }
}
// face masks + tissue box
const masks = [];
for (const c of [kevin, linda, granny, extras[0], extras[1], extras[2], extras[3]]) { const m = at(box(1.2, .55, .1, mat(0xe8f4ff)), 0, .3, .78); c.head.add(m); masks.push(m); }
const tissue = new THREE.Group(); tissue.add(box(1.4, .9, 1, mat(0x5ec8f2))); tissue.add(at(box(.5, .5, .3, mat(0xffffff)), 0, .6, 0)); scene.add(tissue);
EXTRA_RESETS.push(() => { masks.forEach(m => m.visible = false); tissue.visible = false; stringLine.visible = false; fcar.position.set(8, 0, 2.3); fcar.rotation.set(0, Math.PI, 0); clouds.visible = true; rain.material.color.set(0xbfd6ff); turtle.visible = false; fish.visible = false; dog2.visible = false; });
// second dog (big pets), goldfish, turtle
const dog2 = makeDog(0, mat(0xd9a066));
const fish = new THREE.Group(); fish.add(box(2, 1.2, .7, mat(0xff8c1a))); fish.add(at(box(.9, 1.2, .2, mat(0xff6a00)), -1.3, 0, 0)); fish.add(at(box(.15, .25, .72, mat(0x111111)), .65, .2, 0)); scene.add(fish);
const turtle = new THREE.Group();
const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x3e8e41)); shell.scale.set(1.1, .75, 1.3); shell.position.y = .35; shell.castShadow = true; turtle.add(shell);
for (let i = 0; i < 5; i++) turtle.add(at(box(.5, .12, .5, mat(0x2e6b30)), (rnd(i) - .5) * 1.2, .35 + .62 + (i === 0 ? .05 : -.15), (rnd(i + 9) - .5) * 1.4));
turtle.add(at(box(2, .3, 2.4, mat(0x8bc34a)), 0, .35, 0));
const tHead = at(new THREE.Group(), 0, .55, 1.5); tHead.add(box(.75, .65, .8, mat(0x8bc34a))); tHead.add(at(box(.14, .2, .05, mat(0x111111)), -.18, .12, .41)); tHead.add(at(box(.14, .2, .05, mat(0x111111)), .18, .12, .41)); turtle.add(tHead);
const tLegs = []; for (const [x, z] of [[-.9, .9], [.9, .9], [-.9, -.9], [.9, -.9]]) { const l = at(box(.5, .5, .5, mat(0x8bc34a)), x, .2, z); turtle.add(l); tLegs.push(l); }
scene.add(turtle);
const SLOPE = .738;
function lieOnRoof(c, x, s = 1) {
  c.g.visible = true; c.g.rotation.order = 'YXZ'; c.g.rotation.y = 0; c.g.rotation.x = -Math.PI / 2 + SLOPE;
  c.g.scale.setScalar(s); c.g.position.set(x, 6.95, -11.25);
}
function sitAt(c, x, seatY, z, ry, s = 1) { place(c, x, seatY - 2 * s, z, ry); c.g.scale.setScalar(s); c.sit(); }
function bigText(txt, y, col = '#ff3b30', a = 1, sc = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, y); ctx.scale(sc, sc);
  ctx.font = '62px "Archivo Black"'; const w = ctx.measureText(txt).width + 60;
  ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -50, w, 100, 22); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 4); ctx.restore();
}

const TITLE = null;
const SHOTS = [];
// ---------- hiccup story props ----------
function textTex(lines, w, h, bg, fg, border, sizes) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.strokeStyle = border; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((s, i) => { g.fillStyle = i === 0 && border ? border : fg; g.font = sizes[i] + 'px "Archivo Black"'; g.fillText(s, w / 2, h * (i + .5) / lines.length + 4); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// scary "boo" face
FACES.boo = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.strokeStyle = '#1c1c1c'; g.fillStyle = '#1c1c1c'; g.lineWidth = 16; g.lineCap = 'round';
  g.beginPath(); g.moveTo(56, 70); g.lineTo(110, 96); g.moveTo(200, 70); g.lineTo(146, 96); g.stroke();
  g.beginPath(); g.ellipse(88, 118, 15, 19, 0, 0, 7); g.ellipse(168, 118, 15, 19, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(128, 190, 46, 40, 0, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(92, 168); g.lineTo(104, 186); g.lineTo(116, 166); g.lineTo(128, 186); g.lineTo(140, 166); g.lineTo(152, 186); g.lineTo(164, 168); g.closePath(); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
// soda can
const soda = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 1, 14), mat(0xe53935, { emissive: 0x220000 })); scene.add(soda);
// airplane
const plane = new THREE.Group();
plane.add(box(9, 1.6, 1.6, mat(0xffffff))); plane.add(at(box(2, 9, .3, mat(0xffffff)), 0, 0, 0)); plane.children[1].rotation.x = Math.PI / 2;
plane.add(at(box(1.2, 2.2, .3, mat(0x2d6cdf)), -4, 1.6, 0)); plane.add(at(box(1, .6, 1.62, mat(0x9fd4ee)), 4.2, .3, 0));
for (let i = 0; i < 5; i++) plane.add(at(box(.5, .4, 1.62, mat(0x2d6cdf)), 2 - i * 1.3, .3, 0));
scene.add(plane);
// rubber duck
const duck = new THREE.Group(); duck.add(box(1.4, 1, 1.8, mat(0xffd54f))); duck.add(at(box(.9, .9, .9, mat(0xffd54f)), 0, .9, .5)); duck.add(at(box(.5, .25, .5, mat(0xff8f00)), 0, .8, 1.1)); scene.add(duck);
// ghost sheet (on Kevin)
const ghost = new THREE.Group();
ghost.add(at(box(2.7, 6, 1.9, mat(0xffffff, { emissive: 0x333333 })), 0, 3.05, 0));
ghost.add(at(box(.45, .7, .1, mat(0x111111)), -.45, 4.7, .96)); ghost.add(at(box(.45, .7, .1, mat(0x111111)), .45, 4.7, .96)); ghost.add(at(box(.7, .5, .1, mat(0x111111)), 0, 3.8, .96));
kevin.g.add(ghost);
// toy spider
const spider = new THREE.Group();
spider.add(new THREE.Mesh(new THREE.SphereGeometry(.8, 12, 10), mat(0x1a1a1a))); spider.add(at(new THREE.Mesh(new THREE.SphereGeometry(.45, 10, 8), mat(0x1a1a1a)), 0, 0, .9));
spider.add(at(box(.15, .15, .1, mat(0xff2222)), -.18, .15, 1.3)); spider.add(at(box(.15, .15, .1, mat(0xff2222)), .18, .15, 1.3));
for (let i = 0; i < 8; i++) { const s = i < 4 ? -1 : 1, k = i % 4; const l = at(box(1.8, .14, .14, mat(0x1a1a1a)), s * 1.2, -.2, -.6 + k * .45); l.rotation.z = s * -.5; spider.add(l); }
spider.scale.setScalar(1.3); scene.add(spider);
// music notes
const notes = []; for (let i = 0; i < 3; i++) { const n = new THREE.Group(); n.add(at(box(.6, .45, .2, mat(0x111111)), 0, 0, 0)); n.add(at(box(.14, 1.3, .2, mat(0x111111)), .25, .65, 0)); n.add(at(box(.5, .14, .2, mat(0x111111)), .45, 1.25, 0)); scene.add(n); notes.push(n); }
// report card sign
const card = new THREE.Group();
card.add(at(new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), new THREE.MeshLambertMaterial({ map: textTex(['REPORT CARD', 'MATH: F', 'SCIENCE: F', 'SPELLING: F', 'RECESS: A+'], 512, 512, '#ffffff', '#1b1b1b', '#c0392b', [56, 54, 54, 54, 54]) })), 0, 0, .06));
card.add(box(4.6, 4.6, .1, mat(0xdddddd))); scene.add(card);
// teacup
const teacup = new THREE.Group();
teacup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.85, .6, 1.2, 18), mat(0xffffff)), 0, .9, 0));
teacup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, .15, 18), mat(0xffffff)), 0, .3, 0));
teacup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, .05, 18), mat(0x8d5524)), 0, 1.45, 0));
const cupH = new THREE.Mesh(new THREE.TorusGeometry(.35, .1, 8, 14), mat(0xffffff)); cupH.position.set(.95, .95, 0); teacup.add(cupH);
teacup.add(at(box(1.72, .14, .14, mat(0x6fa8dc)), 0, 1.2, 0));
scene.add(teacup);
// low clouds for the giant grandma
const lowClouds = new THREE.Group();
for (const [x, y, z, s] of [[-16, 30, 2, 1.2], [15, 33, 0, 1], [-4, 27, 9, .8], [24, 26, -8, 1.1], [-26, 34, -6, 1]]) {
  const c = at(new THREE.Group(), x, y, z);
  for (let k = 0; k < 3; k++) c.add(at(box((6 + k * 2) * s, 3 * s, 5 * s, mat(0xffffff, { emissive: 0x555555 }), false), (k - 1) * 4 * s, k === 1 ? 1.2 * s : 0, 0));
  lowClouds.add(c);
}
scene.add(lowClouds);
EXTRA_RESETS.push(() => {
  soda.visible = false; plane.visible = false; duck.visible = false; ghost.visible = false; spider.visible = false;
  notes.forEach(n => n.visible = false); card.visible = false; teacup.visible = false; lowClouds.visible = false;
});
const DAYSUN = [-8, 26, 24];
// scale that jumps at a hiccup (u in seconds, atS seconds) with a springy overshoot
function hicS(u, atS, s0, s1) {
  if (u < atS) return s0;
  const k = u - atS; return s1 + (s1 - s0) * .22 * Math.sin(k * 18) * Math.exp(-k * 6);
}
function hicPose(c, u, atS) { // jolt at the hiccup
  const k = u - atS; if (k < 0 || k > .35) return;
  const j = Math.sin(k / .35 * Math.PI); c.armL.rotation.z = -.9 * j; c.armR.rotation.z = .9 * j; c.head.rotation.x = -.35 * j; c.setFace('shock');
}
function lookUp(c, a = .5) { c.head.rotation.x = -a; }

// 0: every time you hiccup, you grow
SHOTS[0] = (u, d, t) => {
  const H0 = d * .55;
  place(kid, 0, .3, -6.3, 0); kid.setFace('smile'); kid.g.scale.setScalar(hicS(u, H0, 1, 1.35)); hicPose(kid, u, H0);
  if (u > H0 + .35) kid.setFace('shock');
  poof(new THREE.Vector3(0, 6.2 * 1.35, -6), (u - H0) / .5, .5);
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = 60; camera.updateProjectionMatrix();
  cam(lerpV([0, 6, 8.6], [0, 6.6, 7.8], ease(u / d)), new THREE.Vector3(0, 4.6, -8));
};
// 1: hic, a little taller. hic, way taller.
SHOTS[1] = (u, d, t) => {
  const A = d * .08, B = d * .55;
  const s = u < B ? hicS(u, A, 1.35, 1.8) : hicS(u, B, 1.8, 2.6);
  place(kid, 0, .3, -6.3, 0); kid.g.scale.setScalar(s); kid.setFace('shock'); hicPose(kid, u, A); hicPose(kid, u, B);
  if (u > B + .4) kid.setFace('grin');
  poof(new THREE.Vector3(0, 6.2 * 1.8, -6), (u - A) / .45, .6); poof(new THREE.Vector3(0, 6.2 * 2.6, -6), (u - B) / .5, .9);
  place(kevin, -5, .3, -6.6, .5); place(linda, 5, .3, -6.6, -.5); [kevin, linda].forEach(c => { c.setFace('shock'); lookUp(c, .5); });
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = 78; camera.updateProjectionMatrix();
  cam(lerpV([0, 7.5, 8.6], [0, 10, 8.6], ease(u / d)), new THREE.Vector3(0, lerp(6.5, 9.2, ease(u / d)), -8));
};
// 2: Kevin chugged a soda. Now he waves at airplanes.
SHOTS[2] = (u, d, t) => {
  const x = u / d, CUT = .42, H0 = d * .3;
  if (x < CUT) {
    place(kevin, 0, .3, -6.3, 0); kevin.setFace('grin');
    kevin.armR.rotation.x = -2.2; kevin.armR.rotation.z = .5; kevin.head.rotation.x = -.35;
    soda.visible = true; const hp = kevin.armR.mesh.localToWorld(new THREE.Vector3(0, -1.1, 0)); scene.updateMatrixWorld(true);
    soda.position.copy(kevin.armR.mesh.localToWorld(new THREE.Vector3(0, -1.1, .2))); soda.rotation.x = 1.2;
    kevin.g.scale.setScalar(hicS(u, H0, 1, 1.3)); hicPose(kevin, u, H0);
    poof(new THREE.Vector3(0, 7.5, -6), (u - H0) / .4, .5);
    aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
    camera.fov = 58; camera.updateProjectionMatrix();
    cam(lerpV([1, 5.6, 4], [.8, 5.8, 3], ease(x / CUT)), new THREE.Vector3(0, 4.8, -6.3));
  } else {
    const k = (x - CUT) / (1 - CUT);
    const s = lerp(1.3, 5, ease(clamp(k / .25)));
    place(kevin, 0, .3, -5, 0); kevin.g.scale.setScalar(s); kevin.setFace('grin');
    kevin.armR.rotation.z = 2.7 + Math.sin(t * 8) * .3; kevin.armL.rotation.z = -.2;
    plane.visible = true; plane.position.set(lerp(-34, 22, k), 32, -5); plane.rotation.z = .05; plane.scale.setScalar(1.5);
    place(linda, -9, .3, -6.5, .3); linda.setFace('shock'); lookUp(linda, .6);
    place(granny, 8.5, .3, -6.5, -.3); granny.setFace('shock'); lookUp(granny, .6);
    aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
    camera.fov = 72; camera.updateProjectionMatrix();
    cam(lerpV([0, 18, 30], [0, 19, 28], ease(k)), new THREE.Vector3(0, 19, -6));
  }
};
// 3: Linda at the pool. Now it's her bathtub.
SHOTS[3] = (u, d, t) => {
  const x = u / d, P = POOL;
  sitAt(linda, P.x - 3.5, .75, P.z, Math.PI / 2, 2.4); linda.setFace(x < .2 ? 'shock' : 'grin');
  linda.armL.rotation.z = -1.3; linda.armR.rotation.z = 1.3; linda.armL.rotation.x = linda.armR.rotation.x = -.3;
  duck.visible = true; duck.position.set(P.x + 3.5, .9 + Math.sin(t * 3) * .1, P.z - 1.5); duck.rotation.y = -1.2 + Math.sin(t * 2) * .2;
  poof(new THREE.Vector3(P.x - 1, 1.5, P.z), x / .35, 1.3, 0x9fe0ff);
  aimSun(new THREE.Vector3(P.x, 0, P.z), DAYSUN);
  camera.fov = 64; camera.updateProjectionMatrix();
  cam(lerpV([P.x + 21, 9.5, P.z + 1], [P.x + 19, 9, P.z + .5], ease(x)), new THREE.Vector3(P.x - 1.5, 5.5, P.z));
};
// 4: the only cure is a really good scare
SHOTS[4] = (u, d, t) => {
  const x = u / d, B = .5;
  const ex = extras[0];
  place(ex, 2.5, .3, -6.6, -.25); ex.g.scale.setScalar(x < B ? 2.2 : hicS(u, d * B, 2.2, 1)); ex.setFace(x < B ? 'smile' : 'shock');
  if (x >= B) { ex.armL.rotation.z = -2.6; ex.armR.rotation.z = 2.6; }
  place(kid, x < B ? lerp(-6, -2.5, ease(x / B)) : -2.5, .3, -5.8, .7); kid.setFace(x < B ? 'grin' : 'grin');
  if (x < B) kid.walk(t, 9, .4); else { kid.armL.rotation.z = -2.5; kid.armR.rotation.z = 2.5; }
  poof(new THREE.Vector3(2.5, 6, -6.4), (x - B) / .4, .8);
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = 64; camera.updateProjectionMatrix();
  cam(lerpV([0, 7.5, 8.6], [0, 6.8, 8], ease(x)), new THREE.Vector3(0, 5.8, -8));
};
// 5: nobody scares like Grandma. One boo, back to normal.
SHOTS[5] = (u, d, t) => {
  const x = u / d, B = .5;
  place(kevin, 3, .3, -6.6, -.3); kevin.g.scale.setScalar(x < B ? 2.6 : hicS(u, d * B, 2.6, 1)); kevin.setFace(x < B ? 'grin' : 'shock');
  if (x >= B) { kevin.armL.rotation.z = -2.6; kevin.armR.rotation.z = 2.6; kevin.g.position.y = .3 + Math.max(0, Math.sin((x - B) * 14)) * .6; }
  place(granny, -3.2, .3, -5.6, .5);
  if (x < B - .12) { granny.setFace('smile'); granny.walk(t, 7, .3); }
  else { granny.setFace('boo'); granny.armL.rotation.z = -2.7; granny.armR.rotation.z = 2.7; granny.armL.rotation.x = granny.armR.rotation.x = -.5; granny.g.position.y = .3 + Math.max(0, Math.sin((x - B + .12) * 20)) * .5; }
  poof(new THREE.Vector3(3, 8, -6.4), (x - B) / .35, 1.2);
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = lerp(74, 64, ease(clamp((x - .45) / .3))); camera.updateProjectionMatrix();
  cam(lerpV([0, 10, 8.6], [0, 6.5, 7.5], ease(clamp((x - .45) / .3))), new THREE.Vector3(0, lerp(9.3, 4.6, ease(clamp((x - .45) / .3))), -8));
};
// 6: but today, Grandma got the hiccups
SHOTS[6] = (u, d, t) => {
  const o = 300, x = u / d, H0 = d * .6;
  place(granny, o + 1, .3, -3, -.15); granny.setFace('smile'); granny.g.scale.setScalar(hicS(u, H0, 1, 1.15)); hicPose(granny, u, H0);
  if (u > H0 + .3) granny.setFace('shock');
  poof(new THREE.Vector3(o + 1, 6.8, -2.8), (u - H0) / .45, .5);
  setLights({ sunI: 3.0, hemiI: 1.2 });
  aimSun(new THREE.Vector3(o, 0, 0), [10, 16, -30]);
  camera.fov = 58; camera.updateProjectionMatrix();
  cam(lerpV([o + 1, 5.5, 9.5], [o + 1, 5.4, 7.5], ease(x)), new THREE.Vector3(o + 1, 3.8, -3.5));
};
// 7: hic. taller than the trees.
SHOTS[7] = (u, d, t) => {
  const x = u / d, H0 = d * .1;
  place(granny, 0, .3, -5.5, 0); granny.g.scale.setScalar(hicS(u, H0, 1.15, 2.4)); granny.setFace('shock'); hicPose(granny, u, H0);
  poof(new THREE.Vector3(0, 13, -5), (u - H0) / .5, 1);
  place(kevin, -4.5, .3, -4.5, .5); place(linda, 4.5, .3, -4.5, -.5); [kevin, linda].forEach(c => { c.setFace('shock'); lookUp(c, .7); });
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = 76; camera.updateProjectionMatrix();
  cam(lerpV([0, 8.5, 8.6], [0, 9, 8.6], ease(x)), new THREE.Vector3(0, 8, -8));
};
// 8: hic. taller than the clouds.
SHOTS[8] = (u, d, t) => {
  const x = u / d, H0 = d * .08;
  place(granny, 0, .3, -2, 0); granny.g.scale.setScalar(hicS(u, H0, 2.4, 8.5)); granny.setFace('shock'); hicPose(granny, u, H0);
  lowClouds.visible = true;
  poof(new THREE.Vector3(0, 30, -2), (u - H0) / .6, 4);
  aimSun(new THREE.Vector3(0, 0, -2), [-20, 60, 50]);
  camera.fov = 76; camera.updateProjectionMatrix();
  cam(lerpV([0, 24, 48], [0, 26, 46], ease(x)), new THREE.Vector3(0, 28, -4));
};
// 9: we tried spiders, ghosts, even the Mayor's singing (Grandma's view, looking down)
SHOTS[9] = (u, d, t) => {
  const x = u / d;
  place(granny, 0, .3, -12.5, 0); granny.g.scale.setScalar(8.5); granny.setFace('smile');
  place(linda, -2.9, .3 + Math.abs(Math.sin(t * 7)) * .5, 2.2, Math.PI + .25); linda.armR.rotation.z = 2.9; linda.armL.rotation.z = -.4; linda.setFace('grin'); lookUp(linda, .55);
  scene.updateMatrixWorld(true); spider.visible = true; spider.position.copy(linda.armR.mesh.localToWorld(new THREE.Vector3(0, -1.6, 0))); spider.rotation.set(-.9, Math.PI, 0);
  place(kevin, 0, .3 + Math.abs(Math.sin(t * 6 + 1)) * .6, 2.6, Math.PI); ghost.visible = true; kevin.armL.rotation.z = -2.6; kevin.armR.rotation.z = 2.6;
  place(mayor, 2.9, .3, 2.2, Math.PI - .25); mayor.setFace('grin'); mayor.armL.rotation.z = -2.3 - Math.sin(t * 5) * .3; mayor.armR.rotation.z = 2.3 + Math.sin(t * 5) * .3; lookUp(mayor, .55);
  notes.forEach((n, i) => { const ph = (t * .6 + i / 3) % 1; n.visible = true; n.position.set(2.9 + Math.sin(ph * 6 + i) * 1.2, 6.5 + ph * 4, 1.6); n.rotation.y = Math.PI; n.scale.setScalar(1.1); });
  aimSun(new THREE.Vector3(0, 0, 0), [-10, 40, 30]);
  const X = x < .33 ? -2.9 : x < .66 ? 0 : 2.9, xl = (x % .33) / .33;
  camera.fov = 58; camera.updateProjectionMatrix();
  cam(lerpV([X, 9.4, -6.5], [X, 9, -5.6], ease(xl)), new THREE.Vector3(X, 3.4, 2.4));
};
// 10: nothing. grandma isn't scared of anything.
SHOTS[10] = (u, d, t) => {
  const x = u / d;
  place(granny, 0, .3, -6, 0); granny.g.scale.setScalar(8.5); granny.setFace(x < .5 ? 'smile' : 'grin');
  granny.head.rotation.z = Math.sin(t * 2) * .08; granny.armR.rotation.z = .3; granny.armL.rotation.z = -.3;
  lowClouds.visible = true;
  aimSun(new THREE.Vector3(0, 30, -6), [-20, 50, 60]);
  camera.fov = 62; camera.updateProjectionMatrix();
  cam(lerpV([0, 40, 26], [0, 41, 22], ease(x)), new THREE.Vector3(0, 39, -6));
};
// 11: then I showed her my report card
SHOTS[11] = (u, d, t) => {
  const x = u / d, CUT = .58;
  if (x < CUT) {
    place(kid, 0, .3, 1, 0); kid.setFace('grin'); kid.armL.rotation.z = -2.75; kid.armR.rotation.z = 2.75;
    card.visible = true; card.position.set(0, 9.2 + Math.sin(t * 4) * .15, 1.3);
    place(granny, 0, .3, -6, 0); granny.g.scale.setScalar(8.5); granny.setFace('smile');
    aimSun(new THREE.Vector3(0, 0, 0), [-8, 26, 24]);
    camera.fov = 60; camera.updateProjectionMatrix();
    cam(lerpV([0, 7, 8.8], [0, 7.2, 8.2], ease(x / CUT)), new THREE.Vector3(0, 7.2, 0));
  } else {
    const k = (x - CUT) / (1 - CUT);
    place(granny, 0, .3, -6, 0); granny.g.scale.setScalar(8.5); granny.setFace('shock'); granny.armL.rotation.z = -2.6 * ease(k * 2); granny.armR.rotation.z = 2.6 * ease(k * 2);
    lowClouds.visible = true;
    aimSun(new THREE.Vector3(0, 30, -6), [-20, 50, 60]);
    camera.fov = 62; camera.updateProjectionMatrix();
    cam(lerpV([0, 41, 22], [0, 41, 17], ease(k)), new THREE.Vector3(0, 40, -6));
  }
};
// 12: she shrank so fast, she's the size of a teacup
SHOTS[12] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .05) / .35));
  const s = Math.exp(lerp(Math.log(8.5), Math.log(.3), k));
  place(granny, 0, .3, -2, 0); granny.g.scale.setScalar(s); granny.setFace('shock');
  if (k > .9) granny.setFace('annoyed');
  teacup.visible = x > .3; teacup.position.set(1.6, .3, -1.6);
  place(kid, 5.2, .3, 0, -.6); kid.setFace(x < .45 ? 'shock' : 'smile'); lookUp(kid, x < .3 ? .6 : -.2);
  poof(new THREE.Vector3(0, 1, -2), (x - .35) / .3, .5);
  aimSun(new THREE.Vector3(0, 0, -1), DAYSUN);
  camera.fov = 60; camera.updateProjectionMatrix();
  const dd = Math.max(8, s * 5.3);
  const p1 = new THREE.Vector3(0, s * 3.2 + 2.5, -2 + dd), l1 = new THREE.Vector3(0, s * 3.1, -2);
  const c = ease(clamp((x - .5) / .4));
  camera.fov = 70; camera.updateProjectionMatrix();
  cam(p1.lerp(new THREE.Vector3(1.4, 2.6, 4.6), c), l1.lerp(new THREE.Vector3(1, 1.1, -1.6), c));
};
// 13: now I'm grounded. by a teacup.
SHOTS[13] = (u, d, t) => {
  const x = u / d;
  place(granny, 3.5, 3.9, -8.4, Math.PI / 2 - .5); granny.g.scale.setScalar(.3); granny.setFace('annoyed');
  granny.armR.rotation.x = -1.6 + Math.sin(t * 10) * .3;
  place(kid, 5.6, .3, -8, -Math.PI / 2 + .8); kid.setFace('shock'); kid.head.rotation.x = .15;
  aimSun(new THREE.Vector3(4.5, 0, -8), DAYSUN);
  camera.fov = 55; camera.updateProjectionMatrix();
  cam(lerpV([4.5, 4.6, .2], [4.5, 4.5, -.8], ease(x)), new THREE.Vector3(4.5, 4.1, -8.4));
};
function drawOverlay(t) {
  const P = (i, f) => { const s = i === 0 ? 0 : L[i].start - .05; const e = i < L.length - 1 ? L[i + 1].start - .05 : TOTAL; return s + (e - s) * f; };
  const hic = (a, dur = .55) => { if (t >= a && t < a + dur) bigText('HIC!', H * .17, '#ff9f1c', 1, 1 + .25 * Math.exp(-(t - a) * 12)); };
  hic(P(0, .55)); hic(P(1, .08), .5); hic(P(1, .55)); hic(P(2, .3)); hic(P(6, .6)); hic(P(7, .1), .6); hic(P(8, .08), .7);
  if (t >= P(4, .5) && t < P(5, 0)) bigText('BOO!', H * .17, '#9b59b6', 1, 1);
  if (t >= P(5, .5) - .05 && t < P(5, .95)) bigText('BOO!!!', H * .17, '#c0392b', 1, 1 + .2 * Math.exp(-(t - P(5, .5)) * 10));
  if (t >= P(9, 0) && t < P(10, 0)) { const f = (t - P(9, 0)) / (P(10, 0) - P(9, 0)); bigText(f < .33 ? 'SPIDERS!' : f < .66 ? 'GHOSTS!' : 'SINGING!', H * .17, '#2f8cff', 1, 1); }
  if (t >= P(12, .5) && t < P(13, 0)) bigText('TEACUP SIZE', H * .17, '#3e8e41', 1, 1);
  if (t >= P(13, .35)) bigText('GROUNDED!', H * .17, '#ff3b30', 1, 1);
}

// ---------- captions ----------
const WORDS = [];
L.forEach(l => {
  const ws = l.text.split(' ');
  const weights = ws.map(w => w.replace(/[^A-Za-z']/g, '').length + 2 + (/[.,]$/.test(w) ? 3 : 0) + (/\.\.\.$/.test(w) ? 5 : 0));
  const tot = weights.reduce((a, b) => a + b, 0);
  let acc = 0; const chunkStart = WORDS.length;
  ws.forEach((w, i) => { WORDS.push({ w: w.replace(/\.\.\.$/, '...'), s: l.start + l.dur * acc / tot, line: l.i, idx: i }); acc += weights[i]; });
});
// group into chunks of up to 3 words, break on punctuation
const CHUNKS = []; let cur = [];
WORDS.forEach((w, i) => { cur.push(w); const nxt = WORDS[i + 1]; if (cur.length >= 3 || /[.,]$/.test(w.w) || !nxt || nxt.line !== w.line) { CHUNKS.push(cur); cur = []; } });
function drawCaptions(t) {
  let ci = -1;
  for (let i = 0; i < CHUNKS.length; i++) if (t >= CHUNKS[i][0].s - .02) ci = i;
  if (ci < 0) return;
  const ch = CHUNKS[ci];
  const last = ch[ch.length - 1]; const lineEnd = L[last.line].start + L[last.line].dur + .25;
  const nextS = CHUNKS[ci + 1] ? CHUNKS[ci + 1][0].s : 1e9;
  if (t > Math.min(lineEnd, nextS)) return;
  const pop = clamp((t - ch[0].s) / .09);
  ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const fs = 64; ctx.font = `${fs}px "Archivo Black"`;
  const txt = ch.map(w => w.w.toUpperCase());
  const widths = txt.map(s => ctx.measureText(s).width); const space = 18;
  const total = widths.reduce((a, b) => a + b, 0) + space * (txt.length - 1);
  let scale = Math.min(1, (W - 60) / total) * (0.85 + 0.15 * pop);
  const y = H * 0.66;
  ctx.translate(W / 2, y); ctx.scale(scale, scale);
  let x = -total / 2;
  txt.forEach((s, i) => {
    const active = t >= ch[i].s - .02 && (i === txt.length - 1 || t < ch[i + 1].s);
    ctx.lineJoin = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = '#000';
    ctx.strokeText(s, x, 0);
    ctx.fillStyle = active ? '#ffe135' : '#ffffff'; ctx.fillText(s, x, 0);
    x += widths[i] + space;
  });
  ctx.restore();
}

function shotAt(t) {
  let s = 0; for (let i = 0; i < L.length; i++) if (t >= L[i].start - .05) s = i;
  return s;
}
window.renderAt = (t) => {
  resetAll();
  const s = shotAt(t);
  const start = s === 0 ? 0 : L[s].start - .05;
  const end = s < L.length - 1 ? L[s + 1].start - .05 : TOTAL;
  SHOTS[s](t - start, end - start, t);
  renderer.render(scene, camera);
  ctx.drawImage(glc, 0, 0);
  drawCaptions(t);
  drawTitle(t);
  if (typeof drawOverlay === 'function') drawOverlay(t);
  // fade at the very end
  if (t > TOTAL - .5) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - (TOTAL - .5)) / .5)})`; ctx.fillRect(0, 0, W, H); }
  return out.toDataURL('image/jpeg', .92);
};
window.TOTAL = TOTAL;
window.ready = true;
