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
// ---------- laugh-makes-you-glow story props ----------
// per-character glow: own material copies, a halo sprite and a point light
const GLOWERS = [kid, kevin, linda, granny, mayor, ...extras];
GLOWERS.forEach(c => {
  c.glowMats = [];
  c.g.traverse(o => { if (o.isMesh && o.material !== c.faceMat && o.material.emissive) { o.material = o.material.clone(); c.glowMats.push(o.material); } });
});
const haloTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(.6, 'rgba(255,255,255,.15)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const halos = [], glights = [];
for (let i = 0; i < 6; i++) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0xffd25a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.visible = false; scene.add(s); halos.push(s);
  const pl = new THREE.PointLight(0xffd25a, 0, 40, 1.2); scene.add(pl); glights.push(pl);
}
let glowIdx = 0;
EXTRA_RESETS.push(() => {
  GLOWERS.forEach(c => c.glowMats.forEach(m => m.emissive.set(0x000000)));
  halos.forEach(h => h.visible = false); glights.forEach(l => l.intensity = 0); glowIdx = 0;
  beam.visible = false; sign2.visible = false;
});
// p: 0..1+ glow strength. size: halo size. light: point light strength multiplier
function glowChar(c, p, size = 7, light = 1, col = 0xffd25a) {
  if (p <= 0) return;
  const cc = new THREE.Color(col);
  c.glowMats.forEach(m => m.emissive.copy(cc).multiplyScalar(Math.min(1, p) * .32));
  const i = glowIdx++; if (i >= halos.length) return;
  const h = halos[i], s = c.g.scale.x;
  h.visible = true; h.material.color.set(col); h.material.opacity = Math.min(1, p) * .8;
  h.position.copy(c.g.position).add(new THREE.Vector3(0, 3.2 * s, -1.6)); h.scale.set(size * p, size * p, 1);
  const pl = glights[i]; pl.color.set(col); pl.intensity = 9 * p * light; pl.distance = 12 + 22 * p * light;
  pl.position.copy(c.g.position).add(new THREE.Vector3(0, 3.5 * s, 2.2));
}
function laugh(c, t, amt = 1, ph = 0) {
  c.setFace('grin');
  c.head.rotation.x = -.25 + Math.sin(t * 18 + ph) * .14 * amt;
  c.armL.rotation.x = c.armR.rotation.x = -.6; c.armL.rotation.z = .45; c.armR.rotation.z = -.45;
  c.g.position.y += Math.abs(Math.sin(t * 9 + ph)) * .22 * amt;
}
function chickenDance(c, t) {
  const f = (Math.sin(t * 14) + 1) / 2;
  c.setFace('grin');
  c.armL.rotation.x = c.armR.rotation.x = -.35; c.armL.rotation.z = -.35 - f * .9; c.armR.rotation.z = .35 + f * .9;
  c.head.rotation.x = Math.sin(t * 7) * .3; c.head.rotation.z = Math.sin(t * 3.5) * .15;
  const k = Math.sin(t * 7); c.legL.rotation.x = Math.max(0, k) * .5; c.legR.rotation.x = Math.max(0, -k) * .5;
  c.g.position.y += Math.abs(Math.sin(t * 7)) * .3;
}
function crossArms(c) { c.armL.rotation.x = c.armR.rotation.x = -1.3; c.armL.rotation.z = .75; c.armR.rotation.z = -.75; }
function lookUp(c, a) { c.head.rotation.x = -a; }
// lighthouse beam
const beamGeo = new THREE.ConeGeometry(3.2, 34, 24, 1, true); beamGeo.translate(0, -17, 0);
const beamMesh = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
beamMesh.rotation.z = Math.PI / 2;
const beam = new THREE.Group(); beam.add(beamMesh); scene.add(beam);
// new rule sign
const sign2Tex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d');
  g.fillStyle = '#fff8e1'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#c0392b'; g.lineWidth = 18; g.strokeRect(9, 9, 494, 366);
  g.textAlign = 'center'; g.fillStyle = '#c0392b'; g.font = '64px "Archivo Black"'; g.fillText('NEW RULE', 256, 90);
  g.fillStyle = '#1b1b1b'; g.font = '40px "Archivo Black"'; ['NO CHICKEN', 'DANCE AFTER', 'DARK!'].forEach((s, i) => g.fillText(s, 256, 170 + i * 66));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const sign2 = new THREE.Group();
