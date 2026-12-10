// The 3D opening every surprise starts with: a wax-sealed envelope that
// floats and turns with touch or phone tilt. Tap → the seal cracks, the
// flap swings open, the letter rises and flies at the camera while 3D
// hearts, stars or confetti burst out.
import { h, reduceMotion } from './ui.js';
import {
  THREE, webglOK, stage3d, tween, wait, ease, canvasTexture, glowTexture, raysTexture, paperTexture,
  fontsReady, heartShape, starShape, extrude, glossy, gold, Burst, tiltInput, dust,
} from './kit3d.js';

export const css = `
.g3{position:fixed;inset:0;z-index:80;overflow:hidden;touch-action:none;cursor:pointer;background:radial-gradient(70% 55% at 50% 45%,color-mix(in srgb,var(--tint) 38%,#170B24) 0%,#170B24 62%,#0B0512 100%);transition:opacity .7s ease}
.g3.out{opacity:0;pointer-events:none}
.g3 .gl3d{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .9s ease}
.g3.ready .gl3d{opacity:1}
.g3-top,.g3-bot{position:absolute;left:0;right:0;text-align:center;padding:0 22px;pointer-events:none;transition:opacity .5s ease,transform .6s ease}
.g3-top{top:calc(44px + env(safe-area-inset-top))}
.g3-bot{bottom:calc(40px + env(safe-area-inset-bottom))}
.g3.opening .g3-top{opacity:0;transform:translateY(-20px)}
.g3.opening .g3-bot{opacity:0;transform:translateY(20px)}
.g3-to{font-family:var(--display);font-size:clamp(2.2rem,10vw,3.6rem);line-height:1.05;margin:0;color:#fff;text-shadow:0 4px 30px color-mix(in srgb,var(--tint) 70%,transparent)}
.g3-sub{margin:10px auto 0;max-width:28ch;color:rgba(255,255,255,.82);font-size:1.05rem}
.g3-hint{display:inline-flex;align-items:center;gap:10px;margin-top:14px;padding:10px 18px;border-radius:999px;background:rgba(255,255,255,.12);color:#fff;font-weight:700;backdrop-filter:blur(6px);animation:g3Pulse 2s ease-in-out infinite}
.g3-hint i{width:10px;height:10px;border-radius:50%;background:var(--tint);box-shadow:0 0 0 0 var(--tint);animation:g3Ping 2s ease-out infinite}
@keyframes g3Pulse{50%{transform:translateY(-3px)}}
@keyframes g3Ping{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--tint) 80%,transparent)}100%{box-shadow:0 0 0 14px transparent}}
.g3-flash{position:fixed;inset:0;z-index:81;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 45%,#fff 0%,#FFF4EE 35%,color-mix(in srgb,var(--tint) 55%,#fff) 100%);transition:opacity .45s ease}
.g3-flash.on{opacity:1}
.g3-load{position:absolute;left:50%;top:50%;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--tint) 70%,#fff),transparent 70%);animation:g3Breathe 1.6s ease-in-out infinite}
.g3.ready .g3-load{display:none}
@keyframes g3Breathe{50%{transform:scale(1.25);opacity:.6}}
`;

const STAR_TEMPLATES = new Set(['eid', 'capsule', 'lantern', 'distance', 'stars', 'letter']);

function mix(hex, other, k) {
  return '#' + new THREE.Color(hex).lerp(new THREE.Color(other), k).getHexString();
}

export function canRun3D() {
  return webglOK() && !reduceMotion();
}

