const TITLE = null;
const SHOTS = [];
// ---------- compliments-make-you-float story props ----------
const sparks = []; for (let i = 0; i < 12; i++) { const s = box(.32, .32, .32, new THREE.MeshBasicMaterial({ color: 0xfff27a }), false); scene.add(s); sparks.push(s); }
function sparkle(base, t, r = 2.6) {
  sparks.forEach((s, i) => { const ph = (t * .9 + i / sparks.length) % 1; s.visible = true; s.position.set(base.x + Math.cos(i * 2.4) * r * (.5 + ph * .6), base.y + ph * 4, base.z + Math.sin(i * 2.4) * r * .4); s.rotation.set(t * 3 + i, t * 2, 0); s.scale.setScalar(Math.sin(ph * Math.PI)); });
}
// speed streaks for flying up/down
const streaks = []; for (let i = 0; i < 10; i++) { const s = box(.12, 3.2, .12, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75 }), false); scene.add(s); streaks.push(s); }
function speedLines(base, t, dir = -1) {
  streaks.forEach((s, i) => { const ph = (t * 2.2 + rnd(i + 40)) % 1; s.visible = true; s.position.set(base.x + (rnd(i) - .5) * 5, base.y + dir * (ph * 8 - 1), base.z + (rnd(i + 7) - .5) * 2); s.material.opacity = Math.sin(ph * Math.PI) * .8; });
}
const rope = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 1, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); scene.add(rope);
function setRope(a, b) { rope.visible = true; const d = b.clone().sub(a); rope.position.copy(a).add(b).multiplyScalar(.5); rope.scale.set(1, d.length(), 1); rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
EXTRA_RESETS.push(() => { rope.visible = false; sparks.forEach(s => s.visible = false); streaks.forEach(s => s.visible = false); });
const DAYSUN = [-8, 26, 24];
function floatPose(c, t) {
  c.legL.rotation.x = .3 + Math.sin(t * 3) * .18; c.legR.rotation.x = -.15 - Math.sin(t * 3) * .18;
  c.armL.rotation.z = -.9 - Math.sin(t * 2.4) * .15; c.armR.rotation.z = .9 + Math.sin(t * 2.4) * .15;
}
function lookUp(c, a) { c.head.rotation.x = -a; }
function cheer(c, t, ph = 0) { c.armL.rotation.z = -2.5 - Math.sin(t * 7 + ph) * .3; c.armR.rotation.z = 2.5 + Math.sin(t * 7 + ph) * .3; }
function pointAt(c, up = 0) { c.armR.rotation.x = -1.5 - up; }
function handPos(c) { c.g.updateMatrixWorld(true); return c.armR.localToWorld(new THREE.Vector3(0, -1.9, 0)); }
function day(focus) { setSky('day'); setLights({ sunI: 2.8, hemiI: 1.7 }); aimSun(focus, DAYSUN); }
function birthdayCrowd(t, cheering) {
  const ppl = [[kid, -3.6, -4.6, .5], [linda, 3.6, -4.6, -.5], [granny, -6.4, -6.0, .9], [mayor, 6.4, -6.0, -.9],
    [extras[0], -4.6, -9.0, .35], [extras[1], -1.6, -9.6, .1], [extras[2], 1.6, -9.6, -.1], [extras[3], 4.6, -9.0, -.35]];
  ppl.forEach(([c, x, z, ry], i) => {
    place(c, x, .3, z, ry); c.party.visible = c !== mayor; c.setFace(cheering ? 'grin' : 'smile');
    if (cheering) { cheer(c, t, i); c.g.position.y = .3 + Math.abs(Math.sin(t * 7 + i)) * .25; }
  });
}

// 0: in this town, every compliment makes you float
SHOTS[0] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .3) / .6));
  day(new THREE.Vector3(0, 0, -6));
  place(linda, 3.2, .3, -5.8, -.5); linda.setFace('grin'); linda.armL.rotation.x = -1.4; linda.armL.rotation.z = -.3;
  place(kid, -1.2, .3 + k * 3.2 + Math.sin(t * 2.5) * .15 * k, -6.3, .2); kid.setFace(k > .1 ? 'grin' : 'smile');
  if (k > .05) { floatPose(kid, t); sparkle(new THREE.Vector3(-1.2, .3 + k * 3.2 - 1, -6.3), t); }
  camera.fov = 64; camera.updateProjectionMatrix();
  cam(lerpV([0, 5.5, 8.6], [0, 6.5, 8.2], ease(x)), new THREE.Vector3(.4, 5.4, -7));
};
// 1: say "nice shoes," and you're a foot off the ground
SHOTS[1] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .35) / .3));
  day(new THREE.Vector3(0, 0, -6));
  place(kevin, -2.6, .3, -5.6, .6); kevin.setFace('grin'); kevin.armR.rotation.x = -.9; kevin.head.rotation.x = .25;
  place(kid, 1.6, .3 + k * 1.4 + Math.sin(t * 2.5) * .08 * k, -6.3, -.3); kid.setFace(k > .1 ? 'grin' : 'smile');
  if (k > .1) { floatPose(kid, t); kid.armL.rotation.z = -.5; kid.armR.rotation.z = .5; kid.head.rotation.x = .3; }
  if (k > .05 && k < 1) sparkle(new THREE.Vector3(1.6, .2, -6.3), t, 1.6);
  camera.fov = 66; camera.updateProjectionMatrix();
  cam(lerpV([-.5, 2.8, 8.6], [-.3, 2.8, 8], ease(x)), new THREE.Vector3(0, 3.4, -6.3));
};
// 2: Linda gets so many compliments, I walk her to school on a string
SHOTS[2] = (u, d, t) => {
  const x = u / d, kx = lerp(-7, 3, x);
  day(new THREE.Vector3(kx, 0, -6));
  place(kid, kx, .3, -6.0, Math.PI / 2).walk(t); kid.setFace('smile');
  kid.armR.rotation.set(0, 0, 2.7);
  const ly = 6.5 + Math.sin(t * 1.7) * .25;
  place(linda, kx - 2.2, ly, -6.6, Math.PI / 2 - .3); floatPose(linda, t); linda.setFace('grin');
  linda.armL.rotation.z = -1.6 - Math.sin(t * 6) * .4;
  const h = handPos(kid), lw = linda.g.position.clone().add(new THREE.Vector3(0, 2.4, 0));
  setRope(h, lw);
  sparkle(new THREE.Vector3(kx - 2.2, ly - 1, -6.6), t, 2);
  camera.fov = 76; camera.updateProjectionMatrix();
  cam(new THREE.Vector3(kx - .5, 3, 8.6), new THREE.Vector3(kx - .8, 2.7, -7));
};
// 3: but Kevin? Kevin has never left the ground
SHOTS[3] = (u, d, t) => {
  const x = u / d;
  day(new THREE.Vector3(0, 0, -6));
  const hop = Math.max(0, Math.sin(t * 5)) * .7;
  place(kevin, 0, .3 + hop, -6.3, 0); kevin.setFace('annoyed'); kevin.armL.rotation.z = -.4 - hop * .8; kevin.armR.rotation.z = .4 + hop * .8;
  place(extras[0], -3.6, 7.6 + Math.sin(t * 2) * .3, -8.5, .5); floatPose(extras[0], t); extras[0].setFace('grin');
  place(extras[1], 3.8, 9.4 + Math.sin(t * 2 + 1) * .3, -9.5, -.5); floatPose(extras[1], t + 1); extras[1].setFace('smile');
  dog.visible = true; dog.position.set(-1.8, 12.6 + Math.sin(t * 2.6) * .3, -7); dog.rotation.y = -.6; dog.tail.rotation.x = Math.sin(t * 14) * .5;
  camera.fov = 64; camera.updateProjectionMatrix();
  cam(lerpV([0, 5, 8.6], [0, 4.8, 7.4], ease(x)), new THREE.Vector3(0, 7, -7));
};
// 4: so for his birthday, the whole town complimented him at once
SHOTS[4] = (u, d, t) => {
  const x = u / d;
  day(new THREE.Vector3(0, 0, -6));
  place(kevin, 0, .3, -6.3, 0); kevin.party.visible = true; kevin.setFace('smile');
  birthdayCrowd(t, false);
  camera.fov = 66; camera.updateProjectionMatrix();
  cam(lerpV([0, 11, 8.6], [0, 7.5, 8.2], ease(x)), new THREE.Vector3(0, 3.6, -7));
};
// 5: Great hair! Cool shirt! Best friend ever!
SHOTS[5] = (u, d, t) => {
  const x = u / d, k = ease(clamp((x - .2) / .8));
  day(new THREE.Vector3(0, 0, -6));
  birthdayCrowd(t, true);
  place(kevin, 0, .3 + k * 1.3 + Math.sin(t * 9) * .08 * k, -6.3, 0); kevin.party.visible = true; kevin.setFace(x > .3 ? 'grin' : 'shock');
  if (k > .05) { floatPose(kevin, t * 2); sparkle(new THREE.Vector3(0, k * 1.3, -6.3), t, 2.2); }
  camera.fov = 64; camera.updateProjectionMatrix();
  cam(lerpV([0, 6.6, 8.0], [0, 6.2, 6.4], ease(x)), new THREE.Vector3(0, 4.4, -7));
};
// 6: Kevin shot up like a rocket
SHOTS[6] = (u, d, t) => {
  const x = u / d, ky = 1.6 + 30 * Math.pow(clamp((x - .12) / .88), 2);
  day(new THREE.Vector3(0, 0, -6));
  birthdayCrowd(t, false);
  [kid, linda, granny, mayor, ...extras].forEach(c => { c.setFace('shock'); lookUp(c, clamp(x * 2) * .7); });
  place(kevin, 0, ky, -6.3, 0); kevin.party.visible = true; kevin.setFace('shock');
  kevin.armL.rotation.z = -2.9; kevin.armR.rotation.z = 2.9; kevin.legL.rotation.x = kevin.legR.rotation.x = 0;
  if (x > .12) { poof(new THREE.Vector3(0, .6, -6.3), (x - .12) / .5, 1.3); speedLines(new THREE.Vector3(0, ky - 1, -6.3), t, -1); }
  camera.fov = 70; camera.updateProjectionMatrix();
  const ly = Math.max(5, ky + 2.5);
  cam(new THREE.Vector3(0, lerp(5.5, 9, clamp(x * 1.4)), 8.6), new THREE.Vector3(0, ly, -6.3));
};
// 7: past the roofs. past the clouds.
SHOTS[7] = (u, d, t) => {
  const x = u / d, ky = lerp(12, 74, ease(x));
  day(new THREE.Vector3(0, 0, -10));
  place(kevin, 0, ky, -6.3, 0); kevin.party.visible = true; kevin.setFace(x > .5 ? 'grin' : 'shock');
  kevin.armL.rotation.z = -2.9; kevin.armR.rotation.z = 2.9;
  speedLines(new THREE.Vector3(0, ky - 1, -6.3), t, -1);
  camera.fov = 66; camera.updateProjectionMatrix();
  cam(new THREE.Vector3(3, ky + lerp(-4.5, 4, ease(x)), 7.5), new THREE.Vector3(0, ky + 2.2, -6.3));
};
// 8: we had to get him down, fast
SHOTS[8] = (u, d, t) => {
  const x = u / d;
  day(new THREE.Vector3(0, 0, -6));
  place(kid, -1.4, .3, -5.2, .1); kid.setFace('shock'); lookUp(kid, .6); kid.armR.rotation.z = 2.8;
  place(linda, 1.8, .3, -5.6, -.1); linda.setFace('shock'); lookUp(linda, .6); linda.armL.rotation.z = -2.6; linda.armR.rotation.z = 2.6;
  place(granny, 4.8, .3, -6.6, -.3); lookUp(granny, .5);
  place(mayor, -4.6, .3, -6.6, .3); mayor.setFace('shock'); lookUp(mayor, .5);
  place(kevin, 1 + Math.sin(t) * .4, 12.5, -10, 0); kevin.party.visible = true; kevin.setFace('shock'); floatPose(kevin, t);
  camera.fov = 64; camera.updateProjectionMatrix();
  cam(lerpV([0, 3, 8.6], [0, 3, 7.8], ease(x)), new THREE.Vector3(0, 6.6, -6));
};
// 9: so Grandma yelled, "Kevin, your room is a disgrace!"
SHOTS[9] = (u, d, t) => {
  const x = u / d;
  day(new THREE.Vector3(0, 0, -6));
  place(granny, 0, .3, -6.3, 0); lookUp(granny, .45); granny.setFace(x < .2 ? 'annoyed' : 'shock');
  granny.armL.rotation.z = -.5; granny.armR.rotation.z = 2.5 + Math.sin(t * 14) * .3;
  if (x > .2) { const sh = Math.sin(t * 40) * .05; granny.g.position.x = sh; }
  place(kid, -4.2, .3, -5.8, .5); kid.setFace('shock'); kid.armL.rotation.z = -2.6; kid.armR.rotation.z = 2.6;
  place(linda, 4.2, .3, -5.8, -.5); linda.setFace('shock');
  camera.fov = 60; camera.updateProjectionMatrix();
  cam(lerpV([0, 2.6, 5.2], [0, 2.8, 3.6], ease(x)), new THREE.Vector3(0, 5.4, -6.3));
};
// 10: he dropped like a rock
SHOTS[10] = (u, d, t) => {
  const x = u / d, f = clamp(x / .42), ky = lerp(30, .3, f * f);
  day(new THREE.Vector3(0, 0, -6));
  place(granny, 4.4, .3, -5.4, -.4); granny.setFace('smile'); granny.armL.rotation.z = -.2;
  place(kid, -4.4, .3, -5.4, .4); kid.setFace('shock');
  place(kevin, 0, ky, -6.6, 0); kevin.party.visible = true; kevin.setFace('shock');
  if (f < 1) { kevin.armL.rotation.z = -2.9; kevin.armR.rotation.z = 2.9; speedLines(new THREE.Vector3(0, ky + 3, -6.6), t, 1); }
  else { const b = clamp((x - .42) / .3); kevin.g.scale.set(1 + .3 * (1 - b), 1 - .35 * (1 - b), 1 + .3 * (1 - b)); kevin.armL.rotation.z = -1.4; kevin.armR.rotation.z = 1.4; }
  poof(new THREE.Vector3(0, .5, -6.6), (x - .42) / .3, 1.1, 0xd8c8a8);
  const sh = x > .42 && x < .6 ? Math.sin(t * 70) * .18 : 0;
  camera.fov = 66; camera.updateProjectionMatrix();
  cam(new THREE.Vector3(sh, 5.8, 8.4), new THREE.Vector3(0, Math.max(4.4, ky + 2.5), -6.6));
};
// 11: Kevin hugged her and said, "Grandma, you're the best."
SHOTS[11] = (u, d, t) => {
  const x = u / d, k = clamp((x - .75) / .25);
  day(new THREE.Vector3(0, 0, -6));
  place(kevin, -1.05, .3, -6.3, Math.PI / 2 - .6); kevin.party.visible = true; kevin.setFace('grin');
  kevin.armL.rotation.x = kevin.armR.rotation.x = -1.45; kevin.armL.rotation.z = .35; kevin.armR.rotation.z = -.35;
  place(granny, 1.05, .3 + k * .9, -6.3, -Math.PI / 2 + .6); granny.setFace(x < .75 ? 'smile' : 'shock');
  granny.armL.rotation.x = granny.armR.rotation.x = -1.2; granny.armL.rotation.z = .3; granny.armR.rotation.z = -.3;
  if (x > .7) sparkle(new THREE.Vector3(1.05, .2, -6.3), t, 1.8);
  camera.fov = 56; camera.updateProjectionMatrix();
  cam(lerpV([0, 5, 6.5], [0, 4.8, 4.2], ease(x)), new THREE.Vector3(0, 4.2, -6.3));
};
// 12: Grandma floated away
SHOTS[12] = (u, d, t) => {
  const x = u / d, gy = 1.2 + 20 * ease(x);
  day(new THREE.Vector3(0, 0, -6));
  place(granny, Math.sin(t * 1.4) * .6, gy, -6.6, 0); granny.setFace('shock'); floatPose(granny, t);
  granny.armL.rotation.z = -1.8 - Math.sin(t * 8) * .5; granny.armR.rotation.z = 1.8 + Math.sin(t * 8 + 1) * .5;
  sparkle(new THREE.Vector3(granny.g.position.x, gy - 1, -6.6), t, 2);
  place(kevin, -2, .3, -5.2, .3); kevin.party.visible = true; kevin.setFace('shock'); lookUp(kevin, .6); kevin.armL.rotation.z = -2.8; kevin.armR.rotation.z = 2.8;
  place(kid, 2.4, .3, -5.2, -.3); kid.setFace('shock'); lookUp(kid, .6);
  camera.fov = 68; camera.updateProjectionMatrix();
  cam(new THREE.Vector3(0, lerp(5.5, 8, x), 8.6), new THREE.Vector3(0, Math.max(5, gy * .75 + 2), -6.6));
};
// 13: now somebody has to insult Grandma. nobody's that brave.
SHOTS[13] = (u, d, t) => {
  const x = u / d;
  day(new THREE.Vector3(0, 0, -6));
  place(granny, -1 + Math.sin(t * 1.2) * .5, 12.5 + Math.sin(t * 1.6) * .4, -9, 0); granny.setFace('annoyed'); floatPose(granny, t);
  granny.armL.rotation.z = -.3; granny.armR.rotation.z = .3; granny.armL.rotation.x = granny.armR.rotation.x = -1.4;
  place(kevin, -3.2, .3, -4.8, Math.PI + .2); kevin.party.visible = true; lookUp(kevin, .7);
  place(linda, 0, .3, -5.4, Math.PI); lookUp(linda, .7);
  place(mayor, 3.4, .3, -5.6, Math.PI - .2); lookUp(mayor, .7);
  place(kid, .6, .3, -3.4, 0); kid.setFace(x < .5 ? 'annoyed' : 'grin');
  const sh = Math.sin(t * 6) * .25; kid.armL.rotation.z = -.7 - sh; kid.armR.rotation.z = .7 + sh; kid.head.rotation.y = x > .5 ? Math.sin(t * 7) * .35 : 0;
  camera.fov = 70; camera.updateProjectionMatrix();
  cam(lerpV([0, 3.4, 8.6], [0, 3.4, 8.2], ease(x)), new THREE.Vector3(0, 8.4, -7));
};
function fitText(txt, y, col, a, sc) { ctx.save(); ctx.font = '62px "Archivo Black"'; const w = ctx.measureText(txt).width + 60; ctx.restore(); bigText(txt, y, col, a, sc * Math.min(1, 660 / w)); }
function drawOverlay(t) {
  const P = (i, f) => { const s = i === 0 ? 0 : L[i].start - .05; const e = i < L.length - 1 ? L[i + 1].start - .05 : TOTAL; return s + (e - s) * f; };
  const pop = a => 1 + .25 * Math.exp(-(t - a) * 12);
  if (t >= P(0, .45) && t < P(1, 0)) fitText('COMPLIMENT = FLOAT', H * .17, '#2f8cff', 1, pop(P(0, .45)));
  if (t >= P(1, .1) && t < P(2, 0)) fitText('NICE SHOES!', H * .17, '#ff9f1c', 1, pop(P(1, .1)));
  if (t >= P(3, .55) && t < P(4, 0)) fitText('0 FEET. EVER.', H * .17, '#7f8c8d', 1, pop(P(3, .55)));
  if (t >= P(4, .2) && t < P(5, 0)) fitText('HAPPY BIRTHDAY!', H * .17, '#ff3d8b', 1, pop(P(4, .2)));
  const c5 = [['GREAT HAIR!', '#27ae60', .0], ['COOL SHIRT!', '#2f8cff', .3], ['BEST FRIEND EVER!', '#ff3d8b', .6]];
  c5.forEach(([s, c, f], i) => { if (t >= P(5, f) && t < P(6, 0)) fitText(s, H * (.12 + i * .1), c, 1, pop(P(5, f))); });
  if (t >= P(9, .25) && t < P(10, 0)) { fitText('YOUR ROOM IS', H * .13, '#ff3b30', 1, pop(P(9, .25))); fitText('A DISGRACE!', H * .22, '#ff3b30', 1, pop(P(9, .25))); }
  if (t >= P(11, .4) && t < P(12, 0)) fitText("YOU'RE THE BEST!", H * .17, '#ff3d8b', 1, pop(P(11, .4)));
  if (t >= P(13, .55)) fitText("NOBODY'S THAT BRAVE", H * .84, '#ff3b30', 1, pop(P(13, .55)));
}