sign2.add(at(new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.9), new THREE.MeshLambertMaterial({ map: sign2Tex, emissive: 0x332a10 })), 0, 0, .06));
sign2.add(at(box(5.4, 4.1, .1, mat(0x7a5232)), 0, 0, 0)); sign2.add(at(box(.3, 3, .3, mat(0x7a5232)), 0, -3, -.1));
scene.add(sign2);

const DAYSUN = [-8, 26, 24];
function day(focus) { setSky('day'); setLights({ sunI: 2.8, hemiI: 1.7 }); aimSun(focus, DAYSUN); }
function dusk(focus) { setSky('dusk'); setLights({ sunI: 1.2, hemiI: 1.0, sunCol: 0xffb38a, hemiSky: 0xb09ad0, windows: true }); aimSun(focus, [-20, 14, 10]); }
function nightOn(focus) { setSky('night'); scene.background = new THREE.Color(0x0b1030); setLights({ sunI: .25, hemiI: .7, sunCol: 0x8fa6ff, hemiSky: 0x6070b0, hemiGround: 0x3a4030, windows: true, lamps: true }); aimSun(focus, [10, 30, 16]); }
function blackout(focus, amb = 1) { setSky('night'); scene.background = new THREE.Color(0x04050c); scene.fog = new THREE.Fog(0x04050c, 30, 120); setLights({ sunI: .3 * amb, hemiI: .8 * amb, sunCol: 0x8fa6ff, hemiSky: 0x4a5aa0, hemiGround: 0x22281e }); aimSun(focus, [10, 30, 16]); }
function fov(f) { camera.fov = f; camera.updateProjectionMatrix(); }

