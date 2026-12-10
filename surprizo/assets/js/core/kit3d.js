// Shared 3D toolkit (Three.js): renderer/scene setup, textures, shapes,
// a particle burst, tweens and touch/tilt input. Every 3D scene in
// Surprizo is built from these pieces.
import * as THREE from '../../vendor/three.min.js';

export { THREE };

export function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

export const lowPower = () => (navigator.hardwareConcurrency || 4) <= 4 || /Android [4-8]\b/.test(navigator.userAgent);

// ───────── Stage ─────────
export function stage3d(container, { fov = 35, env = true, exposure = 1.05, clear = null } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: clear == null, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lowPower() ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  if (clear != null) renderer.setClearColor(clear, 1);
  const canvas = renderer.domElement;
  canvas.className = 'gl3d';
  canvas.setAttribute('aria-hidden', 'true');
  container.append(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200);
  if (env) {
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
    pm.dispose();
  }

  const ticks = new Set();
  const resizers = new Set();
  let w = 1, hgt = 1, running = true, last = performance.now(), visible = true;
  const resize = () => {
    w = container.clientWidth || innerWidth;
    hgt = container.clientHeight || innerHeight;
    renderer.setSize(w, hgt, false);
    camera.aspect = w / hgt;
    camera.updateProjectionMatrix();
    resizers.forEach((f) => f(w, hgt));
  };
  const loop = (now) => {
    if (!running) return;
    requestAnimationFrame(loop);
    if (!visible) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ticks.forEach((f) => f(dt, now / 1000));
    renderer.render(scene, camera);
  };
  const onVis = () => { visible = !document.hidden; };
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', onVis);
  resize();
  requestAnimationFrame(loop);

  return {
    renderer, scene, camera, canvas,
    tick(f) { ticks.add(f); return () => ticks.delete(f); },
    onResize(f) { resizers.add(f); f(w, hgt); return () => resizers.delete(f); },
    size: () => ({ w, h: hgt }),
    // Distance at which an object `width` × `height` fills `share` of the view.
    fit(width, height, share = 0.8) {
      const t = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      return Math.max(width / share / (t * camera.aspect), height / share / t);
    },
    project(v3) {
      const p = v3.clone().project(camera);
      return { x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * hgt };
    },
    dispose() {
      running = false;
      removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
      scene.traverse((o) => {
        o.geometry?.dispose?.();
        const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
        mats.forEach((m) => { Object.values(m).forEach((v) => v?.isTexture && v.dispose()); m.dispose(); });
      });
      scene.environment?.dispose?.();
      renderer.dispose();
      renderer.forceContextLoss?.();
      canvas.remove();
    },
  };
}

// ───────── Easing + tweens ─────────
export const ease = {
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  inCubic: (t) => t * t * t,
  outElastic: (t) => (t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1),
};

export function tween(ms, fn, easing = ease.inOutCubic) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / ms);
      fn(easing(p), p);
      if (p < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ───────── Textures ─────────
export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function glowTexture() {
  return canvasTexture(128, 128, (x, w) => {
    const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, w, w);
  });
}

