const TITLE = null;
const SHOTS = [];
// ---------- bored-turns-you-to-stone story props ----------
const STONERS = [kid, kevin, linda, granny, mayor, ...extras];
const STONE_COL = new THREE.Color(0x8d8f93);
STONERS.forEach(c => {
  c.stoneMats = [];
  c.g.traverse(o => { if (o.isMesh && o.material !== c.faceMat && o.material.color) { o.material = o.material.clone(); c.stoneMats.push([o.material, o.material.color.clone()]); } });
});
EXTRA_RESETS.push(() => {
  STONERS.forEach(c => { c.stoneMats.forEach(([m, col]) => { m.color.copy(col); if (m.emissive) m.emissive.set(0x000000); }); c.faceMat.color.set(0xffffff); });
  board.visible = false; dog.legs.forEach(l => l.rotation.set(0, 0, 0)); dog.tail.rotation.set(-.6, 0, 0);
});
// p: 0 = normal, 1 = solid stone
function stone(c, p) {
  p = clamp(p);
  c.stoneMats.forEach(([m, col]) => m.color.copy(col).lerp(STONE_COL, p));
  c.faceMat.color.setRGB(1 - .38 * p, 1 - .38 * p, 1 - .36 * p);
}
function sighPose(c, k) { c.head.rotation.x = .35 * k; c.armL.rotation.z = .05; c.armR.rotation.z = -.05; c.g.position.y -= .15 * k; }
function stretchYawn(c) { c.armL.rotation.z = -2.7; c.armR.rotation.z = 2.7; c.head.rotation.x = -.3; c.setFace('sleepy'); }
function cheer(c, t, ph = 0) { c.setFace('grin'); c.armL.rotation.z = -2.5 - Math.sin(t * 10 + ph) * .3; c.armR.rotation.z = 2.5 + Math.sin(t * 10 + ph) * .3; c.g.position.y += Math.abs(Math.sin(t * 8 + ph)) * .5; }
function curl(c) { c.legL.rotation.x = c.legR.rotation.x = -1.9; c.armL.rotation.x = c.armR.rotation.x = -1.6; c.armL.rotation.z = -.3; c.armR.rotation.z = .3; }
// diving board at the east end of the pool
const board = at(new THREE.Group(), 38, 0, -27);
board.add(at(box(1.8, 2.6, 1.8, mat(0xdfe6ea)), 1.4, 1.3, 0));
board.add(at(box(5.6, .28, 1.4, mat(0x2f8cff)), -1.6, 2.74, 0));
for (const z of [-.55, .55]) board.add(at(box(.16, 3.2, .16, mat(0xb0b8c0)), 2.55, 1.6, z));
for (let i = 0; i < 4; i++) board.add(at(box(.14, .14, 1.2, mat(0xb0b8c0)), 2.55, .5 + i * .7, 0));
scene.add(board);
const BOARD_TOP = 2.9;

const DAYSUN = [-8, 26, 24];
function day(focus) { setSky('day'); setLights({ sunI: 2.8, hemiI: 1.7 }); aimSun(focus, DAYSUN); }
function fov(f) { camera.fov = f; camera.updateProjectionMatrix(); }
function poolDay() { pool.visible = true; board.visible = true; day(new THREE.Vector3(28, 0, -27)); }
// crowd at the pool: near side (z = -21.3) facing the Mayor across the water
const CROWD = () => [[kid, 22.4], [extras[0], 25.0], [kevin, 27.6], [linda, 30.2], [extras[1], 32.8]];
function placeCrowd() { CROWD().forEach(([c, x], i) => place(c, x, .3, -21.0 - (i % 2) * .5, Math.PI)); }
function mayorAtPodium() { podium.visible = true; podium.position.set(28, 0, -33.0); place(mayor, 28, 1.0, -34.2, 0); }

