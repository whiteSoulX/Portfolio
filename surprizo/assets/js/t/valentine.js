// Runaway No — a glossy 3D heart with a face asks the question.
// The No button runs away; the heart flinches each time. Yes makes it
// jump, spin and burst into a cloud of 3D hearts.
import { h, rand, typewriter } from '../core/ui.js';

export const css = `
.vl{position:relative;min-height:100dvh;overflow:hidden;color:#5A0B26;background:radial-gradient(120% 80% at 50% 0%,#FFE6EE 0%,#FFC4D6 55%,#FF98B6 100%)}
.vl-gl{position:fixed;inset:0;z-index:0}
.vl-gl .gl3d{width:100%;height:100%;display:block;touch-action:pan-y}
.vl-ui{position:relative;z-index:1;min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:14px;padding:46dvh 20px calc(120px + env(safe-area-inset-bottom));text-align:center;pointer-events:none}
.vl-ui>*{pointer-events:auto}
.vl-q{font-family:var(--display);font-size:clamp(2.1rem,9vw,3.6rem);line-height:1.06;margin:0;max-width:13ch;color:#B3123F;text-wrap:balance;text-shadow:0 2px 0 rgba(255,255,255,.5)}
.vl-row{display:flex;gap:16px;align-items:center;justify-content:center;min-height:110px}
.vl-yes{background:#E8174F;color:#fff;font-size:1.2rem;padding:.75em 1.9em;transition:transform .3s cubic-bezier(.3,1.6,.5,1)}
.vl-no{background:#fff;color:#B3123F;white-space:nowrap;transition:left .3s cubic-bezier(.3,1.35,.5,1),top .3s cubic-bezier(.3,1.35,.5,1)}
.vl-no.loose{position:fixed;z-index:30;margin:0}
.vl-ph{display:inline-block}
.vl-after{font-size:1.2rem;line-height:1.6;max-width:30ch;margin:0;min-height:3em;white-space:pre-line;background:rgba(255,255,255,.55);padding:12px 16px;border-radius:16px;backdrop-filter:blur(4px)}
.vl-note{font-weight:600;opacity:.8;margin:0;font-size:.95rem}
.vl-from{margin:0;font-family:var(--hand);font-size:1.7rem;color:#B3123F}
.vl-fallback{font-size:110px;line-height:1;position:absolute;left:0;right:0;top:14dvh;text-align:center;animation:vlBeat 1.15s ease-in-out infinite}
@keyframes vlBeat{0%,100%{transform:scale(1)}14%{transform:scale(1.09)}28%{transform:scale(.97)}42%{transform:scale(1.05)}}
`;

