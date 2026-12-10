// Blow out the candles — a two-tier 3D cake with real-feeling flames.
// The recipient blows into the phone's mic (or taps each flame); flames
// go out one by one with smoke, the room lights up and confetti flies.
import { h, typewriter, rand } from '../core/ui.js';

export const css = `
.cd{position:relative;min-height:100dvh;overflow:hidden;text-align:center;color:#FFE8CC;background:radial-gradient(70% 45% at 50% 55%,#4A2412 0%,#2B1408 60%,#160A04 100%);transition:background 1.4s,color 1s}
.cd.lit{background:radial-gradient(90% 60% at 50% 50%,#FFE3BF 0%,#FFA94D 55%,#E8590C 100%);color:#3B1A06}
.cd-gl{position:fixed;inset:0;z-index:0}
.cd-gl .gl3d{width:100%;height:100%;display:block;touch-action:pan-y}
.cd-top{position:relative;z-index:1;pointer-events:none}
.cd-bunting{width:100%;max-width:640px;height:auto;display:block;margin:0 auto}
.cd h1{font-family:var(--display);font-size:clamp(1.9rem,8vw,3rem);margin:4px 0 0;padding:0 16px;line-height:1.06;color:#FFC078;min-height:1.1em;transition:color 1s;text-shadow:0 3px 18px rgba(0,0,0,.35)}
.cd.lit h1{color:#7A1E00;text-shadow:none}
.cd-ctrl{position:fixed;left:0;right:0;bottom:calc(36px + env(safe-area-inset-bottom));z-index:2;display:flex;flex-direction:column;align-items:center;gap:10px}
.cd-meter{width:200px;height:8px;border-radius:8px;background:rgba(255,255,255,.15);overflow:hidden;display:none}
.cd-meter i{display:block;height:100%;width:0;background:linear-gradient(90deg,#FFD43B,#FF6B6B);transition:width .08s}
.cd-meter.on{display:block}
.cd-or{margin:0;opacity:.8;font-size:.95rem}
.cd-msg{position:fixed;left:0;right:0;bottom:calc(100px + env(safe-area-inset-bottom));z-index:2;padding:0 20px}
.cd-wish{font-size:1.15rem;line-height:1.6;max-width:30ch;margin:0 auto;white-space:pre-line;min-height:2em;background:rgba(255,248,240,.75);color:#3B1A06;padding:12px 16px;border-radius:16px;backdrop-filter:blur(4px)}
.cd-from{font-family:var(--hand);font-size:1.6rem;margin:6px 0 0}
.cd-fallback{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);font-size:130px}
`;

const BUNTING = (() => {
  const cols = ['#E8174F', '#FFB627', '#2E7D5B', '#7B5CFF', '#FF85B3'];
  let t = '<svg class="cd-bunting" viewBox="0 0 360 70" aria-hidden="true"><path d="M0 8Q180 46 360 8" stroke="#E9C46A" stroke-width="2" fill="none"/>';
  for (let i = 0; i < 12; i++) {
    const x = 8 + i * 29.5, y = 8 + Math.sin((i / 11) * Math.PI) * 18.5;
    t += `<path d="M${x} ${y}L${x + 22} ${y + 1}L${x + 11} ${y + 26}Z" fill="${cols[i % cols.length]}"/>`;
  }
  return t + '</svg>';
})();