// 0: In this town, if you get bored, you turn to stone.
SHOTS[0] = (u, d, t) => {
  const x = u / d;
  day(new THREE.Vector3(0, 0, -6));
  place(extras[1], 2.2, .3, -7.0, -.35); stretchYawn(extras[1]); stone(extras[1], 1);
  place(kid, -1.6, .3, -5.8, .35); kid.setFace('grin');
  if (x > .35) { kid.armR.rotation.x = -1.3; kid.armR.rotation.z = -.9; }
  fov(56);
  cam(lerpV([-.4, 4.4, 8.0], [.2, 4.3, 6.8], ease(x)), new THREE.Vector3(.3, 3.6, -6.4));
};
// 1: One big sigh, and boom. You're a statue.
SHOTS[1] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .45) / .2));
  day(new THREE.Vector3(0, 0, -6));
  place(linda, 0, .3, -6.3, 0);
  if (x < .45) { linda.setFace('sleepy'); sighPose(linda, ease(clamp(x / .4))); }
  else { linda.setFace('sleepy'); sighPose(linda, 1); stone(linda, k); poof(new THREE.Vector3(0, 3, -5.6), clamp((x - .45) / .35), 1.1, 0xb8b8b8); }
  fov(54);
  cam(lerpV([0, 4.2, 4.6], [0, 4.1, 3.6], ease(x)), new THREE.Vector3(0, 3.7, -6.3));
};
// 2: Kevin turned to stone in line at the grocery store.
const SX = -98;
function storeLine(t, walk = true) {
  [[extras[0], -3.0], [extras[2], -.8], [extras[3], 1.4]].forEach(([c, dx], i) => { place(c, SX + dx, .3, -9.0 + .3 * (i % 2), -Math.PI / 2 - .3); c.setFace('annoyed'); });
}
SHOTS[2] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .35) / .35));
  day(new THREE.Vector3(SX, 0, -6));
  storeLine(t);
  place(kevin, SX + 3.8, .3, -8.8, .35); kevin.setFace(x < .2 ? 'annoyed' : 'sleepy');
  kevin.head.rotation.z = -.15 * k; kevin.head.rotation.x = .2 * k;
  stone(kevin, k);
  if (x > .35) poof(new THREE.Vector3(SX + 3.8, 3, -8.2), clamp((x - .55) / .35), .9, 0xb8b8b8);
  fov(60);
  cam(lerpV([SX + 1.6, 5.4, 7.0], [SX + 2.2, 4.8, 4.6], ease(x)), new THREE.Vector3(SX + 1.2, 4.2, -10));
};
// 3: The dog thinks he's a new tree.
SHOTS[3] = (u, d, t) => {
  const x = u / d;
  day(new THREE.Vector3(SX, 0, -4));
  storeLine(t);
  place(kevin, SX + 3.8, .3, -8.8, .35); kevin.setFace('sleepy'); kevin.head.rotation.z = -.15; kevin.head.rotation.x = .2; stone(kevin, 1);
  dog.visible = true; const dx = lerp(SX + 9, SX + 5.4, ease(clamp(x / .45)));
  dog.position.set(dx, .3, -8.4); dog.rotation.y = -Math.PI / 2;
  if (x < .45) dog.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 14 + i * 1.6) * .6);
  else { dog.rotation.z = Math.sin(t * 8) * .05; dog.tail.rotation.y = Math.sin(t * 20) * .7; }
  if (x > .7) { dog.rotation.y = -Math.PI / 2 - .3; dog.legs[0].rotation.z = 1.1; }
  fov(54);
  cam(lerpV([SX + 5.4, 4.0, 2.8], [SX + 5.0, 3.8, 1.6], ease(x)), new THREE.Vector3(SX + 4.6, 2.8, -8.6));
};
// 4: The only cure is something exciting.
SHOTS[4] = (u, d, t) => {
  const x = u / d, k = clamp((x - .45) / .4);
  day(new THREE.Vector3(SX, 0, -4));
  storeLine(t);
  place(kevin, SX + 3.8, .3, -8.8, .35);
  place(kid, SX + 7.4, .3, -8.0, -Math.PI / 2 + .35); kid.setFace('grin');
  if (x < .45) { kevin.setFace('sleepy'); kevin.head.rotation.z = -.15; kevin.head.rotation.x = .2; stone(kevin, 1); kid.armR.rotation.x = -1.4; kid.g.position.y += Math.abs(Math.sin(t * 8)) * .4; }
  else {
    stone(kevin, 1 - ease(k * 1.6)); kevin.setFace('shock'); kevin.armL.rotation.z = -.6; kevin.armR.rotation.z = .6;
    kid.armL.rotation.z = -2.6; kid.armR.rotation.z = 2.6;
    poof(new THREE.Vector3(SX + 4.8, 5.0, -8.0), k, .6, 0xff3d8b); poof(new THREE.Vector3(SX + 3.8, 6.4, -8.6), k, .6, 0xffd23f); poof(new THREE.Vector3(SX + 2.8, 5.0, -8.2), k, .6, 0x2fd06a);
    poof(new THREE.Vector3(SX + 3.8, 2.6, -8.2), clamp(k * 1.3), .9, 0xb8b8b8);
  }
  fov(60);
  cam(lerpV([SX + 5.6, 4.8, 4.8], [SX + 5.6, 4.6, 3.4], ease(x)), new THREE.Vector3(SX + 5.4, 3.6, -8.6));
};
// 5: So the Mayor gave a speech about taxes at the pool.
SHOTS[5] = (u, d, t) => {
  const x = u / d;
  poolDay();
  mayorAtPodium(); mayor.setFace('grin'); mayor.armR.rotation.z = 2.3 + Math.sin(t * 5) * .25; mayor.armL.rotation.z = -.5;
  placeCrowd(); CROWD().forEach(([c]) => c.setFace(x > .5 ? 'sleepy' : 'annoyed'));
  fov(74);
  cam(lerpV([45, 13, -27.6], [43.5, 12, -27.6], ease(x)), new THREE.Vector3(27, 2.4, -27.6));
};
// 6: Big mistake. The whole crowd turned to stone.
SHOTS[6] = (u, d, t) => {
  const x = u / d;
  poolDay(); mayorAtPodium(); mayor.setFace('grin'); mayor.armR.rotation.z = 2.3 + Math.sin(t * 5) * .25;
  placeCrowd();
  CROWD().forEach(([c, cx], i) => {
    const s = .22 + i * .12, k = ease(clamp((x - s) / .12));
    c.setFace('sleepy'); if (i % 2) stretchYawn(c); else sighPose(c, 1);
    stone(c, k); if (k > 0) poof(new THREE.Vector3(cx, 3, -21.6), clamp((x - s) / .3), .8, 0xb8b8b8);
  });
  fov(58);
  cam(lerpV([27.0, 7.4, -33.6], [27.0, 6.6, -32.0], ease(x)), new THREE.Vector3(27.0, 3.4, -21));
  mayor.g.visible = false; podium.visible = false;
};
// 7: Even the Mayor bored himself solid.
SHOTS[7] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .4) / .25));
  poolDay(); mayorAtPodium();
  if (x < .4) { mayor.setFace('grin'); mayor.armR.rotation.z = 2.3 + Math.sin(t * 5) * .25; }
  else { stretchYawn(mayor); mayor.armL.rotation.z = -1.2; mayor.armR.rotation.z = 0; mayor.armR.rotation.x = -2.6; stone(mayor, k); poof(new THREE.Vector3(28, 5, -33.4), clamp((x - .4) / .4), 1, 0xb8b8b8); }
  fov(52);
  cam(lerpV([28.4, 6.2, -24.5], [28.2, 6.0, -26.0], ease(x)), new THREE.Vector3(28, 4.6, -34));
};
// 8: Then Grandma climbed the diving board.
SHOTS[8] = (u, d, t) => {
  const x = u / d;
  poolDay(); mayorAtPodium(); stretchYawn(mayor); mayor.armL.rotation.z = -1.2; mayor.armR.rotation.z = 0; mayor.armR.rotation.x = -2.6; stone(mayor, 1);
  const bx = 38;
  if (x < .4) { const k = ease(x / .4); place(granny, bx + 3.2, .3 + k * BOARD_TOP, -27, -Math.PI / 2); granny.walk(t, 7, .5); granny.setFace('grin'); }
  else { const k = ease(clamp((x - .4) / .4)); place(granny, lerp(bx + 1.8, bx - 3.6, k), BOARD_TOP, -27, -Math.PI / 2); if (k < 1) granny.walk(t, 9, .5); granny.setFace('grin');
    if (k >= 1) { granny.g.position.y += Math.abs(Math.sin(t * 7)) * .7; granny.armL.rotation.z = -2.6; granny.armR.rotation.z = 2.6; } }
  fov(60);
  cam(lerpV([24, 6.0, -26.0], [25, 6.4, -26.2], ease(x)), new THREE.Vector3(37.5, 5.2, -27));
};
// 9: And did the biggest cannonball in history.
SHOTS[9] = (u, d, t) => {
  const x = u / d, j = clamp(x / .55), hit = clamp((x - .55) / .45);
  poolDay(); mayorAtPodium(); stretchYawn(mayor); mayor.armL.rotation.z = -1.2; mayor.armR.rotation.z = 0; mayor.armR.rotation.x = -2.6; stone(mayor, 1);
  placeCrowd(); CROWD().forEach(([c], i) => { c.setFace('sleepy'); if (i % 2) stretchYawn(c); else sighPose(c, 1); stone(c, 1); });
  if (x < .55) {
    const gx = lerp(34.4, 28, j), gy = BOARD_TOP + Math.sin(j * Math.PI) * 9 - j * 2.6;
    place(granny, gx, gy, -27, -Math.PI / 2); granny.setFace('grin'); curl(granny); granny.g.rotation.order = 'YXZ'; granny.g.rotation.x = -j * Math.PI * 1.2;
  }
  else {
    for (let r = 0; r < 4; r++) poof(new THREE.Vector3(28, 1 + r * 2.8 * Math.min(1, hit * 2.5), -27), clamp(hit * 1.1 - r * .05), 2.2 - r * .3, [0x7fd0ff, 0xbfe9ff, 0x4fb4f0, 0xffffff][r]);
  }
  fov(66);
  cam(lerpV([12, 7.5, -27.5], [13, 8, -27.5], ease(x)), new THREE.Vector3(30, 5, -27));
};
// 10: It was so exciting, the whole town cracked free.
SHOTS[10] = (u, d, t) => {
  const x = u / d;
  poolDay(); mayorAtPodium();
  placeCrowd();
  CROWD().forEach(([c, cx], i) => {
    if (c === kid) { c.setFace('sleepy'); sighPose(c, 1); stone(c, 1); return; }
    const s = .15 + i * .07, k = ease(clamp((x - s) / .15));
    if (k < .5) { c.setFace('sleepy'); if (i % 2) stretchYawn(c); else sighPose(c, 1); }
    else cheer(c, t, i);
    stone(c, 1 - k); poof(new THREE.Vector3(cx, 3, -21.6), clamp((x - s) / .3), .9, 0xb8b8b8);
  });
  // splash rain falling on the crowd
  for (let i = 0; i < 3; i++) { const ph = (x * 2.2 + i / 3) % 1; poof(new THREE.Vector3(24 + i * 4, 9 - ph * 8, -22.5), ph * .6, .35, 0x7fd0ff); }
  fov(60);
  cam(lerpV([27.0, 6.6, -32.0], [27.0, 7.0, -33.0], ease(x)), new THREE.Vector3(27.0, 3.6, -21));
  mayor.g.visible = false; podium.visible = false;
};
// 11: Well, almost the whole town.
SHOTS[11] = (u, d, t) => {
  const x = u / d;
  poolDay(); mayorAtPodium();
  placeCrowd();
  CROWD().forEach(([c], i) => { if (c === kid) { c.setFace('sleepy'); sighPose(c, 1); stone(c, 1); } else cheer(c, t, i); });
  fov(lerp(60, 50, ease(x)));
  cam(lerpV([27.0, 7.0, -33.0], [22.8, 5.0, -30.0], ease(x)), lerpV([27.0, 3.6, -21], [22.4, 3.4, -21], ease(x)));
  mayor.g.visible = false; podium.visible = false;
};
// 12: I was still stone. I've seen her cannonball a hundred times.
SHOTS[12] = (u, d, t) => {
  const x = u / d;
  poolDay();
  place(kid, 22.4, .3, -21.0, Math.PI); kid.setFace('sleepy'); sighPose(kid, 1); stone(kid, 1);
  place(kevin, 25.0, .3, -21.5, Math.PI - .4); kevin.setFace('shock');
  const k = ease(clamp(x / .4)); place(granny, lerp(17, 19.6, k), .3, -21.6, Math.PI / 2 + .5); granny.setFace('grin'); if (k < 1) granny.walk(t, 8, .5);
  granny.armR.rotation.z = k >= 1 ? 2.6 + Math.sin(t * 9) * .3 : 0;
  for (let i = 0; i < 2; i++) { const ph = (x * 3 + i / 2) % 1; poof(new THREE.Vector3(granny.g.position.x + (i - .5), 5 - ph * 4.5, -23.2), ph * .7, .22, 0x7fd0ff); }
  fov(52);
  cam(lerpV([21.4, 5.0, -32.0], [21.2, 4.8, -31.0], ease(x)), new THREE.Vector3(21.2, 3.4, -21.3));
};
// 13: So she grounded me for being bored. Joke's on her. I'm a rock.
SHOTS[13] = (u, d, t) => {
  const x = u / d;
  poolDay();
  place(kid, 22.4, .3, -21.0, Math.PI); stone(kid, 1); sighPose(kid, 1);
  kid.setFace(x > .55 ? 'grin' : 'sleepy');
  place(granny, 19.6, .3, -21.6, Math.PI / 2 + .5); granny.setFace('annoyed');
  granny.armR.rotation.x = -1.6; granny.armR.rotation.z = Math.sin(t * 12) * .35; granny.armL.rotation.z = .8;
  fov(50);
  cam(lerpV([21.2, 4.8, -31.0], [21.1, 4.4, -29.4], ease(x)), new THREE.Vector3(21.1, 3.4, -21.3));
};
function fitText(txt, y, col, a, sc) { ctx.save(); ctx.font = '62px "Archivo Black"'; const w = ctx.measureText(txt).width + 60; ctx.restore(); bigText(txt, y, col, a, sc * Math.min(1, 660 / w)); }
function drawOverlay(t) {
  const P = (i, f) => { const s = i === 0 ? 0 : L[i].start - .05; const e = i < L.length - 1 ? L[i + 1].start - .05 : TOTAL; return s + (e - s) * f; };
  const pop = a => 1 + .25 * Math.exp(-(t - a) * 12);
  const T = (i, f, i2, f2, txt, col, y = .17) => { if (t >= P(i, f) && t < P(i2, f2)) fitText(txt, H * y, col, 1, pop(P(i, f))); };
  T(0, .4, 1, 0, 'BORED = STONE', '#7f8c8d');
  T(1, .45, 2, 0, '*SIGH* ... POOF!', '#8e44ad');
  T(2, .2, 3, 0, 'LINE: 3 HOURS', '#ff9f1c');
  T(3, .35, 4, 0, 'NEW TREE?', '#27ae60');
  T(4, .45, 5, 0, 'CURE: EXCITEMENT!', '#ff3d8b');
  T(5, .45, 6, 0, 'TAXES: PAGE 1 OF 400', '#2f8cff');
  T(6, .5, 7, 0, 'STONE CROWD', '#7f8c8d');
  T(7, .45, 8, 0, 'MAYOR: ALSO STONE', '#1f2a44');
  T(8, .3, 9, 0, 'GRANDMA?!', '#4fa3a5');
  T(9, .25, 10, 0, 'CANNONBALL!', '#ff3b30');
  T(10, .25, 11, 0, '*CRACK!*', '#ff9f1c');
  T(11, .4, 12, 0, 'ALMOST...', '#7f8c8d');
  T(12, .45, 13, 0, 'SEEN IT 100 TIMES', '#2f8cff');
  T(13, .1, 13, .62, 'GROUNDED!', '#ff3b30');
  if (t >= P(13, .62)) fitText("I'M A ROCK", H * .84, '#7f8c8d', 1, pop(P(13, .62)));
}
