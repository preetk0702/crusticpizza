(() => {
  const OPEN = 11, CLOSE = 20; // opening hours, 24-hour clock, shop time
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rng = s => () => ((s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 | 0, ((s ^ s >>> 14) >>> 0) / 4294967296));
  const f = n => n.toFixed(1);

  // Open or closed right now, in Lilburn time
  const hour = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hourCycle: 'h23' }).format(new Date());
  $('[data-status]').textContent = hour < OPEN ? 'Opens today at 11 AM' : hour < CLOSE ? 'Open now until 8 PM' : 'Closed now, opens tomorrow at 11 AM';

  // ---------- The oven: bricks laid along an arch sized to the screen ----------
  const oven = $('.oven'), svg = $('.bricks'), cv = $('.fire'), ctx = cv.getContext('2d');
  let W = 0, H = 0, arch, first = true;
  function build() {
    const w = oven.clientWidth, h = oven.clientHeight;
    if (w === W && Math.abs(h - H) < 90) return;
    W = w; H = h;
    const T = Math.max(38, Math.min(92, w * .075)), m = w < 820 ? 10 : 28;
    const rx = w / 2 - m - T, ry = Math.min(rx, h * .56), cx = w / 2, sy = 6 + T * 1.1 + ry;
    arch = { x: cx - rx, rx, ry, cx, sy };
    const R = rng(7), quads = [], legs = [];
    const n = Math.max(1, Math.round((h - sy) / (T * .92))), bh = (h - sy) / n, g = T * .055;
    for (let i = n - 1; i >= 0; i--) {
      const y0 = sy + i * bh + g, y1 = sy + (i + 1) * bh - g;
      legs.push([[cx - rx - T, y0], [cx - rx, y0], [cx - rx, y1], [cx - rx - T, y1]], [[cx + rx, y0], [cx + rx + T, y0], [cx + rx + T, y1], [cx + rx, y1]]);
    }
    const at = (t, o) => { const c = Math.cos(t), s = Math.sin(t), nx = c * ry, ny = s * rx, l = Math.hypot(nx, ny); return [cx + rx * c + nx / l * o, sy - ry * s - ny / l * o]; };
    const N = 600, len = [0]; let p = at(0, T / 2);
    for (let i = 1; i <= N; i++) { const q = at(Math.PI * i / N, T / 2); len[i] = len[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; }
    let k = Math.round(len[N] / (T * 1.08)); if (k % 2 === 0) k++;
    const tAt = d => { let i = 0; while (i < N && len[i] < d) i++; return Math.PI * i / N; };
    const step = len[N] / k;
    for (let i = 0; i < k; i++) {
      const a = tAt(i * step + g), b = tAt((i + 1) * step - g), key = i === (k - 1) / 2, o = T * (key ? 1.09 : 1), mid = (a + b) / 2;
      quads[i] = [at(a, 0), at(a, o), at(mid, o), at(b, o), at(b, 0), at(mid, 0)];
    }
    const order = [...legs]; for (let i = 0; i < (k - 1) / 2; i++) order.push(quads[i], quads[k - 1 - i]); order.push(quads[(k - 1) / 2]);
    let out = `<path fill="#1F2A23" d="M${cx - rx} ${h}V${sy}A${rx} ${ry} 0 0 1 ${cx + rx} ${sy}V${h}Z"/>`;
    order.forEach((q, i) => {
      const j = q.map(([x, y]) => [x + (R() - .5) * T * .05, y + (R() - .5) * T * .05]);
      const mx = j.reduce((s, v) => s + v[0], 0) / j.length, my = j.reduce((s, v) => s + v[1], 0) / j.length;
      const r = T * .07, inn = j.map(([x, y]) => { const l = Math.hypot(mx - x, my - y); return [x + (mx - x) / l * r, y + (my - y) / l * r]; });
      let chips = '';
      for (let c = 0; c < 9; c++) { // worn specks, like the stamped logo
        const a = R() * 6.3, d = T * (.12 + R() * .3), x = mx + Math.cos(a) * d, y = my + Math.sin(a) * d, s = T * (.006 + R() * R() * .032);
        chips += `M${f(x)} ${f(y - s)}L${f(x + s * 1.3)} ${f(y)}L${f(x + s * .2)} ${f(y + s)}L${f(x - s)} ${f(y + s * .3)}Z`;
      }
      const delay = first ? (i >> 1) * 1100 / (order.length / 2) : 0;
      out += `<g class="${first ? 'brick' : ''}" style="transform-origin:${f(mx)}px ${f(my)}px;animation-delay:${delay | 0}ms"><path fill="#C04E2B" stroke="#C04E2B" stroke-width="${f(r * 1.6)}" stroke-linejoin="round" d="M${inn.map(v => f(v[0]) + ' ' + f(v[1])).join('L')}Z"/><path fill="#F2E8D6" d="${chips}"/></g>`;
    });
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.innerHTML = out; first = false;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (still) flames(4000);
  }

  // ---------- Fire: layered flat flames, low in the middle so the words stay clear ----------
  const layers = [['#8E3519', 1, .0], ['#C04E2B', .8, 1.7], ['#D98A4A', .52, 3.1], ['#F3C98B', .27, 4.6]];
  const embers = Array.from({ length: 16 }, (_, i) => ({ x: (i * .618) % 1, s: .5 + (i * .37) % 1, p: (i * .29) % 1 }));
  function flames(ms) {
    const { x, rx, ry, cx, sy } = arch, w = rx * 2, t = ms / 1000;
    const up = still ? 1 : Math.min(1, Math.max(0, (ms - t0 - 900) / 1100)), lit = up * up * (3 - 2 * up);
    ctx.clearRect(0, 0, W, H);
    if (!lit) return;
    ctx.save(); ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x, sy); ctx.ellipse(cx, sy, rx, ry, 0, Math.PI, 0); ctx.lineTo(x + w, H); ctx.closePath(); ctx.clip();
    const gl = ctx.createLinearGradient(0, H, 0, H * .35); gl.addColorStop(0, `rgba(192,78,43,${.5 * lit})`); gl.addColorStop(1, 'rgba(192,78,43,0)');
    ctx.fillStyle = gl; ctx.fillRect(x, 0, w, H);
    const base = Math.min(H * .46, 400), gap = Math.max(46, w / 15);
    layers.forEach(([col, size, ph], L) => {
      ctx.fillStyle = col; ctx.beginPath();
      const n = Math.ceil(w / gap) + 2;
      for (let i = -1; i < n; i++) {
        const bx = x + (i + (L % 2 ? .5 : 0)) * gap, u = Math.abs((bx - cx) / rx), side = .36 + .64 * Math.pow(Math.min(1, u), 2.2);
        const fl = .78 + .16 * Math.sin(t * 2.3 + i * 2.4 + ph) + .12 * Math.sin(t * 4.1 + i * 1.3 + ph * 2);
        const h = base * size * side * fl * (.82 + .3 * Math.sin(i * 5.1 + ph)) * lit, bw = gap * (.95 - L * .1), sway = Math.sin(t * 1.9 + i * 1.7 + ph) * gap * .24;
        const tx = bx + sway, ty = H - h;
        ctx.moveTo(bx - bw, H + 4);
        ctx.bezierCurveTo(bx - bw * 1.25, H - h * .34, bx - bw * .1 + sway * .4, H - h * .44, bx - bw * .12 + sway * .5, H - h * .68);
        ctx.quadraticCurveTo(bx - bw * .1 + sway * .6, H - h * .86, tx, ty);
        ctx.bezierCurveTo(tx + bw * .02, H - h * .8, bx + bw * .55, H - h * .66, bx + bw * .5, H - h * .5);
        ctx.bezierCurveTo(bx + bw * .85, H - h * .42, bx + bw * 1.15, H - h * .25, bx + bw, H + 4);
        ctx.closePath();
      }
      ctx.fill();
    });
    ctx.fillStyle = '#D98A4A';
    embers.forEach(e => { const q = (t * .12 * e.s + e.p) % 1, ex = x + e.x * w + Math.sin(t * e.s + e.p * 9) * 18, s = 2.6 * (1 - q) * lit; ctx.fillRect(ex, H - base * .25 - q * H * .6, s, s); });
    ctx.restore();
  }
  let t0 = performance.now(), seen = true, last = 0;
  build(); addEventListener('resize', build);
  if (!still) {
    new IntersectionObserver(e => seen = e[0].isIntersecting).observe(oven);
    const tick = ms => { if (seen && ms - last > 30) { last = ms; flames(ms); } requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  // ---------- The pizza: drawn from each menu item's toppings ----------
  const C = { pine: '#1F2A23', brick: '#C04E2B', flour: '#F2E8D6', crust: '#D2B48C', char: '#2B1F1A' };
  const blob = (R, r, n, j) => { const p = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, q = r * (1 - j / 2 + R() * j); return [Math.cos(a) * q, Math.sin(a) * q]; });
    let d = ''; p.forEach((v, i) => { const w = p[(i + 1) % n], mx = (v[0] + w[0]) / 2, my = (v[1] + w[1]) / 2; d += (i ? 'Q' + f(v[0]) + ' ' + f(v[1]) + ' ' : 'M') + f(mx) + ' ' + f(my); }); const v = p[0], w = p[1]; return d + `Q${f(v[0])} ${f(v[1])} ${f((v[0] + w[0]) / 2)} ${f((v[1] + w[1]) / 2)}Z`; };
  const P = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`, ring = (c, w) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"`;
  const tops = {
    pepperoni: R => P(blob(R, 21, 12, .08), '#8E3519') + P(blob(R, 18, 12, .08), C.brick) + [0, 1, 2, 3].map(() => `<circle cx="${f((R() - .5) * 22)}" cy="${f((R() - .5) * 22)}" r="${f(1.3 + R() * 1.6)}" fill="#8E3519"/>`).join(''),
    basil: () => P('M0-24C15-13 15 11 0 24C-15 11-15-13 0-24Z', '#3E5B45') + `<path d="M0-17V30M0-4L7-10M0-4L-7-10M0 8L7 2M0 8L-7 2" ${ring(C.flour, 1.6)}/>`,
    mozz: R => P(blob(R, 33, 9, .3), '#FBF5E9'),
    ricotta: R => P(blob(R, 17, 8, .35), '#FFFCF5') + P(blob(R, 7, 7, .3), '#E9DBC2'),
    mushroom: () => P('M-22 3C-22-26 22-26 22 3C22 10 8 9 7 5L8 21C8 26-8 26-8 21L-7 5C-8 9-22 10-22 3Z', '#B08E66') + P('M-17 2C-17-19 17-19 17 2C10 3 5 0 4 0L5 19C4 21-4 21-5 19L-4 0C-5 0-10 3-17 2Z', C.flour),
    sausage: R => P(blob(R, 14, 8, .4), '#5B3626') + `<circle cx="-3" cy="-3" r="2" fill="${C.crust}"/><circle cx="4" cy="4" r="1.6" fill="${C.crust}"/>`,
    pepper: () => `<path d="M-19 9C-22-15 -6-19 0-9C6-19 22-15 19 9" ${ring('#3E5B45', 7)}/>`,
    olive: () => `<circle r="8" ${ring(C.char, 6.500)}/>`,
    jalapeno: () => `<circle r="12" fill="#B9C49A"/><circle r="12" ${ring('#3E5B45', 5)}/><circle cx="-3" cy="-2" r="2" fill="${C.flour}"/><circle cx="4" cy="3" r="2" fill="${C.flour}"/>`,
    onion: () => `<path d="M-21 8A22 22 0 0 1 21 8" ${ring('#8A4A55', 5)}/><path d="M-13 12A14 14 0 0 1 13 12" ${ring('#FBF5E9', 4)}/>`,
    chicken: R => P(blob(R, 17, 7, .45), '#E8CFA4') + `<path d="M-8-4L6-8M-7 4L8 0" ${ring('#A8743F', 2.500)}/>`
  };
  const pz = $('.pizza');
  (() => { // crust and base never change, so draw them once
    const R = rng(21), chars = Array.from({ length: 46 }, (_, i) => { const a = i / 46 * 6.283 + R() * .1, r = 184 + R() * 13; return `<g transform="translate(${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}) rotate(${f(a * 57.3 + 90)})"><path d="${blob(R, 3 + R() * 8, 7, .6)}" transform="scale(1.4 .6)" fill="${R() > .45 ? '#8A5A36' : C.char}"/></g>`; }).join('');
    pz.innerHTML = P(blob(R, 203, 30, .035), '#A8743F') + P(blob(R, 198, 30, .035), C.crust) + chars + P(blob(R, 172, 34, .04), C.brick, 'class="sauce"') + P(blob(R, 161, 26, .07), '#EBC98F') + [...Array(13)].map(() => { const a = R() * 6.283, r = Math.sqrt(R()) * 125; return P(blob(R, 16 + R() * 16, 9, .4), '#F3DDB0', `transform="translate(${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)})"`); }).join('') + '<g class="tops"></g>';
  })();
  function top(li) {
    $('.sauce', pz).setAttribute('fill', { red: C.brick, white: '#F6EBD2', bbq: '#6A2C1A' }[li.dataset.sauce]);
    const list = li.dataset.top.split(' ').flatMap(s => { const [k, n] = s.split(':'); return Array.from({ length: +n }, (_, i) => [k, (i + .5) / n]); }).sort((a, b) => a[1] - b[1]);
    const R = rng(list.length * 31 + 5), n = list.length;
    $('.tops', pz).innerHTML = list.map(([k], i) => { const r = 138 * Math.sqrt((i + .5) / n), a = i * 2.39996; return `<g transform="translate(${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}) rotate(${f(R() * 360)})"><g class="tp" style="animation-delay:${i * 14}ms">${tops[k](R)}</g></g>`; }).join('');
  }
  const pies = $$('.pie');
  const pick = li => { if (li.classList.contains('on')) return; pies.forEach(p => { const on = p === li; p.classList.toggle('on', on); $('button', p).setAttribute('aria-pressed', on); }); top(li); };
  pies.forEach(li => li.addEventListener('click', () => pick(li)));
  top(pies[0]);

  // ---------- Plaza map: walk the route once when it comes into view ----------
  const plan = $('.plan');
  if (!still) { plan.classList.add('wait'); const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { plan.classList.replace('wait', 'go'); io.disconnect(); } }, { threshold: .45 }); io.observe(plan); }
})();