async function heart3d(host, ctx) {
  const K = await import('../core/kit3d.js');
  if (!K.webglOK()) throw new Error('no webgl');
  const { THREE } = K;
  const S = K.stage3d(host, { fov: 35, exposure: 0.95 });
  const { scene, camera } = S;
  scene.fog = new THREE.Fog('#FFC4D6', 10, 30);
  scene.add(new THREE.AmbientLight('#ffffff', 0.5));
  const key = new THREE.DirectionalLight('#FFF4F0', 2.6);
  key.position.set(-3, 5, 6);
  scene.add(key);
  const rim = new THREE.PointLight('#FF5C8A', 25, 20);
  rim.position.set(3, 2, -2);
  scene.add(rim);

  // The heart with a face
  const hero = new THREE.Group();
  scene.add(hero);
  const body = new THREE.Mesh(K.extrude(K.heartShape(1), { depth: 0.45, bevel: 0.3, segments: 10, curve: 56 }),
    new THREE.MeshPhysicalMaterial({ color: '#C70A3E', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.25, sheenColor: new THREE.Color('#FF5C8A') }));
  hero.add(body);
  const face = new THREE.Group();
  face.position.z = 0.56;
  hero.add(face);
  const ink = new THREE.MeshPhysicalMaterial({ color: '#2A0614', roughness: 0.2, clearcoat: 1 });
  const white = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const eyes = [-0.36, 0.36].map((x) => {
    const g = new THREE.Group();
    g.position.set(x, 0.16, 0);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), ink);
    e.scale.set(1, 1.3, 0.45);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), white);
    shine.position.set(0.04, 0.06, 0.06);
    g.add(e, shine);
    face.add(g);
    return g;
  });
  const happyEyes = [-0.36, 0.36].map((x) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 10, 24, Math.PI), ink);
    m.position.set(x, 0.12, 0.02);
    m.visible = false;
    face.add(m);
    return m;
  });
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 10, 24, Math.PI), ink);
  mouth.rotation.z = Math.PI;
  mouth.position.set(0, -0.12, 0.02);
  face.add(mouth);
  [-0.62, 0.62].forEach((x) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshBasicMaterial({ color: '#FF8FB1', transparent: true, opacity: 0.75 }));
    b.scale.set(1.2, 0.6, 0.2);
    b.position.set(x, -0.08, -0.04);
    face.add(b);
  });

  // Glossy hearts drifting in the background
  const N = 26;
  const bg = new THREE.InstancedMesh(K.extrude(K.heartShape(0.35), { depth: 0.12, bevel: 0.08, segments: 3, curve: 14 }), K.glossy('#ffffff'), N);
  const palette = ['#FF85B3', '#FFB3CF', '#E8174F', '#FF5C8A', '#ffffff'];
  const col = new THREE.Color();
  const floaters = Array.from({ length: N }, (_, i) => {
    bg.setColorAt(i, col.set(palette[i % palette.length]));
    return { x: rand(-7, 7), y: rand(-8, 8), z: rand(-14, -3), s: rand(0.6, 1.3), v: rand(0.25, 0.6), r: rand(0, 6), vr: rand(-0.8, 0.8) };
  });
  bg.instanceColor.needsUpdate = true;
  scene.add(bg);
  const dummy = new THREE.Object3D();
  const burst = new K.Burst(scene, K.extrude(K.heartShape(0.22), { depth: 0.08, bevel: 0.05, segments: 3, curve: 14 }), K.glossy('#ffffff'), 60, palette);

  const tanHalf = Math.tan(THREE.MathUtils.degToRad(17.5));
  let dist = 14, baseY = 0, beat = 1, flinch = 0, jump = 0, spin = 0, speed = 1;
  S.onResize(() => {
    dist = Math.max(S.fit(2.6, 2.6, 0.62), 2.6 / (0.34 * 2 * tanHalf));
    camera.position.set(0, 0, dist);
    baseY = 0.48 * dist * tanHalf;
    camera.lookAt(0, 0, 0);
  });
  const input = K.tiltInput(host, {
    onTap: () => { jump = 1; burst.fire(new THREE.Vector3(0, baseY, 0.5), { speed: 3, toward: 3, life: 1.6, scale: 0.7 }); ctx.audio.sfx('pop'); },
  });

  S.tick((dt, time) => {
    input.step(dt);
    burst.update(dt);
    const b = (time * 1.6) % 1;
    beat = 1 + (b < 0.12 ? Math.sin(b / 0.12 * Math.PI) * 0.07 : b > 0.2 && b < 0.3 ? Math.sin((b - 0.2) / 0.1 * Math.PI) * 0.04 : 0);
    flinch *= 1 - Math.min(1, dt * 3);
    jump = Math.max(0, jump - dt * 1.6);
    spin *= 1 - Math.min(1, dt * 1.2);
    hero.position.y = baseY + Math.sin(time * 1.3) * 0.12 + Math.sin(jump * Math.PI) * 0.8;
    hero.rotation.y = input.yaw + Math.sin(time * 0.6) * 0.25 + input.x * 0.5 + spin;
    hero.rotation.x = input.y * 0.25 + Math.sin(time * 0.8) * 0.05;
    hero.rotation.z = Math.sin(time * 40) * flinch * 0.25;
    hero.scale.setScalar(beat * (1 - flinch * 0.08));
    const blink = (time % 4.2) > 4.05;
    eyes.forEach((e) => { e.scale.y = blink ? 0.1 : 1 - flinch * 0.5; });
    floaters.forEach((f, i) => {
      f.y += f.v * dt * speed;
      f.r += f.vr * dt;
      if (f.y > 9) { f.y = -9; f.x = rand(-7, 7); }
      dummy.position.set(f.x, f.y, f.z);
      dummy.rotation.set(0, f.r, Math.sin(time + i) * 0.3);
      dummy.scale.setScalar(f.s);
      dummy.updateMatrix();
      bg.setMatrixAt(i, dummy.matrix);
    });
    bg.instanceMatrix.needsUpdate = true;
  });

  return {
    flinch() { flinch = 1; mouth.rotation.z = 0; mouth.position.y = -0.2; },
    celebrate() {
      eyes.forEach((e) => { e.visible = false; });
      happyEyes.forEach((e) => { e.visible = true; });
      mouth.rotation.z = Math.PI;
      mouth.position.y = -0.12;
      mouth.scale.setScalar(1.5);
      jump = 1;
      spin = Math.PI * 2;
      speed = 3.5;
      burst.fire(new THREE.Vector3(0, baseY, 0.6), { speed: 6, up: 2, toward: 3.5, life: 2.6, scale: 0.8 });
    },
  };
}