// 0: In this town, when you laugh, you glow.
SHOTS[0] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .3) / .5));
  dusk(new THREE.Vector3(0, 0, -6));
  place(kevin, -2.8, .3, -5.8, .55); kevin.setFace('grin'); kevin.armR.rotation.x = -1.1; kevin.armR.rotation.z = -.3;
  place(kid, 1.4, .3, -6.3, -.3);
  if (x > .25) { laugh(kid, t, 1); glowChar(kid, k * 1.1, 8, 1); } else kid.setFace('smile');
  fov(62);
  cam(lerpV([-.4, 4.2, 8.2], [.2, 4.0, 6.8], ease(x)), new THREE.Vector3(-.2, 3.6, -6.3));
};
// 1: A giggle is a nightlight. A big laugh is a lighthouse.
SHOTS[1] = (u, d, t) => {
  const x = u / d;
  nightOn(new THREE.Vector3(0, 0, -6));
  place(kid, 0, .3, -6.3, 0);
  if (x < .45) {
    kid.setFace('grin'); kid.armR.rotation.x = -2.3; kid.armR.rotation.z = -.35; kid.head.rotation.z = Math.sin(t * 10) * .08;
    glowChar(kid, .35, 4, .35);
  } else {
    laugh(kid, t, 1.3); kid.head.rotation.x = -.5 + Math.sin(t * 18) * .15;
    const k = ease(clamp((x - .45) / .2)); glowChar(kid, .4 + k * 1.1, 13, 1.6);
    beam.visible = k > .2; beam.position.set(0, 5.4, -6.3); beam.rotation.y = t * 2.6; beamMesh.material.opacity = .4 * k;
  }
  fov(x < .45 ? 56 : 72);
  if (x < .45) cam(lerpV([0, 4.0, 5.4], [0, 4.0, 4.4], ease(x / .45)), new THREE.Vector3(0, 3.4, -6.3));
  else cam(lerpV([0, 5, 8.6], [0, 7, 8.6], ease((x - .45) / .55)), new THREE.Vector3(0, 6, -6.5));
};
// 2: Kevin laughs at everything. He hasn't bought a flashlight in years.
SHOTS[2] = (u, d, t) => {
  const x = u / d, kx = lerp(-6, 4, x);
  blackout(new THREE.Vector3(kx, 0, -6), 1.3);
  place(kevin, kx, .3, -6.3, Math.PI / 2).walk(t); kevin.setFace('grin');
  kevin.head.rotation.x = -.2 + Math.sin(t * 16) * .12; kevin.head.rotation.y = -.6;
  glowChar(kevin, 1, 9, 1.2);
  dog.visible = true; dog.position.set(kx - 3, .3, -6.0); dog.rotation.y = Math.PI / 2; dog.tail.rotation.x = Math.sin(t * 14) * .5;
  fov(66);
  cam(new THREE.Vector3(kx + .5, 3.6, 7.4), new THREE.Vector3(kx - .3, 3.2, -6.5));
};
// 3: But Linda? Linda has never laughed. Not once.
SHOTS[3] = (u, d, t) => {
  const x = u / d;
  day(new THREE.Vector3(0, 0, -6));
  place(linda, .6, .3, -6.0, -.15); linda.setFace('annoyed'); crossArms(linda);
  place(kevin, -3.0, .3, -6.4, .5); laugh(kevin, t, 1.2); kevin.g.rotation.x = .2 + Math.sin(t * 9) * .06;
  glowChar(kevin, .9, 8, .6);
  fov(58);
  cam(lerpV([-.6, 4.2, 6.6], [.2, 4.4, 3.6], ease(x)), new THREE.Vector3(-.2, 4.0, -6.2));
};
// 4: Then one night, the whole town's power went out.
SHOTS[4] = (u, d, t) => {
  const x = u / d, off = x > .5;
  if (off) blackout(new THREE.Vector3(0, 0, -6)); else nightOn(new THREE.Vector3(0, 0, -6));
  if (x > .5 && x < .54) { scene.background = new THREE.Color(0x222844); }
  [[extras[0], -6, -6.4, .3], [extras[1], 5.5, -6.8, -.3], [kid, -1.6, -5.6, .1], [linda, 2.2, -5.8, -.1]].forEach(([c, px, pz, ry]) => {
    place(c, px, .3, pz, ry); c.setFace(off ? 'shock' : 'smile'); if (off) lookUp(c, .25);
  });
  fov(68);
  cam(lerpV([0, 13, 8.6], [0, 10, 8.4], ease(x)), new THREE.Vector3(0, 4, -12));
};
// 5: Total darkness. So the Mayor told a joke.
SHOTS[5] = (u, d, t) => {
  const x = u / d;
  blackout(new THREE.Vector3(0, 0, -8), 1.4);
  podium.visible = true; podium.position.set(0, 0, -9.4);
  place(mayor, 0, 1.0, -10.6, 0); mayor.setFace(x < .45 ? 'shock' : 'grin');
  if (x > .45) { mayor.armR.rotation.z = 2.4 + Math.sin(t * 6) * .2; mayor.armL.rotation.z = -.8; }
  [[kid, -2.6, -3.0], [kevin, 2.6, -3.0], [linda, -5.4, -3.8], [granny, 5.4, -3.8]].forEach(([c, px, pz]) => place(c, px, .3, pz, Math.PI));
  fov(62);
  cam(lerpV([0, 8.4, 8.4], [0, 8.0, 6.6], ease(x)), new THREE.Vector3(0, 5.2, -10));
};
// 6: Nothing. Not even a flicker.
SHOTS[6] = (u, d, t) => {
  const x = u / d;
  blackout(new THREE.Vector3(0, 0, -6), 1.5);
  [[kid, -3.2, -6.0, .25], [kevin, -.4, -6.4, 0], [linda, 2.4, -6.0, -.2], [granny, 4.8, -6.6, -.35], [extras[0], -5.8, -6.8, .4]].forEach(([c, px, pz, ry]) => { place(c, px, .3, pz, ry); c.setFace('annoyed'); });
  // the faintest flicker on Kevin
  if (Math.sin(t * 30) > .85 && x > .5 && x < .7) glowChar(kevin, .12, 3, .2);
  fov(60);
  cam(lerpV([0, 4.6, 7.8], [0, 4.4, 6.8], ease(x)), new THREE.Vector3(0, 4.0, -6.3));
};
// 7: So I tickled Kevin. He lit up the whole street.
SHOTS[7] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .35) / .25));
  blackout(new THREE.Vector3(0, 0, -6), 1.3);
  place(kevin, .9, .3, -6.3, -.6);
  place(kid, -1.6, .3, -5.6, .9); kid.setFace('grin');
  kid.armL.rotation.x = -1.4 + Math.sin(t * 28) * .25; kid.armR.rotation.x = -1.4 + Math.sin(t * 28 + 1) * .25;
  if (x < .35) { kevin.setFace('shock'); kevin.g.rotation.z = Math.sin(t * 30) * .05; }
  else { laugh(kevin, t, 1.4); glowChar(kevin, .3 + k * 1.3, 16, 3.2); }
  [[linda, 4.6, -6.6, -.4], [granny, -5.4, -6.8, .5], [extras[0], 7.4, -7.0, -.5]].forEach(([c, px, pz, ry]) => { place(c, px, .3, pz, ry); c.setFace(k > .5 ? 'shock' : 'annoyed'); });
  fov(x < .35 ? 58 : 70);
  if (x < .35) cam(new THREE.Vector3(.8, 4.4, 7.0), new THREE.Vector3(-.3, 3.6, -6));
  else cam(lerpV([0, 5, 7.6], [0, 9, 8.6], ease((x - .35) / .65)), new THREE.Vector3(0, 4, -8));
};
// 8: But it wasn't enough. We needed Linda.
SHOTS[8] = (u, d, t) => {
  const x = u / d;
  blackout(new THREE.Vector3(0, 0, -6), 1.2);
  place(kevin, .9, .3, -6.3, 0); laugh(kevin, t, .8); glowChar(kevin, 1.2, 14, 3);
  place(kid, -1.8, .3, -5.6, .3); kid.setFace('annoyed');
  place(linda, 4.4, .3, -5.4, -.3); linda.setFace('annoyed'); crossArms(linda);
  fov(66);
  if (x < .55) cam(lerpV([1, 13, 8.6], [1, 24, 8.6], ease(x / .55)), new THREE.Vector3(1, 1.5, -6.5));
  else cam(lerpV([3.6, 4.2, 3.0], [3.8, 4.2, 1.8], ease((x - .55) / .45)), new THREE.Vector3(4.2, 3.9, -5.4));
};
// 9: So Grandma did her famous chicken dance.
SHOTS[9] = (u, d, t) => {
  const x = u / d;
  blackout(new THREE.Vector3(0, 0, -6), 1.2);
  place(granny, 0, .3, -6.3, 0); chickenDance(granny, t);
  place(kevin, -4.2, .3, -5.8, .5); laugh(kevin, t, 1); glowChar(kevin, 1.1, 12, 2.4);
  place(linda, 4.0, .3, -5.6, -.5); linda.setFace('annoyed'); crossArms(linda);
  fov(62);
  cam(lerpV([0, 4.6, 7.6], [0, 4.2, 5.4], ease(x)), new THREE.Vector3(0, 3.6, -6.3));
};
// 10: Linda burst out laughing.
SHOTS[10] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .25) / .6));
  blackout(new THREE.Vector3(0, 0, -6), 1.2);
  place(linda, 0, .3, -6.3, 0);
  if (x < .25) { linda.setFace('shock'); crossArms(linda); }
  else { laugh(linda, t, 1.4); linda.g.rotation.x = .25 * k + Math.sin(t * 9) * .05; glowChar(linda, .3 + k * 1.2, 10, 1.6, 0xfff2b0); }
  place(kevin, -3.8, .3, -6.6, .4); laugh(kevin, t, .8); glowChar(kevin, 1, 8, 1);
  fov(56);
  cam(lerpV([0, 4.2, 4.6], [0, 4.0, 3.4], ease(x)), new THREE.Vector3(0, 3.8, -6.3));
};
// 11: She glowed so bright, the whole town thought it was morning.
SHOTS[11] = (u, d, t) => {
  const x = u / d, k = ease(clamp(x / .5));
  setSky('night', 'day', k); setLights({ sunI: lerp(.2, 2.6, k), hemiI: lerp(.6, 1.7, k), sunCol: 0xfff2dd });
  if (k < .9) scene.background = new THREE.Color(0x04050c).lerp(new THREE.Color(SKY.day[1]), k);
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  place(linda, 0, .3 + k * 5, -6.8, 0); laugh(linda, t, 1.2); glowChar(linda, 1.2 + k * .6, 16 + k * 10, 2.2, 0xfff2b0);
  [[kid, -3.6, -4.8, .3], [kevin, 3.6, -4.8, -.3], [granny, -6.4, -5.8, .5], [mayor, 6.6, -5.8, -.5]].forEach(([c, px, pz, ry]) => {
    place(c, px, .3, pz, ry); c.setFace('shock'); lookUp(c, .4); c.armR.rotation.x = -2.6; c.armR.rotation.z = -.4;
  });
  fov(70);
  cam(lerpV([0, 4.4, 8.6], [0, 6.4, 8.6], ease(x)), new THREE.Vector3(0, lerp(5.5, 8, k), -7));
};
// 12: We went to school at three a.m.
SHOTS[12] = (u, d, t) => {
  const x = u / d, kx = lerp(-5, 2, x);
  setSky('day'); setLights({ sunI: 2.4, hemiI: 1.6 }); aimSun(new THREE.Vector3(kx, 0, -6), DAYSUN);
  place(kid, kx, .3, -6.0, Math.PI / 2).walk(t, 5, .4); kid.setFace('sleep'); kid.head.rotation.z = .2;
  carry(kid, books, t); books.scale.setScalar(.6);
  place(kevin, kx - 3.2, .3, -6.5, Math.PI / 2).walk(t + .5, 5, .4); kevin.setFace('sleep'); kevin.head.rotation.x = .3;
  showZzz(new THREE.Vector3(kx, 6.4, -6), t, .7);
  place(linda, kx + 3.8, 4.5 + Math.sin(t * 2) * .3, -9.5, 0); laugh(linda, t, .6); glowChar(linda, 1.3, 14, 1.2, 0xfff2b0);
  fov(66);
  cam(new THREE.Vector3(kx + .2, 4.2, 8.2), new THREE.Vector3(kx + .2, 4.6, -6.5));
};
// 13: Now Grandma's chicken dance is banned after dark.
SHOTS[13] = (u, d, t) => {
  const x = u / d;
  nightOn(new THREE.Vector3(0, 0, -6)); hemi.intensity = 1.2; sun.intensity = .5;
  sign2.visible = true; sign2.position.set(-.4, 7.4, -8.2); sign2.rotation.y = 0;
  place(mayor, -3.6, .3, -5.4, .45); mayor.setFace('annoyed'); mayor.armR.rotation.x = -1.5; mayor.armR.rotation.z = -.2;
  place(granny, 2.0, .3, -6.0, -.2); chickenDance(granny, t);
  place(linda, 5.0, .3, -7.6, -.5); laugh(linda, t, .9); glowChar(linda, .7, 8, 1.4, 0xfff2b0);
  fov(72);
  cam(lerpV([0, 5.4, 8.6], [.2, 5.2, 7.8], ease(x)), new THREE.Vector3(.4, 5.0, -7));
};
function fitText(txt, y, col, a, sc) { ctx.save(); ctx.font = '62px "Archivo Black"'; const w = ctx.measureText(txt).width + 60; ctx.restore(); bigText(txt, y, col, a, sc * Math.min(1, 660 / w)); }
function drawOverlay(t) {
  const P = (i, f) => { const s = i === 0 ? 0 : L[i].start - .05; const e = i < L.length - 1 ? L[i + 1].start - .05 : TOTAL; return s + (e - s) * f; };
  const pop = a => 1 + .25 * Math.exp(-(t - a) * 12);
  if (t >= P(0, .4) && t < P(1, 0)) fitText('LAUGH = GLOW', H * .17, '#ff9f1c', 1, pop(P(0, .4)));
  if (t >= P(1, .05) && t < P(1, .45)) fitText('GIGGLE = NIGHTLIGHT', H * .17, '#2f8cff', 1, pop(P(1, .05)));
  if (t >= P(1, .48) && t < P(2, 0)) fitText('BIG LAUGH = LIGHTHOUSE', H * .17, '#ff3d8b', 1, pop(P(1, .48)));
  if (t >= P(2, .5) && t < P(3, 0)) fitText('FLASHLIGHTS: 0', H * .17, '#27ae60', 1, pop(P(2, .5)));
  if (t >= P(3, .5) && t < P(4, 0)) fitText('LAUGHS: 0', H * .17, '#7f8c8d', 1, pop(P(3, .5)));
  if (t >= P(4, .5) && t < P(5, 0)) fitText('POWER OUT!', H * .17, '#ff3b30', 1, pop(P(4, .5)));
  if (t >= P(5, .5) && t < P(6, 0)) fitText('WHY DID THE CHICKEN...', H * .17, '#2f8cff', 1, pop(P(5, .5)));
  if (t >= P(6, .1) && t < P(7, 0)) fitText('*crickets*', H * .17, '#7f8c8d', 1, pop(P(6, .1)));
  if (t >= P(7, .05) && t < P(7, .4)) fitText('TICKLE TICKLE!', H * .17, '#ff9f1c', 1, pop(P(7, .05)));
  if (t >= P(8, .58) && t < P(9, 0)) fitText('WE NEED LINDA', H * .17, '#8e44ad', 1, pop(P(8, .58)));
  if (t >= P(9, .25) && t < P(10, 0)) fitText('CHICKEN DANCE!', H * .17, '#ff3b30', 1, pop(P(9, .25)));
  if (t >= P(10, .3) && t < P(11, 0)) fitText('HA HA HA HA!', H * .17, '#ff3d8b', 1, pop(P(10, .3)));
  if (t >= P(11, .55) && t < P(12, 0)) fitText('GOOD MORNING?!', H * .17, '#ff9f1c', 1, pop(P(11, .55)));
  if (t >= P(12, .1) && t < P(13, 0)) fitText('SCHOOL: 3:00 AM', H * .17, '#2f8cff', 1, pop(P(12, .1)));
  if (t >= P(13, .6)) fitText('BANNED AFTER DARK', H * .84, '#ff3b30', 1, pop(P(13, .6)));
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
