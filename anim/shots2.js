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
  cam(lerpV([1, 5, 8.5], [1, 3.5, 7.5], ease(u / d)), new THREE.Vector3(0, lerp(11, 9, ease(u / d)), -12));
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
  place(lindaSh, o + 7.2, 1.55, 3, -Math.PI / 2); lindaSh.lieBack(); lindaSh.setFace('sleepy');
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
  cam(lerpV([-7, 9, 8], [-4, 8, 6], ease(u / d)), new THREE.Vector3(0, 4, -8));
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
