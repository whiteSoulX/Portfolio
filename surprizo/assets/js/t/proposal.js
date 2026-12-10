// The ring box — a velvet box under a spotlight. Tap it: the lid swings
// open, a gold ring with a real-glass diamond rises and turns, sparkling.
import { h, typewriter } from '../core/ui.js';

export const css = `
.pr{position:relative;min-height:100dvh;overflow:hidden;color:#FFE9D6;text-align:center;background:radial-gradient(55% 40% at 50% 28%,#6B1630 0%,#3B0A1A 55%,#14030A 100%)}
.pr-gl{position:fixed;inset:0;z-index:0}
.pr-gl .gl3d{width:100%;height:100%;display:block;touch-action:pan-y;cursor:pointer}
.pr-ui{position:relative;z-index:1;min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:16px;padding:50dvh 22px calc(130px + env(safe-area-inset-bottom));pointer-events:none}
.pr-ui>*{pointer-events:auto}
.pr-hint{margin:0;font-weight:700;opacity:.85;position:fixed;left:0;right:0;top:calc(30px + env(safe-area-inset-top));z-index:1;pointer-events:none}
.pr-speech{font-family:var(--serif);font-style:italic;font-size:clamp(1.15rem,4.6vw,1.45rem);line-height:1.5;max-width:30ch;margin:0;min-height:1em;white-space:pre-line;text-shadow:0 2px 12px rgba(0,0,0,.5)}
.pr-q{font-family:var(--display);font-size:clamp(2.1rem,9vw,3.4rem);margin:0;color:#FFD8A8;line-height:1.05;opacity:0;transform:scale(.9);transition:all .8s cubic-bezier(.3,1.4,.5,1);text-shadow:0 4px 24px rgba(0,0,0,.5)}
.pr-q.in{opacity:1;transform:none}
.pr-btns{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;opacity:0;transition:opacity .6s .3s;pointer-events:none}
.pr-btns.in{opacity:1;pointer-events:auto}
.pr-btns .sz-btn{background:#FFD8A8;color:#3B0A1A}
.pr-btns .ghost{background:transparent;color:#FFD8A8}
.pr-fallback{position:fixed;left:50%;top:26%;transform:translate(-50%,-50%);font-size:110px;cursor:pointer}
`;

