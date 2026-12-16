const TITLE = null;
const SHOTS = [];
// ---------- singing-rain story props ----------
function textTex(lines, w, h, bg, fg, border, sizes) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.strokeStyle = border; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((s, i) => { g.fillStyle = i === 0 && border ? border : fg; g.font = sizes[i] + 'px "Archivo Black"'; g.fillText(s, w / 2, h * (i + .5) / lines.length + 4); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// own ground material so the lawn can turn brown
ground.material = ground.material.clone();
const GREEN = new THREE.Color(0x6cbf4f), BROWN = new THREE.Color(0xb59a5a);
function lawn(k) { ground.material.color.copy(GREEN).lerp(BROWN, clamp(k)); }
// music notes
const notes = []; for (let i = 0; i < 4; i++) { const n = new THREE.Group(); n.add(at(box(.6, .45, .2, mat(0x111111)), 0, 0, 0)); n.add(at(box(.14, 1.3, .2, mat(0x111111)), .25, .65, 0)); n.add(at(box(.5, .14, .2, mat(0x111111)), .45, 1.25, 0)); scene.add(n); notes.push(n); }
function singNotes(base, t, size = 1, sp = .8) {
  notes.forEach((n, i) => { const ph = (t * sp + i / 4) % 1; n.visible = true; n.position.set(base.x + Math.sin(ph * 6 + i * 2) * 1.4 * size, base.y + ph * 3.5 * size, base.z + .4); n.scale.setScalar(size * (.8 + .4 * Math.sin(ph * Math.PI))); n.rotation.z = Math.sin(t * 6 + i) * .3; });
}
// singing pose
function sing(c, t, wild = 0) {
  c.setFace(Math.floor(t * 5) % 2 ? 'shock' : 'grin');
  c.head.rotation.x = -.25 - Math.sin(t * 5) * .08; c.head.rotation.z = Math.sin(t * 3) * .15 * (1 + wild);
  c.armL.rotation.z = -1.0 - wild * 1.4 - Math.sin(t * 4) * .2; c.armR.rotation.z = 1.0 + wild * 1.4 + Math.sin(t * 4 + 1) * .2;
  c.armL.rotation.x = c.armR.rotation.x = -.4;
}
function earsCovered(c) { c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.armL.rotation.x = c.armR.rotation.x = -.35; c.setFace('annoyed'); }
// dark rain cloud
function makeCloud(col) {
  const g = new THREE.Group(); const m = mat(col);
  for (const [x, y, z, w, h, dd] of [[-4, 0, 0, 7, 3, 5], [0, 1.2, .5, 8, 4, 6], [4.2, 0, 0, 7, 3, 5], [1, -.6, 2, 6, 2.4, 4], [-2, .6, -2, 6, 3, 4]]) g.add(at(box(w, h, dd, m, false), x, y, z));
  scene.add(g); return g;
}
const cloud = makeCloud(0x5b6170), cloud2 = makeCloud(0x4a4f5c);
// drizzle drops (local, few)
const drops = []; for (let i = 0; i < 14; i++) { const d = box(.09, .55, .09, new THREE.MeshBasicMaterial({ color: 0x6fb4ff }), false); scene.add(d); drops.push(d); }
function drizzle(cx, cy, cz, t, w = 2.4, n = 14) {
  drops.forEach((d, i) => { if (i >= n) return; const ph = (t * 1.3 + rnd(i + 5)) % 1; d.visible = true; d.position.set(cx + (rnd(i) - .5) * w, cy - ph * cy * .95, cz + (rnd(i + 2) - .5) * w * .6); });
}
// rainbow
const rainbow = new THREE.Group();
[0xff4040, 0xff9f1c, 0xffe135, 0x4caf50, 0x2f8cff, 0x8e44ad].forEach((c, i) => {
  const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .8 });
  rainbow.add(new THREE.Mesh(new THREE.TorusGeometry(12 - i * .7, .36, 6, 48, Math.PI), m));
});
scene.add(rainbow);
// sparkles for sunshine
const sparks = []; for (let i = 0; i < 10; i++) { const s = box(.35, .35, .35, new THREE.MeshBasicMaterial({ color: 0xfff27a }), false); scene.add(s); sparks.push(s); }
function sparkle(base, t, r = 3) { sparks.forEach((s, i) => { const ph = (t * .9 + i / 10) % 1; s.visible = true; s.position.set(base.x + Math.cos(i * 2.4) * r * (.5 + ph * .6), base.y + ph * 4, base.z + Math.sin(i * 2.4) * r * .4); s.rotation.set(t * 3 + i, t * 2, 0); s.scale.setScalar(Math.sin(ph * Math.PI)); }); }
// dry pool floor + flood water
const POOLW = pool.children[1];
const dryFloor = at(box(12, .1, 7, mat(0xd9c08a), false), POOL.x, .66, POOL.z); scene.add(dryFloor);
for (let i = 0; i < 7; i++) { const c = box(2 + rnd(i) * 2.5, .03, .12, mat(0x7a6440), false); c.position.set(POOL.x - 4 + rnd(i + 3) * 8, .72, POOL.z - 2.5 + rnd(i + 6) * 5); c.rotation.y = rnd(i + 9) * 3; scene.add(c); dryFloor.userData['c' + i] = c; }
const crackList = Object.values(dryFloor.userData);
const poolRise = at(box(12, 1, 7, new THREE.MeshLambertMaterial({ color: 0x3fb7f0, transparent: true, opacity: .85 }), false), POOL.x, .62, POOL.z); scene.add(poolRise);
const flood = new THREE.Mesh(new THREE.BoxGeometry(240, 1, 120), new THREE.MeshLambertMaterial({ color: 0x3aa6e0, transparent: true, opacity: .82 }));
flood.receiveShadow = true; scene.add(flood);
function setFlood(h) { flood.visible = h > .02; flood.scale.y = Math.max(.01, h); flood.position.set(0, h / 2, 0); }
// boat
const boat = new THREE.Group();
boat.add(at(box(10, 1.2, 3.8, mat(0x9c5b2e)), 0, .6, 0));
boat.add(at(box(10.2, .35, .3, mat(0xc7834a)), 0, 1.25, 1.85)); boat.add(at(box(10.2, .35, .3, mat(0xc7834a)), 0, 1.25, -1.85));
boat.add(at(box(1.2, 1.4, 3.8, mat(0x9c5b2e)), 5.4, .9, 0));
for (const x of [-3, .2, 3.4]) boat.add(at(box(1.2, .3, 3.4, mat(0xd8a06a)), x, 1.25, 0));
const oarL = box(.2, .2, 4.5, mat(0xd8a06a)), oarR = box(.2, .2, 4.5, mat(0xd8a06a)); boat.add(oarL); boat.add(oarR);
scene.add(boat);
const schoolSign = new THREE.Group();
schoolSign.add(at(new THREE.Mesh(new THREE.PlaneGeometry(6, 2.2), new THREE.MeshLambertMaterial({ map: textTex(['SCHOOL  >'], 512, 188, '#2e8b57', '#ffffff', null, [92]) })), 0, 0, .1));
schoolSign.add(box(6.2, 2.4, .15, mat(0xffffff))); schoolSign.add(at(box(.35, 6, .35, mat(0x3a3f4a)), 0, -3.5, -.1)); scene.add(schoolSign);
// tape over grandma's mouth
const tape = new THREE.Group();
const t1 = box(1.15, .26, .06, mat(0xc9cdd2)); t1.rotation.z = .45; const t2 = box(1.15, .26, .06, mat(0xc9cdd2)); t2.rotation.z = -.45;
tape.add(t1); tape.add(t2); tape.position.set(0, .3, .78); granny.head.add(tape);
// cake hats
EXTRA_RESETS.push(() => {
  notes.forEach(n => n.visible = false); cloud.visible = false; cloud2.visible = false; drops.forEach(d => d.visible = false);
  rainbow.visible = false; sparks.forEach(s => s.visible = false); dryFloor.visible = false; crackList.forEach(c => c.visible = false);
  poolRise.visible = false; POOLW.visible = true; flood.visible = false; boat.visible = false; schoolSign.visible = false; tape.visible = false;
  lawn(0); rainGeo.setDrawRange(0, Infinity); rain.material.opacity = .55; hemi.intensity = 1.6;
});
const DAYSUN = [-8, 26, 24];
function storm(t, k = 1) { setSky('day', 'storm', k); setLights({ sunI: lerp(2.6, .7, k), hemiI: lerp(1.6, 1.0, k) }); }
function lightning(on) { if (!on) return; scene.background = new THREE.Color(0xf2f4ff); hemi.intensity = 3.4; }
function heavyRain(t, cx, cz, n = 1400) { updRain(t, cx, cz); rainGeo.setDrawRange(0, n * 2); rain.material.opacity = .75; }
function dryPool(on) { POOLW.visible = !on; dryFloor.visible = on; crackList.forEach(c => c.visible = on); }

