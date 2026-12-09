import { h, copyText } from '../core/ui.js';

export const css = `
.ed{position:relative;min-height:100dvh;overflow:hidden;display:flex;flex-direction:column;align-items:center;padding:150px 18px 190px;text-align:center;color:#FFF4D6;background:radial-gradient(1px 1px at 20% 30%,#fff,transparent),radial-gradient(1px 1px at 70% 18%,#fff,transparent),radial-gradient(1.5px 1.5px at 85% 40%,#fff,transparent),radial-gradient(1px 1px at 40% 12%,#fff,transparent),radial-gradient(1px 1px at 10% 55%,#fff,transparent),radial-gradient(1px 1px at 60% 50%,#fff,transparent),linear-gradient(180deg,#061523 0%,#0B2E33 55%,#12493F 100%)}
.ed-moon{position:absolute;top:44px;right:12%;width:78px;height:78px;border-radius:50%;box-shadow:16px 10px 0 0 #FFE8A3;filter:drop-shadow(0 0 18px rgba(255,232,163,.6));transform:rotate(-20deg)}
.ed-lanterns{position:absolute;top:0;left:0;right:0;height:150px;pointer-events:none}
.ed-lan{position:absolute;top:0;width:44px;transform-origin:50% 0;animation:edSwing var(--d,3.2s) ease-in-out infinite alternate;pointer-events:auto;cursor:pointer;border:0;background:none;padding:0}
.ed-lan.hard{animation-duration:.6s}
@keyframes edSwing{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}
.ed-lan svg{display:block;width:100%;height:auto;filter:drop-shadow(0 0 14px rgba(255,190,80,.7))}
.ed h1{font-family:var(--display);font-size:clamp(2.4rem,11vw,4rem);margin:0;line-height:1.05;color:#FFD66B;text-shadow:0 0 24px rgba(255,214,107,.45)}
.ed h1.bn{font-family:'Galada',var(--display);font-size:clamp(2.8rem,13vw,4.6rem)}
.ed-to{margin:6px 0 0;font-size:1.1rem;opacity:.85}
.ed-msg{font-size:1.2rem;line-height:1.7;max-width:30ch;margin:18px auto 4px;white-space:pre-line}
.ed-from{font-family:var(--hand);font-size:1.6rem;color:#FFD66B;margin:0}
.ed-sal{position:relative;z-index:2;margin-top:26px;width:min(92vw,400px);padding:18px 16px;border-radius:18px;background:rgba(255,255,255,.08);border:1px solid rgba(255,214,107,.3);backdrop-filter:blur(4px)}
.ed-sal h2{margin:0 0 12px;font-size:1.2rem}
.ed-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.ed-chips button{appearance:none;border:2px solid #FFD66B;background:transparent;color:#FFF4D6;border-radius:999px;padding:9px 16px;font-weight:700;font-size:1rem;cursor:pointer;min-height:44px}
.ed-chips button[aria-pressed="true"]{background:#FFD66B;color:#0B2E33}
.ed-pay{margin:14px 0 0;line-height:1.6}
.ed-pay b{font-size:1.25rem;letter-spacing:.04em}
.ed-pay .sz-btn{margin-top:10px;min-height:42px;font-size:.95rem;background:#FFD66B;color:#0B2E33}
.ed-mosque{position:absolute;left:0;right:0;bottom:0;width:100%;height:auto;display:block;pointer-events:none}
`;

const LANTERN = (glow) => `<svg viewBox="0 0 44 110" aria-hidden="true"><line x1="22" y1="0" x2="22" y2="38" stroke="#C9A227" stroke-width="1.5"/>
  <path d="M14 38h16l-3 6H17z" fill="#C9A227"/><path d="M12 44h20l4 30-6 10H14l-6-10z" fill="${glow}" opacity=".95"/>
  <path d="M12 44h20l4 30-6 10H14l-6-10z" fill="none" stroke="#C9A227" stroke-width="2"/>
  <path d="M22 44v40M15 44l-3 30M29 44l3 30M8 74h28" stroke="#C9A227" stroke-width="1.5"/>
  <path d="M15 84h14l-3 7H18z" fill="#C9A227"/><circle cx="22" cy="96" r="2.5" fill="#C9A227"/></svg>`;

