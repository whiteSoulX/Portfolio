// Sky lanterns — glowing 3D paper lanterns rise from a dark lake into a
// dusk sky, reflected in the water. The recipient can release one back.
import { h, rand } from '../core/ui.js';

export const css = `
.ln{position:relative;min-height:100dvh;overflow:hidden;color:#FFF1E0;background:linear-gradient(180deg,#070A24 0%,#1E1547 38%,#5E2F52 58%,#C2644A 70%,#1A1330 70.4%,#0D0A1E 100%)}
.ln-gl{position:fixed;inset:0;z-index:0}
.ln-gl .gl3d{width:100%;height:100%;display:block;touch-action:pan-y}
.ln-text{position:relative;z-index:1;text-align:center;padding:calc(48px + env(safe-area-inset-top)) 22px 0;pointer-events:none}
.ln-text h1{font-family:var(--display);font-size:clamp(1.8rem,7.5vw,2.8rem);margin:0;line-height:1.08;color:#FFD8A8;text-shadow:0 4px 24px rgba(0,0,0,.45)}
.ln-wish{font-family:var(--serif);font-style:italic;font-size:clamp(1.25rem,5vw,1.6rem);line-height:1.45;max-width:26ch;margin:18px auto 6px;opacity:0;transition:opacity 1.6s 2.2s;text-shadow:0 2px 16px rgba(0,0,0,.6)}
.ln.lit .ln-wish{opacity:1}
.ln-from{font-family:var(--hand);font-size:1.5rem;color:#FFD8A8;margin:0;opacity:0;transition:opacity 1.2s 3s}
.ln.lit .ln-from{opacity:1}
.ln-reply{position:fixed;z-index:3;left:50%;bottom:calc(96px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(92vw,400px);padding:14px;border-radius:18px;background:rgba(18,14,36,.72);border:1px solid rgba(255,216,168,.3);backdrop-filter:blur(6px);opacity:0;transition:opacity 1s 5s;display:grid;gap:10px}
.ln.lit .ln-reply{opacity:1}
.ln-reply label{font-weight:700;font-size:.95rem}
.ln-reply textarea{font:inherit;font-size:1.05rem;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,216,168,.4);background:rgba(255,255,255,.08);color:#fff;min-height:70px;resize:none}
.ln-reply textarea:focus{outline:2px solid #FFB627}
.ln-reply .sz-btn{background:#FFB627;color:#2A1033;min-height:46px}
`;