// 0: the worse you sing, the harder it rains
SHOTS[0] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .15) / .5));
  place(kid, 0, .3, -6.3, 0); sing(kid, t, .4);
  singNotes(new THREE.Vector3(0, 6.2, -6.3), t);
  cloud.visible = true; cloud.scale.setScalar(.3 + .7 * k); cloud.position.set(0, 12.5, -7);
  storm(t, k * .9);
  if (x > .35) heavyRain(t, 0, -4, Math.floor(1400 * clamp((x - .35) / .4)));
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = 66; camera.updateProjectionMatrix();
  cam(lerpV([0, 6.2, 8.6], [0, 6.6, 7.6], ease(x)), new THREE.Vector3(0, 6.6, -8));
};
// 1: Linda sings like an angel. Sunshine every time.
SHOTS[1] = (u, d, t) => {
  const x = u / d;
  place(linda, 0, .3, -6.3, 0); sing(linda, t * .7, 0); linda.setFace(Math.floor(t * 3) % 2 ? 'smile' : 'grin');
  singNotes(new THREE.Vector3(0, 6.2, -6.3), t, .9, .5);
  rainbow.visible = x > .25; rainbow.position.set(0, -1, -12.6); rainbow.scale.setScalar(clamp((x - .25) / .25) * .95 + .05);
  sparkle(new THREE.Vector3(0, 3, -6.3), t);
  setLights({ sunI: 3.2, hemiI: 1.8, sunCol: 0xfff0c0 });
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = 68; camera.updateProjectionMatrix();
  cam(lerpV([0, 6.2, 8.6], [0, 6.8, 8.4], ease(x)), new THREE.Vector3(0, 6.8, -8));
};
// 2: Kevin sings like a broken car alarm. Thunderstorm.
SHOTS[2] = (u, d, t) => {
  const x = u / d, k = ease(clamp(x / .4));
  place(kevin, 0, .3, -6.3, 0); sing(kevin, t * 1.6, 1);
  kevin.g.position.y = .3 + Math.abs(Math.sin(t * 9)) * .3;
  singNotes(new THREE.Vector3(0, 6.4, -6.3), t * 1.5, 1.1, 1.2);
  place(kid, -4.6, .3, -5.6, .45); earsCovered(kid);
  place(linda, 4.6, .3, -5.6, -.45); earsCovered(linda);
  cloud.visible = true; cloud.scale.setScalar(1.2); cloud.position.set(0, 13.5, -7);
  cloud2.visible = true; cloud2.scale.setScalar(1.1); cloud2.position.set(-9, 15, -9);
  storm(t, k); heavyRain(t, 0, -4);
  lightning((x > .5 && x < .56) || (x > .62 && x < .66));
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = 70; camera.updateProjectionMatrix();
  const sh = x > .5 && x < .7 ? Math.sin(t * 60) * .12 : 0;
  cam(lerpV([sh, 6.4, 8.6], [sh, 6.4, 7.8], ease(x)), new THREE.Vector3(0, 6.8, -8));
};
// 3: that's why Kevin isn't allowed at birthday parties
SHOTS[3] = (u, d, t) => {
  const o = 400, x = u / d;
  cake.visible = true; flames.forEach(f => f.visible = x < .35);
  place(kevin, o - 5, .3, 1.6, .3); sing(kevin, t * 1.6, .8);
  singNotes(new THREE.Vector3(o - 5, 6.4, 1.6), t * 1.5, 1, 1.2);
  place(kid, o + 3, .3, 1.2, -.5); kid.party.visible = true; kid.setFace('annoyed'); kid.head.rotation.x = -.1;
  place(linda, o - 9, .3, 0, .5); linda.party.visible = true; linda.setFace('annoyed');
  place(granny, o + 6.8, .3, -1, -.4); granny.party.visible = true; granny.setFace('shock');
  cloud.visible = true; cloud.scale.setScalar(.8); cloud.position.set(o - 2.5, 12.5, -1);
  heavyRain(t, o, 0, 1000);
  setLights({ sunI: 1.6, hemiI: 1.3 });
  aimSun(new THREE.Vector3(o, 0, 0), [10, 16, -30]);
  camera.fov = 62; camera.updateProjectionMatrix();
  cam(lerpV([o - .5, 8.5, 21], [o - .5, 8, 19], ease(x)), new THREE.Vector3(o - .5, 4.2, -1));
};
// 4: but this summer, it didn't rain for a whole month
SHOTS[4] = (u, d, t) => {
  const x = u / d;
  lawn(.35 + x * .4);
  setSky('sunset'); setLights({ sunI: 3.4, hemiI: 1.7, sunCol: 0xffc070, hemiSky: 0xffd9a0 });
  place(kid, -2.2, .3, -6.0, .2); kid.setFace('annoyed'); kid.armR.rotation.z = 2.2 + Math.sin(t * 14) * .4; kid.head.rotation.x = -.1;
  place(kevin, 1.6, .8, -4.6, -.3); kevin.g.rotation.order = 'YXZ'; kevin.g.rotation.x = -Math.PI / 2; kevin.setFace('sleep');
  dog.visible = true; dog.position.set(-6, .3, -6.4); dog.rotation.y = .5; dog.legs.forEach(l => l.rotation.x = 0); dog.tail.rotation.x = .4;
  aimSun(new THREE.Vector3(0, 0, -6), [-14, 30, 20]);
  camera.fov = 64; camera.updateProjectionMatrix();
  cam(lerpV([0, 7.5, 8.6], [0, 6.8, 8], ease(x)), new THREE.Vector3(0, 3.6, -7.5));
};
// 5: the lawns turned brown. the pool dried up.
SHOTS[5] = (u, d, t) => {
  const x = u / d, CUT = .48;
  setSky('sunset'); setLights({ sunI: 3.4, hemiI: 1.7, sunCol: 0xffc070, hemiSky: 0xffd9a0 });
  if (x < CUT) {
    const k = x / CUT; lawn(.75 + k * .25);
    aimSun(new THREE.Vector3(0, 0, 0), [-14, 40, 20]);
    camera.fov = 64; camera.updateProjectionMatrix();
    cam(lerpV([-6, 24, 8.6], [6, 24, 8.6], ease(k)), new THREE.Vector3(0, 0, -14));
  } else {
    const k = (x - CUT) / (1 - CUT), P = POOL; lawn(1); dryPool(true);
    fish.visible = true; fish.position.set(P.x - 1, 1.1 + Math.abs(Math.sin(t * 8)) * .9, P.z); fish.rotation.set(Math.PI / 2, 0, Math.sin(t * 8) * .5);
    sitAt(linda, P.x + 1, 1.6, P.z + 6.2, Math.PI, 1); linda.setFace('annoyed');
    aimSun(new THREE.Vector3(P.x, 0, P.z), [-14, 30, 20]);
    camera.fov = 62; camera.updateProjectionMatrix();
    cam(lerpV([P.x + 16, 10, P.z + 6], [P.x + 14, 9, P.z + 5], ease(k)), new THREE.Vector3(P.x - 1, 1.5, P.z));
  }
};
// 6: Kevin sang his worst song ever. One tiny drizzle.
SHOTS[6] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .45) / .2));
  lawn(1); setSky('sunset'); setLights({ sunI: 3.2, hemiI: 1.7, sunCol: 0xffc070, hemiSky: 0xffd9a0 });
  place(kevin, 0, .3, -6.3, 0);
  if (x < .55) { sing(kevin, t * 2, 1.2); kevin.g.position.y = .3 + Math.abs(Math.sin(t * 10)) * .4; singNotes(new THREE.Vector3(0, 6.4, -6.3), t * 1.6, 1.1, 1.3); }
  else { kevin.setFace('shock'); kevin.head.rotation.x = -.5; }
  cloud.visible = x > .45; cloud.scale.setScalar(.14 * k + .01); cloud.position.set(0, 9.2, -6.3);
  if (x > .55) drizzle(0, 9, -6.3, t, 1.2, 6);
  place(kid, -4.4, .3, -5.8, .45); place(linda, 4.4, .3, -5.8, -.45);
  if (x < .55) { earsCovered(kid); earsCovered(linda); } else { [kid, linda].forEach(c => { c.setFace('annoyed'); c.head.rotation.x = -.35; }); }
  aimSun(new THREE.Vector3(0, 0, -6), [-14, 30, 20]);
  camera.fov = 64; camera.updateProjectionMatrix();
  cam(lerpV([0, 6.5, 8.6], [0, 7.2, 6.4], ease(clamp((x - .5) / .4))), new THREE.Vector3(0, lerp(5.6, 7, ease(clamp((x - .5) / .4))), -7));
};
// 7: we needed someone even worse
SHOTS[7] = (u, d, t) => {
  const x = u / d;
  lawn(1); setSky('sunset'); setLights({ sunI: 3.2, hemiI: 1.7, sunCol: 0xffc070, hemiSky: 0xffd9a0 });
  place(kevin, -2.6, .3, -6.4, .45); kevin.setFace('annoyed'); kevin.armR.rotation.x = -2.4; kevin.armR.rotation.z = .5; kevin.head.rotation.z = .15;
  place(linda, 2.6, .3, -6.4, -.45); linda.setFace('annoyed'); linda.armL.rotation.x = -2.4; linda.armL.rotation.z = -.5; linda.head.rotation.z = -.15;
  place(kid, 0, .3, -5.4, 0); kid.setFace(x < .55 ? 'annoyed' : 'grin'); if (x > .55) { kid.armR.rotation.z = 2.8; kid.armR.rotation.x = -.2; }
  aimSun(new THREE.Vector3(0, 0, -6), [-14, 30, 20]);
  camera.fov = 58; camera.updateProjectionMatrix();
  cam(lerpV([0, 6, 5.6], [0, 5.8, 3.8], ease(x)), new THREE.Vector3(0, 4.6, -6));
};
// 8: so I asked Grandma
SHOTS[8] = (u, d, t) => {
  const o = 300, x = u / d;
  place(granny, o + 2.2, .3, -3.2, -.3); granny.setFace(x < .5 ? 'smile' : 'grin');
  place(kid, o - 2.2, .3, -1.6, .6); kid.setFace('grin'); kid.armR.rotation.z = 1.4 + Math.sin(t * 8) * .3; kid.armR.rotation.x = -.8;
  setLights({ sunI: 3.0, hemiI: 1.3, windowSky: 0xffc070 });
  aimSun(new THREE.Vector3(o, 0, 0), [10, 16, -30]);
  camera.fov = 58; camera.updateProjectionMatrix();
  cam(lerpV([o, 5.6, 9.5], [o, 5.4, 8], ease(x)), new THREE.Vector3(o, 3.8, -2.5));
};
// 9: she took a deep breath...
SHOTS[9] = (u, d, t) => {
  const x = u / d, k = ease(x);
  lawn(1); setSky('sunset', 'storm', k * .7); setLights({ sunI: lerp(3.2, 1.2, k), hemiI: lerp(1.7, 1.1, k), sunCol: 0xffc070, hemiSky: 0xffd9a0 });
  place(granny, 0, .3, -6.3, 0); granny.g.scale.set(1 + k * .28, 1 + k * .06, 1 + k * .45);
  granny.setFace('shock'); granny.head.rotation.x = -.35 * k; granny.armL.rotation.z = -1.2 * k; granny.armR.rotation.z = 1.2 * k;
  place(kevin, -4.8, .3 + (x > .6 ? Math.abs(Math.sin(t * 9)) * .3 : 0), -5.4, .5); place(linda, 4.8, .3, -5.4, -.5);
  [kevin, linda].forEach(c => { c.setFace('shock'); if (x > .55) earsCovered(c); });
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = 60; camera.updateProjectionMatrix();
  cam(lerpV([0, 4.8, 6.5], [0, 4.4, 3.4], k), new THREE.Vector3(0, 5.2, -6.3));
};
// 10: it rained for a week
SHOTS[10] = (u, d, t) => {
  const x = u / d;
  lawn(.4 - x * .4); storm(t, 1);
  place(granny, 0, .3, -6.3, 0); granny.g.scale.set(1.28, 1.06, 1.45); sing(granny, t * 2, 1.3);
  singNotes(new THREE.Vector3(0, 7, -6.3), t * 1.8, 1.3, 1.4);
  place(kid, -6.4, .3, -6.0, .4); earsCovered(kid); place(kevin, 6.4, .3, -6.0, -.4); earsCovered(kevin);
  cloud.visible = true; cloud.scale.setScalar(1.7); cloud.position.set(-2, 15, -8);
  cloud2.visible = true; cloud2.scale.setScalar(1.6); cloud2.position.set(10, 16.5, -10);
  heavyRain(t, 0, -3);
  lightning((x > .15 && x < .22) || (x > .55 && x < .6) || (x > .8 && x < .84));
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = 74; camera.updateProjectionMatrix();
  cam(lerpV([0, 6.5, 6.5], [0, 8, 7.5], ease(x)), new THREE.Vector3(0, 7.5, -8));
};
// 11: the pool filled up. then the street. then the whole town.
SHOTS[11] = (u, d, t) => {
  const x = u / d; storm(t, .85);
  if (x < .32) {
    const k = x / .32, P = POOL; POOLW.visible = false;
    poolRise.visible = true; const h = .2 + ease(k) * 1.8; poolRise.scale.set(1, h, 1); poolRise.position.y = .52 + h / 2;
    heavyRain(t, P.x, P.z);
    aimSun(new THREE.Vector3(P.x, 0, P.z), DAYSUN);
    camera.fov = 62; camera.updateProjectionMatrix();
    cam(new THREE.Vector3(P.x + 16, 9, P.z + 5), new THREE.Vector3(P.x - 1, 1.5, P.z));
  } else if (x < .62) {
    const k = (x - .32) / .3; setFlood(.1 + ease(k) * 1.6);
    heavyRain(t, 0, -2);
    place(kid, -2, .3, -6.3, .3); kid.setFace('shock'); kid.g.position.y = .3; kid.armL.rotation.z = -2.6; kid.armR.rotation.z = 2.6;
    place(kevin, 2.4, .3, -6.3, -.3); kevin.setFace('shock'); kevin.armL.rotation.z = -2.6; kevin.armR.rotation.z = 2.6;
    aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
    camera.fov = 66; camera.updateProjectionMatrix();
    cam(new THREE.Vector3(0, 7.5, 8.6), new THREE.Vector3(0, 3, -9));
  } else {
    const k = (x - .62) / .38; setFlood(1.7 + ease(k) * 2.5);
    heavyRain(t, 0, 0);
    aimSun(new THREE.Vector3(0, 0, 0), [-14, 40, 20]);
    camera.fov = 66; camera.updateProjectionMatrix();
    cam(lerpV([0, 26, 8.6], [0, 34, 8.6], ease(k)), new THREE.Vector3(0, 0, -16));
  }
};
// boat on the flooded street
function boatScene(t, bx) {
  const W = 3.6; setFlood(W);
  boat.visible = true; boat.position.set(bx, W - .4 + Math.sin(t * 2.2) * .12, -7); boat.rotation.z = Math.sin(t * 1.7) * .03;
  const by = boat.position.y + 1.4;
  sitAt(kid, bx + 3.4, by, -7, -.5, 1); kid.setFace('grin');
  const row = Math.sin(t * 4);
  kid.armL.rotation.x = kid.armR.rotation.x = -1.3 + row * .35;
  oarL.position.set(3.4, 1.8, 2.4); oarL.rotation.x = .5; oarL.rotation.y = row * .4;
  oarR.position.set(3.4, 1.8, -2.4); oarR.rotation.x = -.5; oarR.rotation.y = -row * .4;
  sitAt(kevin, bx + .2, by, -7, .25, 1); kevin.setFace('smile');
  sitAt(linda, bx - 3, by, -7, .5, 1); linda.setFace('smile');
  return by;
}
// 12: now we take a boat to school
SHOTS[12] = (u, d, t) => {
  const x = u / d, bx = lerp(-3, 3, x);
  setSky('day'); setLights({ sunI: 2.8, hemiI: 1.6 });
  boatScene(t, bx);
  place(granny, bx - 6.4, 0, -1, -Math.PI / 2); granny.g.visible = false;
  schoolSign.visible = true; schoolSign.position.set(10, 10, -12); schoolSign.rotation.y = -.2;
  aimSun(new THREE.Vector3(bx, 0, -1), DAYSUN);
  camera.fov = 64; camera.updateProjectionMatrix();
  camera.fov = 72; camera.updateProjectionMatrix();
  cam(new THREE.Vector3(bx + 2, 10, 8.4), new THREE.Vector3(bx + 2.5, 6, -8));
};
// 13: and Grandma isn't allowed to hum
SHOTS[13] = (u, d, t) => {
  const x = u / d, bx = 3.5;
  setSky('day'); setLights({ sunI: 2.8, hemiI: 1.6 });
  const by = boatScene(t, bx);
  sitAt(granny, bx - 3, by, -7, 0, 1); granny.setFace('annoyed'); tape.visible = true;
  linda.g.visible = false;
  granny.armL.rotation.z = -.3; granny.armR.rotation.z = .3; granny.head.rotation.z = Math.sin(t * 2) * .06;
  if (x > .5) { kid.setFace('smile'); }
  aimSun(new THREE.Vector3(bx, 0, -1), DAYSUN);
  camera.fov = 52; camera.updateProjectionMatrix();
  cam(lerpV([bx - 3, 7.4, 1.8], [bx - 3, 7.1, .4], ease(x)), new THREE.Vector3(bx - 3, 6.4, -7));
};
function drawOverlay(t) {
  const P = (i, f) => { const s = i === 0 ? 0 : L[i].start - .05; const e = i < L.length - 1 ? L[i + 1].start - .05 : TOTAL; return s + (e - s) * f; };
  const pop = a => 1 + .25 * Math.exp(-(t - a) * 12);
  if (t >= P(2, .5) && t < P(3, 0)) bigText('THUNDERSTORM!', H * .17, '#3b4a6b', 1, pop(P(2, .5)));
  if (t >= P(1, .45) && t < P(2, 0)) bigText('SUNSHINE', H * .17, '#ffb300', 1, pop(P(1, .45)));
  if (t >= P(4, .3) && t < P(5, .48)) bigText('NO RAIN: DAY 30', H * .17, '#e67e22', 1, pop(P(4, .3)));
  if (t >= P(6, .6) && t < P(7, 0)) bigText('DRIZZLE.', H * .17, '#7f8c8d', 1, pop(P(6, .6)));
  if (t >= P(10, 0) && t < P(11, 0)) bigText('7 DAYS OF RAIN', H * .17, '#2f8cff', 1, pop(P(10, 0)));
  if (t >= P(13, .3)) bigText('NO HUMMING', H * .17, '#ff3b30', 1, pop(P(13, .3)));
}
