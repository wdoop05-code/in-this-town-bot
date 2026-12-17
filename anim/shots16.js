const TITLE = null;
const SHOTS = [];
// ---------- veggies-make-you-strong story props ----------
function makeBroc(s = 1) {
  const g = new THREE.Group();
  g.add(at(box(.28 * s, .8 * s, .28 * s, mat(0x9ccc65)), 0, .4 * s, 0));
  [[0, 1.0, 0, .6], [-.3, .85, .1, .45], [.3, .85, -.1, .45], [.1, .9, .3, .42], [-.1, .9, -.3, .42]].forEach(([x, y, z, w]) => g.add(at(box(w * s, w * s, w * s, mat(0x2e7d32)), x * s, y * s, z * s)));
  return g;
}
// broccoli in right hands
const BROC = new Map();
[kid, extras[0], linda, granny].forEach(c => { const b = makeBroc(1); b.position.set(0, -1.95, .35); c.armR.add(b); BROC.set(c, b); });
// salad bowl for Linda (left hand)
const salad = new THREE.Group(); salad.add(at(box(1.3, .5, 1.3, mat(0xffffff)), 0, 0, 0));
for (let i = 0; i < 7; i++) salad.add(at(box(.38, .3, .38, mat([0x43a047, 0x7cb342, 0xe53935][i % 3])), (rnd(i + 70) - .5) * .8, .35, (rnd(i + 80) - .5) * .8));
salad.position.set(0, -2.0, .5); linda.armL.add(salad);
// plate of broccoli on the living-room table
const plate = new THREE.Group(); plate.add(box(1.8, .12, 1.8, mat(0xffffff)));
for (let i = 0; i < 4; i++) { const b = makeBroc(.6); b.position.set((rnd(i + 90) - .5) * 1, .06, (rnd(i + 95) - .5) * 1); plate.add(b); }
scene.add(plate);
const flyBroc = makeBroc(.7); scene.add(flyBroc);
// backpack
const backpack = new THREE.Group();
backpack.add(at(box(1.9, 2.3, 1.1, mat(0x2d6cdf)), 0, 1.15, 0)); backpack.add(at(box(1.4, 1, .3, mat(0x1e4fae)), 0, .8, .65));
backpack.add(at(box(.25, 1.6, .2, mat(0x1b3c80)), -.5, 1.4, -.65)); backpack.add(at(box(.25, 1.6, .2, mat(0x1b3c80)), .5, 1.4, -.65));
scene.add(backpack);
// bed Grandma carries
const bed = new THREE.Group();
bed.add(at(box(6.8, .9, 3.2, mat(0xffffff)), 0, .45, 0));
bed.add(at(box(6.4, .35, 3.0, mat(0xe8483e)), -.4, 1.05, 0));
bed.add(at(box(1.4, .45, 2.4, mat(0xfafafa)), 2.6, 1.15, 0));
bed.add(at(box(.4, 2.2, 3.3, mat(0x7a5232)), 3.5, 1.1, 0)); bed.add(at(box(.4, 1.4, 3.3, mat(0x7a5232)), -3.5, .7, 0));
scene.add(bed);
EXTRA_RESETS.push(() => {
  BROC.forEach(b => b.visible = false); salad.visible = false; plate.visible = false; flyBroc.visible = false;
  backpack.visible = false; bed.visible = false; fcar.visible = false;
  store.position.set(-98, 0, -17); store.rotation.set(0, 0, 0);
  [kid, kevin, linda, granny, ...extras].forEach(c => { if (c.skin.emissive) c.skin.emissive.setRGB(0, 0, 0); });
});
const roadCars = scene.children.filter(o => o.isGroup && o !== fcar && Math.abs(Math.abs(o.position.z) - 2.3) < .01 && o.position.y === 0);
EXTRA_RESETS.push(() => roadCars.forEach(c => c.visible = true));
const DAYSUN = [-8, 26, 24];
function day(focus) { setSky('day'); setLights({ sunI: 2.8, hemiI: 1.7 }); aimSun(focus, DAYSUN); }
function fov(f) { camera.fov = f; camera.updateProjectionMatrix(); }
function lift(c) { c.armL.rotation.z = -2.95; c.armR.rotation.z = 2.95; }
function flex(c, t) { const s = Math.sin(t * 12) * .15; c.armL.rotation.z = -1.6 - s; c.armR.rotation.z = 1.6 + s; c.armL.rotation.x = c.armR.rotation.x = -.6; }
function eat(c, t, x) { BROC.get(c).visible = true; c.armR.rotation.x = -2.1 + Math.abs(Math.sin(t * 14)) * .25; c.head.rotation.x = Math.sin(t * 16) * .08; }
function powerUp(c, k, pos, sz = .55) { if (k > 0 && k < 1) poof(pos, k, sz, 0xffe14d); }
function crossArms(c) { c.armL.rotation.x = c.armR.rotation.x = -1.3; c.armL.rotation.z = .75; c.armR.rotation.z = -.75; }
function run(c, t, sp = 16) { c.walk(t, sp, .9); c.g.position.y += Math.abs(Math.sin(t * sp)) * .3; }
// store: place its centre at (cx, cy) with flip angle th (store origin is bottom centre, centre is 4.45 up)
function storeAt(cx, cy, th) { store.rotation.set(0, 0, th); store.position.set(cx + 4.45 * Math.sin(th), cy - 4.45 * Math.cos(th), -17); }
const SX = -98;
const PX = 400, RX = 200;
function inRoom(focus) { setLights({ hemiI: 1.8 }); aimSun(focus, [-8, 26, 24]); }

