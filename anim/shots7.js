const TITLE = null;
const SHOTS = [];
function dogWalk(dg, t, sp = 12) { dg.legs.forEach((l, i) => l.rotation.x = Math.sin(t * sp + i * 1.6) * .6); dg.tail.rotation.y = Math.sin(t * 16) * .6; }
function turtleAt(x, y, z, s, ry = 0, t = 0, walk = false) {
  turtle.visible = true; turtle.position.set(x, y, z); turtle.scale.setScalar(s); turtle.rotation.set(0, ry, 0);
  tLegs.forEach((l, i) => l.position.y = .2 + (walk ? Math.max(0, Math.sin(t * 6 + i * 1.6)) * .2 : 0));
  tHead.rotation.y = Math.sin(t * 1.5) * .3;
}
// 0: pets grow the more you love them
SHOTS[0] = (u, d, t) => {
  const x = -10 + u * 3;
  dog2.visible = true; dog2.scale.setScalar(2.6); dog2.position.set(x + 4, .3, -6.2); dog2.rotation.y = Math.PI / 2; dogWalk(dog2, t, 8);
  place(kevin, x, .3, -7, Math.PI / 2).walk(t, 8); kevin.setFace('grin'); kevin.armR.rotation.x = -1.2;
  leash.visible = true; leashGeo.setFromPoints([new THREE.Vector3(x + 1.2, 3, -6.5), new THREE.Vector3(x + 9, 5.5, -6.2)]);
  aimSun(new THREE.Vector3(x, 0, -6), [-8, 26, 24]);
  cam(lerpV([x - 3, 4, 7], [x + 1, 4, 6.5], ease(u / d)), new THREE.Vector3(x + 3, 4, -6.5));
};
// 1: Kevin's dog is the size of a horse (riding)
SHOTS[1] = (u, d, t) => {
  const x = -6 + u * 4;
  dog2.visible = true; dog2.scale.setScalar(2.6); dog2.position.set(x, .3 + Math.abs(Math.sin(t * 8)) * .3, -6.2); dog2.rotation.y = Math.PI / 2; dogWalk(dog2, t, 14);
  sitAt(kevin, x - .4, dog2.position.y + 4.6, -6.2, Math.PI / 2); kevin.setFace('grin'); kevin.armR.rotation.z = 2.4 + Math.sin(t * 10) * .3;
  aimSun(new THREE.Vector3(x, 0, -6), [-8, 26, 24]);
  cam(lerpV([x + 4, 5, 6], [x + 6, 5.5, 5], ease(u / d)), new THREE.Vector3(x, 5, -6.2));
};
// 2: Linda's goldfish needs a swimming pool
SHOTS[2] = (u, d, t) => {
  const P = POOL;
  fish.visible = true; fish.scale.setScalar(2.6); const a = t * .9;
  fish.position.set(P.x - 1, 1.2 + Math.abs(Math.sin(t * 3)) * .4, P.z + Math.sin(t * 1.5) * .6); fish.rotation.set(0, Math.PI / 2 + Math.sin(t * 2) * .25, Math.sin(t * 3) * .1);
  fish.children[1].rotation.y = Math.sin(t * 10) * .4;
  place(linda, P.x - 7.8, .3, P.z - 2, Math.PI / 2); linda.setFace('grin'); linda.armR.rotation.z = 2.4;
  aimSun(new THREE.Vector3(P.x, 0, P.z), [-8, 26, 24]);
  cam(lerpV([P.x + 11, 6.5, P.z + 1], [P.x + 9.5, 6, P.z + .5], ease(u / d)), new THREE.Vector3(P.x - 2, 2, P.z));
};
// 3: Grandma's dog is bigger than her car
SHOTS[3] = (u, d, t) => {
  fcar.position.set(-4, 0, -2.3); fcar.rotation.set(0, 0, 0);
  dog2.visible = true; dog2.scale.setScalar(5.2); dog2.position.set(7, .3, -5); dog2.rotation.y = -Math.PI / 2 + .4; dog2.tail.rotation.y = Math.sin(t * 10) * .6;
  dog2.legs.forEach(l => l.rotation.x = 0);
  place(granny, 1, .3, -1, .3); granny.setFace('grin'); granny.armR.rotation.x = -1.4;
  leash.visible = true; leashGeo.setFromPoints([new THREE.Vector3(1.6, 2.5, .2), new THREE.Vector3(7 - 6.5, 10, -4)]);
  aimSun(new THREE.Vector3(2, 0, -3), [-8, 26, 24]);
  camera.fov = 58; camera.updateProjectionMatrix();
  camera.fov = 64; camera.updateProjectionMatrix();
  cam(lerpV([-7, 4, 8.5], [-6, 5, 8], ease(u / d)), new THREE.Vector3(2, 6.5, -3));
};
// 4: my pet, a tiny turtle named Pebble
SHOTS[4] = (u, d, t) => {
  const o = 400; setLights({ sunI: 3.0, hemiI: 1.2 });
  turtleAt(o + 1, .3, 1.5, .3, .4, t, true); turtle.position.x += u * .2;
  place(kid, o + 3.5, .3, -1, -Math.PI * .4); kid.setFace('grin'); kid.head.rotation.x = .4;
  aimSun(new THREE.Vector3(o, 0, 0), [10, 16, -30]);
  camera.fov = lerp(45, 30, ease(u / d)); camera.updateProjectionMatrix();
  cam(new THREE.Vector3(o + 1.5, 2.2, 6.5), new THREE.Vector3(o + 1.2, .5, 1.5));
};
// 5: same size for five years
SHOTS[5] = (u, d, t) => {
  const o = 400; const yr = Math.min(4, Math.floor(u / d * 5));
  setLights({ sunI: 3.0, hemiI: 1.2, windowSky: [0x9fd8ff, 0xffffff, 0xff9a5a, 0x7fbf6a, 0x9fd8ff][yr] });
  turtleAt(o + 1, .3, 1.5, .3, .4 + yr, t);
  aimSun(new THREE.Vector3(o, 0, 0), [10, 16, -30]);
  camera.fov = 30; camera.updateProjectionMatrix();
  cam(new THREE.Vector3(o + 1.5, 2.2, 6.5), new THREE.Vector3(o + 1.2, .5, 1.5));
};
// 6: everyone said I didn't love him enough
SHOTS[6] = (u, d, t) => {
  place(kid, 0, .3, -6.5, 0); kid.setFace('annoyed'); kid.armR.rotation.x = -1.3;
  turtleAt(-.05, 3.05, -4.6, .3, 0, t);
  [[kevin, -4.5, .5], [linda, 4.5, -.5], [granny, 6.5, -.8]].forEach(([c, x, ry], i) => { place(c, x, .3, -5.2, ry); c.setFace('grin'); c.armR.rotation.x = -1.4; c.g.rotation.z = Math.sin(t * 12 + i) * .04; });
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  cam(lerpV([0, 5, 7], [0, 4.6, 5.5], ease(u / d)), new THREE.Vector3(0, 3, -6));
};
// 7: hugs, snacks, bedtime stories
SHOTS[7] = (u, d, t) => {
  const part = u < d * .38 ? 0 : u < d * .62 ? 1 : 2;
  const o = 400;
  if (part < 2) {
    setLights({ sunI: 3.0, hemiI: 1.2 });
    place(kid, o + 2, .3, 0, 0); kid.setFace('grin');
    if (part === 0) { kid.armL.rotation.x = kid.armR.rotation.x = -1.7; kid.armL.rotation.z = -.35; kid.armR.rotation.z = .35; turtleAt(o + 2, 3.2, 2, .3, 0, t); }
    else { turtleAt(o + 2, .3, 2.6, .3, Math.PI, t); kid.armR.rotation.x = -1.2; books.visible = false;
      const lettuce = groceries; lettuce.visible = true; lettuce.scale.setScalar(.4); lettuce.position.set(o + 2, .3, 3.4); }
    aimSun(new THREE.Vector3(o, 0, 0), [10, 16, -30]);
    cam(new THREE.Vector3(o + 3, 4.5, 8.5), new THREE.Vector3(o + 2, 2.4, 1.5));
  } else {
    const k = 200; setSky('night'); setLights({ sunI: .4, hemiI: .7, sunCol: 0x8fa6ff, hemiSky: 0x5566aa, hemiGround: 0x332a22, windowSky: 0x101840 });
    place(kid, k - 8.5, 2.2, -.2, 0); kid.lieBack(); kid.setFace('smile'); kid.armL.rotation.x = kid.armR.rotation.x = -.6;
    books.visible = true; books.scale.setScalar(.35); books.position.set(k - 8.5, 3.8, -2.2);
    turtleAt(k - 7.2, 2.3, -6.5, .3, Math.PI, t);
    lampLight.intensity = 60; lampLight.position.set(k - 5, 6, -3);
    aimSun(new THREE.Vector3(k, 0, -3), [8, 30, 18]);
    cam(new THREE.Vector3(k - 3, 8, 4), new THREE.Vector3(k - 8, 2.5, -4));
  }
};
EXTRA_RESETS.push(() => { groceries.scale.setScalar(1); });
// 8: nothing worked
SHOTS[8] = (u, d, t) => {
  const o = 400; setLights({ sunI: 2.2, hemiI: 1.0 });
  sitAt(kid, o - 3, 1.9, -5.2, 0); kid.setFace('annoyed'); kid.head.rotation.x = .3;
  turtleAt(o + 0, .3, -1, .3, -.3, t);
  aimSun(new THREE.Vector3(o, 0, -3), [10, 16, -30]);
  cam(lerpV([o + 2, 5, 7], [o + 1.5, 4.6, 6], ease(u / d)), new THREE.Vector3(o - 1.5, 2.2, -3.5));
};
// 9: one night the whole house started shaking
SHOTS[9] = (u, d, t) => {
  setSky('night'); scene.background = new THREE.Color(0x0b1030);
  setLights({ sunI: .3, hemiI: .8, sunCol: 0x8fa6ff, hemiSky: 0x6070b0, hemiGround: 0x333a2a, windows: true, lamps: true });
  const sh = clamp((u - .4) / .4) * .35;
  aimSun(new THREE.Vector3(0, 0, -10), [10, 30, 20]);
  cam(new THREE.Vector3(5 + Math.sin(t * 47) * sh, 6 + Math.sin(t * 53) * sh, 8), new THREE.Vector3(Math.sin(t * 41) * sh, 5, -16));
};
// 10: Pebble wasn't small because I didn't love him (starts growing)
SHOTS[10] = (u, d, t) => {
  const o = 400; setSky('night'); setLights({ sunI: .3, hemiI: .7, sunCol: 0x8fa6ff, hemiSky: 0x6070b0, hemiGround: 0x333a2a, windowSky: 0x101840 });
  const k = ease(clamp(u / d)); turtleAt(o + 1, .3, 1, lerp(.3, 2.2, k), -.3, t);
  place(kid, o + 6, .3, 1.5, -Math.PI / 2); kid.setFace('shock'); kid.armL.rotation.z = -.6; kid.armR.rotation.z = .6;
  lampLight.intensity = 90; lampLight.position.set(o + 3, 8, 4);
  aimSun(new THREE.Vector3(o, 0, 0), [10, 16, -30]);
  const sh = .12; cam(new THREE.Vector3(o + 2 + Math.sin(t * 47) * sh, 5 + Math.sin(t * 53) * sh, 12), new THREE.Vector3(o + 2, 2, 0));
};
// 11: he was saving it all up (bursts)
SHOTS[11] = (u, d, t) => {
  const o = 400; setSky('night'); setLights({ sunI: .3, hemiI: .7, sunCol: 0x8fa6ff, hemiSky: 0x6070b0, hemiGround: 0x333a2a, windowSky: 0x101840 });
  const k = ease(clamp(u / d)); turtleAt(o + 1, .3, 1, lerp(2.2, 9, k), -.3, t);
  place(kid, o + 8, .3, 3, -Math.PI / 2); kid.setFace('shock'); kid.armL.rotation.z = -2.4; kid.armR.rotation.z = 2.4;
  lampLight.intensity = 160; lampLight.distance = 40; lampLight.position.set(o + 6, 12, 10);
  aimSun(new THREE.Vector3(o, 0, 0), [10, 16, -30]);
  const sh = .25; cam(new THREE.Vector3(o + 3 + Math.sin(t * 47) * sh, 7 + Math.sin(t * 53) * sh, 18), new THREE.Vector3(o + 2, 5, 0));
};
// 12: bigger than the whole town
SHOTS[12] = (u, d, t) => {
  setLights({ sunI: 2.8, hemiI: 1.5 });
  turtleAt(-6 + u * 3, .3, -40, 30, -.2, t, true);
  aimSun(new THREE.Vector3(0, 0, -20), [-6, 60, 40]);
  camera.fov = 55; camera.updateProjectionMatrix();
  cam(lerpV([45, 38, 60], [40, 44, 70], ease(u / d)), new THREE.Vector3(0, 16, -30));
};
// 13: and I ride him to school
SHOTS[13] = (u, d, t) => {
  setLights({ sunI: 2.8, hemiI: 1.5 });
  const tx = -3 + u * 3;
  turtleAt(tx, .3, -40, 30, -.2, t, true);
  const top = new THREE.Vector3(tx, .3 + .35 * 30 + .75 * 30 + .2, -40);
  sitAt(kid, top.x, top.y + .2, top.z, .5); kid.setFace('grin'); kid.armR.rotation.z = 2.4 + Math.sin(t * 10) * .4;
  books.visible = true; books.scale.setScalar(.5); books.position.set(top.x - 1.6, top.y, top.z);
  aimSun(top, [-6, 30, 30]);
  cam(lerpV([top.x + 8, top.y + 4, top.z + 10], [top.x + 6, top.y + 3, top.z + 8], ease(u / d)), new THREE.Vector3(top.x, top.y + 2, top.z));
};
function drawOverlay(t) {
  const s4 = L[4].start + .8;
  if (t > s4 && t < L[5].start) bigText('PEBBLE', H * .17, '#3e8e41', clamp((t - s4) / .1), 1);
  if (t >= L[5].start && t < L[6].start) { const yr = Math.min(5, 1 + Math.floor((t - L[5].start) / (L[6].start - L[5].start) * 5)); bigText('YEAR ' + yr, H * .17, '#2f8cff', 1, 1); }
}
