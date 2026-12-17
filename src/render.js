// Builds every public page from pages.js plus the saved shop settings.
import { PAGES } from './pages.js';
import { LOOKS } from './defaults.js';
import { DAYS } from './content.js';
const U = 'https://thecrusticpizza.com', ADDRESS = '733 Pleasant Hill Rd, Suite I1';
const GD = 'https://www.google.com/maps/dir/?api=1&amp;destination=733+Pleasant+Hill+Rd+Lilburn+GA+30047';
const NAV = [['/menu', 'Menu'], ['/build', 'Build a pizza'], ['/our-pizza', 'Our pizza'], ['/find-us', 'Find us'], ['/faq', 'FAQ']];
const LEGAL = [['/allergens', 'Allergens'], ['/accessibility', 'Accessibility'], ['/privacy', 'Privacy'], ['/terms', 'Terms']];
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const json = v => JSON.stringify(v).replace(/</g, '\\u003c');
const clock = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'AM' : 'PM'}`; };
export const times = d => (d.closed ? 'closed' : `${clock(d.open)} to ${clock(d.close)}`);
const same = (a, b) => (a.closed && b.closed) || (!a.closed && !b.closed && a.open === b.open && a.close === b.close);
const groups = hours => { const g = []; hours.forEach((d, i) => { const last = g.at(-1); if (last && same(last.d, d)) last.to = i; else g.push({ from: i, to: i, d }); }); return g; };
const span = g => (g.from === g.to ? DAYS[g.from] : g.to === g.from + 1 ? `${DAYS[g.from]} and ${DAYS[g.to]}` : `${DAYS[g.from]} to ${DAYS[g.to]}`);
export const hoursLine = c => { const g = groups(c.hours); return g.length === 1 ? (g[0].d.closed ? 'by appointment' : `every day, ${times(g[0].d)}`) : g.map(x => (x.d.closed ? `closed ${span(x)}` : `${span(x)}, ${times(x.d)}`)).join('; '); };
export const hoursRows = c => { const g = groups(c.hours); return g.map(x => (g.length === 1 || x.from !== x.to || g.length < 3 ? `${span(x)}<br>` : `${DAYS[x.from]} `) + times(x.d)).join('<br>'); };
const digits = p => { let d = p.replace(/\D/g, ''); if (d.length === 11 && d[0] === '1') d = d.slice(1); return /^[2-9]\d\d[2-9]\d{6}$/.test(d) ? d : ''; }; // only a real US number is callable
const pretty = d => `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
export const now = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).map(x => [x.type, x.value])); return `${p.year}-${p.month}-${p.day}`; };
export const nice = (d, short) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: short, month: short || 'long', day: 'numeric' }).format(new Date(d + 'T12:00Z'));
const list = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1));
const art = (c, p) => { const t = p.toppings.map(id => c.toppings.find(x => x.id === id)).filter(Boolean), k = t.length === 1 ? 1.4 : t.length > 4 ? 4 / t.length : 1; return t.map(x => `${x.look}:${Math.max(4, Math.round(LOOKS[x.look] * k))}`).join(' '); };
const everything = c => [...c.pizzas, ...c.pasta, ...c.wings, ...c.sides];
const contains = p => (p.allergens.length ? `<small class="has">Contains ${esc(list(p.allergens).toLowerCase())}</small>` : '');
const SERVICES = [['clover', 'Clover', 'Pickup'], ['doordash', 'DoorDash', 'Delivery'], ['ubereats', 'Uber Eats', 'Delivery']];

const weAre = c => (c.notOpen ? `We’re opening soon, and our hours will be ${hoursLine(c)}.` : `We’re open ${hoursLine(c)}.`);

