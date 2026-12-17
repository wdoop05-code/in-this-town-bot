const TITLE = null;
const SHOTS = [];
// ---------- late-makes-you-invisible story props ----------
const GHOSTS = [kid, kevin, linda, granny, mayor, ...extras];
const KEEP = new Set();
const kidCap = [];
kid.head.children.forEach(o => { if (o.isMesh && o.material.color && o.material.color.getHex() === 0x23a455) { KEEP.add(o); kidCap.push(o); } });
shades.traverse(o => { if (o.isMesh) KEEP.add(o); });
tophat.traverse(o => { if (o.isMesh) KEEP.add(o); });
GHOSTS.forEach(c => c.party.traverse(o => { if (o.isMesh) KEEP.add(o); }));
GHOSTS.forEach(c => {
  c.ghostMeshes = [];
  c.g.traverse(o => {
    if (!o.isMesh || KEEP.has(o)) return;
    if (o.material !== c.faceMat) { o.material = o.material.clone(); o.material.transparent = true; }
    o.userData.cast = o.castShadow; c.ghostMeshes.push(o);
  });
});
const GHOST_TINT = new THREE.Color(0x6fa8ff);
// p: 0 = normal, 1 = invisible (faint see-through so viewers can follow)
function ghost(c, p) {
  p = clamp(p); const a = lerp(1, .3, p);
  c.ghostMeshes.forEach(o => {
    o.material.opacity = a; o.material.depthWrite = a > .99; o.castShadow = o.userData.cast && a > .6;
    if (o.material.emissive && o.material !== c.faceMat) o.material.emissive.setRGB(GHOST_TINT.r * .55 * p, GHOST_TINT.g * .55 * p, GHOST_TINT.b * .55 * p);
  });
}
// cap prop (for when I take it off)
const capProp = new THREE.Group();
capProp.add(at(box(1.55, .45, 1.55, mat(0x23a455)), 0, .22, 0)); capProp.add(at(box(1.3, .14, .8, mat(0x23a455)), 0, .07, 1.05));
scene.add(capProp);
// stars for bonks
const stars = []; for (let i = 0; i < 6; i++) { const s = box(.35, .35, .35, new THREE.MeshBasicMaterial({ color: 0xfff27a }), false); scene.add(s); stars.push(s); }
function dizzy(base, t, r = 1.2) { stars.forEach((s, i) => { const a = t * 5 + i / 6 * Math.PI * 2; s.visible = true; s.position.set(base.x + Math.cos(a) * r, base.y + Math.sin(a * 2) * .2, base.z + Math.sin(a) * r * .6); s.rotation.set(t * 4, t * 3, 0); }); }
EXTRA_RESETS.push(() => {
  GHOSTS.forEach(c => ghost(c, 0));
  kidCap.forEach(o => o.visible = true); capProp.visible = false; stars.forEach(s => s.visible = false);
  cake.scale.setScalar(1.6); cake.position.y = 1.45;
});
const DAYSUN = [-8, 26, 24];
function day(focus) { setSky('day'); setLights({ sunI: 2.8, hemiI: 1.7 }); aimSun(focus, DAYSUN); }
function fov(f) { camera.fov = f; camera.updateProjectionMatrix(); }
function cheer(c, t, ph = 0) { c.armL.rotation.z = -2.5 - Math.sin(t * 10 + ph) * .3; c.armR.rotation.z = 2.5 + Math.sin(t * 10 + ph) * .3; }
function run(c, t) { c.walk(t, 16, .9); c.g.position.y += Math.abs(Math.sin(t * 16)) * .3; }
function crossArms(c) { c.armL.rotation.x = c.armR.rotation.x = -1.3; c.armL.rotation.z = .75; c.armR.rotation.z = -.75; }
function poolDay() { pool.visible = true; day(new THREE.Vector3(28, 0, -27)); }
const CROWD = () => [[kid, 22.4], [extras[0], 25.0], [kevin, 27.6], [linda, 30.2], [extras[1], 32.8]];
function placeCrowd() { CROWD().forEach(([c, x], i) => place(c, x, .3, -21.0 - (i % 2) * .5, Math.PI)); }