export async function mount(root, d, ctx) {
  const pleas = d.pleas.length ? d.pleas : ['No'];
  const gl = h('div', { class: 'vl-gl', 'aria-hidden': 'true' });
  const q = h('h1', { class: 'vl-q' }, d.question || 'Will you be my Valentine?');
  const yes = h('button', { class: 'sz-btn vl-yes', type: 'button' }, d.yes || 'Yes!');
  const no = h('button', { class: 'sz-btn vl-no', type: 'button' }, pleas[0]);
  const ph = h('span', { class: 'vl-ph', 'aria-hidden': 'true' });
  const row = h('div', { class: 'vl-row' }, yes, no);
  const asking = h('p', { class: 'vl-note' }, ctx.toRaw ? `${ctx.toRaw}, ${ctx.from} is asking.` : `${ctx.from} is asking.`);
  const ui = h('div', { class: 'vl-ui' }, q, asking, row);
  const wrap = h('section', { class: 'vl' }, gl, ui);
  root.replaceChildren(wrap);

  let heart = null;
  try {
    heart = await heart3d(gl, ctx);
  } catch {
    gl.append(h('div', { class: 'vl-fallback' }, '💖'));
    ctx.fx.ambient('hearts', { rate: 1.1 });
  }

  let tries = 0;
  const overlaps = (x, y, w, hh, r) => x < r.right + 12 && x + w > r.left - 12 && y < r.bottom + 12 && y + hh > r.top - 12;
  const dodge = (e) => {
    if (e) e.preventDefault();
    tries++;
    heart?.flinch();
    if (!no.classList.contains('loose')) {
      const r = no.getBoundingClientRect();
      ph.style.width = r.width + 'px';
      ph.style.height = r.height + 'px';
      row.insertBefore(ph, no);
      no.style.left = r.left + 'px';
      no.style.top = r.top + 'px';
      no.classList.add('loose');
      document.body.append(no);
      no.getBoundingClientRect();
    }
    no.textContent = pleas[Math.min(tries, pleas.length - 1)];
    const w = no.offsetWidth;
    const hh = no.offsetHeight;
    const yr = yes.getBoundingClientRect();
    let x, y, n = 0;
    do {
      x = rand(12, innerWidth - w - 12);
      y = rand(60, innerHeight - hh - 90);
      n++;
    } while (n < 30 && overlaps(x, y, w, hh, yr));
    no.style.left = x + 'px';
    no.style.top = y + 'px';
    yes.style.transform = `scale(${Math.min(1 + tries * 0.11, 1.8)})`;
    ctx.audio.sfx('pop');
  };
  no.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') dodge(e); });
  no.addEventListener('pointerdown', dodge);
  no.addEventListener('click', dodge);

  yes.addEventListener('click', () => {
    if (wrap.classList.contains('won')) return;
    wrap.classList.add('won');
    no.remove(); ph.remove(); yes.remove(); asking.remove();
    heart?.celebrate();
    ctx.audio.sfx('success');
    ctx.fx.fireworks(6);
    q.textContent = ctx.toRaw ? `Yay, ${ctx.toRaw}!` : 'Yay!';
    const after = h('p', { class: 'vl-after' });
    row.replaceWith(after,
      h('p', { class: 'vl-from' }, `— ${ctx.from}`),
      tries ? h('p', { class: 'vl-note' }, `You tried to press No ${tries} ${tries === 1 ? 'time' : 'times'}. Nice try.`) : null,
    );
    typewriter(after, d.after || '💖', { speed: 34 });
    ctx.act(`${ctx.who} said YES 💖`, {
      emoji: 'heart',
      key: 'yes',
      message: tries ? `After trying to press No ${tries} ${tries === 1 ? 'time' : 'times'}.` : 'Without even trying the No button.',
    });
    ctx.finale({ delay: 4000 });
  });
}