function faq(c) {
  const on = SERVICES.filter(s => c.links[s[0]]).map(s => s[1]), tel = digits(c.phone);
  return [
    ['Where is Crustic Pizza?', `Crustic Pizza is inside Plaza Las Americas at ${ADDRESS}, Lilburn, GA 30047, in Gwinnett County.`],
    ['What time is Crustic Pizza open?', c.notOpen ? `Crustic Pizza is a new shop that hasn’t opened yet. The grand opening is coming soon, and the hours will be ${hoursLine(c)}.` : `Crustic Pizza is open ${hoursLine(c)}.`],
    ['How do I find Crustic Pizza inside Plaza Las Americas?', 'Use the entrance between units 1102 and 1103. Take the first right and walk to the end of the aisle. Crustic Pizza is at Suite I1, on the far wall.'],
    ['What food does Crustic Pizza serve?', `Crustic Pizza serves ${list(['pizza', c.pasta.length && 'pasta', c.wings.length && 'wings', c.sides.length && 'sides'].filter(Boolean))}.${c.wings.length && c.flavors && !c.sample ? ` Wing flavors: ${c.flavors}.` : ''}`],
    ['What kind of pizza does Crustic Pizza make?', 'Pizza with a crust that is crispy outside and soft inside, made fresh every time with real ingredients.' + (c.sample || !c.pizzas.length ? '' : ` The menu includes ${list(c.pizzas.slice(0, 6).map(p => p.name))}.`)],
    ['Can I order Crustic Pizza online?', on.length ? `Yes. You can order Crustic Pizza through ${list(on)}. The links are on the order page.` : 'Online ordering through Clover, DoorDash and Uber Eats is being set up. The links will be posted on the order page when they go live.'],
    ...(tel ? [['What is the phone number for Crustic Pizza?', `Call Crustic Pizza at ${pretty(tel)}.`]] : [])
  ];
}

