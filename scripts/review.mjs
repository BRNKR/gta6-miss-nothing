// Local page for sorting the candidate photos in photos/_review/ (see photos/CANDIDATES.md).
// Run with "npm run review" and open the address it prints. Only reachable from this computer.
//
// The script deletes only files directly in photos/_review/ (the folder of the candidates), nothing else:
// no subfolders, no other folders. Deleting is final. The only file it writes is photos/credits.json,
// and only when you press "credits.json fertigstellen" (see finalize below).

import { createServer } from 'node:http';
import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const PORT = Number(process.env.PORT ?? 5180);
const REVIEW = 'photos/_review';
const REVIEW_DIR = realpathSync(REVIEW);
const CREDITS = 'photos/credits.json';
const FILE = /^review-((?:mission|item)-\d+)-[\w-]+\.(jpg|png|webp|avif)$/;
const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif' };

const readJson = (path) => (existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {});
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const stem = (file) => file.replace(/\.[^.]+$/, '');
const list = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => FILE.test(f)).sort() : []);

// Photo order and titles from PHOTO-LIST.txt, e.g. "[ ] item-21.jpg    * Car    Vanessas Growler".
function photos() {
	const out = [];
	for (const line of readFileSync('photos/PHOTO-LIST.txt', 'utf8').split('\n')) {
		const m = line.match(/^\[ \] ((?:mission|item)-\d+)\.jpg\s+\*?\s*(\S+(?: \d)?)\s{2,}(.*)$/);
		if (m) out.push({ key: m[1], kind: m[2], title: m[3].trim() });
	}
	return out;
}

// Deletes candidate files, but only plain files that sit directly in photos/_review/.
function remove(files) {
	const deleted = [];
	for (const file of files) {
		if (typeof file !== 'string' || !FILE.test(file)) continue; // name only, no path parts
		const path = resolve(REVIEW_DIR, file);
		if (dirname(path) !== REVIEW_DIR || !existsSync(path)) continue;
		if (!lstatSync(path).isFile()) continue; // no symlinks or folders
		unlinkSync(path);
		deleted.push(file);
	}
	return deleted;
}

// Writes the final credits: every photo with exactly one candidate left gets its entry under the photo name
// (review-item-21-c1 -> item-21). Entries of deleted candidates are dropped; entries of candidates still in
// the folder stay, so open photos keep their captions. Other entries (own photos) are kept unchanged.
function finalize() {
	const credits = readJson(CREDITS);
	const files = list(REVIEW);
	const present = new Set(files.map(stem));
	const byKey = new Map();
	for (const f of files) {
		const key = f.match(FILE)[1];
		byKey.set(key, [...(byKey.get(key) ?? []), f]);
	}
	const finals = {};
	for (const { key } of photos()) {
		const fs = byKey.get(key);
		if (fs?.length !== 1) continue;
		const c = credits[stem(fs[0])];
		if (!c) continue;
		finals[key] = { ...c, note: [c.note, `Ausgewählt: ${fs[0]}`].filter(Boolean).join(' | ') };
	}
	const out = {};
	const pruned = [];
	// Final entries first (in photo list order), then other own entries, then the remaining candidates.
	for (const [k, v] of Object.entries(finals)) out[k] = v;
	for (const [k, v] of Object.entries(credits)) {
		if (k in out) continue;
		if (!k.startsWith('review-')) out[k] = v;
	}
	for (const [k, v] of Object.entries(credits)) {
		if (!k.startsWith('review-')) continue;
		if (present.has(k)) out[k] = v;
		else pruned.push(k);
	}
	writeFileSync(CREDITS, JSON.stringify(out, null, '\t') + '\n');
	const open = photos().filter((p) => (byKey.get(p.key)?.length ?? 0) > 1).length;
	return { final: Object.keys(finals).length, pruned: pruned.length, open };
}

function figure(file, credit) {
	const c = credit ?? {};
	const src = `/${file}`;
	const buttons = `<button data-act="keep">Nur dieses behalten</button><button data-act="delete" class="danger">Löschen</button>`;
	return `<figure data-file="${esc(file)}">
<a href="${src}" target="_blank"><img src="${src}" loading="lazy" alt=""></a>
<figcaption><b>${esc(file)}</b><br>${esc(c.author)}${c.url ? ` · <a href="${esc(c.url)}" target="_blank" rel="noopener">Quelle</a>` : ''}${
		c.license ? ` · ${esc(c.license)}` : ''
	}<br><span class="note">${esc(c.note)}</span></figcaption>
<div class="actions">${buttons}</div></figure>`;
}

