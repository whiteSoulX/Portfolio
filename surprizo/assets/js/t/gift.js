// Unwrap a gift — a 3D wrapped box on a turntable. Tap to shake it;
// on the third tap the lid blasts off, light pours out and the card rises.
import { h } from '../core/ui.js';

export const css = `
.gf{position:relative;min-height:100dvh;overflow:hidden;color:#fff;text-align:center;background:radial-gradient(circle,rgba(255,255,255,.1) 1.5px,transparent 2px) 0 0/22px 22px,radial-gradient(80% 60% at 50% 45%,var(--bg1),var(--bg2))}
.gf-gl{position:fixed;inset:0;z-index:0}
.gf-gl .gl3d{width:100%;height:100%;display:block;touch-action:pan-y;cursor:pointer}
.gf-top{position:relative;z-index:1;padding:calc(40px + env(safe-area-inset-top)) 20px 0;pointer-events:none}
.gf h1{font-family:var(--display);font-size:clamp(1.9rem,8vw,2.8rem);margin:0 0 8px;line-height:1.06;text-shadow:0 3px 20px rgba(0,0,0,.35)}
.gf-hint{margin:0;opacity:.9;font-weight:700;min-height:1.5em}
.gf-card{position:fixed;left:50%;bottom:calc(110px + env(safe-area-inset-bottom));z-index:2;width:min(84vw,320px);background:#FFFDF8;color:#2A1033;border-radius:12px;padding:16px 16px 14px;box-shadow:0 20px 50px rgba(0,0,0,.45);transform:translate(-50%,120px) scale(.5);opacity:0;transition:all 1.1s cubic-bezier(.2,1.3,.4,1);pointer-events:none}
.gf.open .gf-card{transform:translate(-50%,0) scale(1);opacity:1;pointer-events:auto}
.gf-card img{width:100%;border-radius:8px;display:block;margin-bottom:10px;max-height:34dvh;object-fit:cover}
.gf-card p{font-family:var(--hand);font-size:1.6rem;line-height:1.2;margin:0;white-space:pre-line}
.gf-card small{display:block;text-align:right;font-family:var(--hand);font-size:1.35rem;color:var(--box);margin-top:8px}
.gf-fallback{position:fixed;left:50%;top:44%;transform:translate(-50%,-50%);font-size:120px;cursor:pointer;z-index:1}
.gf-fallback.shake{animation:gfShake .5s}
@keyframes gfShake{20%{transform:translate(-50%,-50%) rotate(-8deg)}60%{transform:translate(-50%,-50%) rotate(7deg)}}
`;

const WRAPS = {
  red: ['#B5121B', '#F2C14E', '#7A0D0D', '#2B0303'],
  green: ['#1E7B3A', '#F2C14E', '#0F4B22', '#05200D'],
  blue: ['#1C5DB8', '#E9ECEF', '#0C2D63', '#050F24'],
  pink: ['#E8508A', '#FFFFFF', '#A61E4D', '#3A0A1E'],
};

