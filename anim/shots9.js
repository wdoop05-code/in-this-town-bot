const TITLE = null;
const SHOTS = [];
// ---------- clap story props ----------
function textTex(lines, w, h, bg, fg, border, sizes) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.strokeStyle = border; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((s, i) => { g.fillStyle = i === 0 && border ? border : fg; g.font = sizes[i] + 'px "Archivo Black"'; g.fillText(s, w / 2, h * (i + .5) / lines.length + 4); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// law sign
const lawSign = new THREE.Group();
lawSign.add(at(new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.9), new THREE.MeshLambertMaterial({ map: textTex(['NEW LAW', 'NO CLAPPING', 'THUMBS UP ONLY'], 512, 384, '#fff8e1', '#1b1b1b', '#c0392b', [64, 50, 40]) })), 0, 0, .06));
lawSign.add(at(box(5.4, 4.1, .1, mat(0x7a5232)), 0, 0, 0)); lawSign.add(at(box(.3, 3, .3, mat(0x7a5232)), 0, -3, -.1));
scene.add(lawSign);
// kid's sunglasses
const kShades = new THREE.Group();
kShades.add(at(box(.6, .4, .08, mat(0x111111)), -.35, .8, .78)); kShades.add(at(box(.6, .4, .08, mat(0x111111)), .35, .8, .78)); kShades.add(at(box(1.45, .1, .08, mat(0x111111)), 0, .95, .78));
kid.head.add(kShades);
// grandma's clap-on lamp
const gLamp = new THREE.Group();
gLamp.add(at(box(1.2, .3, 1.2, mat(0x6b4a2c)), 0, .15, 0)); gLamp.add(at(box(.2, 3.4, .2, mat(0x6b4a2c)), 0, 1.9, 0));
const shadeMat = new THREE.MeshLambertMaterial({ color: 0xfff1c0, emissive: 0x000000 });
gLamp.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.7, 1.2, 1.3, 14), shadeMat), 0, 3.9, 0));
scene.add(gLamp);
// magnifying glass
const magnif = new THREE.Group();
magnif.add(new THREE.Mesh(new THREE.TorusGeometry(.6, .12, 8, 20), mat(0x333333)));
magnif.add(at(new THREE.Mesh(new THREE.CircleGeometry(.58, 20), new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: .5, side: THREE.DoubleSide })), 0, 0, 0));
magnif.add(at(box(.18, 1.1, .18, mat(0x7a5232)), 0, -1.15, 0));
scene.add(magnif);
// pool floatie
const floatie = new THREE.Mesh(new THREE.TorusGeometry(1.35, .45, 10, 20), mat(0xff7043)); floatie.rotation.x = Math.PI / 2; scene.add(floatie);
// confetti
const CONF = 160; const confGeo = new THREE.BufferGeometry(); const confPos = new Float32Array(CONF * 3); const confCol = new Float32Array(CONF * 3);
const cc = [0xff4d6d, 0xffd23f, 0x4dd8ff, 0x7dff6a, 0xff8cf5, 0xff9f1c].map(c => new THREE.Color(c));
for (let i = 0; i < CONF; i++) { const c = cc[i % cc.length]; confCol.set([c.r, c.g, c.b], i * 3); }
confGeo.setAttribute('position', new THREE.BufferAttribute(confPos, 3)); confGeo.setAttribute('color', new THREE.BufferAttribute(confCol, 3));
const confetti = new THREE.Points(confGeo, new THREE.PointsMaterial({ size: .45, vertexColors: true })); scene.add(confetti);
function updConfetti(t, cx, cy, cz, w = 24) {
  for (let i = 0; i < CONF; i++) {
    const x = cx + (rnd(i) - .5) * w + Math.sin(t * 2 + i) * .6, z = cz + (rnd(i + 7.7) - .5) * 10;
    const y = cy + 14 - ((t * 4 + rnd(i + 3.3) * 14) % 14);
    confPos.set([x, y, z], i * 3);
  }
  confGeo.attributes.position.needsUpdate = true; confetti.visible = true;
}
EXTRA_RESETS.push(() => {
  lawSign.visible = false; kShades.visible = false; gLamp.visible = false; shadeMat.emissive.set(0x000000);
  magnif.visible = false; floatie.visible = false; lounger.rotation.y = 0; lounger.position.z = 6.2; confetti.visible = false;
});
// clap: k = 0..1 phase; returns true when hands touch
function clapPose(c, closed) {
  c.armL.rotation.x = c.armR.rotation.x = -1.35;
  c.armL.rotation.z = lerp(-.25, .5, closed); c.armR.rotation.z = -c.armL.rotation.z;
}
const clapAt = (x, at, w = .12) => clamp(1 - Math.abs(x - at) / w); // hands closed near 'at'
function handPos(c, arm) { scene.updateMatrixWorld(true); return arm.mesh.localToWorld(new THREE.Vector3(0, -1, 0)); }
function lie(c, x, z, yaw, y = .8) { place(c, x, y, z, 0); c.g.rotation.order = 'YXZ'; c.g.rotation.x = -Math.PI / 2; c.g.rotation.y = yaw; c.setFace('sleep'); }
function nightTown(fx = 0, fz = -6) { nightLights({ lamps: true, windowSky: 0x1a2050 }); lampLight.intensity = 90; lampLight.distance = 30; lampLight.position.set(fx, 7, fz + 6); }
const DAYSUN = [-8, 26, 24];
function snapPose(c, t, s) { c.armR.rotation.z = 2.7; c.armR.rotation.x = -.2; c.armL.rotation.z = -.3; }