async function cake3d(host, { n, age }) {
  const K = await import('../core/kit3d.js');
  if (!K.webglOK()) throw new Error('no webgl');
  const { THREE } = K;
  const S = K.stage3d(host, { fov: 35, exposure: 1.0 });
  const { scene, camera } = S;
  const amb = new THREE.AmbientLight('#FFD8B0', 0.35);
  scene.add(amb);
  const key = new THREE.DirectionalLight('#FFF1E0', 0.6);
  key.position.set(3, 6, 5);
  scene.add(key);
  const candleLight = new THREE.PointLight('#FFB347', 30, 12, 1.4);
  candleLight.position.set(0, 3.4, 0.6);
  scene.add(candleLight);

  const cake = new THREE.Group();
  scene.add(cake);
  const cream = new THREE.MeshPhysicalMaterial({ color: '#FFF4F8', roughness: 0.45, clearcoat: 0.4 });
  const choc = new THREE.MeshPhysicalMaterial({ color: '#5A2A10', roughness: 0.35, clearcoat: 0.6 });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.95, 0.12, 64), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.15, clearcoat: 1 }));
  plate.position.y = 0.06;
  cake.add(plate);

  const tier = (r, hgt, y, color, icing) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, hgt, 72), new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, clearcoat: 0.25 }));
    t.position.y = y + hgt / 2;
    cake.add(t);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.03, r + 0.03, 0.1, 72), icing);
    top.position.y = y + hgt;
    cake.add(top);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 12, 72), icing);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y + hgt;
    cake.add(ring);
    const drips = Math.round(r * 16);
    for (let i = 0; i < drips; i++) {
      const a = (i / drips) * Math.PI * 2;
      const len = rand(0.08, 0.34);
      const d = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, len, 4, 10), icing);
      d.position.set(Math.cos(a) * (r + 0.01), y + hgt - len / 2 - 0.04, Math.sin(a) * (r + 0.01));
      cake.add(d);
    }
    return y + hgt;
  };
  const y1 = tier(1.55, 1.0, 0.12, '#F783AC', cream);
  const y2 = tier(1.05, 0.8, y1 + 0.05, '#FFD8A8', choc);

  // Sprinkles on the lower tier's ledge
  const sprGeo = new THREE.CapsuleGeometry(0.025, 0.09, 3, 6);
  const sprinkles = new THREE.InstancedMesh(sprGeo, new THREE.MeshStandardMaterial({ roughness: 0.4 }), 90);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const sc = ['#FFD43B', '#74C0FC', '#8CE99A', '#ffffff', '#B197FC', '#FF6B6B'];
  for (let i = 0; i < 90; i++) {
    const a = Math.random() * Math.PI * 2, r = rand(1.12, 1.5);
    dummy.position.set(Math.cos(a) * r, y1 + 0.07, Math.sin(a) * r);
    dummy.rotation.set(Math.PI / 2, 0, Math.random() * 6);
    dummy.updateMatrix();
    sprinkles.setMatrixAt(i, dummy.matrix);
    sprinkles.setColorAt(i, col.set(sc[i % sc.length]));
  }
  cake.add(sprinkles);

  // Age topper
  if (age) {
    const tex = K.canvasTexture(256, 160, (x, w, hh) => {
      x.fillStyle = '#FFF8EE'; x.beginPath(); x.roundRect(8, 8, w - 16, hh - 16, 24); x.fill();
      x.fillStyle = '#E8590C'; x.font = '110px Shrikhand, Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(String(age), w / 2, hh / 2 + 8);
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.56), new THREE.MeshStandardMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, roughness: 0.6 }));
    sign.position.set(0, y2 + 0.78, 0);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.6), new THREE.MeshStandardMaterial({ color: '#C9A227' }));
    stick.position.set(0, y2 + 0.3, 0);
    cake.add(sign, stick);
  }

  // Candles with flames
  const stripes = K.canvasTexture(64, 256, (x, w, hh) => {
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, hh);
    x.fillStyle = '#FF6B9A';
    for (let i = -4; i < 12; i++) { x.beginPath(); x.moveTo(0, i * 32); x.lineTo(w, i * 32 - 30); x.lineTo(w, i * 32 - 14); x.lineTo(0, i * 32 + 16); x.fill(); }
  });
  const glowTex = K.glowTexture();
  const flameMat = new THREE.MeshBasicMaterial({ color: '#FFD27A', transparent: true, opacity: 0.95 });
  const candles = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.PI / 2;
    const r = n === 1 ? 0 : 0.7;
    const g = new THREE.Group();
    g.position.set(Math.cos(a) * r, y2, Math.sin(a) * r * 0.85);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.75, 20), new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.5 }));
    stick.position.y = 0.375;
    const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.1), new THREE.MeshBasicMaterial({ color: '#2A1406' }));
    wick.position.y = 0.8;
    const flame = new THREE.Group();
    flame.position.y = 0.9;
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), flameMat);
    core.scale.set(1, 2.2, 1);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#FFB347', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.scale.setScalar(1.25);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    flame.add(core, halo, hit);
    const smoke = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#bbbbbb', transparent: true, opacity: 0, depthWrite: false }));
    smoke.position.y = 1.0;
    g.add(stick, wick, flame, smoke);
    cake.add(g);
    candles.push({ flame, hit, smoke, lit: true, smokeT: 0, phase: Math.random() * 10 });
  }

  const confetti = new K.Burst(scene, new THREE.PlaneGeometry(0.16, 0.09), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.4, metalness: 0.3 }), 260, ['#E8174F', '#FFB627', '#2E7D5B', '#7B5CFF', '#FF85B3', '#74C0FC', '#ffffff']);
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let celebrated = 0;

  S.onResize(() => {
    const d = Math.max(S.fit(4.4, 5.0, 0.92), 7);
    camera.position.set(0, 3.6, d);
    camera.lookAt(0, 1.35, 0);
  });
  const input = K.tiltInput(host, {
    onTap: (e) => {
      const r = host.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObjects(candles.filter((c) => c.lit).map((c) => c.hit), false);
      if (hits.length) api.onFlameTap?.(candles.findIndex((c) => c.hit === hits[0].object));
    },
  });
  S.tick((dt, time) => {
    input.step(dt);
    confetti.update(dt);
    cake.rotation.y = input.yaw + Math.sin(time * 0.4) * 0.35 + input.x * 0.4;
    let lit = 0;
    candles.forEach((c) => {
      if (c.lit) {
        lit++;
        const f = 1 + Math.sin(time * 23 + c.phase) * 0.08 + Math.sin(time * 37 + c.phase) * 0.05;
        c.flame.scale.set(1 / f, f, 1 / f);
        c.flame.rotation.z = Math.sin(time * 9 + c.phase) * 0.12;
      } else if (c.smokeT < 2.2) {
        c.smokeT += dt;
        c.smoke.position.y = 1.0 + c.smokeT * 0.7;
        c.smoke.material.opacity = Math.max(0, 0.55 - c.smokeT * 0.25);
        c.smoke.scale.setScalar(0.3 + c.smokeT * 0.6);
      }
    });
    candleLight.intensity = 6 + lit * 6 + Math.sin(time * 20) * 1.5;
    if (celebrated) {
      celebrated = Math.min(1, celebrated + dt * 0.8);
      amb.intensity = 0.35 + celebrated * 0.9;
      key.intensity = 0.6 + celebrated * 2.4;
    }
  });

  const api = {
    count: () => candles.filter((c) => c.lit).length,
    blow(i) {
      const c = i == null ? candles.find((x) => x.lit) : candles[i];
      if (!c || !c.lit) return false;
      c.lit = false;
      c.flame.visible = false;
      return true;
    },
    celebrate() {
      celebrated = 0.01;
      confetti.fire(new THREE.Vector3(0, y2 + 1, 0.5), { speed: 5, up: 5, toward: 3, life: 3, scale: 1 });
    },
  };
  return api;
}