// 0: In this town, if you're late, you turn invisible.
SHOTS[0] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .5) / .25));
  day(new THREE.Vector3(0, 0, -6));
  place(kid, -1.8, .3, -5.8, .45); kid.setFace(x > .5 ? 'shock' : 'smile');
  const ex = lerp(9, 2.2, ease(clamp(x / .5)));
  place(extras[0], ex, .3, -6.6, -Math.PI / 2 + .3); if (x < .5) run(extras[0], t); extras[0].setFace(x < .5 ? 'shock' : 'grin');
  ghost(extras[0], k); if (x > .48) poof(new THREE.Vector3(2.2, 3, -6.2), clamp((x - .48) / .4), .7, 0xffffff);
  fov(60);
  cam(lerpV([.8, 4.6, 9.6], [.4, 4.4, 8.4], ease(x)), new THREE.Vector3(.4, 3.4, -6.4));
};
// 1: One second late, and poof. Only your hat stays.
SHOTS[1] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .3) / .2));
  day(new THREE.Vector3(0, 0, -6));
  place(extras[1], 0, .3, -6.3, 0); extras[1].party.visible = true;
  extras[1].setFace(x < .3 ? 'shock' : 'grin');
  ghost(extras[1], k); if (x > .28) poof(new THREE.Vector3(0, 3, -5.8), clamp((x - .28) / .35), 1.1, 0xffffff);
  if (x > .6) { extras[1].armL.rotation.z = -.9; extras[1].armR.rotation.z = .9; extras[1].g.position.y += Math.abs(Math.sin(t * 6)) * .25; }
  fov(54);
  cam(lerpV([0, 4.6, 5.2], [0, 5.2, 3.4], ease(x)), new THREE.Vector3(0, 4.6, -6.3));
};
// 2: Kevin's always late. We find him by his sunglasses.
SHOTS[2] = (u, d, t) => {
  const x = u / d, kx = lerp(-4, 2, x);
  day(new THREE.Vector3(kx, 0, -6));
  place(kevin, kx, .3, -5.6, Math.PI / 2 - .5).walk(t, 8); kevin.setFace('grin'); shades.visible = true; ghost(kevin, 1);
  place(kid, kx - 3.4, .3, -7.2, Math.PI / 2 - .2).walk(t + .4, 8); kid.setFace('smile'); kid.head.rotation.y = .5;
  fov(60);
  cam(new THREE.Vector3(kx - 1.4, 4.8, 5.6), new THREE.Vector3(kx - 1.5, 3.8, -6.4));
};
// 3: The dog walks into him every day.
SHOTS[3] = (u, d, t) => {
  const x = u / d, hitX = .45;
  day(new THREE.Vector3(0, 0, -6));
  place(kevin, 0, .3, -6.5, .2); kevin.setFace('grin'); shades.visible = true; ghost(kevin, 1);
  kevin.armR.rotation.z = 2.4 + Math.sin(t * 8) * .2;
  dog.visible = true; dog.rotation.y = Math.PI / 2;
  if (x < hitX) { dog.position.set(lerp(-7, -1.9, x / hitX), .3, -6.4); dog.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 14 + i * 1.6) * .6); }
  else { const b = clamp((x - hitX) / .15); dog.position.set(-1.9 - ease(b) * 1.6, .3 + Math.sin(b * Math.PI) * .8, -6.4); dog.rotation.z = .25 * b; dizzy(new THREE.Vector3(dog.position.x + .4, 3.2, -5.4), t, .9); }
  fov(52);
  cam(lerpV([-1.4, 4.4, 5.4], [-1.4, 4.2, 4.4], ease(x)), new THREE.Vector3(-1.2, 3.0, -6.4));
};
// 4: Then the Mayor was late to his own speech.
SHOTS[4] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .55) / .2));
  poolDay(); podium.visible = true; podium.position.set(28, 0, -33.0);
  const mx = lerp(35.5, 28, ease(clamp(x / .55)));
  place(mayor, mx, x < .55 ? .3 : 1.0, -34.2, x < .55 ? -Math.PI / 2 + .4 : 0); if (x < .55) run(mayor, t);
  mayor.setFace(x < .55 ? 'shock' : 'grin');
  ghost(mayor, k); if (x > .53) poof(new THREE.Vector3(28, 4.4, -33.8), clamp((x - .53) / .4), .7, 0xffffff);
  fov(56);
  cam(lerpV([30.4, 6.8, -21.0], [29.8, 6.4, -22.4], ease(x)), new THREE.Vector3(28.8, 4.6, -34));
};
// 5: The whole town got yelled at by a floating top hat.
SHOTS[5] = (u, d, t) => {
  const x = u / d;
  poolDay(); podium.visible = true; podium.position.set(28, 0, -33.0);
  place(mayor, 28, 1.0, -34.2, 0); ghost(mayor, 1); mayor.setFace('annoyed');
  mayor.armR.rotation.z = 2.3 + Math.sin(t * 9) * .4; mayor.armL.rotation.z = -2.3 - Math.sin(t * 9 + 1) * .4; mayor.head.rotation.x = Math.sin(t * 14) * .1;
  mayor.g.position.y += Math.abs(Math.sin(t * 7)) * .25;
  placeCrowd(); CROWD().forEach(([c], i) => { c.setFace('shock'); c.g.rotation.x = -.08; });
  fov(50);
  cam(lerpV([29.2, 6.0, -24.6], [28.6, 6.2, -26.0], ease(x)), new THREE.Vector3(28, 5.6, -34.2));
};
// 6: But Grandma loves being invisible.
SHOTS[6] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .25) / .2));
  setLights({ hemiI: 1.8 }); aimSun(new THREE.Vector3(300, 0, -3), [-8, 26, 24]);
  place(granny, 301, .3, -1.0, 0); granny.setFace('grin');
  ghost(granny, k); if (x > .23) poof(new THREE.Vector3(301, 3, -.5), clamp((x - .23) / .3), .8, 0xffffff);
  if (x > .4) { cheer(granny, t); granny.g.rotation.y = Math.sin(t * 4) * .6; granny.g.position.y += Math.abs(Math.sin(t * 8)) * .5; }
  fov(56);
  cam(lerpV([301, 6.8, 8.5], [301, 6.4, 7.2], ease(x)), new THREE.Vector3(301, 3.4, -1.0));
};
// living room party
const PX = 400;
function party(t, face = 'grin') {
  cake.visible = true;
  place(kid, PX - 6.2, .3, -.6, Math.PI / 2); place(kevin, PX - 4.4, .3, -3.6, 0); place(linda, PX + .2, .3, -.6, -Math.PI / 2);
  [kid, kevin, linda].forEach(c => { c.party.visible = true; c.setFace(face); });
}
// 7: She's late to every birthday party on purpose.
SHOTS[7] = (u, d, t) => {
  const x = u / d;
  setLights({ hemiI: 1.8 }); aimSun(new THREE.Vector3(PX, 0, -1), [-8, 26, 24]);
  party(t, 'smile');
  [kid, kevin, linda].forEach((c, i) => cheer(c, t, i));
  const gx = lerp(PX + 9, PX + 2.2, ease(clamp(x / .7)));
  place(granny, gx, .3, 1.6, -Math.PI / 2); granny.walk(t, 7, .5); granny.setFace('grin'); ghost(granny, 1);
  fov(60);
  cam(lerpV([PX - 1.4, 6.8, 16], [PX - 1.2, 6.4, 14.5], ease(x)), new THREE.Vector3(PX - 1.6, 2.8, -1.2));
};
// 8: And then the cake just... disappears.
SHOTS[8] = (u, d, t) => {
  const x = u / d;
  setLights({ hemiI: 1.8 }); aimSun(new THREE.Vector3(PX, 0, -1), [-8, 26, 24]);
  party(t, x < .45 ? 'smile' : 'shock'); kid.g.visible = false;
  place(kevin, PX - 4.0, .3, -2.6, .5); place(linda, PX + .8, .3, -2.6, -.5);
  place(granny, PX - 1.2, .3, -2.9, 0); ghost(granny, 1); granny.setFace('grin');
  granny.armL.rotation.x = -1.2 - Math.abs(Math.sin(t * 12)) * .8; granny.head.rotation.x = Math.sin(t * 16) * .12;
  const bites = Math.floor(clamp((x - .15) / .55) * 4) / 4;
  const s = 1.6 * (1 - bites); cake.scale.setScalar(Math.max(s, .001)); cake.visible = s > .02;
  if (x > .15 && x < .8) poof(new THREE.Vector3(PX - 1.6, 2.6, -.6), (x * 5) % 1, .25, 0xff7eb6);
  fov(52);
  cam(lerpV([PX - 1.6, 5.8, 10], [PX - 1.6, 5.2, 8.6], ease(x)), new THREE.Vector3(PX - 1.6, 2.8, -1.5));
};
// 9: Today, I was late for school. Poof! Free day!
SHOTS[9] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .42) / .18)), kx = lerp(-5, 1.5, ease(clamp(x / .42)));
  day(new THREE.Vector3(0, 0, -6));
  place(kid, kx, .3, -6.4, x < .42 ? Math.PI / 2 : .2); kid.setFace(x < .42 ? 'shock' : 'grin');
  if (x < .42) run(kid, t); else { cheer(kid, t); kid.g.position.y += Math.abs(Math.sin(t * 8)) * .5; }
  ghost(kid, k); if (x > .4) poof(new THREE.Vector3(1.5, 3, -6), clamp((x - .4) / .2), .7, 0xffffff);
  fov(56);
  cam(lerpV([-1.0, 4.6, 6.6], [.8, 4.6, 5.4], ease(x)), new THREE.Vector3(.4, 3.8, -6.4));
};
// 10: I could sneak anywhere.
const SX = -98;
SHOTS[10] = (u, d, t) => {
  const x = u / d, kx = lerp(SX - 4, SX + 5, x);
  day(new THREE.Vector3(SX, 0, -6));
  [[extras[0], -3.0], [extras[2], -.2], [extras[3], 2.6]].forEach(([c, dx]) => { place(c, SX + dx, .3, -9.4, 0); c.setFace('smile'); });
  extras[2].armR.rotation.x = -1.2;
  place(kid, kx, .3, -7.0, Math.PI / 2); kid.walk(t, 7, .5); kid.setFace('grin'); ghost(kid, 1);
  kid.g.position.y += Math.abs(Math.sin(t * 7)) * .15;
  fov(58);
  cam(lerpV([SX - 1, 5.2, 6.4], [SX + 1.4, 5.0, 5.6], ease(x)), new THREE.Vector3(SX + .4, 4.0, -9));
};
// 11: Except I forgot one thing. My cap.
SHOTS[11] = (u, d, t) => {
  const x = u / d;
  day(new THREE.Vector3(0, 0, -6));
  place(kid, 0, .3, -6.4, 0); ghost(kid, 1); kid.setFace(x > .55 ? 'shock' : 'grin');
  if (x > .55) { kid.armL.rotation.z = -2.6; kid.armR.rotation.z = 2.6; kid.armL.rotation.x = kid.armR.rotation.x = -.3; }
  fov(lerp(56, 40, ease(x)));
  cam(lerpV([0, 4.8, 3.0], [0, 6.0, 1.0], ease(x)), lerpV([0, 4.2, -6.4], [0, 5.6, -6.4], ease(x)));
};
// 12: Grandma knows that cap anywhere.
SHOTS[12] = (u, d, t) => {
  const x = u / d;
  day(new THREE.Vector3(0, 0, -6));
  place(kid, 1.4, .3, -6.4, -Math.PI / 2 + .3); ghost(kid, 1); kid.setFace('shock');
  place(granny, -3.2, .3, -6.6, Math.PI / 2 - .3); granny.setFace('annoyed');
  if (x > .3) { granny.armR.rotation.x = -1.55; granny.armR.rotation.z = -.15; granny.head.rotation.z = Math.sin(t * 6) * .05; }
  fov(56);
  cam(lerpV([-.8, 5.0, 4.4], [-.8, 4.8, 3.4], ease(x)), new THREE.Vector3(-.8, 4.0, -6.5));
};
// 13: Grounded. But I took the cap off. Good luck, Grandma.
const RX = 200;
SHOTS[13] = (u, d, t) => {
  const x = u / d;
  setLights({ hemiI: 1.8 }); aimSun(new THREE.Vector3(RX, 0, -3), [-8, 26, 24]);
  place(kid, RX - 8.5, 2.2, -.2, 0); kid.lieBack(); kid.setFace('grin'); ghost(kid, 1); kidCap.forEach(o => o.visible = false);
  kid.armL.rotation.z = -2.6; kid.armR.rotation.z = 2.6;
  capProp.visible = true; capProp.position.set(RX + 3.2, 3.62, -6.0); capProp.rotation.y = .5;
  place(granny, RX - 1.5, .3, -1.5, 0); granny.setFace(x > .5 ? 'shock' : 'annoyed');
  granny.head.rotation.y = Math.sin(t * 3) * .8; granny.g.rotation.y = Math.sin(t * 1.5) * .5;
  if (x < .45) { granny.armR.rotation.x = -1.5; granny.armR.rotation.z = Math.sin(t * 12) * .35; }
  else { granny.armL.rotation.z = -.9; granny.armR.rotation.z = .9; }
  fov(64);
  cam(lerpV([RX - 3.2, 8.2, 15.5], [RX - 3.2, 7.6, 14], ease(x)), new THREE.Vector3(RX - 3.4, 2.6, -3.2));
};
function fitText(txt, y, col, a, sc) { ctx.save(); ctx.font = '62px "Archivo Black"'; const w = ctx.measureText(txt).width + 60; ctx.restore(); bigText(txt, y, col, a, sc * Math.min(1, 660 / w)); }
function drawOverlay(t) {
  const P = (i, f) => { const s = i === 0 ? 0 : L[i].start - .05; const e = i < L.length - 1 ? L[i + 1].start - .05 : TOTAL; return s + (e - s) * f; };
  const pop = a => 1 + .25 * Math.exp(-(t - a) * 12);
  const T = (i, f, i2, f2, txt, col, y = .17) => { if (t >= P(i, f) && t < P(i2, f2)) fitText(txt, H * y, col, 1, pop(P(i, f))); };
  T(0, .45, 1, 0, 'LATE = INVISIBLE', '#2f8cff');
  T(1, .3, 2, 0, '1 SECOND LATE: POOF!', '#8e44ad');
  T(2, .35, 3, 0, 'KEVIN (PROBABLY)', '#e53935');
  T(3, .45, 4, 0, 'BONK!', '#ff9f1c');
  T(4, .55, 5, 0, 'MAYOR: LATE', '#1f2a44');
  T(5, .2, 6, 0, 'ORDER! ORDER!', '#c0392b');
  T(6, .4, 7, 0, 'GRANDMA: GONE', '#4fa3a5');
  T(7, .3, 8, 0, 'LATE ON PURPOSE', '#ff3d8b');
  T(8, .5, 9, 0, 'WHERE\'S THE CAKE?!', '#ff9f1c');
  T(9, .45, 10, 0, 'FREE DAY!', '#27ae60');
  T(10, .2, 11, 0, 'SNEAK MODE', '#2f8cff');
  T(11, .55, 12, 0, 'MY CAP!', '#23a455');
  T(12, .3, 13, 0, 'BUSTED', '#ff3b30');
  T(13, .05, 13, .4, 'GROUNDED!', '#ff3b30');
  if (t >= P(13, .4)) fitText('GOOD LUCK, GRANDMA', H * .17, '#23a455', 1, pop(P(13, .4)));
}
