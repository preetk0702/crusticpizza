(() => {
  const D = JSON.parse(document.getElementById('data').textContent), $ = s => document.querySelector(s), art = window.crustic;
  let c = D.content, dirty = false;
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const LOOK = { mozz: 'Fresh mozzarella', pepper: 'Green pepper', cubes: 'Cubes (paneer, feta, ham)', jalapeno: 'Jalapeño', corn: 'Corn' };
  const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) k in e && k !== 'list' ? (e[k] = v) : e.setAttribute(k, v); e.append(...kids); return e; };
  const touch = () => { dirty = true; $('[data-save]').disabled = false; say('You have unsaved changes'); };
  const say = (t, bad) => { const m = $('[data-msg]'); m.textContent = t; m.className = bad ? 'bad' : ''; };
  const field = (label, obj, key, props = {}, after) => el('label', { className: props.wide ? 'wide' : '' }, label, el('input', { type: 'text', value: obj[key] ?? '', ...props, oninput: e => { obj[key] = e.target.value; touch(); after?.(); } }));
  const tick = (label, on, change) => el('label', { className: 'tick' }, el('input', { type: 'checkbox', checked: on, onchange: e => { change(e.target.checked); touch(); } }), label);
  const select = (label, obj, key, opts, after) => { const s = el('select', { onchange: e => { obj[key] = e.target.value; touch(); after?.(); } }, ...opts.map(([v, t]) => el('option', { value: v }, t))); s.value = obj[key]; return el('label', {}, label, s); };
  const spanFields = d => { const o = field('Opens', d, 'open', { type: 'time', required: true }), k = field('Closes', d, 'close', { type: 'time', required: true }), show = () => { o.hidden = k.hidden = d.closed; }; show(); return [tick('Closed', d.closed, v => { d.closed = v; show(); }), o, k]; };
  const moves = (arr, i, name, draw) => { const b = (t, label, off, f) => el('button', { type: 'button', className: 'mini', disabled: off, 'aria-label': `${label} ${name || 'this item'}`, onclick: () => { f(); touch(); draw(); } }, t); return el('div', { className: 'moves' }, b('Up', 'Move up', !i, () => arr.splice(i - 1, 0, arr.splice(i, 1)[0])), b('Down', 'Move down', i === arr.length - 1, () => arr.splice(i + 1, 0, arr.splice(i, 1)[0])), b('Remove', 'Remove', false, () => arr.splice(i, 1))); };
  const group = (title, ...kids) => el('fieldset', {}, el('legend', {}, title), el('div', { className: 'ticks' }, ...kids));
  const toggle = (arr, v, on) => { const i = arr.indexOf(v); on && i < 0 ? arr.push(v) : !on && i >= 0 && arr.splice(i, 1); };
  const box = (n, ...kids) => document.querySelector(`[data-box=${n}]`)?.replaceChildren(...kids);
  const COUNT = { corn: 18, olive: 14, pepperoni: 14 };
  const svg = (w, cls) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', w); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); return s; };
  const plates = n => box(n, ...c[n].map((p, i) => el('details', { className: 'card' }, el('summary', {}, el('span', {}, p.name || 'New item')), el('div', { className: 'row' }, field('Name', p, 'name'), field('Price', p, 'price', { inputMode: 'decimal' })), el('div', { className: 'row' }, field('Description', p, 'desc', { wide: true, maxLength: 160 })), group('Contains these allergens', ...D.allergens.map(a => tick(a, p.allergens.includes(a), v => toggle(p.allergens, a, v)))), moves(c[n], i, p.name, R[n]))));
  const R = {
    hours: () => box('hours', ...c.hours.map((d, i) => el('div', { className: 'row', role: 'group', 'aria-label': DAYS[i] }, el('strong', {}, DAYS[i]), ...spanFields(d)))),
    holidays: () => box('holidays', ...(c.holidays.length ? c.holidays.map((h, i) => el('div', { className: 'card' }, el('div', { className: 'row' }, field('Name', h, 'name', { placeholder: 'Christmas Day' }), field('Name in Spanish', h, 'name_es', { placeholder: 'Navidad', lang: 'es' }), field('Date', h, 'date', { type: 'date', required: true }), ...spanFields(h)), el('div', { className: 'moves' }, el('button', { type: 'button', className: 'mini', 'aria-label': `Remove ${h.name || 'holiday'}`, onclick: () => { c.holidays.splice(i, 1); touch(); R.holidays(); } }, 'Remove')))) : [el('p', { className: 'none' }, 'No holidays added yet.')])),
    phone: () => box('phone', el('div', { className: 'row' }, field('Phone number', c, 'phone', { type: 'tel', placeholder: '(770) 555-0100' }))),
    popup: () => box('popup', tick('Show the pop-up', c.popup.on, v => { c.popup.on = v; }), el('div', { className: 'row' }, field('Title', c.popup, 'title', { wide: true, maxLength: 80 })), el('div', { className: 'row' }, el('label', { className: 'wide' }, 'Message', el('textarea', { rows: 4, maxLength: 400, value: c.popup.text, oninput: e => { c.popup.text = e.target.value; touch(); } }))), el('div', { className: 'row es' }, field('Title in Spanish', c.popup, 'title_es', { wide: true, maxLength: 80, lang: 'es' })), el('div', { className: 'row es' }, el('label', { className: 'wide' }, 'Message in Spanish', el('textarea', { rows: 4, maxLength: 400, lang: 'es', value: c.popup.text_es || '', oninput: e => { c.popup.text_es = e.target.value; touch(); } }))), el('hr'), tick('We haven’t opened yet', c.notOpen, v => { c.notOpen = v; }), el('p', { className: 'lead' }, 'While this is ticked, the website says “Grand opening soon” instead of “Open now.” Untick it on opening day.')),
    message: () => box('message', el('div', { className: 'row' }, field('Message', c, 'notice', { wide: true, maxLength: 200 })), el('div', { className: 'row es' }, field('Message in Spanish', c, 'notice_es', { wide: true, maxLength: 200, lang: 'es' }))),
    links: () => box('links', ...[['clover', 'Clover'], ['doordash', 'DoorDash'], ['ubereats', 'Uber Eats']].map(([k, n]) => el('div', { className: 'row' }, field(`${n} link`, c.links, k, { wide: true, type: 'url', placeholder: 'https://' })))),
    menu: () => box('menu', tick('This menu is a sample (shows a notice on the website)', c.sample, v => { c.sample = v; }), el('div', { className: 'row' }, field('Smaller size name', c.sizes, 0), field('Larger size name', c.sizes, 1))),
    pizzas: () => box('pizzas', ...c.pizzas.map((p, i) => {
      const pic = svg('-210 -210 420 420', 'pic'), draw = () => { const t = p.toppings.map(id => c.toppings.find(x => x.id === id)).filter(Boolean), k = t.length > 4 ? 4 / t.length : 1; art?.paint(pic, p.sauce, t.map(x => `${x.look}:${Math.round((COUNT[x.look] || 9) * k)}`).join(' ')); };
      draw();
      return el('details', { className: 'card' }, el('summary', {}, pic, el('span', {}, p.name || 'New pizza')), el('div', { className: 'row' }, field('Name', p, 'name'), field(c.sizes[0] + ' price', p, 'small', { inputMode: 'decimal' }), field(c.sizes[1] + ' price', p, 'large', { inputMode: 'decimal' }), select('Sauce', p, 'sauce', [['red', 'Tomato'], ['white', 'Garlic oil'], ['bbq', 'Barbecue']], draw)), el('div', { className: 'row' }, field('Description', p, 'desc', { wide: true, maxLength: 160 })),
        group('Toppings in the drawing', ...c.toppings.map(t => tick(t.label, p.toppings.includes(t.id), v => { toggle(p.toppings, t.id, v); draw(); }))), group('Contains these allergens', ...D.allergens.map(a => tick(a, p.allergens.includes(a), v => toggle(p.allergens, a, v)))), moves(c.pizzas, i, p.name, R.pizzas));
    })),
    pasta: () => plates('pasta'),
    flavors: () => box('flavors', el('div', { className: 'row' }, field('Flavors, separated by commas', c, 'flavors', { wide: true, maxLength: 200 }))),
    wings: () => plates('wings'),
    sides: () => plates('sides'),
    toppings: () => box('toppings', ...c.toppings.map((t, i) => { const pic = svg('-27 -29 54 60', 'icon'), draw = () => art?.icon(pic, t.look); draw(); return el('div', { className: 'card' }, el('div', { className: 'row' }, pic, field('Name', t, 'label'), select('Drawing', t, 'look', D.looks.map(l => [l, LOOK[l] || l[0].toUpperCase() + l.slice(1)]), () => { draw(); R.pizzas(); })), moves(c.toppings, i, t.label, () => { R.toppings(); R.pizzas(); })); }))
  };
  const all = () => Object.values(R).forEach(f => f());
  const open = n => { const d = document.querySelector(`[data-box=${n}]`).lastElementChild; if (d.tagName === 'DETAILS') d.open = true; d.querySelector('input')?.focus(); };
  const FRESH = { holidays: () => ({ name: '', name_es: '', date: '', closed: true, open: '11:00', close: '20:00' }), pizzas: () => ({ name: '', desc: '', small: '', large: '', sauce: 'red', toppings: [], allergens: [] }), pasta: () => ({ name: '', desc: '', price: '', allergens: [] }), wings: () => ({ name: '', desc: '', price: '', allergens: [] }), sides: () => ({ name: '', desc: '', price: '', allergens: [] }), toppings: () => ({ id: '', label: '', look: 'cubes' }) };
  document.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { const n = b.dataset.add; c[n].push(FRESH[n]()); touch(); R[n](); open(n); });
  const copy = $('[data-copy]'); if (copy) copy.onclick = () => { c.hours = c.hours.map(() => ({ ...c.hours[0] })); touch(); R.hours(); };
  const post = async (url, body) => { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }), d = await r.json(); if (!r.ok) throw Object.assign(new Error(d.error || 'That didn’t work. Try again.'), d); return d; };
  const run = async (url, body, done) => { const b = $('[data-save]'); b.disabled = true; say('Saving…'); try { c = (await post(url, body)).content; dirty = false; all(); say(done); } catch (e) { b.disabled = !dirty; say(e instanceof TypeError ? 'Couldn’t reach the website. Check your internet and try again.' : e.message, true); } };
  $('[data-save]').onclick = () => run('/admin/save', { section: D.section, content: c }, 'Saved. The website is updated.');
  $('[data-undo]').onclick = () => run('/admin/undo', null, 'The last save was undone.');
  addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });
  all();
})();
