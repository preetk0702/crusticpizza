// Builds every public page, in English or Spanish, from pages.js / pages-es.js plus the saved shop settings.
import { PAGES } from './pages.js';
import { PAGES_ES, EN_TO_ES } from './pages-es.js';
import { LOOKS, ALLERGENS_ES } from './defaults.js';
import { DAYS } from './content.js';
const U = 'https://thecrusticpizza.com', ADDRESS = '733 Pleasant Hill Rd, Suite I1';
const GD = 'https://www.google.com/maps/dir/?api=1&amp;destination=733+Pleasant+Hill+Rd+Lilburn+GA+30047';
const ES_TO_EN = Object.fromEntries(Object.entries(EN_TO_ES).map(([a, b]) => [b, a]));
const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const NAV = [['/menu', 'Menu', 'Menú'], ['/build', 'Build a pizza', 'Arma tu pizza'], ['/our-pizza', 'Our pizza', 'Nuestra pizza'], ['/find-us', 'Find us', 'Cómo llegar'], ['/faq', 'FAQ', 'Preguntas']];
const LEGAL = [['/allergens', 'Allergens', 'Alérgenos'], ['/accessibility', 'Accessibility', 'Accesibilidad'], ['/privacy', 'Privacy', 'Privacidad'], ['/terms', 'Terms', 'Términos']];
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const json = v => JSON.stringify(v).replace(/</g, '\\u003c');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const at = (p, es) => (es ? EN_TO_ES[p] : p); // the page's address in the visitor's language
// Menu items, toppings and flavors keep their English names on both sites. Holidays can have a Spanish name.
const N = (x, es) => (es && x.name_es) || x.name, D = x => x.desc, T = x => x.label;
const clock = (t, es) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? (es ? 'a. m.' : 'AM') : (es ? 'p. m.' : 'PM')}`; };
export const times = (d, es) => (d.closed ? (es ? 'cerrado' : 'closed') : es ? `de ${clock(d.open, 1)} a ${clock(d.close, 1)}` : `${clock(d.open)} to ${clock(d.close)}`);
const same = (a, b) => (a.closed && b.closed) || (!a.closed && !b.closed && a.open === b.open && a.close === b.close);
const groups = hours => { const g = []; hours.forEach((d, i) => { const last = g.at(-1); if (last && same(last.d, d)) last.to = i; else g.push({ from: i, to: i, d }); }); return g; };
const span = (g, es) => { const W = es ? DIAS : DAYS; return g.from === g.to ? W[g.from] : g.to === g.from + 1 ? `${W[g.from]} ${es ? 'y' : 'and'} ${W[g.to]}` : es ? `de ${W[g.from]} a ${W[g.to]}` : `${W[g.from]} to ${W[g.to]}`; };
export const hoursLine = (c, es) => {
  const g = groups(c.hours);
  if (g.length === 1) return g[0].d.closed ? (es ? 'con cita previa' : 'by appointment') : `${es ? 'todos los días' : 'every day'}, ${times(g[0].d, es)}`;
  return g.map(x => (x.d.closed ? (es ? `cerrado ${x.from === x.to ? 'el ' + DIAS[x.from] : span(x, 1)}` : `closed ${span(x)}`) : `${span(x, es)}, ${times(x.d, es)}`)).join('; ');
};
export const hoursRows = (c, es) => { const g = groups(c.hours), C = es ? cap : s => s; return g.map(x => (g.length === 1 || x.from !== x.to || g.length < 3 ? `${C(span(x, es))}<br>${C(times(x.d, es))}` : `${C((es ? DIAS : DAYS)[x.from])} ${times(x.d, es)}`)).join('<br>'); };
const digits = p => { let d = p.replace(/\D/g, ''); if (d.length === 11 && d[0] === '1') d = d.slice(1); return /^[2-9]\d\d[2-9]\d{6}$/.test(d) ? d : ''; }; // only a real US number is callable
const pretty = d => `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
export const now = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).map(x => [x.type, x.value])); return `${p.year}-${p.month}-${p.day}`; };
export const nice = (d, short, es) => new Intl.DateTimeFormat(es ? 'es-US' : 'en-US', { timeZone: 'UTC', weekday: short, month: short || 'long', day: 'numeric' }).format(new Date(d + 'T12:00Z'));
const list = (a, es) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (es ? ' y ' : ' and ') + a.at(-1));
const art = (c, p) => { const t = p.toppings.map(id => c.toppings.find(x => x.id === id)).filter(Boolean), k = t.length === 1 ? 1.4 : t.length > 4 ? 4 / t.length : 1; return t.map(x => `${x.look}:${Math.max(4, Math.round(LOOKS[x.look] * k))}`).join(' '); };
const everything = c => [...c.pizzas, ...c.pasta, ...c.wings, ...c.sides];
const allergy = (p, es) => list(es ? p.allergens.map(a => ALLERGENS_ES[a] || a) : p.allergens, es).toLowerCase();
const contains = (p, es) => (p.allergens.length ? `<small class="has">${es ? 'Contiene' : 'Contains'} ${esc(allergy(p, es))}</small>` : '');
const SERVICES = [['clover', 'Clover', 'Pickup', 'Para recoger'], ['doordash', 'DoorDash', 'Delivery', 'A domicilio'], ['ubereats', 'Uber Eats', 'Delivery', 'A domicilio']];