async function ringBox(host, ctx) {
  const K = await import('../core/kit3d.js');
  if (!K.webglOK()) throw new Error('no webgl');
  const { THREE } = K;
  const S = K.stage3d(host, { fov: 32, exposure: 1.05 });
  const { scene, camera } = S;
  scene.add(new THREE.AmbientLight('#ffffff', 0.25));
  const spot = new THREE.SpotLight('#FFF1DC', 28, 20, 0.5, 0.7, 1.2);
  spot.position.set(0, 7, 3);
  scene.add(spot, spot.target);
  const fill = new THREE.PointLight('#FF8FB1', 8, 14);
  fill.position.set(-3, 1.5, 3);
  scene.add(fill);

  const velvet = new THREE.MeshPhysicalMaterial({ color: '#4A0618', roughness: 1, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color('#D6336C'), envMapIntensity: 0.4 });
  const satin = new THREE.MeshPhysicalMaterial({ color: '#F4E4D6', roughness: 0.35, sheen: 0.8, sheenColor: new THREE.Color('#ffffff') });
  const box = new THREE.Group();
  scene.add(box);
  const BW = 2.1, BD = 1.7, BH = 0.95, LH = 0.5;
  const base = new THREE.Mesh(K.extrude(K.roundedRectShape(BW, BD, 0.28), { depth: BH, bevel: 0.07, segments: 4, curve: 16 }), velvet);
  base.rotation.x = -Math.PI / 2;
  base.position.y = BH / 2;
  box.add(base);
  const cushion = new THREE.Mesh(K.extrude(K.roundedRectShape(BW - 0.3, BD - 0.3, 0.18), { depth: 0.12, bevel: 0.06, segments: 4, curve: 16 }), satin);
  cushion.rotation.x = -Math.PI / 2;
  cushion.position.y = BH + 0.02;
  box.add(cushion);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.9), new THREE.MeshStandardMaterial({ color: '#2A0A14', roughness: 1 }));
  slot.position.y = BH + 0.06;
  box.add(slot);

  const hinge = new THREE.Group();
  hinge.position.set(0, BH + 0.05, -BD / 2);
  box.add(hinge);
  const lid = new THREE.Mesh(K.extrude(K.roundedRectShape(BW, BD, 0.28), { depth: LH, bevel: 0.07, segments: 4, curve: 16 }), velvet);
  lid.rotation.x = -Math.PI / 2;
  lid.position.set(0, LH / 2, BD / 2);
  hinge.add(lid);
  const lining = new THREE.Mesh(K.extrude(K.roundedRectShape(BW - 0.3, BD - 0.3, 0.18), { depth: 0.05, bevel: 0.03, segments: 2, curve: 12 }), satin);
  lining.rotation.x = -Math.PI / 2;
  lining.position.set(0, -0.02, BD / 2);
  hinge.add(lining);

  // The ring
  const ring = new THREE.Group();
  ring.position.set(0, BH + 0.05, 0);
  ring.scale.setScalar(0.001);
  box.add(ring);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.065, 32, 120), K.gold({ roughness: 0.14 }));
  band.position.y = 0.42;
  ring.add(band);
  const gemMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0, roughness: 0, transmission: 1, thickness: 0.5, ior: 2.4, envMapIntensity: 3.2, flatShading: true, iridescence: 0.4, specularIntensity: 1 });
  const gem = new THREE.Group();
  gem.position.y = 0.95;
  ring.add(gem);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.21, 0.1, 8), gemMat);
  crown.position.y = 0.05;
  const pavilion = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.24, 8), gemMat);
  pavilion.rotation.x = Math.PI;
  pavilion.position.y = -0.12;
  gem.add(crown, pavilion);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.24, 8), K.gold());
    prong.position.set(Math.cos(a) * 0.17, 0.86, Math.sin(a) * 0.17);
    prong.rotation.z = Math.cos(a) * 0.35;
    prong.rotation.x = -Math.sin(a) * 0.35;
    ring.add(prong);
  }
  // Twinkles around the diamond
  const sparkTex = K.canvasTexture(128, 128, (x, w) => {
    const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.15, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, w);
    x.fillStyle = '#fff';
    x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2 + 4, w / 2); x.lineTo(w / 2, w); x.lineTo(w / 2 - 4, w / 2); x.fill();
    x.beginPath(); x.moveTo(0, w / 2); x.lineTo(w / 2, w / 2 + 4); x.lineTo(w, w / 2); x.lineTo(w / 2, w / 2 - 4); x.fill();
  });
  const sparks = Array.from({ length: 6 }, (_, i) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color: i % 2 ? '#FFF6D6' : '#E6F7FF', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
    sp.userData = { a: (i / 6) * Math.PI * 2, r: 0.28 + (i % 3) * 0.08, p: Math.random() * 6 };
    gem.add(sp);
    return sp;
  });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.glowTexture(), color: '#FFE8C2', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.scale.setScalar(3);
  halo.position.y = 0.6;
  ring.add(halo);

  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), new THREE.MeshBasicMaterial({ map: K.glowTexture(), color: '#000', transparent: true, opacity: 0.6, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.005;
  scene.add(shadow);
  const stars = new K.Burst(scene, K.extrude(K.starShape(5, 0.14, 0.06), { depth: 0.04, bevel: 0.02, segments: 2, curve: 4 }), K.gold(), 50, ['#F2C14E', '#FFE08A', '#ffffff']);
  const dustStep = K.dust(scene, { count: 160, color: '#FFD8A8', size: 0.05, box: [10, 8, 8] });

  const tan = Math.tan(THREE.MathUtils.degToRad(16));
  let d = 8, lookY = 1;
  S.onResize(() => {
    d = Math.max(S.fit(2.8, 2.8, 0.62), 2.8 / (0.4 * 2 * tan));
    lookY = 1.1 - 0.42 * d * tan;
    camera.position.set(0, 2.6, d);
    camera.lookAt(0, lookY, 0);
  });
  const input = K.tiltInput(host, { onTap: () => api.onTap?.() });
  let open = 0, rise = 0, celebrate = 0;
  S.tick((dt, time) => {
    input.step(dt);
    stars.update(dt);
    dustStep(dt);
    box.rotation.y = input.yaw + Math.sin(time * 0.5) * 0.25 + input.x * 0.4 - 0.15;
    box.rotation.x = input.y * 0.08;
    hinge.rotation.x = -1.95 * open;
    ring.scale.setScalar(Math.max(0.001, rise));
    ring.position.y = BH + 0.05 + rise * 0.35;
    ring.rotation.y = time * (0.6 + celebrate * 3);
    halo.material.opacity = 0.35 * rise + Math.sin(time * 3) * 0.05 * rise;
    spot.intensity = 28 + 30 * rise;
    sparks.forEach((sp) => {
      const u = sp.userData;
      const tw = Math.max(0, Math.sin(time * 2.4 + u.p));
      sp.material.opacity = rise * tw;
      sp.scale.setScalar(0.25 + tw * 0.35);
      sp.position.set(Math.cos(u.a + time * 0.3) * u.r, Math.sin(u.a * 2) * 0.15 + 0.05, Math.sin(u.a + time * 0.3) * u.r);
    });
  });

  const api = {
    async open() {
      await K.tween(1100, (k) => { open = k; }, K.ease.outBack);
      await K.tween(1300, (k) => { rise = k; }, K.ease.outCubic);
    },
    yes() {
      celebrate = 1;
      const p = new THREE.Vector3(0, BH + 1.2, 0.3);
      stars.fire(p, { speed: 4, up: 4, toward: 3, life: 2.8, scale: 1 });
    },
  };
  return api;
}

export async function mount(root, d, ctx) {
  const gl = h('div', { class: 'pr-gl', role: 'button', tabindex: '0', 'aria-label': 'A ring box. Tap to open it.' });
  const hint = h('p', { class: 'pr-hint' }, 'Tap the box');
  const speech = h('p', { class: 'pr-speech' });
  const q = h('h1', { class: 'pr-q' }, d.question || 'Will you marry me?');
  const yes = h('button', { class: 'sz-btn', type: 'button' }, d.yes || 'Yes');
  const yes2 = h('button', { class: 'sz-btn ghost', type: 'button' }, 'Obviously yes');
  const btns = h('div', { class: 'pr-btns' }, yes, yes2);
  const sec = h('section', { class: 'pr' }, gl, hint, h('div', { class: 'pr-ui' }, speech, q, btns));
  root.replaceChildren(sec);

  let three = null;
  try {
    three = await ringBox(gl, ctx);
  } catch {
    const em = h('div', { class: 'pr-fallback', 'aria-hidden': 'true' }, '💍');
    gl.append(em);
    three = { open: async () => ctx.fx.sparkle(innerWidth / 2, innerHeight * 0.26, { count: 40 }), yes() {} };
    gl.addEventListener('click', () => three.onTap?.());
  }

  let opened = false;
  three.onTap = async () => {
    if (opened) return;
    opened = true;
    hint.remove();
    ctx.audio.sfx('click');
    setTimeout(() => ctx.audio.sfx('chime'), 900);
    navigator.vibrate?.(30);
    ctx.act(`${ctx.who} opened the ring box 💍`, { emoji: 'ring', key: 'box' });
    await three.open();
    await typewriter(speech, d.speech || '', { speed: 42 }).promise;
    await ctx.sleep(400);
    q.classList.add('in');
    btns.classList.add('in');
    yes.focus({ preventScroll: true });
  };
  gl.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); three.onTap(); } });

  const said = () => {
    if (sec.classList.contains('done')) return;
    sec.classList.add('done');
    btns.remove();
    q.textContent = 'Forever starts now';
    speech.textContent = `${ctx.toRaw || 'You'} said yes.`;
    three.yes();
    ctx.audio.sfx('success');
    navigator.vibrate?.([40, 60, 40]);
    ctx.fx.fireworks(8, { colors: ['#FFD8A8', '#fff', '#FFB627', '#FF8FB1'] });
    ctx.fx.ambient('petals', { rate: 3 });
    ctx.act(`${ctx.who} said YES 💍`, { emoji: 'ring', key: 'yes', message: 'Congratulations. Go call them.' });
    ctx.finale({ delay: 4000 });
  };
  yes.addEventListener('click', said);
  yes2.addEventListener('click', said);
}