const MOSQUE = `<svg class="ed-mosque" viewBox="0 0 400 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#04121C" d="M0 120V96h30V70l4-8 4 8v26h22V84c0-16 14-24 22-30 8 6 22 14 22 30v12h18V64l5-12 5 12v32h18V78c0-26 26-38 50-48 24 10 50 22 50 48v18h18V64l5-12 5 12v32h18V84c0-16 14-24 22-30 8 6 22 14 22 30v12h22V70l4-8 4 8v26h30v24z"/><path fill="#04121C" d="M199 30l1-10 1 10z"/></svg>`;

const TXT = {
  bn: { title: 'ঈদ মোবারক', to: (n) => `${n}-কে`, sal: 'সালামি দিতে ভুলো না 😄', dua: 'শুধু দোয়া 🤲', send: (a, n) => `bKash-এ ${a} পাঠাও: `, copy: 'নম্বর কপি করো', nonum: 'সালামি নগদে, জড়িয়ে ধরে বা বিরিয়ানিতেও নেওয়া হয় 😌', thanks: 'দোয়া পৌঁছে গেছে ❤️' },
  en: { title: 'Eid Mubarak', to: (n) => `To ${n}`, sal: "Don't forget my salami 😄", dua: 'Just dua 🤲', send: (a) => `Send ${a} on bKash to `, copy: 'Copy number', nonum: 'Salami also accepted in cash, hugs or biryani 😌', thanks: 'Dua received ❤️' },
};

export function mount(root, d, ctx) {
  const L = TXT[d.lang] || TXT.bn;
  const lans = h('div', { class: 'ed-lanterns' });
  [['6%', '#FFB84D', 3.1, 40], ['22%', '#FF8A5B', 3.8, 52], ['70%', '#FFD66B', 3.4, 46], ['86%', '#FFA94D', 4.1, 36]].forEach(([left, glow, dur, w]) => {
    const b = h('button', { class: 'ed-lan', type: 'button', 'aria-label': 'Swing the lantern', style: { left, width: w + 'px', '--d': dur + 's' }, svg: LANTERN(glow) });
    b.addEventListener('click', () => {
      b.classList.add('hard');
      ctx.audio.sfx('chime');
      setTimeout(() => b.classList.remove('hard'), 1800);
    });
    lans.append(b);
  });

  const pay = h('div', { class: 'ed-pay', 'aria-live': 'polite' });
  const chips = h('div', { class: 'ed-chips' });
  ['৳50', '৳100', '৳500', L.dua].forEach((amt, i) => {
    const b = h('button', { type: 'button', 'aria-pressed': 'false' }, amt);
    b.addEventListener('click', () => {
      chips.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      ctx.audio.sfx('pop');
      if (i === 3) {
        pay.replaceChildren(h('p', {}, L.thanks));
        ctx.fx.hearts({ count: 30 });
        ctx.act(`${ctx.who} sent you a dua 🤲`, { emoji: 'pray', key: 'dua' });
        return;
      }
      ctx.fx.confetti({ count: 80, colors: ['#FFD66B', '#fff', '#2E7D5B'] });
      ctx.act(`${ctx.who} picked ${amt} salami for you 💸`, { emoji: 'moneybag', key: 'amt' + i });
      if (d.bkash) {
        const copy = h('button', { class: 'sz-btn', type: 'button' }, L.copy);
        copy.addEventListener('click', async () => {
          await copyText(d.bkash);
          ctx.toast('Copied');
          ctx.act(`${ctx.who} copied your bKash number 👀`, { emoji: 'money_with_wings', key: 'copy' });
        });
        pay.replaceChildren(h('p', {}, L.send(amt), h('b', {}, d.bkash)), copy);
      } else {
        pay.replaceChildren(h('p', {}, L.nonum));
      }
    });
    chips.append(b);
  });

  root.replaceChildren(h('section', { class: 'ed' },
    h('div', { class: 'ed-moon', 'aria-hidden': 'true' }),
    lans,
    h('h1', { class: d.lang === 'en' ? '' : 'bn' }, L.title),
    ctx.toRaw ? h('p', { class: 'ed-to' }, L.to(ctx.toRaw)) : null,
    d.message ? h('p', { class: 'ed-msg' }, d.message) : null,
    h('p', { class: 'ed-from' }, `— ${ctx.from}`),
    h('div', { class: 'ed-sal' }, h('h2', {}, L.sal), chips, pay),
    h('div', { svg: MOSQUE, style: { position: 'absolute', left: 0, right: 0, bottom: 0, lineHeight: 0 } }),
  ));
  ctx.fx.ambient('snowglow', { rate: 3, colors: ['#FFE8A3', '#fff'] });
  ctx.finale({ delay: 7000 });
}