const weAre = (c, es) => (es ? (c.notOpen ? `Abriremos muy pronto, y nuestro horario será ${hoursLine(c, 1)}.` : `Abrimos ${hoursLine(c, 1)}.`) : c.notOpen ? `We’re opening soon, and our hours will be ${hoursLine(c)}.` : `We’re open ${hoursLine(c)}.`);

function faq(c, es) {
  const on = SERVICES.filter(s => c.links[s[0]]).map(s => s[1]), tel = digits(c.phone), h = hoursLine(c, es);
  const foods = es ? ['pizza', c.pasta.length && 'pasta', c.wings.length && 'alitas', c.sides.length && 'acompañantes'] : ['pizza', c.pasta.length && 'pasta', c.wings.length && 'wings', c.sides.length && 'sides'];
  const named = c.sample || !c.pizzas.length ? '' : list(c.pizzas.slice(0, 6).map(p => N(p, es)), es);
  if (es) return [
    ['¿Dónde está Crustic Pizza?', `Crustic Pizza está dentro de Plaza Las Americas, en ${ADDRESS}, Lilburn, GA 30047, en el condado de Gwinnett.`],
    ['¿A qué hora abre Crustic Pizza?', c.notOpen ? `Crustic Pizza es una tienda nueva que todavía no ha abierto. La gran apertura será muy pronto, y el horario será ${h}.` : `Crustic Pizza abre ${h}.`],
    ['¿Cómo encuentro Crustic Pizza dentro de Plaza Las Americas?', 'Entra por la puerta entre los locales 1102 y 1103. Gira a la derecha en el primer pasillo y camina hasta el final. Crustic Pizza está en el Suite I1, en la pared del fondo.'],
    ['¿Qué comida sirve Crustic Pizza?', `Crustic Pizza sirve ${list(foods.filter(Boolean), 1)}.${c.wings.length && c.flavors && !c.sample ? ` Sabores de alitas: ${c.flavors}.` : ''}`],
    ['¿Qué tipo de pizza hace Crustic Pizza?', 'Pizza con una masa crujiente por fuera y suave por dentro, hecha al momento con ingredientes de verdad.' + (named ? ` El menú incluye ${named}.` : '')],
    ['¿Puedo ordenar Crustic Pizza en línea?', on.length ? `Sí. Puedes ordenar Crustic Pizza por ${list(on, 1)}. Los enlaces están en la página para ordenar.` : 'Estamos preparando los pedidos en línea por Clover, DoorDash y Uber Eats. Publicaremos los enlaces en la página para ordenar cuando estén listos.'],
    ...(tel ? [['¿Cuál es el teléfono de Crustic Pizza?', `Llama a Crustic Pizza al ${pretty(tel)}.`]] : [])
  ];
  return [
    ['Where is Crustic Pizza?', `Crustic Pizza is inside Plaza Las Americas at ${ADDRESS}, Lilburn, GA 30047, in Gwinnett County.`],
    ['What time is Crustic Pizza open?', c.notOpen ? `Crustic Pizza is a new shop that hasn’t opened yet. The grand opening is coming soon, and the hours will be ${h}.` : `Crustic Pizza is open ${h}.`],
    ['How do I find Crustic Pizza inside Plaza Las Americas?', 'Use the entrance between units 1102 and 1103. Take the first right and walk to the end of the aisle. Crustic Pizza is at Suite I1, on the far wall.'],
    ['What food does Crustic Pizza serve?', `Crustic Pizza serves ${list(foods.filter(Boolean))}.${c.wings.length && c.flavors && !c.sample ? ` Wing flavors: ${c.flavors}.` : ''}`],
    ['What kind of pizza does Crustic Pizza make?', 'Pizza with a crust that is crispy outside and soft inside, made fresh every time with real ingredients.' + (named ? ` The menu includes ${named}.` : '')],
    ['Can I order Crustic Pizza online?', on.length ? `Yes. You can order Crustic Pizza through ${list(on)}. The links are on the order page.` : 'Online ordering through Clover, DoorDash and Uber Eats is being set up. The links will be posted on the order page when they go live.'],
    ...(tel ? [['What is the phone number for Crustic Pizza?', `Call Crustic Pizza at ${pretty(tel)}.`]] : [])
  ];
}