// 0: In this town, eating vegetables makes you super strong.
SHOTS[0] = (u, d, t) => {
  const x = u / d, k = clamp((x - .45) / .35);
  day(new THREE.Vector3(0, 0, -6));
  place(kid, 0, .3, -6.4, 0);
  if (x < .45) { eat(kid, t, x); kid.setFace('smile'); }
  else { flex(kid, t); kid.setFace('grin'); kid.g.scale.setScalar(1 + .12 * ease(clamp(k * 2))); powerUp(kid, k, new THREE.Vector3(0, 3.2, -6)); }
  fov(56);
  cam(lerpV([0, 4.8, 7.6], [0, 4.6, 6.4], ease(x)), new THREE.Vector3(0, 3.6, -6.4));
};
// 1: One bite of broccoli, and you can lift a car.
SHOTS[1] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .32) / .25));
  day(new THREE.Vector3(0, 0, -6));
  const e = extras[0]; place(e, 0, .3, -7.4, 0);
  fcar.visible = true;
  if (x < .3) { eat(e, t, x); e.setFace('smile'); }
  else { e.armL.rotation.z = lerp(0, -2.95, k); e.armR.rotation.z = lerp(0, 2.95, k); e.setFace(k < 1 ? 'shock' : 'grin'); }
  powerUp(e, clamp((x - .28) / .3), new THREE.Vector3(0, 3.2, -7));
  fcar.position.set(lerp(4.6, 0, k), lerp(0, 5.4, k) + (k >= 1 ? Math.sin(t * 5) * .15 : 0), -7.4); fcar.rotation.set(0, 0, k >= 1 ? Math.sin(t * 3) * .04 : 0);
  fov(58);
  cam(lerpV([2.2, 4.4, 6.4], [1.6, 4.8, 6.8], ease(x)), new THREE.Vector3(lerp(1.6, 0, k), lerp(3.4, 4.4, k), -6.4));
};
// 2: Kevin carries his mom's car to school every day.
SHOTS[2] = (u, d, t) => {
  const x = u / d, kx = lerp(-5, 4, x);
  day(new THREE.Vector3(kx, 0, -6));
  place(kevin, kx, .3, -6.4, Math.PI / 2); kevin.walk(t, 8, .5); kevin.setFace('grin'); lift(kevin);
  kevin.legL.rotation.x *= 1; kevin.armL.rotation.x = kevin.armR.rotation.x = 0;
  fcar.visible = true; fcar.position.set(kx, 5.4 + Math.abs(Math.sin(t * 8)) * .2, -6.4); fcar.rotation.set(0, 0, 0);
  place(extras[1], kx - 5.5, .3, -7.6, Math.PI / 2 - .3); extras[1].setFace('shock');
  fov(60);
  cam(new THREE.Vector3(kx + 7.5, 5.4, 5.0), new THREE.Vector3(kx + .5, 4.6, -6.4));
};
// 3: Linda ate one salad and lifted the whole grocery store.
SHOTS[3] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .38) / .3));
  day(new THREE.Vector3(SX, 0, -12));
  place(linda, SX, .3, -11.9, 0);
  if (x < .36) { salad.visible = true; linda.armL.rotation.x = -1.1; eat(linda, t, x); linda.setFace('smile'); }
  else { linda.armL.rotation.z = lerp(0, -2.95, k); linda.armR.rotation.z = lerp(0, 2.95, k); linda.setFace(k < 1 ? 'shock' : 'grin'); }
  powerUp(linda, clamp((x - .34) / .3), new THREE.Vector3(SX, 3.2, -11.5));
  storeAt(SX, lerp(4.45, 10.6, k) + (k >= 1 ? Math.sin(t * 4) * .2 : 0), 0);
  [[extras[1], -6.2], [extras[2], 6.2]].forEach(([c, dx]) => { place(c, SX + dx, .3, -7.6, dx > 0 ? -.5 : .5); c.setFace(k > .3 ? 'shock' : 'smile'); });
  fov(lerp(54, 64, k));
  cam(lerpV([SX, 4.4, 1.5], [SX, 4.0, 8.4], ease(clamp((x - .3) / .5))), lerpV([SX, 3.8, -11.5], [SX, 7.6, -13], k));
};
// 4: She put it back upside down.
SHOTS[4] = (u, d, t) => {
  const x = u / d, f = ease(clamp(x / .4)), dr = clamp((x - .42) / .16);
  day(new THREE.Vector3(SX, 0, -12));
  const lx = lerp(SX, SX + 3.2, ease(clamp((x - .3) / .25)));
  place(linda, lx, .3, -11.9, 0);
  if (x < .42) { lift(linda); linda.setFace('grin'); }
  else { linda.setFace('grin'); linda.armL.rotation.x = linda.armR.rotation.x = -1.2; linda.armL.rotation.z = -Math.sin(t * 18) * .25 - .2; linda.armR.rotation.z = Math.sin(t * 18) * .25 + .2; }
  const cy = x < .42 ? 10.6 + Math.sin(f * Math.PI) * 2.5 : lerp(10.6, 4.45, dr * dr);
  storeAt(SX, cy, Math.PI * f);
  if (dr >= 1) poof(new THREE.Vector3(SX, .8, -11.8), clamp((x - .58) / .25), 1.2, 0xd9d2c0);
  [[extras[1], -6.2], [extras[2], 6.2]].forEach(([c, dx]) => { place(c, SX + dx, .3, -7.6, dx > 0 ? -.5 : .5); c.setFace('shock'); c.armL.rotation.z = -2.4; c.armR.rotation.z = 2.4; });
  fov(64);
  cam(new THREE.Vector3(SX + 1, 5.6, 8.4), new THREE.Vector3(SX + 1, 6.4, -13));
};
// 5: But I hate vegetables. I'm the weakest kid in town.
SHOTS[5] = (u, d, t) => {
  const x = u / d;
  inRoom(new THREE.Vector3(PX, 0, -1));
  plate.visible = true; plate.position.set(PX - 2.2, 1.5, -.8);
  place(kid, PX - 2.4, .3, -3.0, 0); kid.setFace(x < .5 ? 'annoyed' : 'shock');
  if (x < .5) { kid.head.rotation.y = Math.sin(t * 9) * .5; kid.armR.rotation.x = -1.3; kid.armL.rotation.x = -1.3; kid.armL.rotation.z = .3; kid.armR.rotation.z = -.3; }
  else { kid.armL.rotation.z = -.5; kid.armR.rotation.z = .5; kid.g.scale.set(1, lerp(1, .9, ease(clamp((x - .5) * 3))), 1); kid.head.rotation.x = .25; }
  fov(56);
  cam(lerpV([PX - 2.2, 5.4, 8.5], [PX - 2.2, 5.0, 6.5], ease(x)), new THREE.Vector3(PX - 2.3, 3.2, -2.2));
};
// 6: I can't even lift my backpack.
SHOTS[6] = (u, d, t) => {
  const x = u / d;
  inRoom(new THREE.Vector3(RX, 0, -3));
  backpack.visible = true; backpack.position.set(RX + 4.3, .3, -1.8); backpack.rotation.set(0, Math.PI / 2, 0);
  const fall = x > .62;
  place(kid, RX + 1.9 + (fall ? 0 : Math.sin(t * 40) * .06), .3, -1.8, Math.PI / 2); kid.setFace(fall ? 'shock' : 'annoyed');
  if (!fall) { kid.armL.rotation.x = kid.armR.rotation.x = -1.0; kid.g.rotation.z = 0; kid.head.rotation.x = .2; }
  else { kid.sit(); kid.g.position.y = .3 - 1.7 * ease(clamp((x - .62) * 6)); kid.g.position.x -= .6; kid.armL.rotation.z = -.6; kid.armR.rotation.z = .6; }
  fov(56);
  cam(lerpV([RX + 2.3, 4.8, 12.5], [RX + 2.3, 4.6, 11.5], ease(x)), new THREE.Vector3(RX + 2.4, 2.4, -1.8));
};
// 7: So every night, I sneak my broccoli to the dog.
function nightRoom() { setLights({ hemiI: 1.4, sunI: 1.6, windowSky: 0x1c2550 }); aimSun(new THREE.Vector3(PX, 0, -1), [-8, 26, 24]); }
SHOTS[7] = (u, d, t) => {
  const x = u / d, th = clamp((x - .45) / .3);
  nightRoom();
  plate.visible = true; plate.position.set(PX - 2.2, 1.5, -.8);
  place(kid, PX - 2.4, .3, -3.0, 0); kid.setFace('grin');
  kid.head.rotation.y = x < .4 ? Math.sin(t * 5) * .7 : 0;
  BROC.get(kid).visible = x < .45; kid.armR.rotation.x = x < .45 ? -1.2 : -1.6;
  dog.visible = true; dog.position.set(PX - .6, .3, 2.3); dog.rotation.y = Math.PI + .5; dog.tail.rotation.y = Math.sin(t * 16) * .6;
  if (x > .45) {
    flyBroc.visible = th < 1;
    const a = new THREE.Vector3(PX - .9, 4.0, -1.2), b = new THREE.Vector3(PX - 1.0, 2.0, 1.5);
    flyBroc.position.copy(a.clone().lerp(b, th)); flyBroc.position.y += Math.sin(th * Math.PI) * 1.5; flyBroc.rotation.z = th * 6;
    if (th >= 1) dog.position.y += Math.abs(Math.sin(t * 12)) * .3;
  }
  fov(56);
  cam(new THREE.Vector3(PX - 1.2, 7.0, 11), new THREE.Vector3(PX - 1.3, 2.4, -.6));
};
// 8: Big mistake.
SHOTS[8] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .15) / .45));
  nightRoom();
  dog.visible = true; dog.position.set(PX - .6, .3, 1.2); dog.rotation.y = 0;
  dog.scale.set(1 + 1.1 * k, 1 + .8 * k, 1 + .6 * k); dog.tail.rotation.y = Math.sin(t * 20) * .5;
  if (x > .6) dog.position.y += Math.abs(Math.sin(t * 9)) * .4;
  powerUp(dog, clamp((x - .1) / .5), new THREE.Vector3(PX - .6, 2.5, 1.6));
  place(kid, PX - 4.6, .3, -2.4, .4); kid.setFace('shock'); kid.armL.rotation.z = -2.6; kid.armR.rotation.z = 2.6;
  fov(56);
  cam(lerpV([PX - 1.2, 5.0, 14], [PX - 1.2, 5.2, 12.5], ease(x)), new THREE.Vector3(PX - 1.6, 3.0, 0));
};
// 9: Now the dog walks me. At a hundred miles an hour.
SHOTS[9] = (u, d, t) => {
  const x = u / d, dx = lerp(-8, 10, x);
  day(new THREE.Vector3(dx, 0, -6));
  dog.visible = true; dog.scale.set(2.1, 1.8, 1.6); dog.position.set(dx, .3 + Math.abs(Math.sin(t * 20)) * .4, -6.2); dog.rotation.y = Math.PI / 2;
  dog.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 24 + i * 1.6) * .9); dog.tail.rotation.y = Math.sin(t * 20) * .5;
  const kx = dx - 10.2;
  place(kid, kx, 2.4 + Math.sin(t * 9) * .4, -6.2, 0); kid.g.rotation.z = -Math.PI / 2 + Math.sin(t * 7) * .08;
  kid.armL.rotation.z = -3.0; kid.armR.rotation.z = 3.0; kid.legL.rotation.x = Math.sin(t * 22) * .6; kid.legR.rotation.x = -Math.sin(t * 22) * .6; kid.setFace('shock');
  leash.visible = true; leashGeo.setFromPoints([new THREE.Vector3(kx + 5.8, 2.4 + Math.sin(t * 9) * .4, -6.2), new THREE.Vector3(dx + 1.4, 3.6, -6.2)]);
  for (let i = 0; i < 4; i++) poof(new THREE.Vector3(dx - 2 - i * 2.2, .6, -6.2), ((t * 3 + i * .25) % 1), .45, 0xd9d2c0);
  fov(62);
  roadCars.forEach(c => c.visible = false);
  fov(66);
  cam(new THREE.Vector3(dx - 1.6, 5.0, 8.7), new THREE.Vector3(dx - 3.4, 2.8, -6.2));
};
// 10: Grandma found out.
SHOTS[10] = (u, d, t) => {
  const x = u / d;
  inRoom(new THREE.Vector3(PX, 0, -1));
  plate.visible = true; plate.position.set(PX - 2.2, 1.5, -.8);
  place(granny, PX + 2.4, .3, -.6, -.3); granny.setFace('annoyed'); crossArms(granny); granny.head.rotation.z = Math.sin(t * 5) * .06;
  place(kid, PX - 2.4, .3, -3.0, .3); kid.setFace('shock');
  dog.visible = true; dog.scale.set(2.1, 1.8, 1.6); dog.position.set(PX - 5.4, .3, 1.6); dog.rotation.y = .6; dog.tail.rotation.y = Math.sin(t * 16) * .5;
  fov(58);
  cam(lerpV([PX, 5.8, 13], [PX + .2, 5.4, 11.5], ease(x)), new THREE.Vector3(PX, 3.0, -1));
};
// 11: She didn't yell. She just ate the broccoli herself.
SHOTS[11] = (u, d, t) => {
  const x = u / d, k = clamp((x - .55) / .35);
  inRoom(new THREE.Vector3(PX, 0, -1));
  plate.visible = true; plate.position.set(PX - 2.2, 1.5, -.8);
  place(granny, PX + 2.4, .3, -.6, -.3);
  if (x < .3) { granny.setFace('annoyed'); crossArms(granny); }
  else if (x < .55) { eat(granny, t, x); granny.setFace('smile'); }
  else { flex(granny, t); granny.setFace('grin'); granny.g.scale.setScalar(1 + .15 * ease(clamp(k * 2))); powerUp(granny, k, new THREE.Vector3(PX + 2.4, 3.2, -.2)); }
  place(kid, PX - 2.4, .3, -3.0, .3); kid.setFace(x < .55 ? 'smile' : 'shock');
  fov(56);
  cam(lerpV([PX + .6, 5.2, 11.5], [PX + .8, 5.0, 10], ease(x)), new THREE.Vector3(PX + .6, 3.2, -1.2));
};
// 12: Now she carries me to school. Bed and all.
SHOTS[12] = (u, d, t) => {
  const x = u / d, gx = lerp(-5, 3, x);
  day(new THREE.Vector3(gx, 0, -6));
  place(granny, gx, .3, -6.4, Math.PI / 2); granny.walk(t, 8, .5); granny.setFace('grin'); lift(granny); granny.armL.rotation.x = granny.armR.rotation.x = 0;
  const by = 6.0 + Math.abs(Math.sin(t * 8)) * .2;
  bed.visible = true; bed.position.set(gx, by, -6.4); bed.rotation.set(0, 0, 0);
  kid.g.visible = true; kid.g.rotation.order = 'YXZ'; kid.g.rotation.set(-Math.PI / 2, -Math.PI / 2, 0); kid.g.position.set(gx - 2.0, by + 1.75, -6.4); kid.g.scale.setScalar(.85);
  kid.setFace('sleep'); showZzz(new THREE.Vector3(gx + 2.4, by + 3.4, -5.6), t, 1.1);
  place(kevin, gx - 7.5, .3, -8.2, Math.PI / 2 - .3); kevin.setFace('shock');
  fov(62);
  cam(new THREE.Vector3(gx + 9, 10.2, 3.5), new THREE.Vector3(gx - .3, 5.2, -6.4));
};
function fitText(txt, y, col, a, sc) { ctx.save(); ctx.font = '62px "Archivo Black"'; const w = ctx.measureText(txt).width + 60; ctx.restore(); bigText(txt, y, col, a, sc * Math.min(1, 660 / w)); }
function drawOverlay(t) {
  const P = (i, f) => { const s = i === 0 ? 0 : L[i].start - .05; const e = i < L.length - 1 ? L[i + 1].start - .05 : TOTAL; return s + (e - s) * f; };
  const pop = a => 1 + .25 * Math.exp(-(t - a) * 12);
  const T = (i, f, i2, f2, txt, col, y = .17) => { if (t >= P(i, f) && t < P(i2, f2)) fitText(txt, H * y, col, 1, pop(P(i, f))); };
  T(0, .45, 1, 0, 'VEGGIES = STRONG', '#2e7d32');
  T(1, .5, 2, 0, 'ONE BITE!', '#ff9f1c');
  T(2, .3, 3, 0, 'KEVIN\'S RIDE', '#e53935');
  T(3, .6, 4, 0, 'ONE SALAD', '#8e44ad');
  T(4, .5, 5, 0, 'UPSIDE DOWN', '#2f8cff');
  T(5, .5, 6, 0, 'WEAKEST KID', '#ff3b30');
  T(6, .3, 7, 0, 'TOO HEAVY', '#ff7a1a');
  T(7, .3, 8, 0, 'SHHH...', '#1f2a44');
  T(8, .2, 9, 0, 'BIG MISTAKE', '#ff3b30');
  T(9, .35, 10, 0, '100 MPH', '#ff9f1c');
  T(10, .1, 11, 0, 'BUSTED', '#ff3b30');
  T(11, .55, 12, 0, 'GRANDMA MODE', '#4fa3a5');
  T(12, .4, 12, 1.1, 'BED AND ALL', '#2e7d32');
}
