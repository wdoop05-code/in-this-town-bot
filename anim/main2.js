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

const SHOTS = [];
function resetAll() {
  ALLCH.forEach(c => { c.reset(); c.g.visible = false; });
  zzz.forEach(z => z.visible = false); rain.visible = false; dog.visible = false; leash.visible = false;
  glowLight.intensity = 0; glowLight.distance = 80; lampLight.intensity = 0; lampLight.color.set(0xffd9a0); dogShMat.opacity = 1;
  mess.visible = false; cake.visible = false; shades.visible = false; sign.visible = false; podium.visible = false;
  books.visible = false; groceries.visible = false; bucket.visible = false; money.visible = false;
  setSky('day'); setLights({});
  camera.fov = 50; camera.updateProjectionMatrix();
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

// 0: hook — glowing shadow over the night town
SHOTS[0] = (u, d, t) => {
  nightLights();
  const y = 15 + Math.sin(t * 2) * .6;
  place(kidSh, 0, y, -14, 0); glow(kidSh); kidSh.armL.rotation.z = -2.6; kidSh.armR.rotation.z = 2.6;
  glowLight.intensity = 2600; glowLight.distance = 120; glowLight.position.set(0, y - 2, -10);
  place(kid, 1.5, .3, -6.5, 0); kid.setFace('grin'); kid.head.rotation.x = -.45; kid.armR.rotation.z = 2.5;
  aimSun(new THREE.Vector3(0, 0, 0), [10, 30, 20]);
  camera.fov = 60; camera.updateProjectionMatrix();
  cam(lerpV([1, 5, 8.5], [1, 3.5, 7.5], ease(u / d)), new THREE.Vector3(0, lerp(14, 12, ease(u / d)), -12));
};
// 1: whole town wants a glowing shadow
SHOTS[1] = (u, d, t) => {
  place(kid, 0, .3, -7, 0); kid.setFace('shock');
  place(kidSh, -2.6, .3, -8.2, 0); kidSh.setFace('sleepy');
  const crowd = [[kevin, 4.5, -4.5, -2.2], [linda, 6.5, -7.5, -1.9], [granny, -6, -4.8, 2.2], [extras[0], -7.5, -8, 1.8], [extras[1], 3.5, -1.5, -2.6], [extras[2], -3.5, -1.8, 2.6]];
  crowd.forEach(([c, x, z, ry], i) => { const k = ease(u / d); place(c, x * lerp(1.4, 1, k), .3, z, ry); c.setFace('grin'); c.armR.rotation.x = -1.6 + Math.sin(t * 8 + i) * .15; c.walk(t + i, 9, (1 - k) * .5); c.armR.rotation.x = -1.6; });
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  cam(lerpV([0, 9, 10], [0, 7, 7.5], ease(u / d)), new THREE.Vector3(0, 2.6, -6));
};
// 2: Kevin made his shadow nap all day (Kevin does homework himself)
SHOTS[2] = (u, d, t) => {
  const o = 200;
  place(kevinSh, o - 8.5, 2.2, -.2, 0); kevinSh.lieBack(); kevinSh.setFace('sleepy');
  showZzz(new THREE.Vector3(o - 8.5, 5, -5.8), t, .8);
  place(kevin, o + 4, 1.0, -3.4, Math.PI); kevin.sit(); kevin.setFace('annoyed');
  kevin.armR.rotation.x = -1.35 + Math.sin(t * 14) * .12; kevin.armL.rotation.x = -1.2; kevin.head.rotation.x = .25;
  pencil.position.x = 3.6 + Math.sin(t * 14) * .25;
  aimSun(new THREE.Vector3(o, 0, -3), [8, 30, 18]);
  cam(lerpV([o + 21, 9, 2], [o + 19, 8.5, 1], ease(u / d)), new THREE.Vector3(o - 2, 2.6, -4.5));
};
// 3: Linda's shadow slept in the dog bed
SHOTS[3] = (u, d, t) => {
  const o = 300;
  place(lindaSh, o + 7.2, 1.65, 3, Math.PI / 2); lindaSh.lieBack(); lindaSh.setFace('sleepy');
  lindaSh.g.rotation.order = 'YXZ';
  showZzz(new THREE.Vector3(o + 1.5, 2.6, 3), t, .8);
  dog.visible = true; dog.position.set(o + 2, .3, 6.5); dog.rotation.y = Math.PI * .75; dog.tail.rotation.y = 0;
  dog.legs.forEach(l => l.rotation.x = 0);
  aimSun(new THREE.Vector3(o + 3, 0, 3), [14, 30, 20]);
  cam(lerpV([o + 9, 7, 15], [o + 8, 6, 12.5], ease(u / d)), new THREE.Vector3(o + 3.5, 1.2, 3));
};
// 4: Grandma's shadow quit push-ups for a nap (Grandma does them)
SHOTS[4] = (u, d, t) => {
  const o = 300;
  place(grannySh, o - 6, -.4, -5, 0); grannySh.sit(); grannySh.setFace('sleepy'); grannySh.head.rotation.z = .25;
  showZzz(new THREE.Vector3(o - 5, 6.4, -4), t, .8);
  pushups(granny, o, o - 1, 1, t, Math.PI / 2); granny.setFace('annoyed');
  aimSun(new THREE.Vector3(o, 0, 0), [14, 30, 20]);
  cam(lerpV([o + 1, 8.5, 17], [o + 1.5, 7.5, 15], ease(u / d)), new THREE.Vector3(o - .5, 2.2, -1.5));
};
// 5: nobody did homework, nobody walked the dog
SHOTS[5] = (u, d, t) => {
  const x = -6 + u * 2.4;
  place(kevin, x, .3, -6.2, Math.PI / 2); walkLegs(kevin, t); kevin.setFace('annoyed'); carry(kevin, books, t);
  dog.visible = true; dog.position.set(x + 7, .3, -6.8); dog.rotation.y = Math.PI / 2;
  dog.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 14 + i * 1.6) * .6); dog.tail.rotation.y = Math.sin(t * 18) * .6;
  leash.visible = true; leashGeo.setFromPoints([new THREE.Vector3(x + 7.6, 2.0, -6.8), new THREE.Vector3(x + 4.5, .35, -7.2)]);
  aimSun(new THREE.Vector3(x, 0, -6), [-8, 26, 24]);
  cam(lerpV([x - 3, 5, 7], [x + 1, 4.6, 6.5], ease(u / d)), new THREE.Vector3(x + 3, 2.6, -7));
};
// 6: night came, every shadow woke up glowing
SHOTS[6] = (u, d, t) => {
  setSky('night'); scene.background = new THREE.Color(0x0b1030);
  setLights({ sunI: .2, hemiI: .5, sunCol: 0x8fa6ff, hemiSky: 0x40508a, hemiGround: 0x222a1a, windows: true, lamps: true });
  const sh = [kevinSh, lindaSh, grannySh, exSh[0], exSh[1], exSh[2], exSh[3], kidSh];
  const p = clamp((u - .4) / 1.6);
  sh.forEach((c, i) => {
    const x = -42 + i * 12, f = clamp(p * 1.8 - i * .1);
    place(c, x, .3 + ease(f) * 4, -10.5, 0); glow(c, f);
    c.armL.rotation.z = -f * 2.4; c.armR.rotation.z = f * 2.4;
  });
  glowLight.intensity = p * 1500; glowLight.distance = 120; glowLight.position.set(0, 8, -6);
  aimSun(new THREE.Vector3(0, 0, 0), [10, 30, 20]);
  cam(lerpV([10, 28, 32], [4, 20, 26], ease(u / d)), new THREE.Vector3(-4, 2, -12));
};
// 7: so bright nobody could sleep
SHOTS[7] = (u, d, t) => {
  setSky('night'); scene.background = new THREE.Color(0x0b1030);
  setLights({ sunI: 1.5, hemiI: 2.2, sunCol: 0xffc04a, hemiSky: 0xffd27a, hemiGround: 0x8a6a2a, windows: true, lamps: true });
  const sh = [kevinSh, lindaSh, grannySh, exSh[0], exSh[1], exSh[2]];
  sh.forEach((c, i) => { place(c, -12 + i * 5, 5 + Math.sin(t * 2 + i) * .5, -11, 0); glow(c, 1); c.armL.rotation.z = -2.4; c.armR.rotation.z = 2.4; });
  const ppl = [[linda, -3], [extras[0], 1.5], [granny, 6]];
  ppl.forEach(([c, x], i) => { place(c, x, .3, -5.5, 0); c.setFace('shock'); c.armL.rotation.x = c.armR.rotation.x = -2.7; c.armL.rotation.z = .35; c.armR.rotation.z = -.35; c.g.position.x += Math.sin(t * 20 + i) * .05; });
  glowLight.intensity = 1800; glowLight.distance = 120; glowLight.position.set(0, 10, -8);
  aimSun(new THREE.Vector3(0, 0, -6), [0, 30, -20]);
  camera.fov = 58; camera.updateProjectionMatrix();
  cam(lerpV([2, 4, 8], [1.5, 4.5, 6.5], ease(u / d)), new THREE.Vector3(1, 4.5, -8));
};
// 8: Kevin wore sunglasses to bed
SHOTS[8] = (u, d, t) => {
  setSky('night'); setLights({ sunI: .5, hemiI: 1.4, sunCol: 0xffc04a, hemiSky: 0xffd27a, hemiGround: 0x6a4a2a, windowSky: 0x101840 });
  const o = 200;
  place(kevin, o - 8.5, 2.2, -.2, 0); kevin.lieBack(); kevin.setFace('annoyed'); shades.visible = true;
  place(kevinSh, o - 3.5, .3, -3, -Math.PI / 2 + .3); glow(kevinSh, 1); kevinSh.armR.rotation.z = 2.4 + Math.sin(t * 8) * .3;
  glowLight.intensity = 400; glowLight.distance = 40; glowLight.position.set(o - 3, 5, 0);
  aimSun(new THREE.Vector3(o, 0, -3), [8, 30, 18]);
  cam(lerpV([o - 1, 10, 8], [o - 3, 9, 6], ease(u / d)), new THREE.Vector3(o - 7.5, 2.5, -4));
};
// 9: Grandma put a bucket over her shadow
SHOTS[9] = (u, d, t) => {
  setSky('night'); setLights({ sunI: .4, hemiI: .8, sunCol: 0x8fa6ff, hemiSky: 0x6070b0, hemiGround: 0x3a2a22, windowSky: 0x101840 });
  const o = 300;
  bucket.visible = true; bucket.position.set(o + 1, .3, 0); bucket.rotation.z = Math.sin(t * 13) * .03; bucket.rotation.x = Math.cos(t * 11) * .02;
  ring.material.opacity = .6 + Math.sin(t * 9) * .25;
  glowLight.intensity = 150; glowLight.distance = 25; glowLight.position.set(o + 1, .8, 0);
  place(granny, o - 4.5, .3, 1, Math.PI / 2 - .3); granny.setFace('annoyed');
  granny.armL.rotation.x = granny.armR.rotation.x = -1.1; granny.armL.rotation.z = .6; granny.armR.rotation.z = -.6;
  aimSun(new THREE.Vector3(o, 0, 0), [14, 30, 20]);
  cam(lerpV([o - 1, 7, 15], [o - 1, 6.5, 13], ease(u / d)), new THREE.Vector3(o - 1, 3, 0));
};
// 10: the mayor made a new rule
SHOTS[10] = (u, d, t) => {
  podium.visible = true; podium.position.set(0, 0, -7);
  place(mayor, 0, .3, -9.2, 0); mayor.setFace('annoyed'); mayor.armR.rotation.x = -1.5 + Math.sin(t * 9) * .25; mayor.armR.rotation.z = .2;
  const crowd = [kevin, linda, granny, extras[0], extras[1], extras[2], extras[3]];
  crowd.forEach((c, i) => { place(c, -9 + i * 3, .3, -1 - (i % 2) * 1.8, Math.PI + (i - 3) * .08); c.setFace('shock'); });
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  cam(lerpV([-6, 13, 9], [-4, 12, 7], ease(u / d)), new THREE.Vector3(0, 4.5, -8.5));
};
// 11: only one shadow in town may sleep all day (sign)
SHOTS[11] = (u, d, t) => {
  podium.visible = true; podium.position.set(0, 0, -7);
  place(mayor, 0, .3, -9.2, 0); mayor.setFace('smile');
  mayor.armL.rotation.z = -2.5; mayor.armR.rotation.z = 2.5;
  sign.visible = true; const k = ease(u / .5); sign.position.set(0, lerp(4, 10.2, k), -8.6); sign.rotation.z = Math.sin(t * 3) * .03;
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  cam(lerpV([0, 8.5, 7], [0, 9.3, 5], ease(u / d)), new THREE.Vector3(0, 8.6, -8.6));
};
// 12: guess whose? (spotlight on the couch)
SHOTS[12] = (u, d, t) => {
  const o = 400;
  setLights({ sunI: .1, hemiI: .3, hemiSky: 0x404c78, hemiGround: 0x1a1a22, windowSky: 0x4a6a8a });
  couchShadow(o, t); showZzz(new THREE.Vector3(o - 4, 3.8, -4.5), t, .9);
  lampLight.intensity = 260; lampLight.distance = 18; lampLight.color.set(0xfff0c0); lampLight.position.set(o - 2.5, 9, -4);
  camera.fov = lerp(50, 30, ease(u / d)); camera.updateProjectionMatrix();
  cam(new THREE.Vector3(o + 3, 7.5, 9), new THREE.Vector3(o - 2.5, 2.4, -5));
};
// 13: everyone's shadow does chores again
SHOTS[13] = (u, d, t) => {
  const x = -10 + u * 2.4;
  place(kevinSh, x, .3, -6.2, Math.PI / 2); walkLegs(kevinSh, t); kevinSh.setFace('eyes'); carry(kevinSh, books, t);
  place(lindaSh, x + 6, .3, -7, Math.PI / 2).walk(t + .5); lindaSh.setFace('eyes'); lindaSh.armR.rotation.x = -.6;
  dog.visible = true; dog.position.set(x + 11, .3, -6.4); dog.rotation.y = Math.PI / 2;
  dog.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 14 + i * 1.6) * .6); dog.tail.rotation.y = Math.sin(t * 18) * .6;
  leash.visible = true; leashGeo.setFromPoints([new THREE.Vector3(x + 7.2, 2.1, -6.4), new THREE.Vector3(x + 12.2, 2.1, -6.4)]);
  place(grannySh, x - 6, .3, -6.8, Math.PI / 2); walkLegs(grannySh, t + 1); grannySh.setFace('eyes'); carry(grannySh, groceries, t);
  aimSun(new THREE.Vector3(x, 0, -6), [-8, 26, 24]);
  cam(lerpV([x - 2, 5, 9], [x + 2, 4.8, 8.5], ease(u / d)), new THREE.Vector3(x + 2, 2.6, -7));
};
// 14: and mine gets paid to nap
SHOTS[14] = (u, d, t) => {
  const o = 400;
  setLights({ sunI: 3.0, hemiI: 1.2 });
  couchShadow(o, t); showZzz(new THREE.Vector3(o - 4, 3.8, -4.5), t, .9);
  money.visible = true; money.scale.setScalar(.6 + .4 * ease(u / .6));
  place(kid, o + 3.5, .3, -.5, -Math.PI * .6); kid.setFace('shock');
  aimSun(new THREE.Vector3(o, 0, -3), [10, 16, -30]);
  cam(lerpV([o + 1, 7.5, 11], [o, 7, 9.5], ease(u / d)), new THREE.Vector3(o - 1.5, 2, -3));
};
// 15: part three?
SHOTS[15] = (u, d, t) => {
  const o = 400;
  setLights({ sunI: 3.0, hemiI: 1.2 });
  couchShadow(o, t); showZzz(new THREE.Vector3(o - 4, 3.8, -4.5), t, .9);
  money.visible = true;
  place(kid, o + 2.5, .3, 1, -Math.PI * .1); kid.setFace(u > .6 ? 'grin' : 'smile');
  const s = ease(clamp((u - .2) / .5)); kid.armL.rotation.z = -s * .9; kid.armR.rotation.z = s * .9; kid.armL.rotation.x = kid.armR.rotation.x = -s * .7;
  aimSun(new THREE.Vector3(o, 0, -3), [10, 16, -30]);
  cam(lerpV([o + 2, 6.5, 13], [o + 2, 6, 11], ease(u / d)), new THREE.Vector3(o + .5, 3, -2));
};
function drawTitle(t) {
  if (t > 2.6) return;
  const a = clamp(Math.min(t / .15, (2.6 - t) / .3)); const s = .8 + .2 * ease(t / .25);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, H * .16); ctx.rotate(-.04); ctx.scale(s, s);
  ctx.fillStyle = '#ffe135'; ctx.strokeStyle = '#000'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.roundRect(-170, -60, 340, 120, 22); ctx.fill(); ctx.stroke();
  ctx.font = '84px "Archivo Black"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#111'; ctx.fillText('PART 2', 0, 6);
  ctx.restore();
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
  // fade at the very end
  if (t > TOTAL - .5) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - (TOTAL - .5)) / .5)})`; ctx.fillRect(0, 0, W, H); }
  return out.toDataURL('image/jpeg', .92);
};
window.TOTAL = TOTAL;
window.ready = true;
