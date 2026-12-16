const TITLE = null;
const SHOTS = [];
// ---------- yawn story props ----------
function yawnFace(big) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.strokeStyle = '#1c1c1c'; g.lineWidth = 14; g.lineCap = 'round';
  // squeezed-shut eyes
  g.beginPath(); g.moveTo(64, 100); g.lineTo(108, 112); g.moveTo(192, 100); g.lineTo(148, 112); g.stroke();
  g.fillStyle = '#1c1c1c'; g.beginPath(); g.ellipse(128, big ? 182 : 176, big ? 40 : 20, big ? 56 : 26, 0, 0, 7); g.fill();
  g.fillStyle = '#ff6f8a'; g.beginPath(); g.ellipse(128, big ? 218 : 192, big ? 24 : 11, big ? 14 : 7, 0, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
FACES.yawn = yawnFace(true); FACES.yawnS = yawnFace(false);
function textTex(lines, w, h, bg, fg, border, sizes) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.strokeStyle = border; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((s, i) => { g.fillStyle = i === 0 && border ? border : fg; g.font = sizes[i] + 'px "Archivo Black"'; g.fillText(s, w / 2, h * (i + .5) / lines.length + 4); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// grandma's sunglasses
const gShades = new THREE.Group();
gShades.add(at(box(.6, .4, .08, mat(0x111111)), -.35, .8, .78)); gShades.add(at(box(.6, .4, .08, mat(0x111111)), .35, .8, .78)); gShades.add(at(box(1.45, .1, .08, mat(0x111111)), 0, .95, .78));
granny.head.add(gShades);
// two more townspeople
const ex5 = makeChar({ shirt: 0x16a085, pants: 0x2c3e50, hair: 0x6b3e1f });
const ex6 = makeChar({ shirt: 0xf39c12, pants: 0x34495e, longHair: 0x3b2416 });
ALLCH.push(ex5, ex6);
// law sign
const lawSign = new THREE.Group();
lawSign.add(at(new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.9), new THREE.MeshLambertMaterial({ map: textTex(['NEW LAW', 'NO YAWNING', 'IN PUBLIC'], 512, 384, '#fff8e1', '#1b1b1b', '#c0392b', [64, 52, 52]) })), 0, 0, .06));
lawSign.add(at(box(5.4, 4.1, .1, mat(0x7a5232)), 0, 0, 0)); lawSign.add(at(box(.3, 3, .3, mat(0x7a5232)), 0, -3, -.1));
scene.add(lawSign);
// bus stop
const busStop = new THREE.Group();
busStop.add(at(box(.25, 7, .25, mat(0x555a66)), 0, 3.5, 0));
busStop.add(at(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshLambertMaterial({ map: textTex(['BUS', 'STOP'], 256, 170, '#2d6cdf', '#ffffff', null, [64, 52]) })), 0, 6.3, .15));
busStop.add(at(box(2.5, 1.7, .2, mat(0xffffff)), 0, 6.3, 0));
busStop.add(at(box(4, .3, 1.2, mat(0x7a5232)), 2.6, 1.6, -.6)); busStop.add(at(box(.3, 1.5, .3, mat(0x555a66)), 1, .8, -.6)); busStop.add(at(box(.3, 1.5, .3, mat(0x555a66)), 4.2, .8, -.6));
scene.add(busStop);
// pool floaties
const floaties = [0xff7043, 0xffd54f, 0xf06292, 0x4dd0e1].map(c => { const m = new THREE.Mesh(new THREE.TorusGeometry(1.35, .45, 10, 20), mat(c)); m.rotation.x = Math.PI / 2; scene.add(m); return m; });
// extra Zzz sprites
const zPool = []; for (let i = 0; i < 45; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zzzTex, transparent: true, depthTest: false })); s.renderOrder = 10; scene.add(s); zPool.push(s); }
let zIdx = 0;
function zz(base, t, size = 1) {
  for (let i = 0; i < 3 && zIdx < zPool.length; i++) {
    const s = zPool[zIdx++]; const ph = ((t * .7 + i / 3) % 1);
    s.visible = true; s.position.set(base.x + ph * 1.6 * size, base.y + ph * 2.6 * size, base.z + ph * .4);
    const sz = (.6 + ph * .9) * size; s.scale.set(sz, sz, 1); s.material.opacity = Math.sin(ph * Math.PI);
  }
}
// fireworks
const FW = [];
for (let b = 0; b < 7; b++) {
  const n = 70, pos = new Float32Array(n * 3); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color: [0xff4d6d, 0xffd23f, 0x4dd8ff, 0x7dff6a, 0xff8cf5, 0xffffff, 0xff9f1c][b], size: 1.1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const p = new THREE.Points(geo, m); p.visible = false; scene.add(p);
  const dirs = []; for (let i = 0; i < n; i++) { const th = rnd(i + b * 100) * Math.PI * 2, ph = Math.acos(2 * rnd(i * 3 + b * 50 + 7) - 1); dirs.push([Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)]); }
  FW.push({ p, pos, dirs, geo });
}
function fireworks(t, cx, cy, cz, spread = 30, scale = 1) {
  FW.forEach((f, b) => {
    const per = 1.9 + rnd(b + 3) * .6; const k = ((t + b * .53) % per) / per;
    const cyc = Math.floor((t + b * .53) / per);
    const c = [cx + (rnd(b * 7 + cyc) - .5) * spread, cy + rnd(b * 5 + cyc * 3) * 12 * scale, cz + (rnd(b + cyc * 9) - .5) * 8];
    const r = (1 - Math.pow(1 - k, 3)) * 9 * scale;
    f.dirs.forEach((d, i) => f.pos.set([c[0] + d[0] * r, c[1] + d[1] * r - k * k * 4 * scale, c[2] + d[2] * r], i * 3));
    f.geo.attributes.position.needsUpdate = true; f.p.visible = true; f.p.material.opacity = 1 - k * k; f.p.material.size = 1.1 * scale;
  });
}
EXTRA_RESETS.push(() => {
  gShades.visible = false; lawSign.visible = false; busStop.visible = false; floaties.forEach(f => f.visible = false);
  zPool.forEach(z => z.visible = false); zIdx = 0; FW.forEach(f => f.p.visible = false);
  dog2.rotation.set(0, 0, 0); dog2.scale.setScalar(1); money.scale.setScalar(1);
});
function yawnPose(c, k) {
  c.setFace(k > .6 ? 'yawn' : k > .15 ? 'yawnS' : 'smile');
  c.head.rotation.x = -.35 * k; c.armL.rotation.z = -2.7 * k; c.armR.rotation.z = 2.7 * k;
}
const yawnK = (u, d, a = .05, b = .25, c = .75, e = .95) => { const x = u / d; return x < a ? 0 : x < b ? ease((x - a) / (b - a)) : x < c ? 1 : x < e ? 1 - ease((x - c) / (e - c)) : 0; };
function slump(c, t, i = 0) { c.setFace('sleep'); c.head.rotation.x = .5; c.head.rotation.z = Math.sin(t * 1.5 + i) * .15; c.armL.rotation.z = -.1; c.armR.rotation.z = .1; }
function lie(c, x, z, yaw, y = .8) { place(c, x, y, z, 0); c.g.rotation.order = 'YXZ'; c.g.rotation.x = -Math.PI / 2; c.g.rotation.y = yaw; c.setFace('sleep'); }
const night = () => { nightLights({ lamps: true }); };