function tokens(c) {
  const tel = digits(c.phone), today = now(), soon = c.holidays.filter(h => h.date >= today), p0 = c.pizzas[0] || { name: '', desc: '' };
  const slots = c.pizzas.length ? Array.from({ length: Math.max(8, c.pizzas.length) }, (_, i) => c.pizzas[i % c.pizzas.length]).slice(0, 8) : [];
  const li = s => `<li>${s}</li>`, linked = SERVICES.filter(s => c.links[s[0]]), waiting = SERVICES.filter(s => !c.links[s[0]]);
  const money = v => (v ? '$' + esc(v) : '');
  const plates = [['pasta', 'Pasta', c.pasta], ['wings', 'Wings', c.wings], ['sides', 'Sides and sweets', c.sides]].filter(x => x[2].length);
  const items = everything(c).filter(x => x.allergens.length);
  const orderList = (t, a, f) => (a.length ? `<h2>${t}</h2><ul>${a.map(f).map(li).join('')}</ul>` : '');
  return {
    notOpen: c.notOpen, hours: hoursLine(c), rows: hoursRows(c), soonNote: c.notOpen ? '<br>once we open' : '', status: c.notOpen ? 'Grand opening soon' : `Open ${hoursLine(c)}`,
    firstName: esc(p0.name), firstDesc: esc(p0.desc), size1: esc(c.sizes[0]), size2: esc(c.sizes[1]),
    wheel: slots.map(p => `<li data-sauce="${p.sauce}" data-top="${art(c, p)}" data-name="${esc(p.name)}" data-desc="${esc(p.desc)}"><svg viewBox="-210 -210 420 420" role="img" aria-label="${esc(p.name)} pizza"></svg></li>`).join(''),
    pies: c.pizzas.map((p, i) => `<li class="pie${i ? '' : ' on'}" data-sauce="${p.sauce}" data-top="${art(c, p)}"><h3><button type="button" aria-pressed="${!i}">${esc(p.name)}</button></h3><p>${esc(p.desc)}${contains(p)}</p><span class="price"><span>${money(p.small)}</span><span>${money(p.large)}</span></span></li>`).join(''),
jumps: [c.pizzas.length && ['pizzas', 'Pizzas'], ...plates.map(x => x.slice(0, 2))].filter(Boolean).map(([id, n]) => `<a href="#${id}">${n}</a>`).join(''),
    plates: plates.map(([id, n, a]) => `<section data-art="${id}" aria-labelledby="${id}"><h2 class="sh" id="${id}">${n}</h2>${id === 'wings' && c.flavors ? `<p class="flav"><strong>Flavors:</strong> ${esc(c.flavors)}</p>` : ''}<ul class="sides">${a.map(p => `<li><h3>${esc(p.name)}</h3><p>${esc(p.desc)}${contains(p)}</p><span class="price">${money(p.price)}</span></li>`).join('')}</ul></section>`).join(''),
    also: ['pasta', 'wings'].filter(k => c[k].length).map(k => `<a class="door ${k}" href="/menu#${k}"><span><strong>${k === 'pasta' ? 'Pasta' : 'Wings'}</strong><em>${esc(k === 'wings' && c.flavors ? c.flavors + '.' : list(c[k].slice(0, 4).map(p => p.name)).replace(/(?<=[, ])[A-Z](?=[a-z])/g, m => m.toLowerCase()) + '.')}</em></span><svg data-dish="${k}" viewBox="-210 -210 420 420" aria-hidden="true"></svg></a>`).join(''),
    toppings: c.toppings.map(t => `<label><input type="checkbox" name="t" value="${t.id}" data-look="${t.look}" data-n="${LOOKS[t.look]}" data-label="${esc(t.label)}"><span><svg viewBox="-27 -29 54 60" aria-hidden="true" data-icon="${t.look}"></svg>${esc(t.label)}</span></label>`).join(''),
    sampleNote: c.sample ? '<p class="note">This is a sample menu. Final pizzas and prices are on the way.</p>' : '',
    sampleTops: c.sample ? '<p class="fine" data-nosnippet>Toppings are samples until the final menu is set.</p>' : '', nosnip: c.sample ? ' data-nosnippet' : '',
    sampleTerms: c.sample ? 'The menu and prices shown now are samples. ' : '',
    allergenText: items.length ? 'Other items may contain other major allergens. Here’s what we’ve listed so far.' : 'Other items may contain other major allergens. Ask us about any item before you order.',
    allergenItems: items.length ? `<ul>${items.map(p => li(`<strong>${esc(p.name)}:</strong> ${esc(list(p.allergens).toLowerCase())}`)).join('')}</ul>` : '',
    phoneBox: c.phone ? `<div${tel ? '' : ' data-nosnippet'}><dt>Phone</dt><dd>${tel ? `<a href="tel:+1${tel}">${pretty(tel)}</a>` : esc(c.phone)}</dd></div>` : '',
    holidayBox: soon.length ? `<div><dt>Holiday hours</dt><dd>${soon.slice(0, 12).map(h => `${esc(h.name)}, ${nice(h.date)}: ${times(h)}`).join('<br>')}</dd></div>` : '',
    orCall: tel ? `call ${pretty(tel)}, ` : '',
    faq: faq(c).map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${esc(a)}</p></details>`).join(''),
    order: `<section class="order" aria-labelledby="oh"><div><h1 class="h" id="oh">Order</h1><p class="lede">${linked.length ? `Order online, or come see us at Plaza Las Americas. ${weAre(c)}` : c.notOpen ? `Online ordering is on the way, and so is our shop at Plaza Las Americas. ${weAre(c)}` : `Online ordering is on the way. For now, come see us at Plaza Las Americas. ${weAre(c)}`}</p><p class="next">${tel ? `<a class="btn" href="tel:+1${tel}">Call ${pretty(tel)}</a>` : ''}<a class="btn dark" href="/find-us">Find us</a></p></div>
<div>${orderList('Order online', linked, s => `<a class="svc" href="${esc(c.links[s[0]])}" rel="noopener">${s[1]}<small>${s[2]}</small></a>`)}${orderList('Coming soon', waiting, s => `<span class="svc">${s[1]}<small>${s[2]}</small></span>`)}</div></section>`
  };
}
// Wording for a shop that hasn't opened yet
const SOON = [['Come and get it. We’re open {{hours}}', 'Our grand opening is coming soon. Our hours will be {{hours}}'], ['Stop by the shop. We’re open {{hours}}', 'Stop by once we’re open. Our hours will be {{hours}}'], ['ask at our counter. We’re open {{hours}}', 'ask at our counter once we’re open. Our hours will be {{hours}}'], ['Open {{hours}}', 'Opening soon. Hours will be {{hours}}']];
const fill = (s, t) => (t.notOpen ? SOON.reduce((x, [a, b]) => x.replaceAll(a, b), s) : s).replace(/\{\{(\w+)\}\}/g, (_, k) => t[k] ?? '');

function graph(c, path, page, title, desc, updated) {
  const tel = digits(c.phone), today = now(), url = U + path, days = d => `https://schema.org/${d}`;
  const spec = (d, extra) => ({ '@type': 'OpeningHoursSpecification', ...extra, opens: d.closed ? '00:00' : d.open, closes: d.closed ? '00:00' : d.close });
  const shop = {
    '@type': 'Restaurant', '@id': U + '/#restaurant', name: 'Crustic Pizza', url: U + '/', description: fill(PAGES['/'].desc, tokens(c)), slogan: 'Crispy outside. Soft inside.', servesCuisine: ['Pizza', 'Pasta', 'Chicken wings'], image: U + '/og.png', logo: U + '/icon-512.png',
    ...(tel && { telephone: '+1' + tel }),
    address: { '@type': 'PostalAddress', streetAddress: ADDRESS, addressLocality: 'Lilburn', addressRegion: 'GA', postalCode: '30047', addressCountry: 'US' },
    geo: { '@type': 'GeoCoordinates', latitude: 33.91783, longitude: -84.115948 }, hasMap: 'https://www.google.com/maps/search/?api=1&query=733+Pleasant+Hill+Rd+Lilburn+GA+30047',
    containedInPlace: { '@type': 'ShoppingCenter', name: 'Plaza Las Americas', address: '733 Pleasant Hill Rd, Lilburn, GA 30047' }, areaServed: [{ '@type': 'City', name: 'Lilburn, Georgia' }, { '@type': 'AdministrativeArea', name: 'Gwinnett County, Georgia' }],
    ...(!c.notOpen && { openingHoursSpecification: groups(c.hours).filter(g => !g.d.closed).map(g => spec(g.d, { dayOfWeek: DAYS.slice(g.from, g.to + 1).map(days) })) }),
    ...(c.holidays.some(h => h.date >= today) && { specialOpeningHoursSpecification: c.holidays.filter(h => h.date >= today).map(h => spec(h, { name: h.name, validFrom: h.date, validThrough: h.date })) }),
    ...(!c.sample && { hasMenu: U + '/menu#restaurant-menu' }),
    ...(Object.values(c.links).some(Boolean) && { potentialAction: { '@type': 'OrderAction', target: Object.values(c.links).filter(Boolean) } })
  };
  const g = [shop, { '@type': 'WebSite', '@id': U + '/#website', url: U + '/', name: 'Crustic Pizza', publisher: { '@id': U + '/#restaurant' } },
    { '@type': path === '/faq' ? 'FAQPage' : 'WebPage', '@id': url + '#page', url, name: title, description: desc, isPartOf: { '@id': U + '/#website' }, about: { '@id': U + '/#restaurant' }, inLanguage: 'en-US', dateModified: updated,
      ...(path === '/faq' && { mainEntity: faq(c).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }) }];
  if (page.name) g.push({ '@type': 'BreadcrumbList', itemListElement: [['Home', U + '/'], [page.name, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
  if (path === '/menu' && !c.sample) {
    const offer = (p, n) => ({ '@type': 'Offer', price: p, priceCurrency: 'USD', ...(n && { name: n }) });
    g.push({ '@type': 'Menu', '@id': U + '/menu#restaurant-menu', name: 'Crustic Pizza menu', hasMenuSection: [
      { '@type': 'MenuSection', name: 'Pizzas', hasMenuItem: c.pizzas.map(p => ({ '@type': 'MenuItem', name: p.name, description: p.desc, offers: [p.small && offer(p.small, c.sizes[0]), p.large && offer(p.large, c.sizes[1])].filter(Boolean) })) },
      ...[['Pasta', c.pasta], ['Wings', c.wings], ['Sides and sweets', c.sides]].filter(x => x[1].length).map(([name, a]) => ({ '@type': 'MenuSection', name, hasMenuItem: a.map(p => ({ '@type': 'MenuItem', name: p.name, description: p.desc, ...(p.price && { offers: offer(p.price) }) })) }))] });
  }
  return { '@context': 'https://schema.org', '@graph': g };
}

// The shop's message, plus every holiday in the next two weeks.
function banner(c) {
  const today = now(), limit = new Date(Date.parse(today + 'T12:00Z') + 12096e5).toISOString().slice(0, 10);
  const lines = [c.notice && esc(c.notice), ...c.holidays.filter(h => h.date >= today && h.date <= limit).map(h => `${esc(h.name)}, ${nice(h.date, 'short')}: ${times(h)}`)].filter(Boolean);
  return lines.length ? `<div class="banner">${lines.map(l => `<p>${l}</p>`).join('')}</div>` : '';
}

export function renderPage(path, c, updated) {
  const page = PAGES[path]; if (!page) return null;
  const t = tokens(c), title = page.title, desc = fill(page.desc, t), url = U + path, cur = p => (p === path ? ' aria-current="page"' : ''), links = NAV.map(([p, n]) => `<a href="${p}"${cur(p)}>${n}</a>`).join(''), tel = digits(c.phone);
  let body = fill(page.body, t);
  if (!c.pizzas.length) body = body.replace(/<section class="spin"[\s\S]*?<\/section>/, '');
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<meta name="theme-color" content="#F2E8D6">
<meta name="geo.region" content="US-GA"><meta name="geo.placename" content="Lilburn">
<meta property="og:type" content="website"><meta property="og:site_name" content="Crustic Pizza"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${U}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Crustic Pizza logo: a flame inside a brick oven arch">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/anton.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${json(graph(c, path, page, title, desc, updated))}</script>
<script type="application/json" id="shop">${json({ notOpen: c.notOpen, popup: c.popup.on ? { title: c.popup.title, text: c.popup.text } : null, hours: c.hours, holidays: c.holidays.filter(h => h.date >= now()) })}</script>
<script src="/app.js" defer></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${banner(c)}<header class="bar"><a href="/" class="brand"><img src="/logo-horizontal.svg" width="800" height="190" alt="Crustic Pizza home"></a>
<nav id="nav" aria-label="Main">${links}<a class="btn" href="/order"${cur('/order')}>Order</a></nav>
<button class="burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="Site navigation"><i></i><i></i></button></header>
<main id="main">
${body}
</main>
<footer><div class="wall" aria-hidden="true"></div><div class="foot">
<a href="/"><img src="/logo-light.svg" width="552" height="376" alt="Crustic Pizza, established 2026" loading="lazy"></a>
<nav aria-label="Footer">${links}<a href="/order"${cur('/order')}>Order</a></nav>
<div><h2>Visit</h2><address>Plaza Las Americas, Suite I1<br>733 Pleasant Hill Rd<br>Lilburn, GA 30047</address><p><a href="${GD}" rel="noopener">Get directions</a></p>${tel ? `<p><a href="tel:+1${tel}">${pretty(tel)}</a></p>` : ''}</div>
<div><h2>Hours</h2><p>${t.rows}</p><p data-status></p></div></div><div class="fineprint"><p>© ${now().slice(0, 4)} Crustic Pizza</p><nav aria-label="Policies">${LEGAL.map(([p, n]) => `<a href="${p}"${cur(p)}>${n}</a>`).join('')}</nav></div></footer>
</body>
</html>`;
}
export const notFound = () => `<!doctype html><html lang="en-US"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Crustic Pizza</title><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/style.css"></head><body class="lost"><main><img src="/logo-light.svg" width="552" height="376" alt="Crustic Pizza"><h1>This page isn’t here</h1><p>The link may be old or mistyped.</p><p><a class="btn" href="/">Go to the homepage</a></p></main></body></html>`;
export const sitemap = updated => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(PAGES).map(p => `<url><loc>${U}${p}</loc><lastmod>${updated}</lastmod></url>`).join('')}</urlset>\n`;
export function llms(c) {
  const t = tokens(c), money = p => [p.small && `${c.sizes[0]} $${p.small}`, p.large && `${c.sizes[1]} $${p.large}`, p.price && `$${p.price}`].filter(Boolean).join(', ');
  return `# Crustic Pizza\n\n> ${fill(PAGES['/'].desc, t)}\n\n${c.sample ? 'The menu and prices currently shown on the site are samples and should not be quoted.\n\n' : `## Menu\n\n${everything(c).map(p => `- ${p.name}: ${p.desc}${money(p) ? ` (${money(p)})` : ''}`).join('\n')}\n\n`}${faq(c).map(([q, a]) => `## ${q}\n\n${a}\n\n`).join('')}## Pages\n\n${Object.entries(PAGES).map(([p, v]) => `- [${v.name || 'Home'}](${U}${p})`).join('\n')}\n`;
}
