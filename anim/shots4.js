const TITLE = null;
EXTRA_RESETS.push(() => { dogBed.visible = false; dog.rotation.x = 0; table.visible = false; storeBox.visible = false; phone.visible = false; });
// dining table in Grandma's room
const table = at(new THREE.Group(), 300 + 3, 0, -1);
table.add(at(box(8, .4, 4.5, mat(0xa0683f)), 0, 3.2, 0));
for (const [x, z] of [[-3.6, -1.9], [3.6, -1.9], [-3.6, 1.9], [3.6, 1.9]]) table.add(at(box(.4, 3, .4, mat(0x7a4a2c)), x, 1.5, z));
table.add(at(box(7.6, .05, 4, mat(0xffffff), false), 0, 3.43, 0));
const plate = at(new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.1, .12, 24), mat(0xffffff)), -1, 3.5, .6); table.add(plate);
const loaf = at(box(1.6, .8, 1, mat(0x7a3b1c)), -1, 3.95, .6); table.add(loaf); table.add(at(box(1.62, .12, 1.02, mat(0xc0392b)), -1, 4.38, .6));
const fork = new THREE.Group(); fork.add(at(box(.18, .06, 1.2, mat(0xb8c0c8)), 0, 0, 0)); fork.add(at(box(.4, .06, .35, mat(0xb8c0c8)), 0, 0, -.75));
for (const x of [-.15, -.05, .05, .15]) fork.add(at(box(.05, .06, .4, mat(0xb8c0c8)), x, 0, -1.1));
fork.position.set(.9, 3.5, .9); fork.rotation.y = .4; table.add(fork);
const chair2 = at(new THREE.Group(), 300 + 2, 0, 3.4); chair2.add(at(box(2.6, .4, 2.4, mat(0x7a4a2c)), 0, 2, 0)); chair2.add(at(box(2.6, 3, .4, mat(0x7a4a2c)), 0, 3.6, 1.1));
for (const [x, z] of [[-1.1, -1], [1.1, -1], [-1.1, 1], [1.1, 1]]) chair2.add(at(box(.3, 2, .3, mat(0x7a4a2c)), x, 1, z)); scene.add(chair2);
scene.add(table);
const boxTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 320; const g = c.getContext('2d');
  g.fillStyle = '#e53935'; g.fillRect(0, 0, 512, 320); g.fillStyle = '#fff'; g.fillRect(16, 16, 480, 288);
  g.textAlign = 'center'; g.fillStyle = '#e53935'; g.font = '58px "Archivo Black"'; g.fillText('STORE', 256, 100); g.fillText('BOUGHT', 256, 170);
  g.fillStyle = '#222'; g.font = '44px "Archivo Black"'; g.fillText('MEATLOAF', 256, 245); g.font = '28px "Archivo Black"'; g.fillStyle = '#e53935'; g.fillText('$4.99', 256, 290);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const storeBox = new THREE.Group(); storeBox.add(at(box(3.2, 2, 1.4, mat(0xe53935)), 0, 1, 0));
storeBox.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.94), new THREE.MeshLambertMaterial({ map: boxTex })), 0, 1, .71));
storeBox.position.set(300 + 4.4, 3.4, -2.2); storeBox.rotation.y = -.35; scene.add(storeBox);
const phone = box(.5, .8, .12, mat(0x111111)); scene.add(phone);