// 0: if you clap, day turns into night
SHOTS[0] = (u, d, t) => {
  const x = u / d, CL = .5;
  place(kid, 0, .3, -6.3, 0); clapPose(kid, clapAt(x, CL, .15));
  kid.setFace(x < CL ? 'smile' : 'shock');
  place(kevin, -4.5, .3, -6.8, .4); place(linda, 4.5, .3, -6.8, -.4);
  [kevin, linda].forEach(c => c.setFace(x < CL ? 'smile' : 'shock'));
  if (x >= CL) nightTown(); else aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  if (x >= CL) aimSun(new THREE.Vector3(0, 0, -6), [10, 30, 20]);
  const hp = handPos(kid, kid.armL); poof(hp, (x - CL) / .25, .35, 0xffe14d);
  camera.fov = 62; camera.updateProjectionMatrix();
  cam(lerpV([0, 7.5, 8.6], [0, 7, 7.6], ease(x)), new THREE.Vector3(0, 4.6, -8));
};
// 1: clap again, and it's morning
SHOTS[1] = (u, d, t) => {
  const x = u / d, CL = .4;
  place(kid, 0, .3, -6.3, 0); clapPose(kid, clapAt(x, CL, .15)); kid.setFace(x < CL ? 'smile' : 'grin');
  place(kevin, -4.5, .3, -6.8, .4); place(linda, 4.5, .3, -6.8, -.4);
  [kevin, linda].forEach(c => c.setFace(x < CL ? 'shock' : 'grin'));
  if (x < CL) { nightTown(); aimSun(new THREE.Vector3(0, 0, -6), [10, 30, 20]); } else { setSky('sunset', 'day', ease((x - CL) / .4)); aimSun(new THREE.Vector3(0, 0, -6), DAYSUN); }
  const hp = handPos(kid, kid.armL); poof(hp, (x - CL) / .3, .35, 0xffe14d);
  camera.fov = 62; camera.updateProjectionMatrix();
  cam(lerpV([0, 7, 7.6], [0, 7.5, 8.4], ease(x)), new THREE.Vector3(0, 4.6, -8));
};
// 2: Kevin claps to skip his chores
SHOTS[2] = (u, d, t) => {
  const o = 400, x = u / d, CL = .42;
  mess.visible = true;
  if (x < CL + .02) {
    place(kevin, o + .5, .3, -1, -.1); clapPose(kevin, clapAt(x, CL, .12)); kevin.setFace(x < .2 ? 'annoyed' : 'grin');
    setLights({ sunI: 3.0, hemiI: 1.2 });
  } else {
    setLights({ sunI: .3, hemiI: .55, hemiSky: 0x6070b0, windowSky: 0x0b1030 });
    lie(kevin, o - 6.3, -5.2, -Math.PI / 2, 2.5);
    showZzz(new THREE.Vector3(o - 1, 4.4, -5), t, .8);
    lampLight.intensity = 30; lampLight.distance = 25; lampLight.position.set(o, 9, 2);
  }
  aimSun(new THREE.Vector3(o, 0, 0), [10, 16, -30]);
  camera.fov = 60; camera.updateProjectionMatrix();
  if (x < CL + .02) cam(lerpV([o + .5, 6.5, 13], [o + .5, 6.2, 12], ease(x)), new THREE.Vector3(o + .3, 3, -2)); else cam(lerpV([o - 2.5, 7, 9.5], [o - 2.5, 6.5, 8.5], ease(x)), new THREE.Vector3(o - 3, 2.5, -5));
};
// 3: Linda claps once before every test
SHOTS[3] = (u, d, t) => {
  const o = 200, x = u / d, CL = .38;
  books.visible = true; books.position.set(o + 2.2, 3.6, -6.4); books.scale.setScalar(.7);
  place(linda, o + 2.5, .3, -3.2, -.15);
  if (x < CL + .04) { clapPose(linda, clapAt(x, CL, .12)); linda.setFace('grin'); setLights({ sunI: 3.0, hemiI: 1.2 }); }
  else {
    setLights({ sunI: .3, hemiI: .5, hemiSky: 0x6070b0, windowSky: 0x0b1030 });
    linda.setFace('grin'); linda.armR.rotation.z = 2.4 + Math.sin(t * 9) * .2;
    lampLight.intensity = 60; lampLight.distance = 22; lampLight.position.set(o + 3.5, 6.5, 1);
  }
  aimSun(new THREE.Vector3(o, 0, 0), [10, 16, -30]);
  camera.fov = 58; camera.updateProjectionMatrix();
  cam(lerpV([o + 2.5, 6, 9.5], [o + 2.5, 5.6, 8], ease(x)), new THREE.Vector3(o + 2.8, 3.6, -4.5));
};
// 4: Grandma's clap-on lamp. Lights out for everyone.
SHOTS[4] = (u, d, t) => {
  const x = u / d, CL = .4, CUT = .52;
  if (x < CUT) {
    const o = 300;
    gLamp.visible = true; gLamp.position.set(o - 1.5, .3, -6.5);
    place(granny, o + 2, .3, -3.5, -.3); clapPose(granny, Math.max(clapAt(x, CL, .07), clapAt(x, CL - .14, .07)));
    granny.setFace('grin');
    if (x > CL) { setLights({ sunI: .4, hemiI: .6, windowSky: 0x0b1030 }); shadeMat.emissive.set(0xffc864); lampLight.intensity = 50; lampLight.distance = 22; lampLight.position.set(o - 1.5, 5, -5); }
    else setLights({ sunI: 3.0, hemiI: 1.2 });
    aimSun(new THREE.Vector3(o, 0, 0), [10, 16, -30]);
    camera.fov = 58; camera.updateProjectionMatrix();
    cam(new THREE.Vector3(o + .5, 5.5, 9), new THREE.Vector3(o + .3, 3.6, -4.5));
  } else {
    nightTown(0, -6.5); lampLight.intensity = 140; lampLight.distance = 40; aimSun(new THREE.Vector3(0, 0, -6), [10, 30, 20]);
    [[kevin, -4, .5], [linda, 0, 0], [mayor, 4.2, -.5], [extras[0], -7.5, .6], [extras[1], 7.5, -.6]].forEach(([c, xx, ry]) => {
      place(c, xx, .3, -6.5, ry); c.setFace('shock'); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6;
    });
    camera.fov = 66; camera.updateProjectionMatrix();
    cam(lerpV([0, 6, 8.6], [0, 6.4, 8.2], ease((x - CUT) / (1 - CUT))), new THREE.Vector3(0, 4.5, -8));
  }
};
// 5: talent shows? total chaos (strobe)
SHOTS[5] = (u, d, t) => {
  const x = u / d; const on = Math.floor(t * 7) % 2 === 0 && x > .3;
  if (on) { nightTown(0, -8); lampLight.intensity = 50; lampLight.position.set(0, 12, -6); aimSun(new THREE.Vector3(0, 0, -6), [10, 30, 20]); } else aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  podium.visible = true; podium.position.set(-5, 0, -9.5);
  place(extras[2], 0, .3, -10.5, 0); extras[2].setFace('grin');
  extras[2].armL.rotation.z = -2.5 + Math.sin(t * 10) * .3; extras[2].armR.rotation.z = 2.5 + Math.sin(t * 10 + 1) * .3; extras[2].g.position.y = .3 + Math.abs(Math.sin(t * 6)) * .8;
  [[kevin, -4.5, -4], [linda, -1.5, -3.4], [granny, 1.5, -3.4], [extras[3], 4.5, -4]].forEach(([c, xx, z], i) => {
    place(c, xx, .3, z, Math.PI + xx * .05); clapPose(c, (Math.sin(t * 16 + i) + 1) / 2);
  });
  camera.fov = 66; camera.updateProjectionMatrix();
  cam(lerpV([0, 10, 8.6], [0, 9.5, 8], ease(x)), new THREE.Vector3(0, 3.2, -8));
};
// 6: the Mayor made a law
SHOTS[6] = (u, d, t) => {
  podium.visible = true; podium.position.set(0, 0, -7);
  place(mayor, 0, .3, -9.2, 0); mayor.setFace('annoyed'); mayor.armR.rotation.z = 2.4 + Math.sin(t * 8) * .2;
  if (u / d > .7) { mayor.setFace('grin'); mayor.armR.rotation.z = 0; mayor.armR.rotation.x = -1.4; mayor.armL.rotation.x = -1.4; }
  lawSign.visible = true; const k = ease(clamp((u / d - .1) / .3)); lawSign.position.set(3.6, lerp(-2, 4.6, k), -7.6); lawSign.rotation.z = Math.sin(t * 3) * .03;
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  cam(lerpV([1.8, 6, 8.5], [1.8, 5.6, 7.5], ease(u / d)), new THREE.Vector3(1.8, 4.4, -8));
};
// 7: but nobody ever tried snapping
SHOTS[7] = (u, d, t) => {
  const x = u / d;
  [[kevin, -3.2, .25], [linda, 3.2, -.25]].forEach(([c, xx, ry]) => { place(c, xx, .3, -7, ry); c.setFace('smile'); c.armR.rotation.x = -1.4; });
  place(kid, 0, .3, -5.6, 0); kid.setFace('grin'); kid.head.rotation.y = Math.sin(t * 2) * .3;
  kid.armR.rotation.x = -1.2 + Math.sin(t * 3) * .1; kid.armR.rotation.z = .3;
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = 56; camera.updateProjectionMatrix();
  cam(lerpV([0, 6, 8], [0, 5.6, 6.5], ease(x)), new THREE.Vector3(0, 3.6, -6.5));
};
// 8: until me (snap)
SHOTS[8] = (u, d, t) => {
  const x = u / d;
  place(kid, 0, .3, -5.6, 0); kid.setFace(x > .55 ? 'grin' : 'smile'); snapPose(kid, t, x);
  if (x > .55) { const hp = handPos(kid, kid.armR); poof(hp, (x - .55) / .4, .4, 0xffe14d); }
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = 56; camera.updateProjectionMatrix();
  cam(lerpV([.5, 5.6, 3.8], [.5, 5.8, 3], ease(x)), new THREE.Vector3(.4, 4.8, -5.6));
};
// 9: one snap, Saturday
SHOTS[9] = (u, d, t) => {
  const x = u / d;
  [[kid, 0], [kevin, -3.5], [linda, 3.5]].forEach(([c, xx], i) => {
    place(c, xx, .3 + Math.abs(Math.sin(t * 6 + i)) * 1.2, -6.3, 0); c.setFace('grin'); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6;
  });
  updConfetti(t, 0, 2, -5, 20);
  if (x < .25) { const hp = new THREE.Vector3(0, 7, -6); poof(hp, x / .25, .6, 0xffe14d); }
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = 62; camera.updateProjectionMatrix();
  cam(lerpV([0, 5.5, 7.5], [0, 5.2, 6.5], ease(x)), new THREE.Vector3(0, 4, -8));
};
// 10: two snaps, Saturday again
SHOTS[10] = (u, d, t) => {
  const o = 400, x = u / d;
  cake.visible = true;
  sitAt(kid, o - 4.8, 2.3, -5.4, 0); sitAt(kevin, o - 1.2, 2.3, -5.4, 0);
  [kid, kevin].forEach((c, i) => { c.setFace('grin'); c.armR.rotation.z = 2.4 + Math.sin(t * 9 + i) * .3; });
  dog.visible = true; dog.position.set(o + 2.5, .3, -2); dog.rotation.y = -.6;
  updConfetti(t, o - 2, 1, -3, 14);
  setLights({ sunI: 3.0, hemiI: 1.2 });
  aimSun(new THREE.Vector3(o, 0, 0), [10, 16, -30]);
  camera.fov = 58; camera.updateProjectionMatrix();
  cam(lerpV([o - 2, 7, 13], [o - 2, 6.6, 11.5], ease(x)), new THREE.Vector3(o - 2, 3, -4));
};
// 11: three snaps, Saturday forever
SHOTS[11] = (u, d, t) => {
  const x = u / d;
  const ppl = [[kid, 0], [kevin, -3.4], [linda, 3.4], [granny, -6.8], [extras[0], 6.8], [extras[1], -10.2], [extras[2], 10.2]];
  ppl.forEach(([c, xx], i) => {
    place(c, xx, .3 + Math.abs(Math.sin(t * 6 + i * .9)) * 1.3, -6.5, 0); c.setFace('grin'); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6;
  });
  updConfetti(t, 0, 3, -5, 30);
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = 66; camera.updateProjectionMatrix();
  cam(lerpV([0, 6, 8.6], [0, 9, 8.6], ease(x)), new THREE.Vector3(0, 4 + x * 1.5, -8));
};
// 12: the Mayor is still looking for whoever did it
SHOTS[12] = (u, d, t) => {
  const x = u / d, px = 3 - u * 1.6;
  place(mayor, px, .3, -6.3, -Math.PI / 2 + .6).walk(t, 6, .4); mayor.setFace('annoyed');
  mayor.armR.rotation.x = -1.1; mayor.armR.rotation.z = .5;
  magnif.visible = true; const hp = handPos(mayor, mayor.armR); magnif.position.copy(hp).add(new THREE.Vector3(0, 1, 0)); magnif.rotation.y = mayor.g.rotation.y;
  mayor.head.rotation.y = Math.sin(t * 2.5) * .5;
  aimSun(new THREE.Vector3(px, 0, -6), DAYSUN);
  camera.fov = 56; camera.updateProjectionMatrix();
  cam(lerpV([px - 3, 5.5, 4.5], [px - 2.6, 5.5, 3.5], ease(x)), new THREE.Vector3(px - .5, 3.8, -6.3));
};
// 13: not me. I'm on vacation.
SHOTS[13] = (u, d, t) => {
  const x = u / d, P = POOL;
  lounger.rotation.y = Math.PI / 2; lounger.position.z = 5.6; lie(kid, P.x + 2.6, P.z + 5.6, Math.PI / 2, 1.75); kid.g.rotation.x = -Math.PI / 2 + .45; kid.setFace('grin'); kShades.visible = true;
  kid.armL.rotation.z = -2.8; kid.armR.rotation.z = 2.8;
  floatie.visible = true; floatie.position.set(P.x + 1, .85 + Math.sin(t * 2) * .08, P.z + 1.5);
  aimSun(new THREE.Vector3(P.x, 0, P.z), DAYSUN);
  camera.fov = 64; camera.updateProjectionMatrix();
  cam(lerpV([P.x + 7, 7.5, P.z - 2], [P.x + 6, 6.8, P.z - .5], ease(x)), new THREE.Vector3(P.x + .5, 2.4, P.z + 5.6));
};
function drawOverlay(t) {
  const fl = (a, dur = .25) => { if (t >= a && t < a + dur) { ctx.fillStyle = `rgba(255,255,255,${.7 * (1 - (t - a) / dur)})`; ctx.fillRect(0, 0, W, H); } };
  const P = (i, f) => { const s = i === 0 ? 0 : L[i].start - .05; const e = i < L.length - 1 ? L[i + 1].start - .05 : TOTAL; return s + (e - s) * f; };
  fl(P(0, .5)); fl(P(1, .4)); fl(P(2, .42)); fl(P(3, .38)); fl(P(4, .4)); fl(P(8, .55)); fl(P(9, .02));
  if (t >= P(0, .5) - .1 && t < P(0, .9)) bigText('CLAP!', H * .17, '#ff9f1c', 1, 1);
  if (t >= P(1, .4) - .1 && t < P(1, .85)) bigText('CLAP!', H * .17, '#ff9f1c', 1, 1);
  if (t >= P(4, .52)) if (t < P(5, 0)) bigText('3:00 PM', H * .17, '#2f8cff', 1, 1);
  if (t >= P(8, .55) && t < P(9, 0)) bigText('SNAP!', H * .17, '#9b59b6', 1, 1);
  if (t >= P(9, .05) && t < P(10, 0)) bigText('SATURDAY!', H * .17, '#3e8e41', 1, 1);
  if (t >= P(10, 0) && t < P(11, 0)) bigText('SATURDAY AGAIN!', H * .17, '#3e8e41', 1, 1);
  if (t >= P(11, 0) && t < P(12, 0)) bigText('SATURDAY FOREVER', H * .17, '#ff3b30', 1, 1);
}
