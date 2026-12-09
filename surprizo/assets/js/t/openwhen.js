import { h, fmtDate } from '../core/ui.js';

export const css = `
.ow{min-height:100dvh;padding:44px 18px 140px;background:linear-gradient(180deg,#F6E7F3 0%,#FBDDE7 100%);color:#3C1230}
.ow-head{text-align:center;margin:0 auto 26px;max-width:520px}
.ow-head h1{font-family:var(--display);font-size:clamp(2.2rem,9vw,3.4rem);color:#B5446E;margin:0;line-height:1.05}
.ow-head p{margin:10px 0 0;font-size:1.05rem;opacity:.8}
.ow-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:18px;max-width:640px;margin:0 auto}
.ow-env{position:relative;border:0;padding:0;background:none;cursor:pointer;aspect-ratio:1.45;border-radius:8px;color:#3C1230;text-align:center;filter:drop-shadow(0 8px 12px rgba(120,30,70,.18));transition:transform .2s}
.ow-env:nth-child(odd){transform:rotate(-1.5deg)}.ow-env:nth-child(even){transform:rotate(1.2deg)}
.ow-env:hover{transform:rotate(0) translateY(-3px)}
.ow-env .b{position:absolute;inset:0;border-radius:8px;background:var(--c)}
.ow-env .f{position:absolute;inset:0;border-radius:8px;background:color-mix(in srgb,var(--c) 85%,#fff);clip-path:polygon(0 0,50% 52%,100% 0,100% 100%,0 100%)}
.ow-env .t{position:absolute;left:8px;right:8px;bottom:12px;font-family:var(--hand);font-size:1.35rem;line-height:1.05}
.ow-env .t small{display:block;font-family:var(--body);font-size:.72rem;opacity:.7;margin-bottom:2px}
.ow-env .s{position:absolute;left:50%;top:44%;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:#B5446E;display:grid;place-items:center;font-size:14px;box-shadow:0 0 0 3px color-mix(in srgb,#B5446E 60%,#000)}
.ow-env.read{opacity:.75}.ow-env.read .s{background:#2E7D5B;box-shadow:0 0 0 3px #1E5A40}
.ow-env.locked .s{background:#555}
.ow-env.shake{animation:owShake .45s}
@keyframes owShake{20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)}}
.ow-modal{position:fixed;inset:0;z-index:60;background:rgba(40,8,28,.62);display:grid;place-items:center;padding:18px;backdrop-filter:blur(3px);animation:owFade .25s}
@keyframes owFade{from{opacity:0}}
.ow-paper{width:min(92vw,460px);max-height:80dvh;overflow:auto;background:#FFFBF5;color:#3C1230;border-radius:6px;padding:28px 24px 22px;box-shadow:0 20px 50px rgba(0,0,0,.35);animation:owRise .6s cubic-bezier(.2,.9,.25,1.15)}
@keyframes owRise{from{transform:translateY(60px) scaleY(.6);opacity:0}}
.ow-paper h2{font-family:var(--hand);font-size:2rem;color:#B5446E;margin:0 0 12px;line-height:1.05}
.ow-paper p{font-size:1.1rem;line-height:1.65;margin:0;white-space:pre-line}
.ow-paper .sig{font-family:var(--hand);font-size:1.5rem;text-align:right;margin-top:14px;color:#B5446E}
.ow-paper .peek{font-size:.85rem;background:#FFF0C2;padding:6px 10px;border-radius:6px;margin:0 0 12px}
.ow-close{display:block;margin:18px auto 0}
`;

const COLORS = ['#F7C1D1', '#C8B6F2', '#FFD8A8', '#B2E2CF', '#A5D8FF', '#FFC9C9', '#E9D5FF', '#FFE8A3'];

export function mount(root, d, ctx) {
  const letters = d.letters.filter((l) => l.title || l.body);
  const opened = new Set();
  const now = Date.now();
  const isLocked = (l) => l.unlock && new Date(l.unlock + 'T00:00:00').getTime() > now;
  const grid = h('div', { class: 'ow-grid' });

  letters.forEach((l, i) => {
    const locked = isLocked(l);
    const btn = h('button', { class: 'ow-env' + (locked ? ' locked' : ''), type: 'button', style: { '--c': COLORS[i % COLORS.length] }, 'aria-label': `Open when ${l.title}` },
      h('span', { class: 'b' }), h('span', { class: 'f' }),
      h('span', { class: 's', 'aria-hidden': 'true' }, locked ? '🔒' : '♥'),
      h('span', { class: 't' }, h('small', {}, locked ? `Opens ${fmtDate(l.unlock, { day: 'numeric', month: 'short' })}` : 'Open when…'), l.title),
    );
    btn.addEventListener('click', () => {
      if (locked && !ctx.preview) {
        btn.classList.remove('shake');
        void btn.offsetWidth;
        btn.classList.add('shake');
        ctx.audio.sfx('fail');
        ctx.toast(`Sealed until ${fmtDate(l.unlock)}`);
        ctx.act(`${ctx.who} tried to open “${l.title}” early 🔒`, { emoji: 'lock', key: 'early' + i });
        return;
      }
      openLetter(l, locked);
      btn.classList.add('read');
      btn.querySelector('.s').textContent = '✓';
      if (!opened.has(i)) {
        opened.add(i);
        ctx.act(`${ctx.who} opened “Open when ${l.title}” ✉️`, { emoji: 'envelope', key: 'l' + i });
      }
      const openable = letters.filter((x) => !isLocked(x)).length;
      if (opened.size >= openable) ctx.finale({ delay: 1500 });
    });
    grid.append(btn);
  });

  function openLetter(l, locked) {
    ctx.audio.sfx('paper');
    const close = h('button', { class: 'sz-btn primary ow-close', type: 'button' }, 'Fold it back');
    const modal = h('div', { class: 'ow-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': `Open when ${l.title}` },
      h('article', { class: 'ow-paper' },
        locked ? h('p', { class: 'peek' }, `Preview only — this letter stays sealed until ${fmtDate(l.unlock)}.`) : null,
        h('h2', {}, `Open when ${l.title}`),
        h('p', {}, l.body),
        h('div', { class: 'sig' }, `— ${ctx.from}`),
        close,
      ),
    );
    const done = () => modal.remove();
    close.addEventListener('click', done);
    modal.addEventListener('click', (e) => { if (e.target === modal) done(); });
    document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { done(); document.removeEventListener('keydown', esc); } });
    document.body.append(modal);
    close.focus();
  }

  root.replaceChildren(h('section', { class: 'ow' },
    h('header', { class: 'ow-head' },
      h('h1', {}, 'Open when…'),
      h('p', {}, `${letters.length} letters from ${ctx.from}${ctx.toRaw ? ` for ${ctx.toRaw}` : ''}. Pick the one that fits today.`),
    ),
    grid,
  ));
}
