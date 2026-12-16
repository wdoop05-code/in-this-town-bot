const TITLE = null;
const SHOTS = [];
// ---------- hiccup story props ----------
function textTex(lines, w, h, bg, fg, border, sizes) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.strokeStyle = border; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((s, i) => { g.fillStyle = i === 0 && border ? border : fg; g.font = sizes[i] + 'px "Archivo Black"'; g.fillText(s, w / 2, h * (i + .5) / lines.length + 4); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// scary "boo" face
FACES.boo = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.strokeStyle = '#1c1c1c'; g.fillStyle = '#1c1c1c'; g.lineWidth = 16; g.lineCap = 'round';
  g.beginPath(); g.moveTo(56, 70); g.lineTo(110, 96); g.moveTo(200, 70); g.lineTo(146, 96); g.stroke();
  g.beginPath(); g.ellipse(88, 118, 15, 19, 0, 0, 7); g.ellipse(168, 118, 15, 19, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(128, 190, 46, 40, 0, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(92, 168); g.lineTo(104, 186); g.lineTo(116, 166); g.lineTo(128, 186); g.lineTo(140, 166); g.lineTo(152, 186); g.lineTo(164, 168); g.closePath(); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
// soda can
const soda = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 1, 14), mat(0xe53935, { emissive: 0x220000 })); scene.add(soda);
// airplane
const plane = new THREE.Group();
plane.add(box(9, 1.6, 1.6, mat(0xffffff))); plane.add(at(box(2, 9, .3, mat(0xffffff)), 0, 0, 0)); plane.children[1].rotation.x = Math.PI / 2;
plane.add(at(box(1.2, 2.2, .3, mat(0x2d6cdf)), -4, 1.6, 0)); plane.add(at(box(1, .6, 1.62, mat(0x9fd4ee)), 4.2, .3, 0));
for (let i = 0; i < 5; i++) plane.add(at(box(.5, .4, 1.62, mat(0x2d6cdf)), 2 - i * 1.3, .3, 0));
scene.add(plane);
// rubber duck
const duck = new THREE.Group(); duck.add(box(1.4, 1, 1.8, mat(0xffd54f))); duck.add(at(box(.9, .9, .9, mat(0xffd54f)), 0, .9, .5)); duck.add(at(box(.5, .25, .5, mat(0xff8f00)), 0, .8, 1.1)); scene.add(duck);
// ghost sheet (on Kevin)
const ghost = new THREE.Group();
ghost.add(at(box(2.7, 6, 1.9, mat(0xffffff, { emissive: 0x333333 })), 0, 3.05, 0));
ghost.add(at(box(.45, .7, .1, mat(0x111111)), -.45, 4.7, .96)); ghost.add(at(box(.45, .7, .1, mat(0x111111)), .45, 4.7, .96)); ghost.add(at(box(.7, .5, .1, mat(0x111111)), 0, 3.8, .96));
kevin.g.add(ghost);
// toy spider
const spider = new THREE.Group();
spider.add(new THREE.Mesh(new THREE.SphereGeometry(.8, 12, 10), mat(0x1a1a1a))); spider.add(at(new THREE.Mesh(new THREE.SphereGeometry(.45, 10, 8), mat(0x1a1a1a)), 0, 0, .9));
spider.add(at(box(.15, .15, .1, mat(0xff2222)), -.18, .15, 1.3)); spider.add(at(box(.15, .15, .1, mat(0xff2222)), .18, .15, 1.3));
for (let i = 0; i < 8; i++) { const s = i < 4 ? -1 : 1, k = i % 4; const l = at(box(1.8, .14, .14, mat(0x1a1a1a)), s * 1.2, -.2, -.6 + k * .45); l.rotation.z = s * -.5; spider.add(l); }
spider.scale.setScalar(1.3); scene.add(spider);
// music notes
const notes = []; for (let i = 0; i < 3; i++) { const n = new THREE.Group(); n.add(at(box(.6, .45, .2, mat(0x111111)), 0, 0, 0)); n.add(at(box(.14, 1.3, .2, mat(0x111111)), .25, .65, 0)); n.add(at(box(.5, .14, .2, mat(0x111111)), .45, 1.25, 0)); scene.add(n); notes.push(n); }
// report card sign
const card = new THREE.Group();
card.add(at(new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), new THREE.MeshLambertMaterial({ map: textTex(['REPORT CARD', 'MATH: F', 'SCIENCE: F', 'SPELLING: F', 'RECESS: A+'], 512, 512, '#ffffff', '#1b1b1b', '#c0392b', [56, 54, 54, 54, 54]) })), 0, 0, .06));
card.add(box(4.6, 4.6, .1, mat(0xdddddd))); scene.add(card);
// teacup
const teacup = new THREE.Group();
teacup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.85, .6, 1.2, 18), mat(0xffffff)), 0, .9, 0));
teacup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, .15, 18), mat(0xffffff)), 0, .3, 0));
teacup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, .05, 18), mat(0x8d5524)), 0, 1.45, 0));
const cupH = new THREE.Mesh(new THREE.TorusGeometry(.35, .1, 8, 14), mat(0xffffff)); cupH.position.set(.95, .95, 0); teacup.add(cupH);
teacup.add(at(box(1.72, .14, .14, mat(0x6fa8dc)), 0, 1.2, 0));
scene.add(teacup);
// low clouds for the giant grandma
const lowClouds = new THREE.Group();
for (const [x, y, z, s] of [[-16, 30, 2, 1.2], [15, 33, 0, 1], [-4, 27, 9, .8], [24, 26, -8, 1.1], [-26, 34, -6, 1]]) {
  const c = at(new THREE.Group(), x, y, z);
  for (let k = 0; k < 3; k++) c.add(at(box((6 + k * 2) * s, 3 * s, 5 * s, mat(0xffffff, { emissive: 0x555555 }), false), (k - 1) * 4 * s, k === 1 ? 1.2 * s : 0, 0));
  lowClouds.add(c);
}
scene.add(lowClouds);
EXTRA_RESETS.push(() => {
  soda.visible = false; plane.visible = false; duck.visible = false; ghost.visible = false; spider.visible = false;
  notes.forEach(n => n.visible = false); card.visible = false; teacup.visible = false; lowClouds.visible = false;
});
const DAYSUN = [-8, 26, 24];
// scale that jumps at a hiccup (u in seconds, atS seconds) with a springy overshoot
function hicS(u, atS, s0, s1) {
  if (u < atS) return s0;
  const k = u - atS; return s1 + (s1 - s0) * .22 * Math.sin(k * 18) * Math.exp(-k * 6);
}
function hicPose(c, u, atS) { // jolt at the hiccup
  const k = u - atS; if (k < 0 || k > .35) return;
  const j = Math.sin(k / .35 * Math.PI); c.armL.rotation.z = -.9 * j; c.armR.rotation.z = .9 * j; c.head.rotation.x = -.35 * j; c.setFace('shock');
}
function lookUp(c, a = .5) { c.head.rotation.x = -a; }