function page() {
	const credits = readJson(CREDITS);
	const files = list(REVIEW);
	const byKey = new Map();
	for (const f of files) {
		const key = f.match(FILE)[1];
		byKey.set(key, [...(byKey.get(key) ?? []), f]);
	}
	const all = photos();
	const decided = all.filter((p) => byKey.get(p.key)?.length === 1).length;
	const sections = all
		.map((p) => {
			const fs = byKey.get(p.key) ?? [];
			const state = fs.length === 0 ? 'none' : fs.length === 1 ? 'done' : 'open';
			return `<section data-key="${p.key}" class="${state}">
<h2>${p.key}.jpg · ${esc(p.title)} <small>${esc(p.kind)} · <span class="count">${fs.length}</span> Bild(er)</small></h2>
<div class="g">${fs.map((f) => figure(f, credits[stem(f)])).join('\n') || '<p class="empty">Kein Kandidat mehr.</p>'}</div></section>`;
		})
		.join('\n');
	return `<!doctype html><html lang="de"><meta charset="utf-8"><title>Kandidaten sichten</title>
<style>
body{font:14px system-ui;background:#17153b;color:#eee;margin:0;padding:0 20px 40px}
header{position:sticky;top:0;background:#17153bee;padding:12px 0;z-index:1;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
h1{font-size:18px;margin:0}h2{margin:28px 0 8px;font-size:16px}h2 small{color:#aaa;font-weight:400}
section.done h2::before{content:"✓ ";color:#7be3a4}section.none h2::before{content:"– ";color:#f99}
body.only-open section.done,body.only-open section.none{display:none}
.g{display:flex;flex-wrap:wrap;gap:12px}figure{margin:0;width:360px;background:#221f52;border-radius:8px;padding:8px}
img{width:100%;aspect-ratio:16/9;object-fit:contain;background:#000;display:block;border-radius:4px}
figcaption{font-size:12px;color:#bbb;margin-top:6px;word-break:break-word}.note{color:#999}a{color:#9cf}
.actions{display:flex;gap:8px;margin-top:8px}button{font:inherit;padding:4px 10px;border-radius:6px;border:1px solid #5a5596;background:#2c2866;color:#eee;cursor:pointer}
button.danger{border-color:#a44;background:#4a1f35}button:disabled{opacity:.5}.empty{color:#f99}
</style>
<header><h1>Kandidaten sichten</h1><span id="progress">${decided} von ${all.length} Fotos mit genau einem Bild</span>
<label><input type="checkbox" id="onlyOpen"> nur Fotos mit mehreren Kandidaten</label>
<span>Löschen ist endgültig.</span>
<button id="finalize">credits.json fertigstellen</button></header>
${sections}
<script>
const only = document.getElementById('onlyOpen');
only.checked = localStorage.getItem('onlyOpen') === '1';
document.body.classList.toggle('only-open', only.checked);
only.onchange = () => { localStorage.setItem('onlyOpen', only.checked ? '1' : '0'); document.body.classList.toggle('only-open', only.checked); };
addEventListener('beforeunload', () => sessionStorage.setItem('y', scrollY));
addEventListener('load', () => { const y = sessionStorage.getItem('y'); if (y) scrollTo(0, +y); });
document.getElementById('finalize').onclick = async () => {
	const r = await fetch('/api/finalize', { method: 'POST' });
	if (!r.ok) return alert('Fehler: ' + await r.text());
	const s = await r.json();
	alert('photos/credits.json geschrieben: ' + s.final + ' fertige Einträge, ' + s.pruned + ' Einträge gelöschter Kandidaten entfernt. Noch offen (mehrere Kandidaten): ' + s.open + '.');
};
document.addEventListener('click', async (e) => {
	const b = e.target.closest('button[data-act]'); if (!b) return;
	const fig = b.closest('figure'), file = fig.dataset.file, act = b.dataset.act;
	let files = [file];
	if (act === 'keep') files = [...fig.closest('.g').querySelectorAll('figure')].map((f) => f.dataset.file).filter((f) => f !== file);
	if (!files.length) return;
	if (act === 'keep' && !confirm(files.length + ' andere Kandidaten endgültig löschen?')) return;
	b.disabled = true;
	const r = await fetch('/api/delete', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ files }) });
	if (!r.ok) { alert('Fehler: ' + await r.text()); b.disabled = false; return; }
	location.reload();
});
</script></html>`;
}

const server = createServer((req, res) => {
	const url = new URL(req.url ?? '/', 'http://localhost');
	const send = (code, body, type = 'text/plain; charset=utf-8') => {
		res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' });
		res.end(body);
	};
	try {
		// Only this page may call the API: reject requests from other sites.
		const foreign =
			req.headers.origin && req.headers.origin !== `http://localhost:${PORT}` && req.headers.origin !== `http://127.0.0.1:${PORT}`;
		if (req.method === 'POST' && url.pathname === '/api/finalize') {
			if (foreign) return send(403, 'forbidden');
			return send(200, JSON.stringify(finalize()), 'application/json');
		}
		if (req.method === 'POST' && url.pathname === '/api/delete') {
			if (foreign) return send(403, 'forbidden');
			let body = '';
			req.on('data', (c) => (body += c));
			req.on('end', () => {
				try {
					const { files } = JSON.parse(body);
					if (!Array.isArray(files)) return send(400, 'files fehlt');
					send(200, JSON.stringify({ deleted: remove(files) }), 'application/json');
				} catch (e) {
					send(400, String(e.message));
				}
			});
			return;
		}
		if (req.method !== 'GET') return send(405, 'method not allowed');
		if (url.pathname === '/') return send(200, page(), 'text/html; charset=utf-8');
		const name = decodeURIComponent(url.pathname.slice(1));
		if (FILE.test(name)) {
			const path = join(REVIEW_DIR, name);
			if (existsSync(path)) return send(200, readFileSync(path), TYPES[name.split('.').pop()]);
		}
		send(404, 'not found');
	} catch (e) {
		send(500, String(e.message));
	}
});

server.listen(PORT, '127.0.0.1', () => console.log(`review: http://localhost:${PORT}/  (beenden mit Strg+C)`));