// Shows the envelope and resolves when the reveal reaches full flash —
// the caller mounts the surprise then, and the flash fades away on its own.
export async function gate3d({ t, to, from, audio, fx }) {
  if (!canRun3D()) throw new Error('3D not available');
  const tint = t.tint;
  const flash = h('div', { class: 'g3-flash' });
  const hint = h('span', { class: 'g3-hint' }, h('i'), 'Tap the seal');
  const root = h('div', { class: 'g3', role: 'button', tabindex: '0', 'aria-label': `A sealed surprise${to ? ' for ' + to : ''}. Press to open.` },
    h('div', { class: 'g3-load', 'aria-hidden': 'true' }),
    h('div', { class: 'g3-top' }, h('h1', { class: 'g3-to' }, to ? `For ${to}` : 'For you')),
    h('div', { class: 'g3-bot' },
      h('p', { class: 'g3-sub' }, from ? `${from} sealed something in here for you.` : 'Someone sealed something in here for you.'),
      hint),
  );
  document.body.append(root, flash);

  await fontsReady(['80px Shrikhand', '60px Caveat']);
  let S;
  try {
    S = stage3d(root, { fov: 35 });
  } catch (err) {
    root.remove();
    flash.remove();
    throw err;
  }
  const { scene, camera } = S;

  // Lights
  scene.add(new THREE.AmbientLight('#ffffff', 0.9));
  scene.add(new THREE.HemisphereLight('#FFF6EE', '#3A1530', 0.8));
  const key = new THREE.DirectionalLight('#FFF1E0', 3.0);
  key.position.set(3, 5, 7);
  scene.add(key);
  const rim = new THREE.PointLight(tint, 40, 30);
  rim.position.set(0, 1.5, -3);
  scene.add(rim);

  // Glow + rays behind the envelope
  const glowTex = glowTexture();
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: tint, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.setScalar(10);
  glow.position.z = -2;
  scene.add(glow);
  const rays = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ map: raysTexture(), color: mix(tint, '#FFE8A3', 0.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  rays.position.z = -1.5;
  scene.add(rays);
  const dustStep = dust(scene, { color: mix(tint, '#FFE3B3', 0.7) });

  // ───── Envelope ─────
  const W = 3.2, H = 2.1;
  const env = new THREE.Group();
  scene.add(env);
  const paperColor = mix('#FFF6F0', tint, 0.1);
  const paper = paperTexture(paperColor);
  const paperMat = new THREE.MeshStandardMaterial({ map: paper, roughness: 0.75, metalness: 0 });
  const pocketMat = new THREE.MeshStandardMaterial({ map: paper, color: '#F6EAE4', roughness: 0.8, side: THREE.DoubleSide });
  const linerTex = canvasTexture(256, 256, (x, w) => {
    x.fillStyle = tint;
    x.fillRect(0, 0, w, w);
    x.fillStyle = 'rgba(255,255,255,.18)';
    for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) if ((i + j) % 2 === 0) { x.beginPath(); x.arc(i * 26 + 13, j * 26 + 13, 5, 0, 6.3); x.fill(); }
  });
  const linerMat = new THREE.MeshStandardMaterial({ map: linerTex, roughness: 0.7, side: THREE.BackSide });

  const body = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.05), paperMat);
  env.add(body);
  // Inside lining visible once the flap is open
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.1, H - 0.1), new THREE.MeshStandardMaterial({ map: linerTex, roughness: 0.8 }));
  inside.position.z = 0.026;
  env.add(inside);

  const pocketShape = new THREE.Shape();
  pocketShape.moveTo(-W / 2, -H / 2);
  pocketShape.lineTo(W / 2, -H / 2);
  pocketShape.lineTo(W / 2, 0.5);
  pocketShape.lineTo(0, -0.22);
  pocketShape.lineTo(-W / 2, 0.5);
  pocketShape.closePath();
  const pocket = new THREE.Mesh(new THREE.ShapeGeometry(pocketShape), pocketMat);
  pocket.position.z = 0.075;
  env.add(pocket);

  const flapPivot = new THREE.Group();
  flapPivot.position.set(0, H / 2, 0.085);
  env.add(flapPivot);
  const flapShape = new THREE.Shape();
  flapShape.moveTo(-W / 2, 0);
  flapShape.lineTo(W / 2, 0);
  flapShape.lineTo(0, -1.28);
  flapShape.closePath();
  const flapGeo = new THREE.ShapeGeometry(flapShape);
  flapPivot.add(new THREE.Mesh(flapGeo, new THREE.MeshStandardMaterial({ map: paper, color: '#FBF0EA', roughness: 0.75, side: THREE.FrontSide })));
  flapPivot.add(new THREE.Mesh(flapGeo, linerMat));

  // Wax seal at the flap's tip
  const seal = new THREE.Group();
  seal.position.set(0, -1.2, 0.04);
  flapPivot.add(seal);
  const sealColor = mix(tint, '#2A0010', 0.22);
  const waxMat = new THREE.MeshPhysicalMaterial({ color: sealColor, roughness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.2, emissive: tint, emissiveIntensity: 0.05 });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.37, 0.08, 48), waxMat);
  disc.rotation.x = Math.PI / 2;
  seal.add(disc);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.random() * 0.4;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1 + Math.random() * 0.05, 0.12, 0.05, 20), waxMat);
    b.rotation.x = Math.PI / 2;
    b.position.set(Math.cos(a) * 0.34, Math.sin(a) * 0.34, -0.01);
    seal.add(b);
  }
  const emblem = new THREE.Mesh(new THREE.CircleGeometry(0.25, 40), new THREE.MeshStandardMaterial({
    map: canvasTexture(256, 256, (x, w) => {
      x.fillStyle = sealColor;
      x.beginPath(); x.arc(w / 2, w / 2, w / 2, 0, 6.3); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 8;
      x.beginPath(); x.arc(w / 2, w / 2, w / 2 - 14, 0, 6.3); x.stroke();
      x.font = '120px system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 8; x.shadowOffsetY = 4;
      x.fillText(t.emoji, w / 2, w / 2 + 6);
    }),
    roughness: 0.4, transparent: true,
  }));
  emblem.position.z = 0.045;
  seal.add(emblem);

  // Letter inside
  const letterTex = canvasTexture(1024, 680, (x, w, hh) => {
    x.fillStyle = '#FFFBF7'; x.fillRect(0, 0, w, hh);
    x.strokeStyle = mix(tint, '#ffffff', 0.55); x.lineWidth = 10; x.strokeRect(28, 28, w - 56, hh - 56);
    x.fillStyle = tint; x.textAlign = 'center';
    x.font = '118px Shrikhand, Georgia, serif';
    const title = to ? `For ${to}` : 'For you';
    let size = 118;
    while (x.measureText(title).width > w - 140 && size > 50) { size -= 6; x.font = `${size}px Shrikhand, Georgia, serif`; }
    x.fillText(title, w / 2, hh / 2 + 10);
    x.fillStyle = '#5C3A5E'; x.font = '64px Caveat, cursive';
    x.fillText(from ? `with love, ${from}` : 'with love', w / 2, hh / 2 + 120);
    x.font = '90px system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"';
    x.fillText(t.emoji, w / 2, 150);
  });
  const letter = new THREE.Mesh(new THREE.BoxGeometry(W - 0.4, H - 0.3, 0.012), [
    new THREE.MeshStandardMaterial({ color: '#FFFBF7' }), new THREE.MeshStandardMaterial({ color: '#FFFBF7' }),
    new THREE.MeshStandardMaterial({ color: '#FFFBF7' }), new THREE.MeshStandardMaterial({ color: '#FFFBF7' }),
    new THREE.MeshStandardMaterial({ map: letterTex, roughness: 0.6 }), new THREE.MeshStandardMaterial({ color: '#FFFBF7' }),
  ]);
  letter.position.set(0, -0.15, 0.05);
  letter.visible = false;
  env.add(letter);

  // ───── Burst ─────
  const kind = t.cat === 'love' ? 'hearts' : STAR_TEMPLATES.has(t.id) ? 'stars' : 'confetti';
  const bursts = [];
  if (kind === 'hearts') {
    bursts.push(new Burst(scene, extrude(heartShape(0.2), { depth: 0.08, bevel: 0.05, segments: 3, curve: 16 }), glossy('#ffffff'), 44, ['#E8174F', '#FF4D8D', '#FF85B3', '#C2255C', '#FFD1DC']));
  } else if (kind === 'stars') {
    bursts.push(new Burst(scene, extrude(starShape(5, 0.2, 0.09), { depth: 0.05, bevel: 0.03, segments: 2, curve: 4 }), gold(), 46, ['#F2C14E', '#FFE08A', '#FFD43B']));
  }
  const confetti = new Burst(scene, new THREE.PlaneGeometry(0.16, 0.09), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.45, metalness: 0.25 }), kind === 'confetti' ? 240 : 110,
    [tint, '#FFB627', '#FF85B3', '#ffffff', '#7B5CFF', '#2E7D5B', '#74C0FC']);
  bursts.push(confetti);
  bursts.forEach((b) => { b.gravity = -4.5; });

  // Crack pieces of the seal
  const halves = [0, 1].map((i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 32, 1, false, i * Math.PI, Math.PI), waxMat);
    m.visible = false;
    scene.add(m);
    return { m, v: new THREE.Vector3(), s: new THREE.Vector3() };
  });

  // ───── Framing + idle motion ─────
  let dist = 12;
  let state = 'idle';
  S.onResize(() => {
    dist = Math.max(S.fit(W + 0.1, H + 1.2, 0.95), 6.2);
    if (state === 'idle') camera.position.set(0, 0.1, dist);
  });
  camera.position.set(0, 0.1, dist + 6);
  camera.lookAt(0, 0, 0);
  let intro = 0;
  const input = tiltInput(root, { onTap: () => open() });
  const tmpV = new THREE.Vector3();

  S.tick((dt, time) => {
    input.step(dt);
    dustStep(dt);
    bursts.forEach((b) => b.update(dt));
    halves.forEach((p) => {
      if (!p.m.visible) return;
      p.v.y -= 9 * dt;
      p.m.position.addScaledVector(p.v, dt);
      p.m.rotation.x += p.s.x * dt; p.m.rotation.z += p.s.z * dt;
    });
    glow.material.opacity = 0.45 + Math.sin(time * 2) * 0.08 + (state !== 'idle' ? 0.25 : 0);
    rays.rotation.z += dt * 0.15;
    if (state === 'idle') {
      intro = Math.min(1, intro + dt * 0.8);
      const k = ease.outCubic(intro);
      camera.position.z = dist + 6 * (1 - k);
      env.position.y = Math.sin(time * 1.2) * 0.09;
      env.rotation.y = input.yaw + Math.sin(time * 0.55) * 0.2 + input.x * 0.4;
      env.rotation.x = Math.sin(time * 0.75) * 0.07 + input.y * 0.22 - 0.05;
      env.rotation.z = Math.sin(time * 0.4) * 0.03;
      seal.scale.setScalar(1 + Math.sin(time * 3.2) * 0.035);
      waxMat.emissiveIntensity = 0.06 + (Math.sin(time * 3.2) + 1) * 0.06;
      camera.position.x = input.x * 0.4;
      camera.position.y = 0.1 - input.y * 0.25;
      camera.lookAt(0, 0, 0);
    }
  });
  requestAnimationFrame(() => root.classList.add('ready'));
  root.focus({ preventScroll: true });
  root.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });

  let resolveDone;
  const done = new Promise((r) => { resolveDone = r; });

  async function open() {
    if (state !== 'idle') return;
    state = 'opening';
    root.classList.add('opening');
    audio.unlock();
    audio.sfx('click');
    audio.sfx('pop');
    navigator.vibrate?.(30);

    // 1 · crack the seal
    seal.getWorldPosition(tmpV);
    seal.visible = false;
    halves.forEach((p, i) => {
      p.m.visible = true;
      p.m.position.copy(tmpV);
      p.m.rotation.set(Math.PI / 2, 0, 0);
      p.v.set(i ? 1.8 : -1.8, 2.2, 2.5);
      p.s.set((Math.random() - 0.5) * 9, 0, i ? -6 : 6);
    });
    const sp = S.project(tmpV);
    fx.sparkle(sp.x, sp.y, { count: 40, colors: ['#FFE08A', '#ffffff', tint] });

    // 2 · face the camera, swing the flap open
    const r0 = env.rotation.clone();
    const c0 = camera.position.clone();
    tween(700, (k) => {
      env.rotation.set(r0.x * (1 - k), r0.y * (1 - k), r0.z * (1 - k));
      camera.position.set(c0.x * (1 - k), c0.y + (0.1 - c0.y) * k, c0.z);
      camera.lookAt(0, 0, 0);
    });
    await wait(120);
    audio.sfx('paper');
    tween(750, (k) => { flapPivot.rotation.x = -2.95 * k; }, ease.inOutCubic);
    await wait(480);
    letter.visible = true;

    // 3 · the letter rises out with light behind it
    audio.sfx('whoosh');
    tween(900, (k) => { rays.material.opacity = 0.55 * k; rim.intensity = 40 + 60 * k; });
    await tween(850, (k) => { letter.position.y = -0.15 + 1.75 * k; }, ease.outCubic);

    // 4 · it flies at the camera; the burst explodes outwards
    audio.sfx('chime');
    navigator.vibrate?.([20, 40, 20]);
    const origin = new THREE.Vector3(0, 0.2, 0.6);
    bursts.forEach((b, i) => b.fire(origin, { speed: i ? 5 : 4.2, up: 2.2, toward: 6, scale: 1, life: 2.4 }));
    scene.attach(letter);
    const p0 = letter.position.clone();
    const fill = S.fit(W - 0.4, H - 0.3, 1.05);
    const target = new THREE.Vector3(0, camera.position.y, camera.position.z - fill);
    tween(1100, (k) => {
      env.position.y = -k * 3.2;
      env.rotation.x = k * 0.6;
      letter.position.lerpVectors(p0, target, k);
      letter.rotation.set(0, 0, Math.sin(k * Math.PI) * 0.06);
    }, ease.inOutCubic);
    await wait(820);
    flash.classList.add('on');
    await wait(460);
    resolveDone();
    // let the burst finish over the opening surprise, then clean up
    root.style.background = 'transparent';
    root.classList.add('out');
    setTimeout(() => flash.classList.remove('on'), 120);
    setTimeout(() => { input.dispose(); S.dispose(); root.remove(); flash.remove(); }, 1400);
  }

  return done;
}
