// Crustic Pizza: public pages, plus /admin where the shop edits hours, menu, toppings and contact details.
// The admin password is the ADMIN_PASSWORD secret in Cloudflare. It is never in this repo.
import { DurableObject } from 'cloudflare:workers';
import { DEFAULTS, LOOKS, ALLERGENS } from './defaults.js';
import { clean, SECTIONS } from './content.js';
import { renderPage, notFound, sitemap, llms } from './render.js';
import { loginPage, adminPage } from './admin.js';

// Settings saved before the Spanish site get the Spanish pop-up wording if the English one is still the starting text.
const spanish = c => ({ ...c, notice_es: c.notice_es || '', popup: { ...c.popup, title_es: c.popup.title_es || (c.popup.title === DEFAULTS.popup.title ? DEFAULTS.popup.title_es : ''), text_es: c.popup.text_es || (c.popup.text === DEFAULTS.popup.text ? DEFAULTS.popup.text_es : '') } });
const COOKIE = '__Host-crustic', WEEK = 7 * 864e5, enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const derive = async (pw, salt) => hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']), 256));
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const equal = (a, b) => { const x = enc.encode(a), y = enc.encode(b); return x.length === y.length && crypto.subtle.timingSafeEqual(x, y); };

export class Store extends DurableObject {
  // Defaults fill in any setting added after the last save.
  async read() { const s = await this.ctx.storage.get('site'); if (s?.content.popup?.text === 'Thanks for stopping by. Our shop isn’t open right now, but feel free to look around and check back soon.') delete s.content.popup; // first draft of the wording
    if (s && !s.content.wings) s.content.sides = s.content.sides.filter(p => p.name !== 'Baked wings'); // wings now have their own section
    return s ? { ...s, content: spanish({ ...DEFAULTS, ...s.content }) } : { content: DEFAULTS, updated: '2026-12-17' }; }
  async save(content, updated) {
    const past = (await this.ctx.storage.get('past')) || [], was = await this.read();
    await this.ctx.storage.put({ site: { content, updated }, past: [was, ...past].slice(0, 10) });
  }
  async undo(updated) {
    const past = (await this.ctx.storage.get('past')) || []; if (!past.length) return false;
    await this.ctx.storage.put({ site: { content: past[0].content, updated }, past: past.slice(1) }); return true;
  }
  // Salted PBKDF2 hash of the Cloudflare secret. The password can only be changed in Cloudflare, which also signs everyone out.
  async #record(secret) {
    const seed = await sha('seed-v2:' + secret); let r = await this.ctx.storage.get('password');
    if (!r || r.seed !== seed) { const salt = random(); r = { seed, salt, hash: await derive(secret, salt) }; await this.ctx.storage.put('password', r); await this.ctx.storage.delete('sessions'); }
    return r;
  }
  async #allowed(ip) {
    const t = Date.now(), all = ((await this.ctx.storage.get('fails')) || []).filter(f => f.t > t - 9e5);
    return { all, ok: all.filter(f => f.ip === ip).length < 6 && all.length < 60 };
  }
  async login(pw, secret, ip) {
    const { all, ok } = await this.#allowed(ip); if (!ok) return { wait: true };
    const r = await this.#record(secret);
    if (!equal(await derive(pw, r.salt), r.hash)) { await this.ctx.storage.put('fails', [...all, { ip, t: Date.now() }]); return {}; }
    const token = random(), s = ((await this.ctx.storage.get('sessions')) || []).filter(x => x.until > Date.now()).slice(-9);
    await this.ctx.storage.put({ sessions: [...s, { id: await sha(token), until: Date.now() + WEEK }], fails: all.filter(f => f.ip !== ip) });
    return { token };
  }
  async check(token, secret) { if (!token) return false; await this.#record(secret); const id = await sha(token); return ((await this.ctx.storage.get('sessions')) || []).some(s => s.until > Date.now() && equal(s.id, id)); }
  async logout(token) { const id = await sha(token); await this.ctx.storage.put('sessions', ((await this.ctx.storage.get('sessions')) || []).filter(s => s.id !== id)); }
}

