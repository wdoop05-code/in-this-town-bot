const TITLE = null;
const SHOTS = [];
const fl = (t, i, a = .5) => Math.sin(t * 1.6 + i * 1.3) * a;
// 0: gravity turns off for one minute every day (things floating)
SHOTS[0] = (u, d, t) => {
  const k = ease(clamp((u - .5) / 2));
  [[extras[0], -5, -6.5], [extras[1], 5, -7], [extras[2], 0, -5.2]].forEach(([c, x, z], i) => {
    place(c, x, .3 + k * (3 + i * 1.5) + fl(t, i) * k, z, i * 1.2 + t * .3 * k); c.setFace(k > .1 ? 'shock' : 'smile');
    c.g.rotation.z = k * (i - 1) * .5; c.armL.rotation.z = -k * 2.2; c.armR.rotation.z = k * 2.2;
  });
  fcar.position.set(8, k * 6 + fl(t, 3) * k, 2.3); fcar.rotation.set(k * .3, Math.PI + k * .4, k * .2);
  dog.visible = true; dog.position.set(-9, .3 + k * 4, -4); dog.rotation.set(k * .5, 1, k * .8);
  aimSun(new THREE.Vector3(0, 0, -4), [-8, 26, 24]);
  cam(lerpV([5, 4.5, 13], [5, 5.5, 14.5], ease(u / d)), new THREE.Vector3(0, 5, -5));
};
// 1: at noon the alarm goes off
SHOTS[1] = (u, d, t) => {
  setLights({ sunI: 2.8, hemiI: 1.6 });
  aimSun(new THREE.Vector3(0, 0, 0), [-6, 40, 30]);
  cam(new THREE.Vector3(Math.sin(t * 40) * .15, 30, 32), new THREE.Vector3(0, 2, -10));
};
// 2: everybody grabs onto something
SHOTS[2] = (u, d, t) => {
  const pts = [[extras[0], 11, -8.2, Math.PI], [extras[1], -11, -8.2, Math.PI], [extras[2], 33, -8.2, Math.PI]];
  pts.forEach(([c, x, z, ry], i) => { place(c, x, 2.0 + fl(t, i, .3), z + 4.6, ry); c.g.rotation.order = 'YXZ'; c.g.rotation.x = 1.1; c.armL.rotation.x = c.armR.rotation.x = -2.9; c.setFace('shock'); });
  place(extras[3], 4, .9 + fl(t, 4, .3), -4.2, Math.PI); extras[3].g.rotation.order = 'YXZ'; extras[3].g.rotation.x = 1.2; extras[3].armL.rotation.x = extras[3].armR.rotation.x = -2.8; extras[3].setFace('annoyed');
  aimSun(new THREE.Vector3(5, 0, -6), [-8, 26, 24]);
  cam(lerpV([-8, 8, 6], [16, 8, 6], ease(u / d)), new THREE.Vector3(lerp(-4, 20, ease(u / d)), 3, -6));
};
// 3: Kevin hugs a lamp post
SHOTS[3] = (u, d, t) => {
  place(kevin, 11, 4.0 + fl(t, 1, .2), -3.6, Math.PI); kevin.g.rotation.order = 'YXZ'; kevin.g.rotation.x = 1.3 + fl(t, 2, .1);
  kevin.armL.rotation.x = kevin.armR.rotation.x = -3.0; kevin.setFace('shock');
  aimSun(new THREE.Vector3(11, 0, -8), [-8, 26, 24]);
  cam(lerpV([19, 6.5, 3], [18, 6.5, 2], ease(u / d)), new THREE.Vector3(11, 5, -6));
};
// 4: Linda ties her dog to the fence
SHOTS[4] = (u, d, t) => {
  place(linda, -14, .9 + fl(t, 1, .3), -4.1, Math.PI); linda.g.rotation.order = 'YXZ'; linda.g.rotation.x = 1.2;
  linda.armL.rotation.x = linda.armR.rotation.x = -2.9; linda.setFace('annoyed');
  dog.visible = true; const dp = new THREE.Vector3(-10, 5.5 + fl(t, 3, .6), -6.5); dog.position.copy(dp); dog.rotation.set(.4 + fl(t, 2, .2), .8, .5);
  dog.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 16 + i) * .6);
  leash.visible = true; leashGeo.setFromPoints([new THREE.Vector3(-11.5, .95, -9), dp.clone().add(new THREE.Vector3(0, 1.6, .8))]);
  aimSun(new THREE.Vector3(-12, 0, -8), [-8, 26, 24]);
  cam(lerpV([-9, 5, 6], [-10, 5.5, 4.5], ease(u / d)), new THREE.Vector3(-12, 3.2, -8));
};
// 5: Grandma just sits on her car
SHOTS[5] = (u, d, t) => {
  fcar.position.set(-2, 0, -2.3); fcar.rotation.set(0, 0, 0);
  sitAt(granny, -2.3, 3.4, -2.3, 0); granny.setFace('smile');
  granny.armL.rotation.x = granny.armR.rotation.x = -1.1; granny.armL.rotation.z = .7; granny.armR.rotation.z = -.7;
  [[extras[0], -8, 7], [extras[1], 5, 9]].forEach(([c, x, y], i) => { place(c, x, y + fl(t, i), -4 - i * 2, t * .5 + i); c.g.rotation.z = t * .7 + i; c.setFace('shock'); });
  aimSun(new THREE.Vector3(-2, 0, -2), [-8, 26, 24]);
  cam(lerpV([-1, 5.5, 9], [-1.5, 5.2, 7.5], ease(u / d)), new THREE.Vector3(-2, 4.2, -2.3));
};
// 6: but today... I forgot
SHOTS[6] = (u, d, t) => {
  const k = ease(clamp((u - .5) / 1.2));
  place(kid, 0, .3 + k * 2.2, -6.5, 0); kid.setFace(k > .05 ? 'shock' : 'smile');
  kid.armL.rotation.z = -k * 1.4; kid.armR.rotation.z = k * 1.4; kid.legL.rotation.x = k * .4; kid.legR.rotation.x = -k * .3;
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  cam(lerpV([0, 4, 3], [0, 4.5, 2.5], ease(u / d)), new THREE.Vector3(0, 3 + k * 2, -6.5));
};
// 7: floated past the houses, trees, into the clouds
SHOTS[7] = (u, d, t) => {
  const p = ease(u / d); const y = lerp(3, 62, p);
  place(kid, 0, y, -6.5, t * .4); kid.setFace('shock'); kid.armL.rotation.z = -1.8 + fl(t, 1, .3); kid.armR.rotation.z = 1.8 + fl(t, 2, .3); kid.g.rotation.z = fl(t, 3, .3);
  aimSun(new THREE.Vector3(0, y, -6), [-8, 26, 24]);
  camera.fov = 58; camera.updateProjectionMatrix();
  cam(new THREE.Vector3(7, y + 5, 7), new THREE.Vector3(0, y + 1, -6.5));
};
// 8: then the minute ended (others drop)
SHOTS[8] = (u, d, t) => {
  const k = clamp(u / .5); const fall = k * k;
  [[extras[0], -8, 7], [extras[1], 5, 9], [extras[2], 1, 5]].forEach(([c, x, y], i) => { place(c, x, lerp(y, .3, fall), -5 - i, i); c.setFace('shock'); });
  fcar.position.set(10, lerp(7, 0, fall), 2.3);
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  cam(new THREE.Vector3(Math.sin(t * 50) * .2 * (u > .5 && u < .8 ? 1 : 0), 5, 14), new THREE.Vector3(0, 3, -5));
};
// 9: everyone waited for me to fall
SHOTS[9] = (u, d, t) => {
  [[kevin, -3], [linda, 0], [granny, 3], [extras[0], -6], [extras[1], 6]].forEach(([c, x], i) => { place(c, x, .3, -2 - (i % 2), -x * .04); c.head.rotation.x = -.7; c.setFace('shock'); });
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  camera.fov = 60; camera.updateProjectionMatrix();
  cam(new THREE.Vector3(4, 2.2, 8.5), new THREE.Vector3(0, 7, -4));
};
// 10: but I didn't (sitting on air in the clouds)
SHOTS[10] = (u, d, t) => {
  sitAt(kid, 0, 64 + fl(t, 1, .4), -6.5, 0); kid.setFace('smile');
  const s = ease(clamp((u - .2) / .4)); kid.armL.rotation.z = -s * .9; kid.armR.rotation.z = s * .9; kid.armL.rotation.x = kid.armR.rotation.x = -s * .6;
  aimSun(new THREE.Vector3(0, 62, -6), [-8, 26, 24]);
  cam(lerpV([3, 68, 4], [2.5, 67, 3], ease(u / d)), new THREE.Vector3(0, 64, -6.5));
};
// 11: gravity forgot about me (lounging in the sky)
SHOTS[11] = (u, d, t) => {
  place(kid, 0, 63 + fl(t, 1, .4), -4, Math.PI / 2); kid.g.rotation.order = 'YXZ'; kid.lieBack(); kid.g.rotation.x = -Math.PI / 2 + .3;
  kid.armL.rotation.x = kid.armR.rotation.x = -3; kid.setFace('grin');
  aimSun(new THREE.Vector3(0, 62, -6), [-8, 26, 24]);
  camera.fov = 55; camera.updateProjectionMatrix();
  cam(lerpV([10, 67, 10], [6, 66, 8], ease(u / d)), new THREE.Vector3(-1, 63.5, -4));
};
// 12: the only kid who floats to school
SHOTS[12] = (u, d, t) => {
  const x = -8 + u * 3;
  place(kid, x, 7 + fl(t, 1, .4), -5, Math.PI / 2).walk(t, 4, .5); kid.setFace('grin'); kid.g.rotation.z = -.15;
  books.visible = true; books.scale.setScalar(.6); books.position.set(x - 1.2, 7 + fl(t, 1, .4) + 3, -5.6);
  [[kevin, -2], [linda, 3], [extras[2], 7]].forEach(([c, xx], i) => { place(c, xx + u * 2.4, .3, -6.8 - (i % 2) * .5, Math.PI / 2).walk(t + i); c.head.rotation.x = -.4; c.setFace('smile'); });
  aimSun(new THREE.Vector3(x, 0, -6), [-8, 26, 24]);
  camera.fov = 62; camera.updateProjectionMatrix();
  cam(lerpV([x - 3, 6, 8.5], [x, 6.5, 8.5], ease(u / d)), new THREE.Vector3(x + 1, 6.5, -6));
};
// 13: Grandma ties me to the mailbox at night
SHOTS[13] = (u, d, t) => {
  setSky('night'); scene.background = new THREE.Color(0x0b1030);
  setLights({ sunI: .3, hemiI: .8, sunCol: 0x8fa6ff, hemiSky: 0x6070b0, hemiGround: 0x333a2a, windows: true, lamps: true });
  const kp = new THREE.Vector3(2 + fl(t, 1, .4), 9 + fl(t, 2, .5), -7);
  place(kid, kp.x, kp.y, kp.z, Math.PI / 2); kid.g.rotation.order = 'YXZ'; kid.lieBack(); kid.setFace('sleep');
  showZzz(new THREE.Vector3(kp.x - 4.5, kp.y + 1.5, kp.z), t, 1);
  stringLine.visible = true; stringGeo.setFromPoints([new THREE.Vector3(3.5, 3.9, -8.4), new THREE.Vector3(kp.x + .4, kp.y + .5, kp.z)]);
  place(granny, 6.5, .3, -6.5, -Math.PI / 2 - .3); granny.setFace('smile'); granny.armR.rotation.z = 2.4 + Math.sin(t * 6) * .3;
  lampLight.intensity = 60; lampLight.position.set(3, 10, -2); lampLight.color.set(0xffe0a0);
  aimSun(new THREE.Vector3(2, 0, -7), [10, 30, 20]);
  cam(lerpV([6, 5, 12], [5.5, 5.5, 11], ease(u / d)), new THREE.Vector3(1.5, 7.5, -7));
};
function drawOverlay(t) {
  const a1 = L[1].start, e = L[8].start;
  if (t > a1 && t < L[2].start) {
    const blink = Math.floor(t * 4) % 2 === 0;
    bigText('GRAVITY OFF', H * .17, blink ? '#ff3b30' : '#b0201a', clamp((t - a1) / .1), 1);
  } else if (t >= L[2].start && t < e) {
    const left = Math.max(0, 59 - Math.floor((t - L[2].start) * 4.3));
    bigText('0:' + String(left).padStart(2, '0'), H * .12, '#ff3b30', 1, .8);
  } else if (t >= e && t < L[9].start) bigText('GRAVITY ON', H * .17, '#29b34a', clamp((t - e) / .1), 1);
}