function tokens(c, es) {
  const tel = digits(c.phone), today = now(), soon = c.holidays.filter(h => h.date >= today), p0 = c.pizzas[0] || { name: '', desc: '' }, w = (en, sp) => (es ? sp : en);
  const slots = c.pizzas.length ? Array.from({ length: Math.max(8, c.pizzas.length) }, (_, i) => c.pizzas[i % c.pizzas.length]).slice(0, 8) : [];
  const li = s => `<li>${s}</li>`, linked = SERVICES.filter(s => c.links[s[0]]), waiting = SERVICES.filter(s => !c.links[s[0]]);
  const money = v => (v ? '$' + esc(v) : ''), svc = s => s[es ? 3 : 2];
  const plates = [['pasta', 'Pasta', c.pasta], ['wings', 'Wings', c.wings], ['sides', 'Sides and sweets', c.sides]].filter(x => x[2].length);
  const items = everything(c).filter(x => x.allergens.length);
  const orderList = (t, a, f) => (a.length ? `<h2>${t}</h2><ul>${a.map(f).map(li).join('')}</ul>` : '');
  const h = hoursLine(c, es), weare = weAre(c, es);
  return {
    notOpen: c.notOpen, hours: h, rows: hoursRows(c, es), soonNote: c.notOpen ? w('<br>once we open', '<br>cuando abramos') : '', status: c.notOpen ? w('Grand opening soon', 'Gran apertura muy pronto') : `${w('Open', 'Abierto')} ${h}`,
    firstName: esc(N(p0, es)), firstDesc: esc(D(p0, es)), size1: esc(c.sizes[0]), size2: esc(c.sizes[1]),
    wheel: slots.map(p => `<li data-sauce="${p.sauce}" data-top="${art(c, p)}" data-name="${esc(N(p, es))}" data-desc="${esc(D(p, es))}"><svg viewBox="-210 -210 420 420" role="img" aria-label="${es ? 'Pizza ' + esc(N(p, es)) : esc(p.name) + ' pizza'}"></svg></li>`).join(''),
    pies: c.pizzas.map((p, i) => `<li class="pie${i ? '' : ' on'}" data-sauce="${p.sauce}" data-top="${art(c, p)}"><h3><button type="button" aria-pressed="${!i}">${esc(N(p, es))}</button></h3><p>${esc(D(p, es))}${contains(p, es)}</p><span class="price"><span>${money(p.small)}</span><span>${money(p.large)}</span></span></li>`).join(''),
    jumps: [c.pizzas.length && ['pizzas', 'Pizzas'], ...plates.map(x => x.slice(0, 2))].filter(Boolean).map(([id, n]) => `<a href="#${id}">${n}</a>`).join(''),
    plates: plates.map(([id, n, a]) => `<section data-art="${id}" aria-labelledby="${id}"><h2 class="sh" id="${id}">${n}</h2>${id === 'wings' && c.flavors ? `<p class="flav"><strong>Flavors:</strong> ${esc(c.flavors)}</p>` : ''}<ul class="sides">${a.map(p => `<li><h3>${esc(N(p, es))}</h3><p>${esc(D(p, es))}${contains(p, es)}</p><span class="price">${money(p.price)}</span></li>`).join('')}</ul></section>`).join(''),
    also: ['pasta', 'wings'].filter(k => c[k].length).map(k => `<a class="door ${k}" href="${at('/menu', es)}#${k}"><span><strong>${k === 'pasta' ? 'Pasta' : 'Wings'}</strong><em>${esc(k === 'wings' && c.flavors ? c.flavors + '.' : list(c[k].slice(0, 4).map(p => p.name), es).replace(/(?<=[, ])[A-Z](?=[a-z])/g, m => m.toLowerCase()) + '.')}</em></span><svg data-dish="${k}" viewBox="-210 -210 420 420" aria-hidden="true"></svg></a>`).join(''),
    toppings: c.toppings.map(t => `<label><input type="checkbox" name="t" value="${t.id}" data-look="${t.look}" data-n="${LOOKS[t.look]}" data-label="${esc(T(t, es))}"><span><svg viewBox="-27 -29 54 60" aria-hidden="true" data-icon="${t.look}"></svg>${esc(T(t, es))}</span></label>`).join(''),
    sampleNote: c.sample ? `<p class="note">${w('This is a sample menu. Final pizzas and prices are on the way.', 'Este es un menú de muestra. Pronto tendremos las pizzas y los precios finales.')}</p>` : '',
    sampleTops: c.sample ? `<p class="fine" data-nosnippet>${w('Toppings are samples until the final menu is set.', 'Los ingredientes son de muestra hasta que el menú final esté listo.')}</p>` : '', nosnip: c.sample ? ' data-nosnippet' : '',
    sampleTerms: c.sample ? w('The menu and prices shown now are samples. ', 'El menú y los precios que se muestran ahora son de muestra. ') : '',
    allergenText: items.length ? w('Other items may contain other major allergens. Here’s what we’ve listed so far.', 'Otros platillos pueden contener otros alérgenos principales. Esto es lo que hemos anotado hasta ahora.') : w('Other items may contain other major allergens. Ask us about any item before you order.', 'Otros platillos pueden contener otros alérgenos principales. Pregúntanos por cualquier platillo antes de ordenar.'),
    allergenItems: items.length ? `<ul>${items.map(p => li(`<strong>${esc(N(p, es))}:</strong> ${esc(allergy(p, es))}`)).join('')}</ul>` : '',
    phoneBox: c.phone ? `<div${tel ? '' : ' data-nosnippet'}><dt>${w('Phone', 'Teléfono')}</dt><dd>${tel ? `<a href="tel:+1${tel}">${pretty(tel)}</a>` : esc(c.phone)}</dd></div>` : '',
    holidayBox: soon.length ? `<div><dt>${w('Holiday hours', 'Horario de días festivos')}</dt><dd>${soon.slice(0, 12).map(x => `${esc(N(x, es))}, ${nice(x.date, undefined, es)}: ${times(x, es)}`).join('<br>')}</dd></div>` : '',
    orCall: tel ? `${w('call', 'llama al')} ${pretty(tel)}, ` : '',
    faq: faq(c, es).map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${esc(a)}</p></details>`).join(''),
    order: `<section class="order" aria-labelledby="oh"><div><h1 class="h" id="oh">${w('Order', 'Ordenar')}</h1><p class="lede">${linked.length ? w(`Order online, or come see us at Plaza Las Americas. ${weare}`, `Ordena en línea o ven a vernos a Plaza Las Americas. ${weare}`) : c.notOpen ? w(`Online ordering is on the way, and so is our shop at Plaza Las Americas. ${weare}`, `Los pedidos en línea vienen pronto, igual que nuestra tienda en Plaza Las Americas. ${weare}`) : w(`Online ordering is on the way. For now, come see us at Plaza Las Americas. ${weare}`, `Los pedidos en línea vienen pronto. Por ahora, ven a vernos a Plaza Las Americas. ${weare}`)}</p><p class="next">${tel ? `<a class="btn" href="tel:+1${tel}">${w('Call', 'Llamar al')} ${pretty(tel)}</a>` : ''}<a class="btn dark" href="${at('/find-us', es)}">${w('Find us', 'Cómo llegar')}</a></p></div>
<div>${orderList(w('Order online', 'Ordena en línea'), linked, s => `<a class="svc" href="${esc(c.links[s[0]])}" rel="noopener">${s[1]}<small>${svc(s)}</small></a>`)}${orderList(w('Coming soon', 'Muy pronto'), waiting, s => `<span class="svc">${s[1]}<small>${svc(s)}</small></span>`)}</div></section>`
  };
}
// Wording for a shop that hasn't opened yet
const SOON = {
  en: [['Come and get it. We’re open {{hours}}', 'Our grand opening is coming soon. Our hours will be {{hours}}'], ['Stop by the shop. We’re open {{hours}}', 'Stop by once we’re open. Our hours will be {{hours}}'], ['ask at our counter. We’re open {{hours}}', 'ask at our counter once we’re open. Our hours will be {{hours}}'], ['Open {{hours}}', 'Opening soon. Hours will be {{hours}}']],
  es: [['Ven por la tuya. Abrimos {{hours}}', 'Abriremos muy pronto. Nuestro horario será {{hours}}'], ['Pasa por la tienda. Abrimos {{hours}}', 'Pasa a vernos cuando abramos. Nuestro horario será {{hours}}'], ['pregunta en nuestro mostrador. Abrimos {{hours}}', 'pregunta en nuestro mostrador cuando abramos. Nuestro horario será {{hours}}'], ['Abierto {{hours}}', 'Abriremos pronto. Horario: {{hours}}']]
};
const fill = (s, t, es) => { const r = (t.notOpen ? SOON[es ? 'es' : 'en'].reduce((x, [a, b]) => x.replaceAll(a, b), s) : s).replace(/\{\{(\w+)\}\}/g, (_, k) => t[k] ?? ''); return es ? r.replace(/([ap]\. m\.)\./g, '$1') : r; };

function graph(c, path, page, title, desc, updated, es) {
  const tel = digits(c.phone), today = now(), url = U + path, days = d => `https://schema.org/${d}`, home = U + (es ? '/es' : '/'), menu = U + at('/menu', es);
  const spec = (d, extra) => ({ '@type': 'OpeningHoursSpecification', ...extra, opens: d.closed ? '00:00' : d.open, closes: d.closed ? '00:00' : d.close });
  const shop = {
    '@type': 'Restaurant', '@id': U + '/#restaurant', name: 'Crustic Pizza', url: U + '/', description: fill((es ? PAGES_ES['/es'] : PAGES['/']).desc, tokens(c, es), es), slogan: 'Crispy outside. Soft inside.', servesCuisine: es ? ['Pizza', 'Pasta', 'Alitas de pollo'] : ['Pizza', 'Pasta', 'Chicken wings'], image: U + '/og.png', logo: U + '/icon-512.png',
    ...(tel && { telephone: '+1' + tel }),
    address: { '@type': 'PostalAddress', streetAddress: ADDRESS, addressLocality: 'Lilburn', addressRegion: 'GA', postalCode: '30047', addressCountry: 'US' },
    geo: { '@type': 'GeoCoordinates', latitude: 33.91783, longitude: -84.115948 }, hasMap: 'https://www.google.com/maps/search/?api=1&query=733+Pleasant+Hill+Rd+Lilburn+GA+30047',
    containedInPlace: { '@type': 'ShoppingCenter', name: 'Plaza Las Americas', address: '733 Pleasant Hill Rd, Lilburn, GA 30047' }, areaServed: [{ '@type': 'City', name: 'Lilburn, Georgia' }, { '@type': 'AdministrativeArea', name: 'Gwinnett County, Georgia' }],
    ...(!c.notOpen && { openingHoursSpecification: groups(c.hours).filter(g => !g.d.closed).map(g => spec(g.d, { dayOfWeek: DAYS.slice(g.from, g.to + 1).map(days) })) }),
    ...(c.holidays.some(h => h.date >= today) && { specialOpeningHoursSpecification: c.holidays.filter(h => h.date >= today).map(h => spec(h, { name: N(h, es), validFrom: h.date, validThrough: h.date })) }),
    ...(!c.sample && { hasMenu: menu + '#restaurant-menu' }),
    ...(Object.values(c.links).some(Boolean) && { potentialAction: { '@type': 'OrderAction', target: Object.values(c.links).filter(Boolean) } })
  };
  const isFaq = path === at('/faq', es);
  const g = [shop, { '@type': 'WebSite', '@id': U + '/#website', url: U + '/', name: 'Crustic Pizza', inLanguage: ['en-US', 'es-US'], publisher: { '@id': U + '/#restaurant' } },
    { '@type': isFaq ? 'FAQPage' : 'WebPage', '@id': url + '#page', url, name: title, description: desc, isPartOf: { '@id': U + '/#website' }, about: { '@id': U + '/#restaurant' }, inLanguage: es ? 'es-US' : 'en-US', dateModified: updated,
      ...(isFaq && { mainEntity: faq(c, es).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }) }];
  if (page.name) g.push({ '@type': 'BreadcrumbList', itemListElement: [[es ? 'Inicio' : 'Home', home], [page.name, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
  if (path === at('/menu', es) && !c.sample) {
    const offer = (p, n) => ({ '@type': 'Offer', price: p, priceCurrency: 'USD', ...(n && { name: n }) });
    g.push({ '@type': 'Menu', '@id': menu + '#restaurant-menu', name: es ? 'Menú de Crustic Pizza' : 'Crustic Pizza menu', inLanguage: es ? 'es-US' : 'en-US', hasMenuSection: [
      { '@type': 'MenuSection', name: 'Pizzas', hasMenuItem: c.pizzas.map(p => ({ '@type': 'MenuItem', name: N(p, es), description: D(p, es), offers: [p.small && offer(p.small, c.sizes[0]), p.large && offer(p.large, c.sizes[1])].filter(Boolean) })) },
      ...[['Pasta', c.pasta], ['Wings', c.wings], ['Sides and sweets', c.sides]].filter(x => x[1].length).map(([name, a]) => ({ '@type': 'MenuSection', name, hasMenuItem: a.map(p => ({ '@type': 'MenuItem', name: N(p, es), description: D(p, es), ...(p.price && { offers: offer(p.price) }) })) }))] });
  }
  return { '@context': 'https://schema.org', '@graph': g };
}

// The shop's message, plus every holiday in the next two weeks.
function banner(c, es) {
  const today = now(), limit = new Date(Date.parse(today + 'T12:00Z') + 12096e5).toISOString().slice(0, 10), notice = (es && c.notice_es) || c.notice;
  const lines = [notice && esc(notice), ...c.holidays.filter(h => h.date >= today && h.date <= limit).map(h => `${esc(N(h, es))}, ${nice(h.date, 'short', es)}: ${times(h, es)}`)].filter(Boolean);
  return lines.length ? `<div class="banner">${lines.map(l => `<p>${l}</p>`).join('')}</div>` : '';
}

export function renderPage(path, c, updated) {
  const es = Object.hasOwn(PAGES_ES, path), page = es ? PAGES_ES[path] : PAGES[path]; if (!page) return null;
  const en = es ? page.en : path, other = es ? en : EN_TO_ES[path], w = (a, b) => (es ? b : a);
  const t = tokens(c, es), title = page.title, desc = fill(page.desc, t, es), url = U + path, cur = p => (p === path ? ' aria-current="page"' : '');
  const links = NAV.map(([p, n, s]) => `<a href="${at(p, es)}"${cur(at(p, es))}>${es ? s : n}</a>`).join(''), tel = digits(c.phone), order = at('/order', es);
  const popup = c.popup.on ? { title: (es && c.popup.title_es) || c.popup.title, text: (es && c.popup.text_es) || c.popup.text } : null;
  let body = fill(page.body, t, es);
  if (!c.pizzas.length) body = body.replace(/<section class="spin"[\s\S]*?<\/section>/, '');
  return `<!doctype html>
<html lang="${w('en-US', 'es-US')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en-US" href="${U}${en}"><link rel="alternate" hreflang="es-US" href="${U}${EN_TO_ES[en]}"><link rel="alternate" hreflang="x-default" href="${U}${en}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<meta name="theme-color" content="#F2E8D6">
<meta name="geo.region" content="US-GA"><meta name="geo.placename" content="Lilburn">
<meta property="og:type" content="website"><meta property="og:site_name" content="Crustic Pizza"><meta property="og:locale" content="${w('en_US', 'es_US')}"><meta property="og:locale:alternate" content="${w('es_US', 'en_US')}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${U}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${w('Crustic Pizza logo: a flame inside a brick oven arch', 'Logo de Crustic Pizza: una llama dentro de un horno de ladrillo')}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/anton.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<script>document.documentElement.classList.add('js');try{var l=localStorage.getItem('lang'),n=performance.getEntriesByType('navigation')[0];if(l&&l!=='${w('en', 'es')}'&&!document.referrer.startsWith(location.origin+'/')&&!(n&&n.type==='back_forward'))location.replace('${other}'+location.hash)}catch(e){}</script>
<script type="application/ld+json">${json(graph(c, path, page, title, desc, updated, es))}</script>
<script type="application/json" id="shop">${json({ lang: w('en', 'es'), other, notOpen: c.notOpen, popup, hours: c.hours, holidays: c.holidays.filter(h => h.date >= now()) })}</script>
<script src="/app.js" defer></script>
</head>
<body>
<a class="skip" href="#main">${w('Skip to content', 'Saltar al contenido')}</a>
${banner(c, es)}<header class="bar"><a href="${w('/', '/es')}" class="brand"><img src="/logo-horizontal.svg" width="800" height="190" alt="${w('Crustic Pizza home', 'Crustic Pizza, inicio')}"></a>
<nav id="nav" aria-label="${w('Main', 'Principal')}">${links}<a class="btn" href="${order}"${cur(order)}>${w('Order', 'Ordenar')}</a></nav>
<a class="lang" href="${other}" hreflang="${w('es', 'en')}" lang="${w('es', 'en')}" data-lang="${w('es', 'en')}">${w('Español', 'English')}</a>
<button class="burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="${w('Site navigation', 'Menú del sitio')}"><i></i><i></i></button></header>
<main id="main">
${body}
</main>
<footer><div class="wall" aria-hidden="true"></div><div class="foot">
<a href="${w('/', '/es')}"><img src="/logo-light.svg" width="552" height="376" alt="${w('Crustic Pizza, established 2026', 'Crustic Pizza, fundada en 2026')}" loading="lazy"></a>
<nav aria-label="${w('Footer', 'Pie de página')}">${links}<a href="${order}"${cur(order)}>${w('Order', 'Ordenar')}</a></nav>
<div><h2>${w('Visit', 'Visítanos')}</h2><address>Plaza Las Americas, Suite I1<br>733 Pleasant Hill Rd<br>Lilburn, GA 30047</address><p><a href="${GD}" rel="noopener">${w('Get directions', 'Cómo llegar')}</a></p>${tel ? `<p><a href="tel:+1${tel}">${pretty(tel)}</a></p>` : ''}</div>
<div><h2>${w('Hours', 'Horario')}</h2><p>${t.rows}</p><p data-status></p></div></div><div class="fineprint"><p>© ${now().slice(0, 4)} Crustic Pizza</p><nav aria-label="${w('Policies', 'Políticas')}">${LEGAL.map(([p, n, s]) => `<a href="${at(p, es)}"${cur(at(p, es))}>${es ? s : n}</a>`).join('')}<a href="${other}" hreflang="${w('es', 'en')}" lang="${w('es', 'en')}" data-lang="${w('es', 'en')}">${w('Español', 'English')}</a></nav></div></footer>
</body>
</html>`;
}
export const notFound = es => es
  ? `<!doctype html><html lang="es-US"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Página no encontrada | Crustic Pizza</title><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/style.css"></head><body class="lost"><main><img src="/logo-light.svg" width="552" height="376" alt="Crustic Pizza"><h1>Esta página no existe</h1><p>Puede que el enlace sea viejo o tenga un error.</p><p><a class="btn" href="/es">Ir a la página de inicio</a></p></main></body></html>`
  : `<!doctype html><html lang="en-US"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Crustic Pizza</title><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/style.css"></head><body class="lost"><main><img src="/logo-light.svg" width="552" height="376" alt="Crustic Pizza"><h1>This page isn’t here</h1><p>The link may be old or mistyped.</p><p><a class="btn" href="/">Go to the homepage</a></p></main></body></html>`;
export const sitemap = updated => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${Object.keys(PAGES).flatMap(p => [p, EN_TO_ES[p]].map(loc => `<url><loc>${U}${loc}</loc><lastmod>${updated}</lastmod><xhtml:link rel="alternate" hreflang="en-US" href="${U}${p}"/><xhtml:link rel="alternate" hreflang="es-US" href="${U}${EN_TO_ES[p]}"/><xhtml:link rel="alternate" hreflang="x-default" href="${U}${p}"/></url>`)).join('')}</urlset>\n`;
export function llms(c) {
  const t = tokens(c), money = p => [p.small && `${c.sizes[0]} $${p.small}`, p.large && `${c.sizes[1]} $${p.large}`, p.price && `$${p.price}`].filter(Boolean).join(', ');
  return `# Crustic Pizza\n\n> ${fill(PAGES['/'].desc, t)}\n\nThe whole site is also in Spanish, at ${U}/es.\n\n${c.sample ? 'The menu and prices currently shown on the site are samples and should not be quoted.\n\n' : `## Menu\n\n${everything(c).map(p => `- ${p.name}: ${p.desc}${money(p) ? ` (${money(p)})` : ''}`).join('\n')}\n\n`}${faq(c).map(([q, a]) => `## ${q}\n\n${a}\n\n`).join('')}## Pages\n\n${Object.entries(PAGES).map(([p, v]) => `- [${v.name || 'Home'}](${U}${p})`).join('\n')}\n\n## Páginas en español\n\n${Object.entries(PAGES_ES).map(([p, v]) => `- [${v.name || 'Inicio'}](${U}${p})`).join('\n')}\n`;
}
