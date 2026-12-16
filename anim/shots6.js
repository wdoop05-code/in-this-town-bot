const TITLE = null;
const SHOTS = [];
function sneezePose(c, k) { // k: 0..1 build-up then snap
  const back = Math.sin(clamp(k / .7) * Math.PI / 2) * .5;
  c.head.rotation.x = k < .7 ? -back : .4; c.setFace(k < .7 ? 'annoyed' : 'shock');
}
// 0: every time you sneeze, you teleport
SHOTS[0] = (u, d, t) => {
  const sn = clamp((u - .3) / 1.1);
  if (sn < 1) { place(extras[0], -3, .3, -6.5, .3); sneezePose(extras[0], sn); }
  poof(new THREE.Vector3(-3, 3, -6.5), (u - 1.4) / .6, 1.2);
  if (u > 1.6) { place(extras[0], 6, .3, -5, -.4); extras[0].setFace('shock'); }
  poof(new THREE.Vector3(6, 3, -5), (u - 1.6) / .6, 1.2);
  place(kid, 1.5, .3, -3, Math.PI * .1); kid.setFace(u > 1.4 ? 'shock' : 'smile');
  aimSun(new THREE.Vector3(0, 0, -5), [-8, 26, 24]);
  cam(lerpV([1, 5, 9], [1, 4.6, 7.5], ease(u / d)), new THREE.Vector3(1.5, 2.8, -5.5));
};
// 1: Kevin sneezed while walking his dog
SHOTS[1] = (u, d, t) => {
  const x = -6 + Math.min(u, 1.2) * 2.2;
  const sn = clamp((u - .6) / .8);
  if (sn < 1) { place(kevin, x, .3, -6.8, Math.PI / 2).walk(t, 8, (1 - sn) * .6); sneezePose(kevin, sn); kevin.armR.rotation.x = -.6;
    leash.visible = true; leashGeo.setFromPoints([new THREE.Vector3(x + 1.2, 2.1, -6.4), new THREE.Vector3(x + 5.2, 2.1, -6.2)]); }
  poof(new THREE.Vector3(x, 3, -6.8), (u - 1.4) / .6, 1.3);
  dog.visible = true; dog.position.set(x + 5, .3, -6.2); dog.rotation.y = u > 1.5 ? -.4 : Math.PI / 2;
  dog.legs.forEach((l, i) => l.rotation.x = u < 1.2 ? Math.sin(t * 14 + i * 1.6) * .6 : 0);
  aimSun(new THREE.Vector3(x, 0, -6), [-8, 26, 24]);
  cam(lerpV([x - 2, 4.6, 6], [x, 4.4, 5], ease(u / d)), new THREE.Vector3(x + 2.5, 2.6, -6.5));
};
// 2: he landed in the mayor's swimming pool
SHOTS[2] = (u, d, t) => {
  const P = POOL;
  poof(new THREE.Vector3(P.x - 1, 3, P.z), u / .6, 1.3, 0x9fe3ff);
  if (u > .15) { place(kevin, P.x - 1, -1.9 + Math.sin(t * 5) * .15, P.z, .3); kevin.setFace('shock'); kevin.armL.rotation.z = -2.2; kevin.armR.rotation.z = 2.2 + Math.sin(t * 12) * .3; }
  sitAt(mayor, P.x, 1.2, P.z + 6.2, Math.PI); mayor.g.rotation.x = 0; mayor.setFace('shock'); mayor.g.rotation.y = Math.PI;
  aimSun(new THREE.Vector3(P.x, 0, P.z), [-8, 26, 24]);
  cam(lerpV([P.x + 5, 7, P.z - 10], [P.x + 4, 6, P.z - 8.5], ease(u / d)), new THREE.Vector3(P.x, 1.5, P.z + 2));
};
// 3: Grandma sneezed at the grocery store
SHOTS[3] = (u, d, t) => {
  const S = new THREE.Vector3(-98, 0, -10.5);
  const sn = clamp((u - .7) / .9);
  if (sn < 1) { place(granny, S.x + 2, .3, S.z, -.2); sneezePose(granny, sn); carry(granny, groceries, t); }
  poof(new THREE.Vector3(S.x + 2, 3, S.z), (u - 1.6) / .6, 1.3);
  aimSun(new THREE.Vector3(S.x, 0, S.z), [-8, 26, 24]);
  cam(lerpV([S.x + 7, 5.5, S.z + 10], [S.x + 6, 5, S.z + 8.5], ease(u / d)), new THREE.Vector3(S.x + 1, 3.5, S.z - 2));
};
// 4: she ended up on our couch, with the groceries
SHOTS[4] = (u, d, t) => {
  const o = 400; setLights({ sunI: 3.0, hemiI: 1.2 });
  poof(new THREE.Vector3(o - 3, 3, -5), u / .6, 1.3);
  if (u > .15) { sitAt(granny, o - 3.5, 1.9, -5.2, 0); granny.setFace(u > 1.3 ? 'smile' : 'shock'); }
  if (u > 1.2) { groceries.visible = true; groceries.position.set(o - .8, 1.9, -5); }
  place(kid, o + 3, .3, -1, -Math.PI * .65); kid.setFace('shock');
  aimSun(new THREE.Vector3(o, 0, -3), [10, 16, -30]);
  cam(lerpV([o + 1, 6.5, 11], [o, 6, 9], ease(u / d)), new THREE.Vector3(o - 1.5, 2.6, -4));
};
// 5: everyone is super careful (masks)
SHOTS[5] = (u, d, t) => {
  masks.forEach(m => m.visible = true);
  [[kevin, -5.4], [linda, -1.8], [extras[0], 1.8], [extras[1], 5.4]].forEach(([c, x], i) => { place(c, x, .3, -7.5 + (i % 2) * .8 + u * 1.2, 0).walk(t + i, 7, .5); c.setFace('annoyed'); });
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  cam(lerpV([0, 4.5, 8], [0, 4.2, 6.5], ease(u / d)), new THREE.Vector3(0, 3, -6.5));
};
// 6: then the pollen storm hit
SHOTS[6] = (u, d, t) => {
  setSky('sunset'); scene.background = new THREE.Color(0xe8d070); setLights({ sunI: 2.4, hemiI: 1.4, sunCol: 0xffe08a, hemiSky: 0xffeaa0 });
  rain.material.color.set(0xffe14d); updRain(t * .35, 0, -4);
  aimSun(new THREE.Vector3(0, 0, 0), [-6, 40, 30]);
  cam(lerpV([16, 22, 24], [8, 16, 18], ease(u / d)), new THREE.Vector3(0, 3, -10));
};
function pollenDay(t, cx = 0, cz = -5) { setSky('sunset'); scene.background = new THREE.Color(0xe8d070); setLights({ sunI: 2.4, hemiI: 1.4, sunCol: 0xffe08a, hemiSky: 0xffeaa0 }); rain.material.color.set(0xffe14d); updRain(t * .35, cx, cz); }
// 7: everyone started sneezing at once
SHOTS[7] = (u, d, t) => {
  pollenDay(t);
  const ppl = [[kevin, -6, -6.5], [linda, -2, -7.2], [granny, 2, -6.3], [extras[0], 6, -7], [extras[1], -4, -4.5], [extras[2], 4, -4.4]];
  ppl.forEach(([c, x, z], i) => { const sn = clamp((u - .2 - i * .12) / .9); if (sn < 1) { place(c, x, .3, z, (rnd(i) - .5)); sneezePose(c, sn); } poof(new THREE.Vector3(x, 3, z), (u - 1.1 - i * .12) / .5, 1); });
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  cam(lerpV([0, 6, 9], [0, 5.5, 7.5], ease(u / d)), new THREE.Vector3(0, 2.8, -6));
};
// 8: popping up everywhere
SHOTS[8] = (u, d, t) => {
  pollenDay(t);
  const ppl = [kevin, linda, granny, extras[0], extras[1], extras[2], extras[3]];
  ppl.forEach((c, i) => {
    const ph = (u * 2.2 + i * .37) % 1, cyc = Math.floor(u * 2.2 + i * .37);
    const x = -12 + rnd(i * 13 + cyc * 7) * 24, z = -8 + rnd(i * 5 + cyc * 3) * 10;
    if (ph < .75) { place(c, x, .3, z, rnd(i + cyc) * 6); c.setFace('shock'); }
    poof(new THREE.Vector3(x, 3, z), ph / .35, 1);
  });
  aimSun(new THREE.Vector3(0, 0, -4), [-8, 26, 24]);
  cam(lerpV([4, 13, 9], [3, 12, 8], ease(u / d)), new THREE.Vector3(0, 1.5, -4));
};
// 9: Kevin landed on a roof; the mayor landed in a tree
SHOTS[9] = (u, d, t) => {
  pollenDay(t, 0, -10);
  if (u < d * .5) {
    lieOnRoof(kevin, -14); kevin.setFace('shock'); kevin.armL.rotation.z = -1.2; kevin.armR.rotation.z = 1.2;
    poof(new THREE.Vector3(-14, 9.5, -13), u / .5, 1.1);
    aimSun(new THREE.Vector3(-14, 8, -13), [-6, 30, 26]);
    cam(lerpV([-8, 14, -2], [-9, 13, -4], ease(u / d * 2)), new THREE.Vector3(-14, 8.8, -13.4));
  } else {
    const v = u - d * .5; const tx = -7, tz = -11.5;
    place(mayor, tx, 2.6, tz + .2, .2); mayor.setFace('shock'); mayor.armL.rotation.z = -2.4; mayor.armR.rotation.z = 2.4 + Math.sin(t * 12) * .3;
    poof(new THREE.Vector3(tx, 5, tz + 1), v / .5, 1.1);
    aimSun(new THREE.Vector3(tx, 0, tz), [-8, 26, 24]);
    cam(lerpV([tx + 3, 6, tz + 9], [tx + 2.5, 6.2, tz + 7.5], ease(v / (d * .5))), new THREE.Vector3(tx, 4.6, tz));
  }
};
// 10: except me
SHOTS[10] = (u, d, t) => {
  pollenDay(t);
  place(kid, 0, .3, -6.5, 0); kid.setFace('grin');
  kid.armL.rotation.x = kid.armR.rotation.x = -1.1; kid.armL.rotation.z = .7; kid.armR.rotation.z = -.7;
  [[kevin, -7], [granny, 7]].forEach(([c, x], i) => { const ph = (u * 1.5 + i * .5) % 1; if (ph < .7) { place(c, x, .3, -7.5, -x * .05); sneezePose(c, ph / .7); } poof(new THREE.Vector3(x, 3, -7.5), (ph - .7) / .3, 1); });
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  cam(lerpV([0, 4.5, 4], [0, 4.2, 2.5], ease(u / d)), new THREE.Vector3(0, 3.6, -6.5));
};
// 11: handing out tissues
SHOTS[11] = (u, d, t) => {
  pollenDay(t);
  place(kid, -2, .3, -6.5, Math.PI / 2 - .2); kid.setFace('smile'); kid.armR.rotation.x = -1.5; kid.armL.rotation.x = -1.5;
  tissue.visible = true; tissue.position.copy(new THREE.Vector3(0, 2.8, 1.9).applyEuler(kid.g.rotation).add(kid.g.position));
  [[kevin, 2.2], [linda, 5], [granny, 7.8], [extras[0], 10.6]].forEach(([c, x], i) => { place(c, x, .3, -6.6, -Math.PI / 2); c.setFace(i === 0 ? 'grin' : 'annoyed'); if (i === 0) c.armR.rotation.x = -1.4; c.head.rotation.x = Math.sin(t * 9 + i) * .08; });
  aimSun(new THREE.Vector3(2, 0, -6), [-8, 26, 24]);
  cam(lerpV([1, 5, 6], [2, 4.8, 5], ease(u / d)), new THREE.Vector3(2.5, 3, -6.6));
};
// 12: ah... ah... achoo!
SHOTS[12] = (u, d, t) => {
  pollenDay(t);
  const sn = clamp(u / 1.05);
  if (sn < 1) { place(kid, 0, .3, -6.5, 0); sneezePose(kid, sn); kid.armR.rotation.x = -1.5; tissue.visible = true; tissue.position.set(1.4, 2.8, -4.7); }
  else { tissue.visible = true; tissue.position.set(1.4, Math.max(.75, 2.8 - (u - 1.05) * 12), -4.7); tissue.rotation.z = (u - 1.05) * 6; }
  poof(new THREE.Vector3(0, 3.6, -6.5), (u - 1.05) / .6, 1.4);
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  camera.fov = lerp(50, 36, ease(clamp(u / 1.05))); camera.updateProjectionMatrix();
  cam(new THREE.Vector3(0, 4.8, 2.5), new THREE.Vector3(0, 4.4, -6.5));
};
EXTRA_RESETS.push(() => { tissue.rotation.set(0, 0, 0); mayor.g.rotation.x = 0; });
function drawOverlay(t) {
  const s = L[12].start;
  if (t > s + 1.05 && t < s + 2.2) bigText('ACHOO!', H * .2, '#ff3b30', 1, 1 + .1 * Math.sin(t * 30));
}
