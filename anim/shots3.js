const TITLE = 'PART 3';
const SLOPE = .738;
function lieOnRoof(c, x, s = 1) {
  c.g.visible = true; c.g.rotation.order = 'YXZ'; c.g.rotation.y = 0; c.g.rotation.x = -Math.PI / 2 + SLOPE;
  c.g.scale.setScalar(s); c.g.position.set(x, 6.95, -11.25);
}
const SHOTS = [];
// 0: my shadow ran away — empty couch
SHOTS[0] = (u, d, t) => {
  const o = 400; setLights({ sunI: 3.0, hemiI: 1.2 });
  place(kid, o + 2, .3, 0, -Math.PI * .15); kid.setFace('shock'); kid.armL.rotation.z = -.5; kid.armR.rotation.z = .5;
  aimSun(new THREE.Vector3(o, 0, -3), [10, 16, -30]);
  cam(lerpV([o + 1, 6.5, 14], [o + 1, 6, 11.5], ease(u / d)), new THREE.Vector3(o - .5, 3, -3));
};
// 1: one morning the couch was empty
SHOTS[1] = (u, d, t) => {
  const o = 400; setLights({ sunI: 3.4, hemiI: 1.3, sunCol: 0xffe0b0 });
  aimSun(new THREE.Vector3(o, 0, -3), [-20, 12, -30]);
  cam(lerpV([o - 3, 8, 12], [o - 3, 6, 6], ease(u / d)), new THREE.Vector3(o - 3, 2, -5));
};
// 2: not even a Z left behind
SHOTS[2] = (u, d, t) => {
  const o = 400; setLights({ sunI: 3.4, hemiI: 1.3, sunCol: 0xffe0b0 });
  const z = zzz[0]; const k = clamp(u / d);
  z.visible = true; z.position.set(o - 3, lerp(4.5, 2.3, ease(k)), -4.5); z.scale.setScalar(lerp(1.2, .5, k)); z.material.opacity = 1 - k;
  aimSun(new THREE.Vector3(o, 0, -3), [-20, 12, -30]);
  camera.fov = 34; camera.updateProjectionMatrix();
  cam(new THREE.Vector3(o - 1, 5, 5), new THREE.Vector3(o - 3, 2.6, -4.5));
};
// 3: asked Kevin's shadow, it shrugged
SHOTS[3] = (u, d, t) => {
  place(kid, -2.5, .3, -6, Math.PI / 2 - .3); kid.setFace('smile'); kid.armR.rotation.x = -.9;
  place(kevinSh, 2.5, .3, -6.5, -Math.PI / 2 + .3); kevinSh.setFace('eyes');
  const s = ease(clamp((u - .9) / .4)) * (u > d - .1 ? 1 : 1);
  kevinSh.armL.rotation.z = -s * .9; kevinSh.armR.rotation.z = s * .9; kevinSh.armL.rotation.x = kevinSh.armR.rotation.x = -s * .6;
  kevinSh.head.rotation.z = s * .2;
  aimSun(new THREE.Vector3(0, 0, -6), [-8, 26, 24]);
  cam(lerpV([0, 5, 9], [0, 4.6, 7], ease(u / d)), new THREE.Vector3(0, 3, -6.2));
};
// 4: Linda's dog sniffed every street
SHOTS[4] = (u, d, t) => {
  const x = -20 + u * 9;
  dog.visible = true; dog.position.set(x, .3, -6.5); dog.rotation.y = Math.PI / 2; dog.rotation.x = .18;
  dog.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 20 + i * 1.6) * .7); dog.tail.rotation.y = Math.sin(t * 22) * .7;
  aimSun(new THREE.Vector3(x, 0, -6), [-8, 26, 24]);
  cam(new THREE.Vector3(x - 2, 3.2, 3.5), new THREE.Vector3(x + 2, 1.4, -6.5));
};
EXTRA_RESETS.push(() => { dog.rotation.x = 0; });
// 5: Grandma checked under her bucket
SHOTS[5] = (u, d, t) => {
  setSky('day'); setLights({ sunI: 2.6, hemiI: 1.3 });
  const o = 300; const k = ease(clamp((u - .3) / .8));
  bucket.visible = true; bucket.position.set(o + 1, .3 + k * 6.5, 0); bucket.rotation.set(0, 0, 0); ring.material.opacity = 0;
  place(grannySh, o + 1, .3, 0, 0); glow(grannySh, 1);
  place(granny, o - 4.5, .3, 1, Math.PI / 2 - .3); granny.setFace(k > .9 ? 'annoyed' : 'shock');
  granny.armR.rotation.z = 2.6 * (1 - k) + .9 * k; granny.armL.rotation.z = -.9 * k;
  aimSun(new THREE.Vector3(o, 0, 0), [14, 30, 20]);
  cam(lerpV([o - 1, 7, 16], [o - 1, 7.5, 14], ease(u / d)), new THREE.Vector3(o - 1, 4, 0));
};
// 6: snoring from the roof
SHOTS[6] = (u, d, t) => {
  place(kid, 1, .3, -6, Math.PI); kid.head.rotation.x = -.6;
  lieOnRoof(kidSh, 0); kidSh.setFace('sleepy');
  showZzz(new THREE.Vector3(0, 11.5, -14), t, 1.4);
  aimSun(new THREE.Vector3(0, 0, -12), [-8, 26, 24]);
  cam(lerpV([5, 4.5, 9], [4.5, 4.5, 7.5], ease(u / d)), new THREE.Vector3(0, 7.5, -12));
};
// 7: sleeping in the sun
SHOTS[7] = (u, d, t) => {
  setLights({ sunI: 3.4, hemiI: 1.6, sunCol: 0xfff0c0 });
  lieOnRoof(kidSh, 0); kidSh.setFace('sleepy'); showZzz(new THREE.Vector3(.5, 11.5, -14.5), t, 1);
  aimSun(new THREE.Vector3(0, 8, -13), [-6, 30, 26]);
  cam(lerpV([7, 14, -2], [5.5, 13, -4.5], ease(u / d)), new THREE.Vector3(0, 8.8, -13.4));
};
// 8: solar powered
SHOTS[8] = (u, d, t) => {
  setLights({ sunI: 3.4, hemiI: 1.6, sunCol: 0xfff0c0 });
  lieOnRoof(kidSh, 0); glow(kidSh, .25 + .15 * clamp(u / d)); kidSh.setFace('sleepy'); showZzz(new THREE.Vector3(.5, 11.5, -14.5), t, 1);
  aimSun(new THREE.Vector3(0, 8, -13), [-6, 30, 26]);
  cam(lerpV([5.5, 13, -4.5], [4.5, 12.5, -6], ease(u / d)), new THREE.Vector3(0, 8.8, -13.4));
};
// 9: the more it naps, the brighter it glows
SHOTS[9] = (u, d, t) => {
  const p = ease(u / d);
  setLights({ sunI: 3.4, hemiI: 1.6, sunCol: 0xfff0c0 });
  lieOnRoof(kidSh, 0); glow(kidSh, .4 + .6 * p); kidSh.setFace('sleepy'); showZzz(new THREE.Vector3(.5, 11.5, -14.5), t, 1);
  glowLight.intensity = p * 900; glowLight.distance = 60; glowLight.position.set(0, 11, -10);
  aimSun(new THREE.Vector3(0, 8, -13), [-6, 30, 26]);
  cam(lerpV([4.5, 12.5, -6], [12, 24, 14], p), new THREE.Vector3(0, 8, -13));
};
// 10: the whole town naps on their roofs
SHOTS[10] = (u, d, t) => {
  setLights({ sunI: 3.2, hemiI: 1.5 });
  const ppl = [[kevin, kevinSh, -28], [linda, lindaSh, -14], [granny, grannySh, 14], [extras[0], exSh[0], 28], [extras[1], exSh[1], -42]];
  ppl.forEach(([c, sh, x]) => { lieOnRoof(c, x - 1.6); c.setFace('sleep'); lieOnRoof(sh, x + 1.6); sh.setFace('sleepy'); });
  lieOnRoof(kidSh, 0); glow(kidSh, 1); kidSh.setFace('sleepy');
  aimSun(new THREE.Vector3(0, 0, -12), [-6, 40, 30]);
  camera.fov = 62; camera.updateProjectionMatrix();
  cam(lerpV([-18, 30, 12], [-6, 28, 10], ease(u / d)), new THREE.Vector3(lerp(-16, -4, ease(u / d)), 7, -14));
};
// 11: even the mayor
SHOTS[11] = (u, d, t) => {
  setLights({ sunI: 3.2, hemiI: 1.5 });
  lieOnRoof(mayor, 42 - 1); mayor.setFace('sleep'); showZzz(new THREE.Vector3(42, 11.5, -14.5), t, 1);
  aimSun(new THREE.Vector3(42, 8, -13), [-6, 30, 26]);
  cam(lerpV([47, 14.5, -2], [45.5, 13.5, -4.5], ease(u / d)), new THREE.Vector3(41.5, 9, -13.5));
};
// 12: comment NAP
SHOTS[12] = (u, d, t) => {
  setLights({ sunI: 3.2, hemiI: 1.5 });
  lieOnRoof(kid, -1.6); kid.setFace('grin'); kid.armR.rotation.z = 2.4 + Math.sin(t * 10) * .4;
  lieOnRoof(kidSh, 1.6); glow(kidSh, .6); kidSh.setFace('sleepy'); showZzz(new THREE.Vector3(2, 11.5, -14.5), t, 1);
  aimSun(new THREE.Vector3(0, 8, -13), [-6, 30, 26]);
  cam(lerpV([1, 15, -1], [.5, 14, -3], ease(u / d)), new THREE.Vector3(0, 8.8, -13.4));
};
function drawOverlay(t) {
  // battery meter during "solar powered" + "brighter it glows"
  const s8 = L[8].start - .05, e9 = L[10].start - .05;
  if (t > s8 && t < e9) {
    const lvl = clamp((t - s8) / (e9 - s8)) * .9 + .1, a = clamp((t - s8) / .2);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, H * .17);
    ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.roundRect(-150, -55, 300, 110, 20); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111'; ctx.fillRect(152, -22, 22, 44);
    ctx.fillStyle = lvl > .7 ? '#3ddc4a' : lvl > .35 ? '#ffd21f' : '#ff5a3c';
    ctx.beginPath(); ctx.roundRect(-136, -41, 272 * lvl, 82, 10); ctx.fill();
    ctx.font = '44px "Archivo Black"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#111';
    ctx.fillText(Math.round(lvl * 100) + '%', 0, 4); ctx.restore();
  }
  // comment box at the end
  const s12 = L[12].start + .9;
  if (t > s12) {
    const a = clamp((t - s12) / .2), n = Math.min(3, Math.floor((t - s12 - .2) / .12) + 1);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, H * .82);
    ctx.fillStyle = 'rgba(255,255,255,.96)'; ctx.beginPath(); ctx.roundRect(-300, -48, 600, 96, 48); ctx.fill();
    ctx.font = '40px "Archivo Black"'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#111'; ctx.textAlign = 'left';
    const txt = 'NAP'.slice(0, Math.max(0, n)); ctx.fillText(txt + ((t * 2) % 1 < .5 ? '|' : ''), -260, 3);
    ctx.fillStyle = '#ff2d55'; ctx.beginPath(); ctx.arc(250, 0, 32, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(238, -16); ctx.lineTo(266, 0); ctx.lineTo(238, 16); ctx.fill();
    ctx.restore();
  }
}