export function raysTexture(n = 18) {
  return canvasTexture(512, 512, (x, w) => {
    x.translate(w / 2, w / 2);
    for (let i = 0; i < n; i++) {
      x.rotate((Math.PI * 2) / n);
      const g = x.createLinearGradient(0, 0, w / 2, 0);
      g.addColorStop(0, 'rgba(255,255,255,.9)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(w / 2, -w * 0.035);
      x.lineTo(w / 2, w * 0.035);
      x.closePath();
      x.fill();
    }
  });
}

export function paperTexture(base = '#FFF4EE') {
  return canvasTexture(512, 512, (x, w) => {
    x.fillStyle = base;
    x.fillRect(0, 0, w, w);
    for (let i = 0; i < 2600; i++) {
      const a = Math.random() * 0.06;
      x.fillStyle = Math.random() < 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a * 1.6})`;
      x.fillRect(Math.random() * w, Math.random() * w, Math.random() * 3 + 0.5, Math.random() * 1.2 + 0.3);
    }
  });
}

export async function fontsReady(list, ms = 1500) {
  try {
    await Promise.race([Promise.all(list.map((f) => document.fonts.load(f))), wait(ms)]);
  } catch { /* use fallback fonts */ }
}

// ───────── Shapes ─────────
export function heartShape(s = 1) {
  const sh = new THREE.Shape();
  sh.moveTo(0, -0.95 * s);
  sh.bezierCurveTo(-0.15 * s, -0.75 * s, -1.0 * s, -0.25 * s, -1.0 * s, 0.25 * s);
  sh.bezierCurveTo(-1.0 * s, 0.75 * s, -0.5 * s, 0.98 * s, -0.25 * s, 0.98 * s);
  sh.bezierCurveTo(-0.08 * s, 0.98 * s, 0, 0.82 * s, 0, 0.62 * s);
  sh.bezierCurveTo(0, 0.82 * s, 0.08 * s, 0.98 * s, 0.25 * s, 0.98 * s);
  sh.bezierCurveTo(0.5 * s, 0.98 * s, 1.0 * s, 0.75 * s, 1.0 * s, 0.25 * s);
  sh.bezierCurveTo(1.0 * s, -0.25 * s, 0.15 * s, -0.75 * s, 0, -0.95 * s);
  return sh;
}

export function starShape(points = 5, outer = 1, inner = 0.45) {
  const sh = new THREE.Shape();
  for (let i = 0; i <= points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y);
  }
  return sh;
}

export function roundedRectShape(w, h, r) {
  const sh = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  sh.moveTo(x + r, y);
  sh.lineTo(x + w - r, y);
  sh.quadraticCurveTo(x + w, y, x + w, y + r);
  sh.lineTo(x + w, y + h - r);
  sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  sh.lineTo(x + r, y + h);
  sh.quadraticCurveTo(x, y + h, x, y + h - r);
  sh.lineTo(x, y + r);
  sh.quadraticCurveTo(x, y, x + r, y);
  return sh;
}

export function extrude(shape, { depth = 0.2, bevel = 0.05, segments = 4, curve = 24 } = {}) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.9, bevelSegments: segments, curveSegments: curve,
  });
  g.center();
  g.computeVertexNormals();
  return g;
}

export const glossy = (color, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.12, ...extra });
export const gold = (extra = {}) => new THREE.MeshPhysicalMaterial({ color: '#F2C14E', metalness: 1, roughness: 0.22, ...extra });

// ───────── Instanced burst (hearts, stars, confetti) ─────────
export class Burst {
  constructor(scene, geometry, material, count, colors) {
    this.mesh = new THREE.InstancedMesh(geometry, material, count);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.p = Array.from({ length: count }, () => ({ pos: new THREE.Vector3(), vel: new THREE.Vector3(), rot: new THREE.Euler(), spin: new THREE.Vector3(), s: 0, life: 0, max: 1 }));
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      c.set(colors[i % colors.length]);
      this.mesh.setColorAt(i, c);
    }
    this.mesh.instanceColor && (this.mesh.instanceColor.needsUpdate = true);
    this.dummy = new THREE.Object3D();
    this.alive = 0;
    this.gravity = -5;
    this.hide();
    scene.add(this.mesh);
  }
  hide() {
    this.dummy.scale.setScalar(0);
    this.dummy.updateMatrix();
    for (let i = 0; i < this.p.length; i++) this.mesh.setMatrixAt(i, this.dummy.matrix);
    this.mesh.instanceMatrix.needsUpdate = true;
  }
  fire(origin, { speed = 6, up = 2.5, toward = 3, scale = 1, life = 2.6, spread = 1 } = {}) {
    for (const q of this.p) {
      q.pos.copy(origin);
      const a = Math.random() * Math.PI * 2;
      const r = (0.4 + Math.random() * 0.8) * speed * spread;
      q.vel.set(Math.cos(a) * r, Math.sin(a) * r * 0.8 + up * Math.random(), toward * (0.4 + Math.random()));
      q.rot.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      q.spin.set((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
      q.s = scale * (0.6 + Math.random() * 0.7);
      q.max = life * (0.7 + Math.random() * 0.5);
      q.life = q.max;
    }
    this.alive = this.p.length;
  }
  update(dt) {
    if (!this.alive) return;
    let alive = 0;
    this.p.forEach((q, i) => {
      if (q.life > 0) {
        q.life -= dt;
        q.vel.y += this.gravity * dt;
        q.vel.multiplyScalar(1 - 0.9 * dt);
        q.pos.addScaledVector(q.vel, dt);
        q.rot.x += q.spin.x * dt; q.rot.y += q.spin.y * dt; q.rot.z += q.spin.z * dt;
        const k = Math.min(1, q.life / 0.5, (q.max - q.life) / 0.12 + 0.2);
        this.dummy.position.copy(q.pos);
        this.dummy.rotation.copy(q.rot);
        this.dummy.scale.setScalar(Math.max(0, q.s * k));
        alive++;
      } else {
        this.dummy.scale.setScalar(0);
      }
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    this.alive = alive;
  }
}

// ───────── Input: drag to turn, tilt with the phone ─────────
export function tiltInput(el, { onTap } = {}) {
  const st = { x: 0, y: 0, tx: 0, ty: 0, yaw: 0, vyaw: 0, dragging: false };
  let downX = 0, downY = 0, lastX = 0, moved = 0;
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    st.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    st.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (st.dragging) {
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      moved += Math.abs(dx) + Math.abs(e.clientY - downY) * 0.2;
      st.vyaw = dx * 0.012;
      st.yaw += st.vyaw;
    }
  });
  el.addEventListener('pointerdown', (e) => {
    st.dragging = true;
    downX = lastX = e.clientX;
    downY = e.clientY;
    moved = 0;
    try { el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  });
  const up = (e) => {
    if (!st.dragging) return;
    st.dragging = false;
    if (moved < 12 && Math.abs(e.clientX - downX) < 12 && onTap) onTap(e);
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', () => { st.dragging = false; });
  const orient = (e) => {
    if (e.gamma == null) return;
    st.tx = Math.max(-1, Math.min(1, e.gamma / 30));
    st.ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
  };
  addEventListener('deviceorientation', orient);
  st.step = (dt) => {
    st.x += (st.tx - st.x) * Math.min(1, dt * 4);
    st.y += (st.ty - st.y) * Math.min(1, dt * 4);
    if (!st.dragging) {
      st.yaw += st.vyaw;
      st.vyaw *= 0.92;
      st.yaw *= 1 - Math.min(1, dt * 1.5);
    }
  };
  st.dispose = () => removeEventListener('deviceorientation', orient);
  return st;
}

// Soft floating dust around a scene.
export function dust(scene, { count = 380, color = '#FFE3B3', size = 0.07, box = [16, 12, 12] } = {}) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * box[0];
    pos[i * 3 + 1] = (Math.random() - 0.5) * box[1];
    pos[i * 3 + 2] = -Math.random() * box[2] + 2;
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ size, map: glowTexture(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 });
  const pts = new THREE.Points(g, m);
  scene.add(pts);
  return (dt) => {
    const a = g.attributes.position.array;
    for (let i = 0; i < count; i++) {
      a[i * 3 + 1] += dt * (0.12 + (i % 7) * 0.02);
      if (a[i * 3 + 1] > box[1] / 2) a[i * 3 + 1] = -box[1] / 2;
    }
    g.attributes.position.needsUpdate = true;
  };
}