// 0: if you see someone yawn, you fall asleep
SHOTS[0] = (u, d, t) => {
  const k = yawnK(u, d, .05, .25, .6, .8);
  place(linda, -1.4, .3, -6.5, .5); yawnPose(linda, k);
  const f = ease(clamp((u / d - .5) / .2));
  sitAt(kevin, 1.8, lerp(2.3, 1.0, f), -6.5, -.5); if (f < .01) { kevin.legL.rotation.x = kevin.legR.rotation.x = 0; }
  kevin.setFace(u / d > .3 ? 'shock' : 'smile'); if (f > .02) slump(kevin, t);
  if (f > .9) zz(new THREE.Vector3(2.2, 5, -6.5), t, .8);
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  camera.fov = 56; camera.updateProjectionMatrix();
  cam(lerpV([0, 8, 8.6], [.3, 7.5, 7.8], ease(u / d)), new THREE.Vector3(.3, 2.2, -8));
};
// 1: Kevin yawned at the bus stop. Six people, out cold.
SHOTS[1] = (u, d, t) => {
  busStop.visible = true; busStop.position.set(-3, .3, -7.8); fcar.position.set(60, 0, 2.3);
  const k = yawnK(u, d, .02, .15, .4, .55);
  place(kevin, -1.2, .3, -6.3, .6); yawnPose(kevin, k);
  const q = [extras[0], extras[1], linda, extras[2], extras[3], ex5];
  q.forEach((c, i) => {
    const x = 1.2 + i * 1.45; place(c, x, .3, -6.6, -.35);
    const f = ease(clamp((u / d - .42 - i * .06) / .14));
    if (i === q.length - 1) { if (f > 0) { sitAt(c, x, lerp(2.3, 1.0, f), -6.6, -.35); slump(c, t, i); } } else c.g.rotation.z = -f * 1.0;
    c.setFace(f > .05 ? 'sleep' : u / d > .3 ? 'shock' : 'smile');
    if (f > .9 && i % 2 === 0) zz(new THREE.Vector3(x + 2.5, 4.5, -6.6), t + i * .3, .7);
  });
  aimSun(new THREE.Vector3(3, 0, -6), [-8, 26, 24]);
  camera.fov = 74; camera.updateProjectionMatrix();
  cam(lerpV([3, 8.5, 8.8], [3, 8, 8.2], ease(u / d)), new THREE.Vector3(3, 3, -6.6));
};
// 2: Linda yawned at the pool. Floaties.
SHOTS[2] = (u, d, t) => {
  const P = POOL; const k = yawnK(u, d, .02, .18, .5, .65);
  place(linda, P.x - 4, -2.3, P.z, Math.PI / 2); yawnPose(linda, k);
  floaties[0].visible = true; floaties[0].position.set(P.x - 4, .85, P.z);
  const f = ease(clamp((u / d - .35) / .25));
  [[extras[0], 1.5, -2.2], [ex6, 3.5, 1.2], [extras[2], -.5, 1.9]].forEach(([c, dx, dz], i) => {
    const x = P.x + dx, z = P.z + dz;
    place(c, x, lerp(-2.3, .95, f), z, Math.PI / 2); c.g.rotation.order = 'YXZ'; c.g.rotation.x = -f * Math.PI / 2; c.g.rotation.y = Math.PI / 2 + i * .7;
    c.g.position.y += Math.sin(t * 2 + i) * .08;
    c.setFace(f > .05 ? 'sleep' : 'smile');
    const fl = floaties[i + 1]; fl.visible = true; fl.position.set(x, .8 + Math.sin(t * 2 + i) * .08, z);
    if (f > .9) zz(new THREE.Vector3(x, 2.2, z), t + i * .4, .6);
  });
  aimSun(new THREE.Vector3(P.x, 0, P.z), [-8, 26, 24]);
  camera.fov = 58; camera.updateProjectionMatrix();
  cam(lerpV([P.x + 13, 10, P.z + 1], [P.x + 12, 9.5, P.z + .5], ease(u / d)), new THREE.Vector3(P.x - .5, 1.5, P.z));
};
// 3: the Mayor made a law
SHOTS[3] = (u, d, t) => {
  podium.visible = true; podium.position.set(0, 0, -7);
  place(mayor, 0, .3, -9.2, 0); mayor.setFace('annoyed'); mayor.armR.rotation.z = 2.4 + Math.sin(t * 8) * .2;
  lawSign.visible = true; const k = ease(clamp((u / d - .15) / .3)); lawSign.position.set(3.6, lerp(-2, 4.6, k), -7.6); lawSign.rotation.z = Math.sin(t * 3) * .03;
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  cam(lerpV([1.8, 6, 8.5], [1.8, 5.6, 7.5], ease(u / d)), new THREE.Vector3(1.8, 4.4, -8));
};
// 4: Grandma wears sunglasses everywhere
SHOTS[4] = (u, d, t) => {
  const x = -3 + u * 1.6;
  place(granny, x, .3, -6.3, Math.PI / 2 - .5).walk(t, 7, .45); granny.setFace('grin'); gShades.visible = true;
  aimSun(new THREE.Vector3(x, 0, -6), [-8, 26, 24]);
  cam(lerpV([x + 3, 4.5, 2], [x + 2.6, 4.6, 1], ease(u / d)), new THREE.Vector3(x, 4, -6.3));
};
// 5: can't see a yawn, can't fall asleep
SHOTS[5] = (u, d, t) => {
  place(granny, 0, .3, -6.3, 0); granny.setFace('grin'); gShades.visible = true; granny.armR.rotation.z = 2.4 + Math.sin(t * 9) * .2;
  place(kevin, -2.9, .3, -7, .7); yawnPose(kevin, yawnK(u, d, 0, .15, .9, 1));
  place(linda, 2.9, .3, -7, -.7); yawnPose(linda, yawnK(u, d, .05, .2, .9, 1));
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  camera.fov = 58; camera.updateProjectionMatrix();
  cam(lerpV([0, 5.5, 7], [0, 5.2, 6], ease(u / d)), new THREE.Vector3(0, 3.6, -6.4));
};
// 6: and me? never yawned
SHOTS[6] = (u, d, t) => {
  const o = 400; setLights({ sunI: 3.0, hemiI: 1.2 });
  place(kid, o, .3, -2, 0); kid.setFace('grin'); kid.armL.rotation.z = -.4; kid.armR.rotation.z = 2.5 + Math.sin(t * 10) * .25;
  aimSun(new THREE.Vector3(o, 0, 0), [10, 16, -30]);
  cam(lerpV([o + .5, 4.5, 7], [o + .3, 4.3, 5.5], ease(u / d)), new THREE.Vector3(o, 3.6, -2));
};
// 7: until last night, at the big fireworks show
const crowd = () => [[kevin, -5.5, -2.8], [linda, -2, -3.6], [kid, 1, -3], [granny, 4, -3.4], [mayor, 7, -2.7], [extras[0], -8, -3.6], [extras[1], 9.5, -3.6]];
SHOTS[7] = (u, d, t) => {
  night();
  crowd().forEach(([c, x, z], i) => { place(c, x, .3, z, Math.PI + (i - 3) * .05); c.head.rotation.x = -.5; });
  gShades.visible = true;
  fireworks(t, 0, 24, -32, 36);
  aimSun(new THREE.Vector3(0, 0, -6), [10, 30, 20]);
  camera.fov = 60; camera.updateProjectionMatrix();
  cam(lerpV([0, 4, 8.5], [0, 4.5, 7.5], ease(u / d)), new THREE.Vector3(0, 13, -20));
};
// 8: it started small
SHOTS[8] = (u, d, t) => {
  night(); fireworks(t, 0, 26, -34, 30);
  place(kid, 1, .3, -3, 0); kid.setFace(u / d > .2 ? 'yawnS' : 'smile'); kid.head.rotation.x = -.1;
  aimSun(new THREE.Vector3(1, 0, -3), [10, 30, 20]);
  lampLight.intensity = 40; lampLight.position.set(1, 6, 1);
  cam(lerpV([1, 5, 3], [1, 5, 2.2], ease(u / d)), new THREE.Vector3(1, 4.6, -3));
};
// 9: then it got bigger
SHOTS[9] = (u, d, t) => {
  night(); fireworks(t, 0, 26, -34, 30);
  const s = lerp(1, 1.6, ease(u / d));
  place(kid, 1, .3, -3, 0); kid.g.scale.setScalar(s); yawnPose(kid, .5 + .5 * ease(u / d)); kid.setFace('yawn');
  lampLight.intensity = 60; lampLight.position.set(1, 8, 2);
  aimSun(new THREE.Vector3(1, 0, -3), [10, 30, 20]);
  cam(lerpV([1, 5.5, 4], [1, 6.5, 7], ease(u / d)), new THREE.Vector3(1, 5.5 * s * .85, -3));
};
// 10: eleven whole seconds
SHOTS[10] = (u, d, t) => {
  night(); fireworks(t, 0, 26, -34, 30);
  const s = lerp(1.6, 2.2, ease(u / d));
  place(kid, 1, .3, -3, 0); kid.g.scale.setScalar(s); yawnPose(kid, 1);
  [[kevin, -4.5], [linda, 5.5], [mayor, 8]].forEach(([c, x], i) => { place(c, x, .3, -1.5, x < 0 ? .8 : -.8); c.setFace(u / d > .5 ? 'sleep' : 'shock'); if (u / d > .5) slump(c, t, i); });
  lampLight.intensity = 80; lampLight.position.set(1, 12, 4);
  aimSun(new THREE.Vector3(1, 0, -3), [10, 30, 20]);
  const sh = .15; camera.fov = 74; camera.updateProjectionMatrix();
  cam(new THREE.Vector3(1.5 + Math.sin(t * 47) * sh, 7.5 + Math.sin(t * 53) * sh, 8.8), new THREE.Vector3(1.5, 7.2, -3));
};
// 11: the entire town fell asleep. even the dog.
SHOTS[11] = (u, d, t) => {
  nightLights({ lamps: true, hemiI: 1.5, sunI: .5 }); fireworks(t, 0, 26, -36, 36);
  const ppl = [[kevin, -5, -2.5, 1.57], [linda, -1, -5.5, .3], [mayor, 5, -2.5, -1.57], [extras[0], -6, -6.5, .2], [extras[1], 6.5, -6.5, -.2], [extras[3], 2, -1.6, -1.9], [ex6, -2, 1, 1.4]];
  ppl.forEach(([c, x, z, yaw], i) => { lie(c, x, z, yaw); zz(new THREE.Vector3(x - Math.sin(yaw) * 5, 1.6, z - Math.cos(yaw) * 5), t + i * .37, .9); });
  sitAt(kid, 1.2, 1.0, -4.5, 0); kid.setFace('sleep'); kid.head.rotation.x = .45; zz(new THREE.Vector3(1.2, 5.2, -4.5), t + .2, .9);
  const dk = u / d;
  dog2.visible = true; dog2.scale.setScalar(1.5); dog2.position.set(2.2, .3 + .75, 2.2); dog2.rotation.set(0, -.6, Math.PI / 2); dog2.legs.forEach(l => l.rotation.x = 0);
  zz(new THREE.Vector3(2.2, 2.6, 2.2), t, .8);
  lampLight.intensity = 120; lampLight.distance = 40; lampLight.position.set(0, 14, 4);
  aimSun(new THREE.Vector3(0, 0, -4), [10, 30, 20]);
  camera.fov = 62; camera.updateProjectionMatrix();
  cam(lerpV([0, 18, 8.8], [1.5, 8, 8.5], ease(clamp(dk / .85))), lerpV([0, 0, -3], [2, 1.5, 1], ease(clamp(dk / .85))));
};
// 12: everyone except Grandma. best show she's ever seen.
SHOTS[12] = (u, d, t) => {
  nightLights({ lamps: true, hemiI: 1.3 }); fireworks(t, 0, 20, -30, 26);
  place(granny, 0, .3, -3, 0); granny.setFace('grin'); gShades.visible = true;
  const cl = Math.sin(t * 14); granny.armL.rotation.x = granny.armR.rotation.x = -1.3; granny.armL.rotation.z = -.35 - cl * .25; granny.armR.rotation.z = .35 + cl * .25;
  [[kevin, -2.5, -4, 1.4], [linda, 2.8, -4.5, -1.4]].forEach(([c, x, z, yaw], i) => { lie(c, x, z, yaw); zz(new THREE.Vector3(x - Math.sin(yaw) * 5, 1.6, z - Math.cos(yaw) * 5), t + i * .5, .8); });
  lampLight.intensity = 70; lampLight.distance = 30; lampLight.position.set(0, 7, 3);
  aimSun(new THREE.Vector3(0, 0, -3), [10, 30, 20]);
  camera.fov = 62; camera.updateProjectionMatrix();
  cam(lerpV([0, 4.5, 7.5], [0, 4.5, 6.5], ease(u / d)), new THREE.Vector3(0, 6.8, -10));
};
// 13: now the Mayor pays me to yawn at his meetings
SHOTS[13] = (u, d, t) => {
  podium.visible = true; podium.position.set(-1.5, 0, -7);
  place(mayor, -1.5, .3, -9.2, 0); mayor.setFace('grin'); mayor.armL.rotation.z = -.5;
  const k = yawnK(u, d, .05, .2, .5, .65);
  place(kid, 2.8, .3, -7.4, -.3); yawnPose(kid, k); if (u / d > .65) { kid.setFace('grin'); kid.armR.rotation.z = 2.4 + Math.sin(t * 10) * .3; }
  money.visible = true; money.scale.setScalar(.6); money.position.set(5.2, .2, -6.2);
  const f = u / d > .4;
  [[kevin, -5, -2], [linda, -1.5, -1.5], [extras[0], 2, -1.2], [extras[2], 5.5, -2]].forEach(([c, x, z], i) => {
    sitAt(c, x, 1.0, z, Math.PI + x * -.04); if (f) { slump(c, t, i); zz(new THREE.Vector3(x, 4.8, z), t + i * .3, .7); }
  });
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  camera.fov = 58; camera.updateProjectionMatrix();
  cam(lerpV([.8, 10, 8.8], [.8, 9.5, 8], ease(u / d)), new THREE.Vector3(.8, 3.4, -7.5));
};
function drawOverlay(t) {
  if (t >= L[6].start + .6 && t < L[7].start) bigText('0 YAWNS', H * .17, '#2f8cff', 1, 1);
  if (t >= L[10].start && t < L[11].start) { const n = Math.min(11, 1 + Math.floor((t - L[10].start) / (L[11].start - L[10].start) * 11)); bigText(n + ' SEC', H * .17, '#ff3b30', 1, 1); }
  if (t >= L[13].start + (L[13].dur * .7)) bigText('MEETING OVER!', H * .17, '#3e8e41', 1, 1);
}