async function sky3d(host, count) {
  const K = await import('../core/kit3d.js');
  if (!K.webglOK()) throw new Error('no webgl');
  const { THREE } = K;
  const S = K.stage3d(host, { fov: 50, env: false, exposure: 1.1 });
  const { scene, camera } = S;
  scene.fog = new THREE.Fog('#2A1B45', 18, 60);
  scene.add(new THREE.AmbientLight('#8C7BC4', 0.4));
  const WATER = -2;

  // Lake: dark, slightly shiny, with a warm horizon glow
  const water = new THREE.Mesh(new THREE.PlaneGeometry(200, 120), new THREE.MeshStandardMaterial({ color: '#120E28', roughness: 0.25, metalness: 0.6 }));
  water.rotation.x = -Math.PI / 2;
  water.position.y = WATER;
  scene.add(water);
  const glowTex = K.glowTexture();
  const horizon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#FF8A4C', transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  horizon.scale.set(90, 18, 1);
  horizon.position.set(0, WATER + 1, -58);
  scene.add(horizon);

  // Stars
  const sg = new THREE.BufferGeometry();
  const sp = new Float32Array(500 * 3);
  for (let i = 0; i < 500; i++) { sp[i * 3] = rand(-80, 80); sp[i * 3 + 1] = rand(4, 45); sp[i * 3 + 2] = rand(-70, -30); }
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const starMat = new THREE.PointsMaterial({ size: 0.35, map: glowTex, color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  scene.add(new THREE.Points(sg, starMat));

  // One lantern model, cloned
  const profile = [[0.16, 0], [0.24, 0.06], [0.3, 0.32], [0.31, 0.6], [0.27, 0.86], [0.2, 0.92]].map(([x, y]) => new THREE.Vector2(x, y));
  const lanternGeo = new THREE.LatheGeometry(profile, 28);
  lanternGeo.translate(0, -0.46, 0);
  const mkLantern = (gold = false) => {
    const g = new THREE.Group();
    const shell = new THREE.Mesh(lanternGeo, new THREE.MeshStandardMaterial({
      color: gold ? '#FFE9A8' : '#FFB46B', emissive: gold ? '#FFC93C' : '#FF7A22', emissiveIntensity: gold ? 2.2 : 1.6,
      roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.96,
    }));
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#FFF3C4', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    flame.scale.setScalar(0.5);
    flame.position.y = -0.32;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: gold ? '#FFD43B' : '#FF8A3C', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false }));
    halo.renderOrder = 2;
    halo.scale.setScalar(gold ? 3.4 : 2.6);
    const refl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: gold ? '#FFD43B' : '#FF8A3C', transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
    refl.scale.set(1.4, 3.2, 1);
    const rim = new THREE.MeshBasicMaterial({ color: '#3A1A08' });
    const top = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 6, 28), rim);
    top.rotation.x = Math.PI / 2;
    top.position.y = 0.46;
    const bottom = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.014, 6, 28), rim);
    bottom.rotation.x = Math.PI / 2;
    bottom.position.y = -0.46;
    for (let i = 0; i < 4; i++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.006, 4, 40, Math.PI), new THREE.MeshBasicMaterial({ color: '#B4541A', transparent: true, opacity: 0.55 }));
      rib.rotation.set(0, (i / 4) * Math.PI, Math.PI / 2);
      rib.scale.set(1.5, 1, 1);
      g.add(rib);
    }
    g.add(shell, flame, halo, top, bottom);
    scene.add(g, refl);
    return { g, refl, flame, halo, v: 0, sway: rand(0, 6), live: true };
  };

  const lanterns = [];
  const spawn = (l, { x = rand(-9, 9), z = rand(-36, -5), y = WATER + 0.4 - rand(0, 4) } = {}) => {
    l.g.position.set(x, y, z);
    l.v = rand(0.45, 0.8);
    l.g.scale.setScalar(rand(0.9, 1.2));
  };
  for (let i = 0; i < count; i++) {
    const l = mkLantern();
    // half already drifting in the sky, half still lifting off the lake
    spawn(l, { y: i % 2 ? rand(WATER + 1, 14) : WATER + 0.2 - i * 0.5 });
    lanterns.push(l);
  }
  // The hero lantern, close and central, carries the wish
  const hero = mkLantern();
  spawn(hero, { x: 0.6, z: -3.5, y: WATER - 0.2 });
  hero.v = 0.32;
  hero.g.scale.setScalar(1.35);
  lanterns.push(hero);

  const input = K.tiltInput(host);
  S.onResize(() => {
    camera.position.set(0, 0.4, 6);
    camera.lookAt(0, 2.2, -10);
  });
  S.tick((dt, time) => {
    input.step(dt);
    camera.position.x = input.x * 0.8;
    camera.position.y = 0.4 - input.y * 0.3;
    camera.lookAt(input.x * 0.6, 2.2, -10);
    starMat.opacity = 0.75 + Math.sin(time * 1.7) * 0.15;
    lanterns.forEach((l) => {
      const p = l.g.position;
      p.y += l.v * dt;
      p.x += Math.sin(time * 0.5 + l.sway) * dt * 0.18;
      l.g.rotation.y += dt * 0.25;
      l.g.rotation.z = Math.sin(time * 0.8 + l.sway) * 0.06;
      const f = 0.9 + Math.sin(time * 18 + l.sway * 7) * 0.08;
      l.flame.scale.setScalar(0.5 * f);
      l.halo.material.opacity = 0.5 * f;
      // reflection: mirrored across the water, fading as it climbs
      l.refl.position.set(p.x, 2 * WATER - p.y + 0.4, p.z);
      l.refl.material.opacity = Math.max(0, 0.42 - (p.y - WATER) * 0.05);
      l.refl.visible = p.y > WATER;
      l.g.visible = p.y > WATER - 0.1;
      if (p.y > 22 && l.live) spawn(l);
    });
  });
  return {
    release() {
      const me = mkLantern(true);
      spawn(me, { x: 0, z: 1.5, y: WATER + 0.1 });
      me.v = 0.55;
      me.live = false;
      lanterns.push(me);
    },
  };
}

export async function mount(root, d, ctx) {
  const n = Math.min(30, Math.max(5, Number(d.count) || 14));
  const gl = h('div', { class: 'ln-gl', 'aria-hidden': 'true' });
  const sec = h('section', { class: 'ln' },
    gl,
    h('div', { class: 'ln-text' },
      h('h1', {}, `${ctx.from} lit ${n} lanterns for ${ctx.toRaw || 'you'}`),
      h('p', { class: 'ln-wish' }, d.wish || ''),
      h('p', { class: 'ln-from' }, `— ${ctx.from}`),
    ),
  );
  root.replaceChildren(sec);

  let three = null;
  try {
    three = await sky3d(gl, n);
  } catch {
    three = { release() { ctx.fx.sparkle(innerWidth / 2, innerHeight * 0.7, { count: 40 }); } };
    ctx.fx.ambient('emoji', { rate: 0.6, emoji: '🏮' });
  }
  requestAnimationFrame(() => sec.classList.add('lit'));
  ctx.audio.sfx('chime');

  if (d.reply !== 'no') {
    const ta = h('textarea', { id: 'lnWish', maxlength: '200', placeholder: 'Your wish for them' });
    const go = h('button', { class: 'sz-btn', type: 'submit' }, '🏮 Release my lantern');
    const form = h('form', { class: 'ln-reply' }, h('label', { for: 'lnWish' }, `Send a wish back to ${ctx.from}`), ta, go);
    sec.append(form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const wish = ta.value.trim();
      if (!wish) { ta.focus(); ctx.toast('Write a wish first'); return; }
      three.release();
      ctx.audio.sfx('whoosh');
      navigator.vibrate?.(30);
      ctx.act(`${ctx.who} released a lantern for you 🏮`, { emoji: 'izakaya_lantern', key: 'reply', message: `“${wish.slice(0, 200)}”` });
      form.replaceChildren(h('p', { style: { margin: 0, textAlign: 'center' } }, `Your lantern is on its way to ${ctx.from}.`));
      ctx.finale({ delay: 2500 });
    });
  } else {
    ctx.finale({ delay: 9000 });
  }
}
