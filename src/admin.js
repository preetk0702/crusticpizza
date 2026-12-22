import { hoursRows, times, nice, now, esc } from './render.js';
const head = t => `<!doctype html><html lang="en-US"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${t} | Crustic Pizza</title><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/admin.css">`;
export const loginPage = (msg, off) => `${head('Sign in')}</head><body class="signin"><main><img src="/logo.svg" width="552" height="376" alt="Crustic Pizza"><h1>Shop sign-in</h1>${msg ? `<p class="bad" role="alert">${msg}</p>` : ''}${off ? '' : '<form method="post" action="/admin/login"><label for="pw">Password</label><input id="pw" name="password" type="password" autocomplete="current-password" required autofocus><button class="btn">Sign in</button></form>'}<p><a href="/">Back to the website</a></p></main></body></html>`;

const MENU_NOTE = ' Menu names and descriptions show in English on the Spanish website too.';
const add = (n, t) => `<button type="button" class="btn alt" data-add="${n}">${t}</button>`, box = n => `<div data-box="${n}"></div>`;
const PAGES = {
  hours: ['Hours', 'Your regular hours each week.', box('hours') + '<button type="button" class="btn alt" data-copy>Copy Monday’s hours to every day</button>'],
  holidays: ['Holidays', 'Add each day you close or keep different hours. Each one shows at the top of the website starting two weeks before. The Spanish name is for the Spanish website; if it’s empty, the English name shows there.', box('holidays') + add('holidays', 'Add a holiday')],
  popup: ['Pop-up', 'A message that opens over the website when someone visits. It shows every time someone comes to the website or refreshes it, but not while they click between pages. The Spanish boxes are for the Spanish website.', box('popup')],
  message: ['Message', 'A short note across the top of every page, such as “Closing early today at 5 PM.” Leave it empty for no message. The Spanish box is for the Spanish website.', box('message')],
  phone: ['Phone', 'The phone number customers see.', box('phone')],
  links: ['Ordering links', 'Paste your Clover, DoorDash and Uber Eats links. An empty one shows as “Coming soon.”', box('links')],
  pizzas: ['Pizzas', 'Add, change, remove or reorder pizzas. The first eight show on the home page.' + MENU_NOTE, box('menu') + box('pizzas') + add('pizzas', 'Add a pizza')],
  pasta: ['Pasta', 'Pasta dishes on the menu.' + MENU_NOTE, box('pasta') + add('pasta', 'Add a pasta')],
  wings: ['Wings', 'Wing sizes, prices and flavors.' + MENU_NOTE, box('flavors') + box('wings') + add('wings', 'Add a wings item')],
  sides: ['Sides', 'Sides and sweets on the menu.' + MENU_NOTE, box('sides') + add('sides', 'Add a side')],
  toppings: ['Toppings', 'These show on the Build a pizza page. Pick the drawing that looks closest.' + MENU_NOTE, box('toppings') + add('toppings', 'Add a topping')]
};
const summary = c => {
  const next = c.holidays.filter(h => h.date >= now()), links = Object.values(c.links).filter(Boolean).length, n = (a, one, many) => `${a.length} ${a.length === 1 ? one : many}`;
  return { hours: hoursRows(c), holidays: next.length ? next.slice(0, 3).map(h => `${esc(h.name)}, ${nice(h.date)}: ${times(h)}`).join('<br>') + (next.length > 3 ? `<br>and ${next.length - 3} more` : '') : 'None coming up', popup: (c.popup.on ? `On: ${esc(c.popup.title)}` : 'Off') + (c.notOpen ? '<br>Marked as not open yet' : ''), message: c.notice ? esc(c.notice) : 'No message', phone: esc(c.phone) || 'No phone number', links: `${links} of 3 added`, pizzas: n(c.pizzas, 'pizza', 'pizzas') + (c.sample ? ', marked as a sample menu' : ''), pasta: n(c.pasta, 'dish', 'dishes'), wings: n(c.wings, 'item', 'items') + (c.flavors ? `<br>${esc(c.flavors)}` : ''), sides: n(c.sides, 'side', 'sides'), toppings: n(c.toppings, 'topping', 'toppings') };
};
export const adminPage = (section, data) => {
  const cur = s => (s === section ? ' aria-current="page"' : ''), page = PAGES[section], sum = page || summary(data.content);
  return `${head(page ? page[0] : 'Shop settings')}${page ? `<script type="application/json" id="data">${JSON.stringify({ ...data, section }).replace(/</g, '\\u003c')}</script><script src="/app.js" defer></script><script src="/admin.js" defer></script>` : ''}</head><body${page ? '' : ' class="home"'}>
<header><a href="/admin"><img src="/logo-horizontal.svg" width="800" height="190" alt="Crustic Pizza shop settings"></a><a href="/" target="_blank" rel="noopener">See the website</a><form method="post" action="/admin/logout"><button class="link">Sign out</button></form></header>
<nav aria-label="Settings"><a href="/admin"${cur('')}>All settings</a>${Object.entries(PAGES).map(([k, v]) => `<a href="/admin/${k}"${cur(k)}>${v[0]}</a>`).join('')}</nav>
${page ? `<main><h1>${page[0]}</h1><p class="lead">${page[1]}</p>${page[2]}</main><div class="savebar"><p data-msg role="status">No changes yet</p><button type="button" class="link" data-undo>Undo last save</button><button type="button" class="btn" data-save disabled>Save</button></div>`
    : `<main><h1>Shop settings</h1>${data.content.notOpen ? `<form class="opening" method="post" action="/admin/open"><div><strong>The website says “Grand opening soon”</strong><p>On opening day, press this button. The website switches to your regular hours and the pop-up turns off.</p></div><button class="btn">We’re open now</button></form>` : ""}<p class="lead">Pick what you want to change.</p><ul class="cards">${Object.entries(PAGES).map(([k, v]) => `<li><a href="/admin/${k}"><strong>${v[0]}</strong><span>${sum[k]}</span></a></li>`).join('')}</ul></main>`}</body></html>`;
};