const SAFE = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN', 'Strict-Transport-Security': 'max-age=31536000' };
const PRIVATE = { ...SAFE, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin', 'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'" };
const send = (body, type, status = 200, headers = SAFE) => new Response(body, { status, headers: { 'Cache-Control': 'public, max-age=0, must-revalidate', ...headers, 'Content-Type': type + '; charset=utf-8' } });
const reply = (data, status = 200) => send(JSON.stringify(data), 'application/json', status, PRIVATE);
const go = (to, cookie) => new Response(null, { status: 303, headers: { ...PRIVATE, Location: to, ...(cookie && { 'Set-Cookie': cookie }) } });
const today = () => new Date().toISOString().slice(0, 10);

async function admin(req, env, url, store) {
  const secret = env.ADMIN_PASSWORD || '', html = (b, s) => send(b, 'text/html', s, PRIVATE);
  if (secret.length < 10) return html(loginPage('This page isn’t set up yet. Add the ADMIN_PASSWORD secret in Cloudflare, with at least 10 characters.', true), 503);
  const token = (req.headers.get('Cookie') || '').match(/(?:^|;\s*)__Host-crustic=([0-9a-f]{64})/)?.[1], path = url.pathname.replace(/\/$/, ''), ip = req.headers.get('CF-Connecting-IP') || 'local';
  if (req.method === 'POST') {
    if (req.headers.get('Origin') !== url.origin) return reply({ error: 'Open the admin page and try again.' }, 403);
    if (+(req.headers.get('Content-Length') || 0) > 2e5) return reply({ error: 'That’s too much to save at once.' }, 413);
    if (path === '/admin/login') {
      const r = await store.login(String((await req.formData()).get('password') || '').slice(0, 200), secret, ip);
      if (r.token) return go('/admin', `${COOKIE}=${r.token}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${WEEK / 1000}`);
      return html(loginPage(r.wait ? 'Too many tries. Wait 15 minutes, then try again.' : 'That password isn’t right. Try again.'), r.wait ? 429 : 401);
    }
    if (!(await store.check(token, secret))) return reply({ error: 'You’ve been signed out. Sign in again.', signin: true }, 401);
    if (path === '/admin/logout') { await store.logout(token); return go('/admin', `${COOKIE}=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0`); }
    if (path === '/admin/open') { const c = (await store.read()).content; await store.save({ ...c, notOpen: false, popup: { ...c.popup, on: false } }, today()); return go('/admin'); }
    let data; try { data = JSON.parse(await req.text()); } catch { return reply({ error: 'Something went wrong. Try again.' }, 400); }
    if (path === '/admin/save') { const keys = Object.hasOwn(SECTIONS, data?.section) ? SECTIONS[data.section] : []; if (!keys.length) return reply({ error: 'Something went wrong. Reload the page and try again.' }, 400);
      const c0 = (await store.read()).content; let c; try { c = clean({ ...c0, ...Object.fromEntries(keys.map(k => [k, data.content?.[k]])) }); } catch (e) { return reply({ error: e.message }, 400); } await store.save(c, today()); return reply({ content: c }); }
    if (path === '/admin/undo') return (await store.undo(today())) ? reply({ content: (await store.read()).content }) : reply({ error: 'There’s nothing to undo.' }, 400);
    return reply({ error: 'Not found.' }, 404);
  }
  const section = path.slice(7);
  if (section && !Object.hasOwn(SECTIONS, section)) return go('/admin');
  if (!(await store.check(token, secret))) return html(loginPage(''));
  return html(adminPage(section, { content: (await store.read()).content, looks: Object.keys(LOOKS), allergens: ALLERGENS }));
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), store = env.STORE.get(env.STORE.idFromName('site'));
    if (url.hostname.startsWith('www.')) { url.hostname = url.hostname.slice(4); return Response.redirect(url.href, 301); }
    if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) return admin(req, env, url, store);
    if (req.method !== 'GET' && req.method !== 'HEAD') return send('Method not allowed', 'text/plain', 405);
    const path = url.pathname.replace(/(.)\/+$/, '$1').replace(/\.html$/, '').replace(/^\/index$/, '/');
    let site; try { site = await store.read(); } catch (e) { console.error(e); site = { content: DEFAULTS, updated: '2026-12-17' }; }
    if (path === '/sitemap.xml') return send(sitemap(site.updated), 'application/xml');
    if (path === '/llms.txt') return send(llms(site.content), 'text/plain');
    const page = renderPage(path, site.content, site.updated);
    if (page && path !== url.pathname) { url.pathname = path; return Response.redirect(url.href, 301); }
    return page ? send(page, 'text/html') : send(notFound(path === '/es' || path.startsWith('/es/')), 'text/html', 404);
  }
};