export async function mount(root, d, ctx) {
  const age = Number(d.age) || 0;
  const n = age > 0 && age < 5 ? age : 5;
  const gl = h('div', { class: 'cd-gl', 'aria-label': `A birthday cake with ${n} candles` });
  const title = h('h1', {}, 'Make a wish…');
  const mic = h('button', { class: 'sz-btn primary', type: 'button', style: { '--tint': '#E8590C' } }, '🎤 Blow into your mic');
  const meterFill = h('i');
  const meter = h('div', { class: 'cd-meter', 'aria-hidden': 'true' }, meterFill);
  const tapAll = h('button', { class: 'sz-btn ghost', type: 'button', style: { color: '#FFE8CC', minHeight: '42px', fontSize: '.95rem' } }, 'or tap the flames');
  const ctrl = h('div', { class: 'cd-ctrl' }, mic, meter, tapAll);
  const sec = h('section', { class: 'cd' }, gl, h('div', { class: 'cd-top' }, h('div', { svg: BUNTING }), title), ctrl);
  root.replaceChildren(sec);

  let cake;
  try {
    cake = await cake3d(gl, { n, age });
  } catch {
    let left = n;
    gl.append(h('div', { class: 'cd-fallback', 'aria-hidden': 'true' }, '🎂'));
    cake = { count: () => left, blow: () => (left > 0 ? (left--, true) : false), celebrate() {} };
  }

  let method = 'tap', stream = null, actx = null, raf = 0, done = false;
  const blowOne = (i) => {
    if (done || !cake.blow(i)) return;
    ctx.audio.sfx('blow');
    navigator.vibrate?.(20);
    if (cake.count() === 0) celebrate();
  };
  cake.onFlameTap = (i) => blowOne(i);
  tapAll.addEventListener('click', () => { method = 'tap'; blowOne(); });

  mic.addEventListener('click', async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch {
      ctx.toast('No mic access — tap the flames instead');
      mic.remove();
      return;
    }
    method = 'mic';
    mic.textContent = 'Now blow!';
    mic.disabled = true;
    meter.classList.add('on');
    actx = new (window.AudioContext || window.webkitAudioContext)();
    const an = actx.createAnalyser();
    an.fftSize = 1024;
    actx.createMediaStreamSource(stream).connect(an);
    const buf = new Float32Array(an.fftSize);
    let strong = 0, lastOut = 0;
    const loop = (t) => {
      an.getFloatTimeDomainData(buf);
      let sum = 0;
      for (const v of buf) sum += v * v;
      const rms = Math.sqrt(sum / buf.length);
      meterFill.style.width = Math.min(100, rms * 400) + '%';
      strong = rms > 0.12 ? strong + 1 : Math.max(0, strong - 1);
      if (strong > 6 && t - lastOut > 140) { lastOut = t; blowOne(); }
      if (!done) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  });

  const celebrate = () => {
    done = true;
    cancelAnimationFrame(raf);
    stream?.getTracks().forEach((t) => t.stop());
    actx?.close();
    ctrl.remove();
    setTimeout(() => {
      sec.classList.add('lit');
      cake.celebrate();
      title.textContent = ctx.toRaw ? `Happy birthday, ${ctx.toRaw}!` : 'Happy birthday!';
      ctx.audio.sfx('success');
      ctx.fx.fireworks(5);
      const wish = h('p', { class: 'cd-wish' });
      sec.append(h('div', { class: 'cd-msg' }, wish, h('p', { class: 'cd-from' }, `— ${ctx.from}`)));
      typewriter(wish, d.wish || '', { speed: 34 });
      ctx.act(`${ctx.who} blew out the candles 🎂`, { emoji: 'birthday', key: 'blown', message: method === 'mic' ? 'Blew into the mic like a pro.' : 'Tapped every flame out.' });
      ctx.finale({ delay: 3800 });
    }, 700);
  };
}
