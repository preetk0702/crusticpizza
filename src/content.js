// Cleans whatever the admin page sends, so a bad value can never break or hijack the public site.
import { LOOKS, ALLERGENS } from './defaults.js';
const text = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const list = (v, max) => (Array.isArray(v) ? v.slice(0, max) : []);
const time = v => (/^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : null);
const price = v => { const s = text(v, 8).replace(/^\$/, ''); if (s === '') return ''; if (!/^\d{1,3}(\.\d{1,2})?$/.test(s)) throw new Error(`“${s}” isn’t a price. Use numbers, like 14 or 14.50.`); return s.includes('.') ? (+s).toFixed(2) : s; };
// An empty host means any secure address: Clover pages can live on partner sites
const link = (v, host, name) => { const s = text(v, 400); if (!s) return ''; let u; try { u = new URL(s); } catch { throw new Error(`The ${name} link isn’t a web address. Copy it from the browser, starting with https://`); } if (u.protocol !== 'https:') throw new Error(`The ${name} link has to start with https://`); if (host && !(u.hostname === host || u.hostname.endsWith('.' + host))) throw new Error(`The ${name} link has to start with https:// and be on ${host}.`); return u.href; };
const span = (d, where) => { if (d?.closed) return { closed: true, open: time(d.open) || '11:00', close: time(d.close) || '20:00' }; const open = time(d?.open), close = time(d?.close); if (!open || !close) throw new Error(`${where}: pick an opening and a closing time.`); if (close <= open) throw new Error(`${where}: closing time has to be later than opening time.`); return { closed: false, open, close }; };
// Which settings each admin page is allowed to save
export const SECTIONS = { hours: ['hours'], holidays: ['holidays'], phone: ['phone'], popup: ['popup', 'notOpen'], message: ['notice', 'notice_es'], links: ['links'], pizzas: ['pizzas', 'sizes', 'sample'], pasta: ['pasta'], wings: ['wings', 'flavors'], sides: ['sides'], toppings: ['toppings'] };
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export function clean(c) {
  if (!c || typeof c !== 'object') throw new Error('Nothing to save.');
  const used = new Set();
  const toppings = list(c.toppings, 60).map(t => {
    const label = text(t?.label, 40); if (!label) throw new Error('A topping is missing its name.');
    const base = (text(t.id, 40) || label).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'topping';
    let id = base, n = 2; while (used.has(id)) id = base + '-' + n++; used.add(id);
    return { id, label, look: Object.hasOwn(LOOKS, t.look) ? t.look : 'cubes' };
  });
  const popup = { on: !!c.popup?.on, title: text(c.popup?.title, 80), text: text(c.popup?.text, 400), title_es: text(c.popup?.title_es, 80), text_es: text(c.popup?.text_es, 400) };
  if (popup.on && !popup.title) throw new Error('The pop-up needs a title. Add one, or turn the pop-up off.');
  const al = v => ALLERGENS.filter(a => list(v, 9).includes(a));
  const plates = (v, what) => list(v, 60).map(p => { const name = text(p?.name, 50); if (!name) throw new Error(`${what} is missing its name.`); return { name, desc: text(p.desc, 160), price: price(p.price), allergens: al(p.allergens) }; });
  return {
    phone: text(c.phone, 24), notice: text(c.notice, 200), notice_es: text(c.notice_es, 200), popup, notOpen: !!c.notOpen, sample: !!c.sample,
    hours: DAYS.map((d, i) => span(c.hours?.[i], d)),
    holidays: list(c.holidays, 40).map(h => { const date = text(h?.date, 10), name = text(h?.name, 50); if (!/^\d{4}-\d\d-\d\d$/.test(date) || isNaN(Date.parse(date + 'T12:00Z'))) throw new Error('A holiday is missing its date.'); if (!name) throw new Error('A holiday is missing its name.'); return { date, name, name_es: text(h.name_es, 50), ...span(h, name) }; }).sort((a, b) => a.date.localeCompare(b.date)).map((h, i, all) => { if (i && all[i - 1].date === h.date) throw new Error(`${all[i - 1].name} and ${h.name} have the same date. Keep one.`); return h; }),
    links: { clover: link(c.links?.clover, '', 'Clover'), doordash: link(c.links?.doordash, 'doordash.com', 'DoorDash'), ubereats: link(c.links?.ubereats, 'ubereats.com', 'Uber Eats') },
    sizes: [text(c.sizes?.[0], 12) || 'Small', text(c.sizes?.[1], 12) || 'Large'],
    toppings,
    pizzas: list(c.pizzas, 60).map(p => { const name = text(p?.name, 50); if (!name) throw new Error('A pizza is missing its name.'); return { name, desc: text(p.desc, 160), small: price(p.small), large: price(p.large), sauce: ['red', 'white', 'bbq'].includes(p.sauce) ? p.sauce : 'red', toppings: list(p.toppings, 20).map(String).filter(t => used.has(t)), allergens: al(p.allergens) }; }),
    pasta: plates(c.pasta, 'A pasta'), wings: plates(c.wings, 'A wings item'), flavors: text(c.flavors, 200), sides: plates(c.sides, 'A side')
  };
}
