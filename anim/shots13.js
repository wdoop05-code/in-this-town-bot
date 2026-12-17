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