async function box3d(host, colors, ctx) {
  const K = await import('../core/kit3d.js');
  if (!K.webglOK()) throw new Error('no webgl');
  const { THREE } = K;
  const [boxC, ribC] = colors;
  const S = K.stage3d(host, { fov: 35, exposure: 1.0 });
  const { scene, camera } = S;
  scene.add(new THREE.AmbientLight('#ffffff', 0.6));
  const key = new THREE.DirectionalLight('#FFF3E6', 3);
  key.position.set(4, 6, 6);
  scene.add(key);
  const fill = new THREE.DirectionalLight('#B8C6FF', 0.8);
  fill.position.set(-5, 2, 3);
  scene.add(fill);
  const inner = new THREE.PointLight('#FFE08A', 0, 12);
  inner.position.set(0, 0.9, 0);
  scene.add(inner);

  const paper = new THREE.MeshPhysicalMaterial({ color: boxC, roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.2 });
  const ribbon = new THREE.MeshPhysicalMaterial({ color: ribC, roughness: 0.28, metalness: ribC === '#F2C14E' ? 0.6 : 0.1, sheen: 1, sheenColor: new THREE.Color('#ffffff'), clearcoat: 0.5 });
  const gift = new THREE.Group();
  scene.add(gift);
  const B = 1.6, BH = 1.25;
  const body = new THREE.Mesh(new THREE.BoxGeometry(B, BH, B), paper);
  body.position.y = BH / 2;
  gift.add(body);
  [[B + 0.02, BH + 0.01, 0.3], [0.3, BH + 0.01, B + 0.02]].forEach(([x, y, z]) => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(x, y, z), ribbon);
    r.position.y = BH / 2;
    gift.add(r);
  });

  const lid = new THREE.Group();
  lid.position.y = BH + 0.16;
  gift.add(lid);
  const L = B + 0.14;
  lid.add(new THREE.Mesh(new THREE.BoxGeometry(L, 0.32, L), paper));
  [[L + 0.02, 0.33, 0.3], [0.3, 0.33, L + 0.02]].forEach(([x, y, z]) => lid.add(new THREE.Mesh(new THREE.BoxGeometry(x, y, z), ribbon)));
  const bow = new THREE.Group();
  bow.position.y = 0.2;
  lid.add(bow);
  [-1, 1].forEach((s) => {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.09, 16, 48), ribbon);
    loop.scale.set(1, 0.62, 1);
    loop.position.set(s * 0.3, 0.2, 0);
    loop.rotation.set(0, s * 0.35, s * 0.5);
    bow.add(loop);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.62), ribbon);
    tail.position.set(s * 0.16, 0.02, 0.32);
    tail.rotation.set(0.1, s * 0.5, 0);
    bow.add(tail);
  });
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 16), ribbon);
  knot.position.y = 0.16;
  bow.add(knot);

  // Soft contact shadow
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), new THREE.MeshBasicMaterial({ map: K.glowTexture(), color: '#000000', transparent: true, opacity: 0.45, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.01;
  scene.add(shadow);

  // Light beam that shoots out when it opens
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 0.7, 7, 40, 1, true), new THREE.MeshBasicMaterial({ color: '#FFE8A3', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = BH + 3.5;
  scene.add(beam);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.glowTexture(), color: '#FFE08A', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.position.y = BH + 0.4;
  glow.scale.setScalar(6);
  scene.add(glow);
  const confetti = new K.Burst(scene, new THREE.PlaneGeometry(0.16, 0.09), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.4, metalness: 0.3 }), 260, [boxC, ribC, '#FF85B3', '#74C0FC', '#FFD43B', '#ffffff']);
  const stars = new K.Burst(scene, K.extrude(K.starShape(5, 0.18, 0.08), { depth: 0.05, bevel: 0.025, segments: 2, curve: 4 }), K.gold(), 40, ['#F2C14E', '#FFE08A']);

  S.onResize(() => {
    const d = Math.max(S.fit(2.6, 3.6, 0.7), 7);
    camera.position.set(0, 2.8, d);
    camera.lookAt(0, 1.15, 0);
  });
  const input = K.tiltInput(host, { onTap: () => api.onTap?.() });
  let shake = 0, opened = false;
  const lidV = new THREE.Vector3(), lidSpin = new THREE.Vector3();
  S.tick((dt, time) => {
    input.step(dt);
    confetti.update(dt);
    stars.update(dt);
    shake = Math.max(0, shake - dt * 2.2);
    gift.rotation.y = time * 0.35 + input.yaw + input.x * 0.4;
    gift.rotation.z = Math.sin(time * 38) * shake * 0.12;
    gift.rotation.x = Math.sin(time * 31) * shake * 0.08;
    gift.position.y = Math.sin(time * 1.4) * 0.05 + (shake > 0 ? Math.abs(Math.sin(time * 30)) * shake * 0.15 : 0);
    if (opened) {
      lidV.y -= 7 * dt;
      lid.position.addScaledVector(lidV, dt);
      lid.rotation.x += lidSpin.x * dt;
      lid.rotation.z += lidSpin.z * dt;
      beam.material.opacity = Math.min(0.32, beam.material.opacity + dt * 0.5);
      glow.material.opacity = Math.min(0.9, glow.material.opacity + dt);
      inner.intensity = Math.min(30, inner.intensity + dt * 40);
      beam.rotation.y += dt * 0.4;
    }
  });

  const api = {
    shake() { shake = 1; },
    open() {
      opened = true;
      lidV.set(1.2, 7.5, 1.5);
      lidSpin.set(-3, 0, 4);
      const o = new THREE.Vector3(0, BH + 0.3, 0);
      confetti.fire(o, { speed: 4.5, up: 5, toward: 3, life: 3, scale: 1 });
      stars.fire(o, { speed: 3.5, up: 6, toward: 2.5, life: 2.6, scale: 1 });
    },
  };
  return api;
}

export async function mount(root, d, ctx) {
  const colors = WRAPS[d.wrap] || WRAPS.red;
  const [box, , bg1, bg2] = colors;
  const hint = h('p', { class: 'gf-hint' }, 'Tap the box');
  const card = h('div', { class: 'gf-card' },
    d.photo ? h('img', { src: d.photo, alt: '' }) : null,
    h('p', {}, d.inside || '🎁'),
    h('small', {}, `— ${ctx.from}`),
  );
  const gl = h('div', { class: 'gf-gl', role: 'button', tabindex: '0', 'aria-label': 'The gift box. Tap to shake it.' });
  const sec = h('section', { class: 'gf', style: { '--box': box, '--bg1': bg1, '--bg2': bg2 } },
    gl,
    h('div', { class: 'gf-top' }, h('h1', {}, ctx.toRaw ? `${ctx.toRaw}, this is for you` : 'This is for you'), hint),
    card,
  );
  root.replaceChildren(sec);

  let three = null;
  try {
    three = await box3d(gl, colors, ctx);
  } catch {
    const em = h('div', { class: 'gf-fallback', 'aria-hidden': 'true' }, '🎁');
    gl.append(em);
    three = { shake() { em.classList.remove('shake'); void em.offsetWidth; em.classList.add('shake'); }, open() { em.textContent = '✨'; ctx.fx.confetti({ count: 200 }); } };
    gl.addEventListener('click', () => three.onTap?.());
  }

  let taps = 0;
  const lines = ['Hmm, something rattles…', 'One more shake!'];
  three.onTap = () => {
    if (sec.classList.contains('open')) return;
    taps++;
    if (taps < 3) {
      three.shake();
      ctx.audio.sfx('pop');
      navigator.vibrate?.(40);
      hint.textContent = lines[taps - 1];
      return;
    }
    three.open();
    sec.classList.add('open');
    hint.textContent = '';
    ctx.audio.sfx('boom');
    ctx.audio.sfx('success');
    navigator.vibrate?.([30, 50, 30]);
    ctx.act(`${ctx.who} unwrapped your gift 🎁`, { emoji: 'gift', key: 'open' });
    ctx.finale({ delay: 3200 });
  };
  gl.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); three.onTap(); } });
}