// 0: every time you hiccup, you grow
SHOTS[0] = (u, d, t) => {
  const H0 = d * .55;
  place(kid, 0, .3, -6.3, 0); kid.setFace('smile'); kid.g.scale.setScalar(hicS(u, H0, 1, 1.35)); hicPose(kid, u, H0);
  if (u > H0 + .35) kid.setFace('shock');
  poof(new THREE.Vector3(0, 6.2 * 1.35, -6), (u - H0) / .5, .5);
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = 60; camera.updateProjectionMatrix();
  cam(lerpV([0, 6, 8.6], [0, 6.6, 7.8], ease(u / d)), new THREE.Vector3(0, 4.6, -8));
};
// 1: hic, a little taller. hic, way taller.
SHOTS[1] = (u, d, t) => {
  const A = d * .08, B = d * .55;
  const s = u < B ? hicS(u, A, 1.35, 1.8) : hicS(u, B, 1.8, 2.6);
  place(kid, 0, .3, -6.3, 0); kid.g.scale.setScalar(s); kid.setFace('shock'); hicPose(kid, u, A); hicPose(kid, u, B);
  if (u > B + .4) kid.setFace('grin');
  poof(new THREE.Vector3(0, 6.2 * 1.8, -6), (u - A) / .45, .6); poof(new THREE.Vector3(0, 6.2 * 2.6, -6), (u - B) / .5, .9);
  place(kevin, -5, .3, -6.6, .5); place(linda, 5, .3, -6.6, -.5); [kevin, linda].forEach(c => { c.setFace('shock'); lookUp(c, .5); });
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = 78; camera.updateProjectionMatrix();
  cam(lerpV([0, 7.5, 8.6], [0, 10, 8.6], ease(u / d)), new THREE.Vector3(0, lerp(6.5, 9.2, ease(u / d)), -8));
};
// 2: Kevin chugged a soda. Now he waves at airplanes.
SHOTS[2] = (u, d, t) => {
  const x = u / d, CUT = .42, H0 = d * .3;
  if (x < CUT) {
    place(kevin, 0, .3, -6.3, 0); kevin.setFace('grin');
    kevin.armR.rotation.x = -2.2; kevin.armR.rotation.z = .5; kevin.head.rotation.x = -.35;
    soda.visible = true; const hp = kevin.armR.mesh.localToWorld(new THREE.Vector3(0, -1.1, 0)); scene.updateMatrixWorld(true);
    soda.position.copy(kevin.armR.mesh.localToWorld(new THREE.Vector3(0, -1.1, .2))); soda.rotation.x = 1.2;
    kevin.g.scale.setScalar(hicS(u, H0, 1, 1.3)); hicPose(kevin, u, H0);
    poof(new THREE.Vector3(0, 7.5, -6), (u - H0) / .4, .5);
    aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
    camera.fov = 58; camera.updateProjectionMatrix();
    cam(lerpV([1, 5.6, 4], [.8, 5.8, 3], ease(x / CUT)), new THREE.Vector3(0, 4.8, -6.3));
  } else {
    const k = (x - CUT) / (1 - CUT);
    const s = lerp(1.3, 5, ease(clamp(k / .25)));
    place(kevin, 0, .3, -5, 0); kevin.g.scale.setScalar(s); kevin.setFace('grin');
    kevin.armR.rotation.z = 2.7 + Math.sin(t * 8) * .3; kevin.armL.rotation.z = -.2;
    plane.visible = true; plane.position.set(lerp(-34, 22, k), 32, -5); plane.rotation.z = .05; plane.scale.setScalar(1.5);
    place(linda, -9, .3, -6.5, .3); linda.setFace('shock'); lookUp(linda, .6);
    place(granny, 8.5, .3, -6.5, -.3); granny.setFace('shock'); lookUp(granny, .6);
    aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
    camera.fov = 72; camera.updateProjectionMatrix();
    cam(lerpV([0, 18, 30], [0, 19, 28], ease(k)), new THREE.Vector3(0, 19, -6));
  }
};
// 3: Linda at the pool. Now it's her bathtub.
SHOTS[3] = (u, d, t) => {
  const x = u / d, P = POOL;
  sitAt(linda, P.x - 3.5, .75, P.z, Math.PI / 2, 2.4); linda.setFace(x < .2 ? 'shock' : 'grin');
  linda.armL.rotation.z = -1.3; linda.armR.rotation.z = 1.3; linda.armL.rotation.x = linda.armR.rotation.x = -.3;
  duck.visible = true; duck.position.set(P.x + 3.5, .9 + Math.sin(t * 3) * .1, P.z - 1.5); duck.rotation.y = -1.2 + Math.sin(t * 2) * .2;
  poof(new THREE.Vector3(P.x - 1, 1.5, P.z), x / .35, 1.3, 0x9fe0ff);
  aimSun(new THREE.Vector3(P.x, 0, P.z), DAYSUN);
  camera.fov = 64; camera.updateProjectionMatrix();
  cam(lerpV([P.x + 21, 9.5, P.z + 1], [P.x + 19, 9, P.z + .5], ease(x)), new THREE.Vector3(P.x - 1.5, 5.5, P.z));
};
// 4: the only cure is a really good scare
SHOTS[4] = (u, d, t) => {
  const x = u / d, B = .5;
  const ex = extras[0];
  place(ex, 2.5, .3, -6.6, -.25); ex.g.scale.setScalar(x < B ? 2.2 : hicS(u, d * B, 2.2, 1)); ex.setFace(x < B ? 'smile' : 'shock');
  if (x >= B) { ex.armL.rotation.z = -2.6; ex.armR.rotation.z = 2.6; }
  place(kid, x < B ? lerp(-6, -2.5, ease(x / B)) : -2.5, .3, -5.8, .7); kid.setFace(x < B ? 'grin' : 'grin');
  if (x < B) kid.walk(t, 9, .4); else { kid.armL.rotation.z = -2.5; kid.armR.rotation.z = 2.5; }
  poof(new THREE.Vector3(2.5, 6, -6.4), (x - B) / .4, .8);
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = 64; camera.updateProjectionMatrix();
  cam(lerpV([0, 7.5, 8.6], [0, 6.8, 8], ease(x)), new THREE.Vector3(0, 5.8, -8));
};
// 5: nobody scares like Grandma. One boo, back to normal.
SHOTS[5] = (u, d, t) => {
  const x = u / d, B = .5;
  place(kevin, 3, .3, -6.6, -.3); kevin.g.scale.setScalar(x < B ? 2.6 : hicS(u, d * B, 2.6, 1)); kevin.setFace(x < B ? 'grin' : 'shock');
  if (x >= B) { kevin.armL.rotation.z = -2.6; kevin.armR.rotation.z = 2.6; kevin.g.position.y = .3 + Math.max(0, Math.sin((x - B) * 14)) * .6; }
  place(granny, -3.2, .3, -5.6, .5);
  if (x < B - .12) { granny.setFace('smile'); granny.walk(t, 7, .3); }
  else { granny.setFace('boo'); granny.armL.rotation.z = -2.7; granny.armR.rotation.z = 2.7; granny.armL.rotation.x = granny.armR.rotation.x = -.5; granny.g.position.y = .3 + Math.max(0, Math.sin((x - B + .12) * 20)) * .5; }
  poof(new THREE.Vector3(3, 8, -6.4), (x - B) / .35, 1.2);
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = lerp(74, 64, ease(clamp((x - .45) / .3))); camera.updateProjectionMatrix();
  cam(lerpV([0, 10, 8.6], [0, 6.5, 7.5], ease(clamp((x - .45) / .3))), new THREE.Vector3(0, lerp(9.3, 4.6, ease(clamp((x - .45) / .3))), -8));
};
// 6: but today, Grandma got the hiccups
SHOTS[6] = (u, d, t) => {
  const o = 300, x = u / d, H0 = d * .6;
  place(granny, o + 1, .3, -3, -.15); granny.setFace('smile'); granny.g.scale.setScalar(hicS(u, H0, 1, 1.15)); hicPose(granny, u, H0);
  if (u > H0 + .3) granny.setFace('shock');
  poof(new THREE.Vector3(o + 1, 6.8, -2.8), (u - H0) / .45, .5);
  setLights({ sunI: 3.0, hemiI: 1.2 });
  aimSun(new THREE.Vector3(o, 0, 0), [10, 16, -30]);
  camera.fov = 58; camera.updateProjectionMatrix();
  cam(lerpV([o + 1, 5.5, 9.5], [o + 1, 5.4, 7.5], ease(x)), new THREE.Vector3(o + 1, 3.8, -3.5));
};
// 7: hic. taller than the trees.
SHOTS[7] = (u, d, t) => {
  const x = u / d, H0 = d * .1;
  place(granny, 0, .3, -5.5, 0); granny.g.scale.setScalar(hicS(u, H0, 1.15, 2.4)); granny.setFace('shock'); hicPose(granny, u, H0);
  poof(new THREE.Vector3(0, 13, -5), (u - H0) / .5, 1);
  place(kevin, -4.5, .3, -4.5, .5); place(linda, 4.5, .3, -4.5, -.5); [kevin, linda].forEach(c => { c.setFace('shock'); lookUp(c, .7); });
  aimSun(new THREE.Vector3(0, 0, -6), DAYSUN);
  camera.fov = 76; camera.updateProjectionMatrix();
  cam(lerpV([0, 8.5, 8.6], [0, 9, 8.6], ease(x)), new THREE.Vector3(0, 8, -8));
};
// 8: hic. taller than the clouds.
SHOTS[8] = (u, d, t) => {
  const x = u / d, H0 = d * .08;
  place(granny, 0, .3, -2, 0); granny.g.scale.setScalar(hicS(u, H0, 2.4, 8.5)); granny.setFace('shock'); hicPose(granny, u, H0);
  lowClouds.visible = true;
  poof(new THREE.Vector3(0, 30, -2), (u - H0) / .6, 4);
  aimSun(new THREE.Vector3(0, 0, -2), [-20, 60, 50]);
  camera.fov = 76; camera.updateProjectionMatrix();
  cam(lerpV([0, 24, 48], [0, 26, 46], ease(x)), new THREE.Vector3(0, 28, -4));
};
// 9: we tried spiders, ghosts, even the Mayor's singing (Grandma's view, looking down)
SHOTS[9] = (u, d, t) => {
  const x = u / d;
  place(granny, 0, .3, -12.5, 0); granny.g.scale.setScalar(8.5); granny.setFace('smile');
  place(linda, -2.9, .3 + Math.abs(Math.sin(t * 7)) * .5, 2.2, Math.PI + .25); linda.armR.rotation.z = 2.9; linda.armL.rotation.z = -.4; linda.setFace('grin'); lookUp(linda, .55);
  scene.updateMatrixWorld(true); spider.visible = true; spider.position.copy(linda.armR.mesh.localToWorld(new THREE.Vector3(0, -1.6, 0))); spider.rotation.set(-.9, Math.PI, 0);
  place(kevin, 0, .3 + Math.abs(Math.sin(t * 6 + 1)) * .6, 2.6, Math.PI); ghost.visible = true; kevin.armL.rotation.z = -2.6; kevin.armR.rotation.z = 2.6;
  place(mayor, 2.9, .3, 2.2, Math.PI - .25); mayor.setFace('grin'); mayor.armL.rotation.z = -2.3 - Math.sin(t * 5) * .3; mayor.armR.rotation.z = 2.3 + Math.sin(t * 5) * .3; lookUp(mayor, .55);
  notes.forEach((n, i) => { const ph = (t * .6 + i / 3) % 1; n.visible = true; n.position.set(2.9 + Math.sin(ph * 6 + i) * 1.2, 6.5 + ph * 4, 1.6); n.rotation.y = Math.PI; n.scale.setScalar(1.1); });
  aimSun(new THREE.Vector3(0, 0, 0), [-10, 40, 30]);
  const X = x < .33 ? -2.9 : x < .66 ? 0 : 2.9, xl = (x % .33) / .33;
  camera.fov = 58; camera.updateProjectionMatrix();
  cam(lerpV([X, 9.4, -6.5], [X, 9, -5.6], ease(xl)), new THREE.Vector3(X, 3.4, 2.4));
};
// 10: nothing. grandma isn't scared of anything.
SHOTS[10] = (u, d, t) => {
  const x = u / d;
  place(granny, 0, .3, -6, 0); granny.g.scale.setScalar(8.5); granny.setFace(x < .5 ? 'smile' : 'grin');
  granny.head.rotation.z = Math.sin(t * 2) * .08; granny.armR.rotation.z = .3; granny.armL.rotation.z = -.3;
  lowClouds.visible = true;
  aimSun(new THREE.Vector3(0, 30, -6), [-20, 50, 60]);
  camera.fov = 62; camera.updateProjectionMatrix();
  cam(lerpV([0, 40, 26], [0, 41, 22], ease(x)), new THREE.Vector3(0, 39, -6));
};
// 11: then I showed her my report card
SHOTS[11] = (u, d, t) => {
  const x = u / d, CUT = .58;
  if (x < CUT) {
    place(kid, 0, .3, 1, 0); kid.setFace('grin'); kid.armL.rotation.z = -2.75; kid.armR.rotation.z = 2.75;
    card.visible = true; card.position.set(0, 9.2 + Math.sin(t * 4) * .15, 1.3);
    place(granny, 0, .3, -6, 0); granny.g.scale.setScalar(8.5); granny.setFace('smile');
    aimSun(new THREE.Vector3(0, 0, 0), [-8, 26, 24]);
    camera.fov = 60; camera.updateProjectionMatrix();
    cam(lerpV([0, 7, 8.8], [0, 7.2, 8.2], ease(x / CUT)), new THREE.Vector3(0, 7.2, 0));
  } else {
    const k = (x - CUT) / (1 - CUT);
    place(granny, 0, .3, -6, 0); granny.g.scale.setScalar(8.5); granny.setFace('shock'); granny.armL.rotation.z = -2.6 * ease(k * 2); granny.armR.rotation.z = 2.6 * ease(k * 2);
    lowClouds.visible = true;
    aimSun(new THREE.Vector3(0, 30, -6), [-20, 50, 60]);
    camera.fov = 62; camera.updateProjectionMatrix();
    cam(lerpV([0, 41, 22], [0, 41, 17], ease(k)), new THREE.Vector3(0, 40, -6));
  }
};
// 12: she shrank so fast, she's the size of a teacup
SHOTS[12] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .05) / .35));
  const s = Math.exp(lerp(Math.log(8.5), Math.log(.3), k));
  place(granny, 0, .3, -2, 0); granny.g.scale.setScalar(s); granny.setFace('shock');
  if (k > .9) granny.setFace('annoyed');
  teacup.visible = x > .3; teacup.position.set(1.6, .3, -1.6);
  place(kid, 5.2, .3, 0, -.6); kid.setFace(x < .45 ? 'shock' : 'smile'); lookUp(kid, x < .3 ? .6 : -.2);
  poof(new THREE.Vector3(0, 1, -2), (x - .35) / .3, .5);
  aimSun(new THREE.Vector3(0, 0, -1), DAYSUN);
  camera.fov = 60; camera.updateProjectionMatrix();
  const dd = Math.max(8, s * 5.3);
  const p1 = new THREE.Vector3(0, s * 3.2 + 2.5, -2 + dd), l1 = new THREE.Vector3(0, s * 3.1, -2);
  const c = ease(clamp((x - .5) / .4));
  camera.fov = 70; camera.updateProjectionMatrix();
  cam(p1.lerp(new THREE.Vector3(1.4, 2.6, 4.6), c), l1.lerp(new THREE.Vector3(1, 1.1, -1.6), c));
};
// 13: now I'm grounded. by a teacup.
SHOTS[13] = (u, d, t) => {
  const x = u / d;
  place(granny, 3.5, 3.9, -8.4, Math.PI / 2 - .5); granny.g.scale.setScalar(.3); granny.setFace('annoyed');
  granny.armR.rotation.x = -1.6 + Math.sin(t * 10) * .3;
  place(kid, 5.6, .3, -8, -Math.PI / 2 + .8); kid.setFace('shock'); kid.head.rotation.x = .15;
  aimSun(new THREE.Vector3(4.5, 0, -8), DAYSUN);
  camera.fov = 55; camera.updateProjectionMatrix();
  cam(lerpV([4.5, 4.6, .2], [4.5, 4.5, -.8], ease(x)), new THREE.Vector3(4.5, 4.1, -8.4));
};
function drawOverlay(t) {
  const P = (i, f) => { const s = i === 0 ? 0 : L[i].start - .05; const e = i < L.length - 1 ? L[i + 1].start - .05 : TOTAL; return s + (e - s) * f; };
  const hic = (a, dur = .55) => { if (t >= a && t < a + dur) bigText('HIC!', H * .17, '#ff9f1c', 1, 1 + .25 * Math.exp(-(t - a) * 12)); };
  hic(P(0, .55)); hic(P(1, .08), .5); hic(P(1, .55)); hic(P(2, .3)); hic(P(6, .6)); hic(P(7, .1), .6); hic(P(8, .08), .7);
  if (t >= P(4, .5) && t < P(5, 0)) bigText('BOO!', H * .17, '#9b59b6', 1, 1);
  if (t >= P(5, .5) - .05 && t < P(5, .95)) bigText('BOO!!!', H * .17, '#c0392b', 1, 1 + .2 * Math.exp(-(t - P(5, .5)) * 10));
  if (t >= P(9, 0) && t < P(10, 0)) { const f = (t - P(9, 0)) / (P(10, 0) - P(9, 0)); bigText(f < .33 ? 'SPIDERS!' : f < .66 ? 'GHOSTS!' : 'SINGING!', H * .17, '#2f8cff', 1, 1); }
  if (t >= P(12, .5) && t < P(13, 0)) bigText('TEACUP SIZE', H * .17, '#3e8e41', 1, 1);
  if (t >= P(13, .35)) bigText('GROUNDED!', H * .17, '#ff3b30', 1, 1);
}