const SHOTS = [];
function shrinkTo(c, s) { c.g.scale.setScalar(s); }
function sitAt(c, x, seatY, z, ry, s = 1) { place(c, x, seatY - 2 * s, z, ry); c.g.scale.setScalar(s); c.sit(); }
const tableTop = 3.45;
// 0: every lie makes you shrink
SHOTS[0] = (u, d, t) => {
  place(extras[1], 2.5, .3, -7, -Math.PI / 2 - .2); extras[1].setFace('shock');
  place(extras[0], -1.8, .3, -6.6, Math.PI / 2 + .2);
  const k = ease(clamp((u - .7) / .9)); shrinkTo(extras[0], lerp(1, .35, k)); extras[0].setFace(k > 0 ? 'shock' : 'grin');
  extras[0].armR.rotation.x = -.8 + Math.sin(t * 10) * .3 * (1 - k);
  place(kid, 6.5, .3, -4, -Math.PI / 2 - .6); kid.setFace('shock');
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  cam(lerpV([0, 4.5, 8], [0, 4, 6], ease(u / d)), new THREE.Vector3(.5, 2.4, -6.6));
};
// 1: Kevin said his dog ate his homework
SHOTS[1] = (u, d, t) => {
  const k = ease(clamp((u - .6) / 1.4));
  place(kevin, 0, .3, -6.5, 0); shrinkTo(kevin, lerp(1, .32, k)); kevin.setFace(k > .1 ? 'shock' : 'grin');
  kevin.armR.rotation.x = -1 + Math.sin(t * 9) * .2; kevin.armR.rotation.z = .3;
  dog.visible = true; dog.position.set(3, .3, -6.2); dog.rotation.y = -.6; dog.tail.rotation.y = Math.sin(t * 15) * .6;
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  cam(lerpV([1, 4.2, 4], [1, lerp(4, 2.4, k), 2.2], ease(u / d)), new THREE.Vector3(.8, lerp(3, 1.4, k), -6.5));
};
// 2: rides the dog to school
SHOTS[2] = (u, d, t) => {
  const x = -10 + u * 7;
  dog.visible = true; dog.position.set(x, .3 + Math.abs(Math.sin(t * 10)) * .25, -6.5); dog.rotation.y = Math.PI / 2;
  dog.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 20 + i * 1.6) * .8); dog.tail.rotation.y = Math.sin(t * 22) * .7;
  sitAt(kevin, x - .2, dog.position.y + 1.85, -6.5, Math.PI / 2, .32); kevin.setFace('grin');
  kevin.armL.rotation.z = -2.4; kevin.armR.rotation.z = 2.4 + Math.sin(t * 12) * .3;
  books.visible = true; books.scale.setScalar(.3); books.position.set(x - .9, dog.position.y + 1.9, -6.5);
  aimSun(new THREE.Vector3(x, 0, -6), [-8, 26, 24]);
  cam(new THREE.Vector3(x + 1, 2.6, -1.5), new THREE.Vector3(x + .5, 1.8, -6.5));
};
EXTRA_RESETS.push(() => books.scale.setScalar(1));
// 3: Linda texted, I'm five minutes away
SHOTS[3] = (u, d, t) => {
  setSky('day'); const o = 200;
  const k = ease(clamp((u - .8) / 1.4)), s = lerp(1, .55, k);
  place(linda, o - 8.5, 1.9 + .5 * s, -.2 - (1 - s) * 2, 0); linda.lieBack(); shrinkTo(linda, s); linda.setFace('grin');
  linda.armR.rotation.x = -2.6; linda.armR.rotation.z = .35;
  phone.visible = true; const hp = new THREE.Vector3(1.1, 3.85 + 2.2, 0).multiplyScalar(s);
  phone.position.set(o - 8.5 + 1.2 * s, 2.4 + 5.3 * s * .45 + .9, -.2 - (1 - s) * 2 - 3.4 * s); phone.rotation.x = -.4;
  aimSun(new THREE.Vector3(o, 0, -3), [8, 30, 18]);
  cam(lerpV([o - 4, 8, 4], [o - 5, 7.5, 2.5], ease(u / d)), new THREE.Vector3(o - 8.5, 2.6, -3));
};
// 4: she was still in bed (wide)
SHOTS[4] = (u, d, t) => {
  const o = 200; const s = .55;
  place(linda, o - 8.5, 1.9 + .5 * s, -.2 - (1 - s) * 2, 0); linda.lieBack(); shrinkTo(linda, s); linda.setFace('shock');
  aimSun(new THREE.Vector3(o, 0, -3), [8, 30, 18]);
  cam(lerpV([o + 6, 12, 12], [o + 8, 13, 14], ease(u / d)), new THREE.Vector3(o - 4, 2, -3));
};
// 5: the mayor gave a speech
SHOTS[5] = (u, d, t) => {
  podium.visible = true; podium.position.set(0, 0, -7);
  place(mayor, 0, .3, -9.2, 0); mayor.setFace('grin'); mayor.armR.rotation.x = -1.5 + Math.sin(t * 9) * .3; mayor.armL.rotation.x = -1.2 + Math.cos(t * 7) * .3;
  const crowd = [kevin, linda, granny, extras[0], extras[1], extras[2], extras[3]];
  crowd.forEach((c, i) => { place(c, -9 + i * 3, .3, -1 - (i % 2) * 1.8, Math.PI + (i - 3) * .08); c.setFace('annoyed'); });
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  cam(lerpV([-6, 13, 9], [-4, 12, 7], ease(u / d)), new THREE.Vector3(0, 4.5, -8.5));
};
// 6: now he's three inches tall
SHOTS[6] = (u, d, t) => {
  podium.visible = true; podium.position.set(0, 0, -7);
  place(mayor, 0, 3.45, -7.3, 0); shrinkTo(mayor, .22); mayor.setFace('shock'); mayor.armR.rotation.z = 2.5 + Math.sin(t * 14) * .3; mayor.armL.rotation.z = -2.5 - Math.sin(t * 14) * .3;
  [[kevin, -4.2], [linda, 4.2]].forEach(([c, x]) => { place(c, x, .3, -4, Math.PI + (x > 0 ? .5 : -.5)); c.g.rotation.x = .2; c.setFace('shock'); });
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  camera.fov = 50; camera.updateProjectionMatrix();
  cam(lerpV([0, 5.5, 2], [0, 5, .5], ease(u / d)), new THREE.Vector3(0, 4, -7.3));
};
EXTRA_RESETS.push(() => [kevin, linda, granny].forEach(c => c.g.rotation.x = 0));
// 7: I'm the tallest kid in town
SHOTS[7] = (u, d, t) => {
  const x = -4 + u * 2.2;
  place(kid, x, .3, -6.5, Math.PI / 2 - .5).walk(t, 6, .5); shrinkTo(kid, 1.75); kid.setFace('grin');
  [[extras[2], 6], [extras[3], 9.5], [kevin, -9]].forEach(([c, ex], i) => { place(c, ex, .3, -4.5 - i, i === 2 ? .6 : -.7); c.setFace('shock'); c.head.rotation.x = -.5; });
  shrinkTo(kevin, .32);
  aimSun(new THREE.Vector3(x, 0, -6), [-8, 26, 24]);
  camera.fov = 58; camera.updateProjectionMatrix();
  cam(lerpV([x - 1, 2, 9], [x + 1, 2, 8.5], ease(u / d)), new THREE.Vector3(x + 1, 6, -6.5));
};
// grandma dinner helpers
function dinner(o, kidS = 1, grS = 1, onTable = false) {
  table.visible = true;
  if (!onTable) {
    sitAt(kid, o + 2, 2.2, 3.4, Math.PI, kidS);
    place(granny, o + 3.5, .3, -5.5, 0); shrinkTo(granny, grS);
  }
}
// 8: Grandma made her famous meatloaf
SHOTS[8] = (u, d, t) => {
  const o = 300; setLights({ sunI: 2.6, hemiI: 1.3 }); dinner(o);
  kid.setFace('smile'); granny.setFace('grin'); granny.armL.rotation.z = -2.5; granny.armR.rotation.z = 2.5;
  aimSun(new THREE.Vector3(o, 0, 0), [14, 30, 20]);
  cam(lerpV([o + 10, 9, 8], [o + 9, 8, 6.5], ease(u / d)), new THREE.Vector3(o + 2.5, 3.6, -1));
};
// 9: she asked how it tasted
SHOTS[9] = (u, d, t) => {
  const o = 300; setLights({ sunI: 2.6, hemiI: 1.3 }); dinner(o);
  granny.setFace('smile'); granny.head.rotation.z = .2; granny.armR.rotation.x = -1;
  kid.setFace('annoyed'); kid.head.rotation.x = Math.sin(t * 16) * .06; kid.armR.rotation.x = -1.4;
  aimSun(new THREE.Vector3(o, 0, 0), [14, 30, 20]);
  cam(lerpV([o + 1, 7.5, 9], [o + 1.5, 7, 7.5], ease(u / d)), new THREE.Vector3(o + 3.5, 5, -5));
};
// 10: I said... it's delicious
SHOTS[10] = (u, d, t) => {
  const o = 300; setLights({ sunI: 2.6, hemiI: 1.3 }); dinner(o);
  kid.setFace(u > .6 ? 'grin' : 'annoyed'); kid.armR.rotation.x = -1.5; kid.armR.rotation.z = u > .6 ? .4 : 0;
  aimSun(new THREE.Vector3(o, 0, 0), [14, 30, 20]);
  camera.fov = 45; camera.updateProjectionMatrix();
  cam(lerpV([o + 3, 6.4, -3.4], [o + 2.8, 6.2, -2.6], ease(u / d)), new THREE.Vector3(o + 2, 5, 3.4));
};
// 11: I shrank to the size of a fork
SHOTS[11] = (u, d, t) => {
  const o = 300; setLights({ sunI: 2.6, hemiI: 1.3 });
  const k = ease(clamp(u / 1.1)); dinner(o, lerp(1, .3, k));
  kid.setFace('shock'); kid.armL.rotation.z = -.6; kid.armR.rotation.z = .6;
  aimSun(new THREE.Vector3(o, 0, 0), [14, 30, 20]);
  camera.fov = 42; camera.updateProjectionMatrix();
  cam(lerpV([o + 5, 6.2, -3.4], [o + 4.5, lerp(6, 4.6, k), -2.8], ease(u / d)), new THREE.Vector3(o + 2, lerp(4.6, 2.6, k), 3.4));
};
// 12: but so did Grandma
SHOTS[12] = (u, d, t) => {
  const o = 300; setLights({ sunI: 2.6, hemiI: 1.3 });
  const k = ease(clamp(u / .9)); dinner(o, .3, lerp(1, .3, k));
  granny.setFace('shock'); kid.setFace('shock');
  aimSun(new THREE.Vector3(o, 0, 0), [14, 30, 20]);
  cam(lerpV([o + 8.5, 5.5, -8.2], [o + 7.5, lerp(5.5, 3.5, k), -8.2], ease(u / d)), new THREE.Vector3(o + 3.5, lerp(4, 1.2, k), -5.5));
};
// 13: she bought it at the store (box reveal)
SHOTS[13] = (u, d, t) => {
  const o = 300; setLights({ sunI: 2.6, hemiI: 1.3 }); table.visible = true; storeBox.visible = true;
  place(kid, o + 2.8, tableTop, .6, -.9); shrinkTo(kid, .3); kid.setFace('annoyed');
  place(granny, o + 6, tableTop, .8, .5); shrinkTo(granny, .3); granny.setFace(u > 1 ? 'grin' : 'shock');
  granny.armR.rotation.z = u > 1 ? .9 : 0; granny.armL.rotation.z = u > 1 ? -.9 : 0;
  aimSun(new THREE.Vector3(o + 3, 0, 0), [14, 30, 20]);
  camera.fov = 42; camera.updateProjectionMatrix();
  cam(lerpV([o + 3.2, 5.2, 6.5], [o + 4, 5.4, 5.5], ease(u / d)), new THREE.Vector3(o + 4.6, 4.2, -1.4));
};
// 14: should I make part two?
SHOTS[14] = (u, d, t) => {
  const o = 300; setLights({ sunI: 2.6, hemiI: 1.3 }); table.visible = true; storeBox.visible = true;
  place(kid, o + 3.2, tableTop, .6, -.2); shrinkTo(kid, .3); kid.setFace('grin'); kid.armR.rotation.z = 2.4 + Math.sin(t * 10) * .4;
  place(granny, o + 4.4, tableTop, .8, -.4); shrinkTo(granny, .3); granny.setFace('grin'); granny.armL.rotation.z = -2.4 - Math.sin(t * 10) * .4;
  aimSun(new THREE.Vector3(o + 3, 0, 0), [14, 30, 20]);
  camera.fov = 38; camera.updateProjectionMatrix();
  cam(lerpV([o + 4, 4.6, 5.5], [o + 3.9, 4.4, 4.6], ease(u / d)), new THREE.Vector3(o + 3.8, 4, .5));
};
function drawOverlay(t) {
  const s3 = L[3].start + .1, e3 = L[4].start;
  if (t > s3 && t < e3) {
    const a = clamp((t - s3) / .15);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2 + 60, H * .2); ctx.scale(.85 + .15 * a, .85 + .15 * a);
    ctx.fillStyle = '#2f8cff'; ctx.beginPath(); ctx.roundRect(-230, -60, 460, 120, 46); ctx.fill();
    ctx.beginPath(); ctx.moveTo(180, 40); ctx.lineTo(230, 80); ctx.lineTo(150, 55); ctx.fill();
    ctx.font = '38px "Archivo Black"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
    ctx.fillText("I'M 5 MIN AWAY!", 0, 4); ctx.restore();
  }
}
