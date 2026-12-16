/* Atom · facture du mois sur le panel de chaque client (même système que Dori)
   Dans le panel :  <script>window.FACTURE_ATOM={cle:'xx-…'}</script>
                    <script src="https://islamatom.github.io/mes-projet/js/facture-atom.js" defer></script>
   La facture arrive toute seule le 2 du mois, épinglée en haut, payable en ligne. Atom est prévenu dès que c'est payé. */
(function () {
  const C = Object.assign({
    api: 'https://ckepnrivozhjmquzcrfa.supabase.co',
    anon: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNrZXBucml2b3poam1xdXpjcmZhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQxNjYxNTIsImV4cCI6MjEwOTc0MjE1Mn0._f2kMIaVl2Wp9be_oP7Alo3Tw2NbkpEco_eO98xigIQ',
    cle: '', couleur: '#2563EB', haut: 0,
    visible: () => { const l = document.getElementById('login'); return !l || l.classList.contains('out') || l.hidden || getComputedStyle(l).display === 'none'; }
  }, window.FACTURE_ATOM || {});
  if (!C.cle) return;
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const eur = n => (Math.round(n * 100) / 100).toLocaleString('fr-BE', { minimumFractionDigits: Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2, maximumFractionDigits: 2 }) + ' €';
  const moisNom = m => { const [y, mm] = m.split('-'); return MOIS[+mm - 1] + ' ' + y; };
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nomF = f => f.libelle || moisNom(f.mois);
  const VENDEUR = C.vendeur || 'Atom Développement · Hassani Mohamed Islam<br>Rue du Commerce 9, 5300 Andenne · TVA BE0748661737<br>info@islamatom.com';
  const ech = f => { const d = new Date((f.date || f.mois + '-02') + 'T12:00:00'); d.setDate(d.getDate() + 10); return d; };
  const jours = f => { const t = new Date(); t.setHours(12, 0, 0, 0); return Math.round((ech(f) - t) / 864e5); };
  const LSg = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const LSs = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  let F = [], ttc = 0;
  const aPayer = () => F.filter(f => f.statut !== 'payé').sort((a, b) => a.mois.localeCompare(b.mois));
  const H = { apikey: C.anon, Authorization: 'Bearer ' + C.anon, 'Content-Type': 'application/json' };
  async function etat() { const r = await fetch(C.api + '/rest/v1/rpc/abo_etat', { method: 'POST', headers: H, body: JSON.stringify({ p_cle: C.cle }) }); if (!r.ok) throw 0; return r.json(); }
  async function fn(b) { const r = await fetch(C.api + '/functions/v1/sumup', { method: 'POST', headers: H, body: JSON.stringify(Object.assign({ cle: C.cle }, b)) }); const j = await r.json().catch(() => ({})); if (!r.ok || j.error) throw new Error(j.error || 'paiement'); return j; }
  function appliquer(e) { if (!e || !Array.isArray(e.factures)) return; F = e.factures; ttc = +e.ttc || ttc;
    const LK = 'fa_ouv_' + C.cle; let vu = []; try { vu = JSON.parse(localStorage.getItem(LK) || '[]'); } catch (x) { }
    const nv = F.filter(f => f.statut === 'payé' && vu.includes(f.id)); try { localStorage.setItem(LK, JSON.stringify(aPayer().map(f => f.id))); } catch (x) { }
    dessiner(); if (nv.length) { fermer(); merci(nv); } }

  const css = document.createElement('style');
  css.textContent = `#faBand{position:fixed;left:10px;right:10px;top:calc(${C.haut}px + env(safe-area-inset-top) + 8px);z-index:9000;display:flex;align-items:center;gap:10px;background:#111827;color:#fff;border-radius:16px;padding:10px 10px 10px 14px;box-shadow:0 14px 34px -12px rgba(0,0,0,.55);font:600 14px/1.3 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:560px;margin:0 auto;animation:faIn .5s ease}
#faBand.ret{background:#B91C1C}#faBand span{flex:1;min-width:0}#faBand small{display:block;font-weight:500;opacity:.85;font-size:12px}
#faBand button{border:0;border-radius:12px;background:#fff;color:#111827;font:800 13.5px system-ui,sans-serif;padding:10px 12px;white-space:nowrap;cursor:pointer}
#faBand .x{background:transparent;color:#fff;opacity:.7;padding:6px;font-size:16px}
@keyframes faIn{from{opacity:0;transform:translateY(-12px)}to{opacity:1;transform:none}}
#faOv{position:fixed;inset:0;z-index:9001;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}
#faSh{background:#fff;color:#111827;width:100%;max-width:560px;border-radius:22px 22px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom));font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-height:85vh;overflow:auto}
#faSh .v{font-size:11.5px;line-height:1.45;color:#6B7280;border-bottom:1px solid #E5E7EB;padding-bottom:10px;margin-bottom:12px}#faSh h3{margin:0 0 4px;font-size:19px}#faSh .m{font-size:32px;font-weight:800;margin:8px 0 0}#faSh .s{color:#6B7280;font-size:13px}
#faSh .ech{margin:12px 0;padding:10px 12px;border-radius:12px;background:#FEF3C7;color:#92400E;font-weight:700;font-size:14px}#faSh .ech.ret{background:#FEE2E2;color:#991B1B}
#faSh .go{width:100%;border:0;border-radius:14px;background:${C.couleur};color:#fff;font:800 16px system-ui,sans-serif;padding:15px;cursor:pointer;margin-top:4px}
#faSh .l{display:flex;justify-content:space-between;gap:8px;padding:9px 0;border-top:1px solid #E5E7EB;font-size:14px}#faSh .ok{color:#15803D;font-weight:700}
#faSh .f{width:100%;border:1px solid #E5E7EB;background:#fff;border-radius:12px;padding:11px;margin-top:12px;font:700 14px system-ui,sans-serif;cursor:pointer}
@media (prefers-color-scheme:dark){#faSh{background:#111827;color:#F9FAFB}#faSh .l{border-color:#374151}#faSh .f{background:#1F2937;color:#F9FAFB;border-color:#374151}}`;
  document.head.appendChild(css);

  function dessiner() {
    let b = document.getElementById('faBand'); const a = aPayer();
    if (!a.length || !C.visible() || sessionStorage.getItem('fa_cache') === a.map(f => f.id).join()) { if (b) b.remove(); return; }
    const tot = a.reduce((t, f) => t + (+f.montant || 0), 0), j = jours(a[0]);
    if (!b) { b = document.createElement('div'); b.id = 'faBand'; document.body.appendChild(b); }
    b.className = j < 0 ? 'ret' : '';
    b.innerHTML = `<span>🧾 Facture ${a.length > 1 ? 'de ' + a.length + ' mois' : (a[0].libelle ? ': ' + esc(a[0].libelle) : 'de ' + moisNom(a[0].mois))} · <b>${eur(tot)}</b><small>${j < 0 ? '⚠️ en retard de ' + (-j) + ' jour' + (j < -1 ? 's' : '') : j === 0 ? "à payer aujourd'hui" : 'à payer avant le ' + ech(a[0]).getDate() + ' ' + MOIS[ech(a[0]).getMonth()]}</small></span><button type="button">💳 Payer</button><button type="button" class="x" aria-label="Cacher">✕</button>`;
    b.querySelector('button').onclick = feuille;
    b.querySelector('.x').onclick = () => { try { sessionStorage.setItem('fa_cache', a.map(f => f.id).join()); } catch (e) { } b.remove(); };
    const k = 'fa_vu_' + a[a.length - 1].id; if (!LSg(k)) { LSs(k, 1); }
  }
  function fermer() { const o = document.getElementById('faOv'); if (o) o.remove(); }
  function feuille() {
    fermer(); const a = aPayer(); const o = document.createElement('div'); o.id = 'faOv'; o.onclick = e => { if (e.target === o) fermer(); };
    const f = a[0]; const j = f ? jours(f) : 0;
    o.innerHTML = `<div id="faSh">${f ? `<div class="v">${VENDEUR}</div><h3>🧾 ${f.libelle ? esc(f.libelle) : 'Facture de ' + moisNom(f.mois)}</h3><div class="s">${f.libelle ? '' : 'Site + panel · '}TVA comprise</div><div class="m">${eur(+f.montant)}</div>
      ${f.frais ? `<div class="s">dont ${eur(+f.frais)} de frais de retard</div>` : ''}${f.rappel ? `<div class="ech ret">🔔 Petit rappel : merci de régler votre facture.</div>` : ''}
      <div class="ech ${j < 0 ? 'ret' : ''}">📅 ${j < 0 ? 'En retard de ' + (-j) + ' jour' + (j < -1 ? 's' : '') : 'À payer avant le ' + ech(f).getDate() + ' ' + MOIS[ech(f).getMonth()] + (j <= 3 ? ' · plus que ' + j + ' jour' + (j > 1 ? 's' : '') : '')}</div>
      <button class="go" type="button">💳 Payer en ligne</button>` : `<div class="v">${VENDEUR}</div><h3>✅ Tout est payé</h3><div class="s">Merci !</div>`}
      ${F.length ? `<div style="margin-top:14px">${F.slice().sort((x, y) => y.mois.localeCompare(x.mois)).slice(0, 12).map(x => `<div class="l"><span>${esc(nomF(x))}</span><b>${eur(+x.montant)}</b>${x.statut === 'payé' ? '<span class="ok">✅ Payée</span>' : '<span>⏳ À payer</span>'}</div>`).join('')}</div>` : ''}
      <button class="f" type="button">Fermer</button></div>`;
    document.body.appendChild(o);
    o.querySelector('.f').onclick = fermer;
    const g = o.querySelector('.go'); if (g) g.onclick = () => payer(f.id, g);
  }
  async function payer(id, btn) {
    const w = window.open('about:blank', '_blank'); btn.textContent = 'Ouverture du paiement…';
    try { const r = await fn({ action: 'payer', id }); if (r.paye) { if (w) w.close(); return verifier(); } if (w) w.location = r.url; else location.href = r.url; btn.textContent = '💳 Rouvrir le paiement'; }
    catch (e) { if (w) w.close(); btn.textContent = 'Paiement indisponible, réessayez'; }
  }
  async function verifier() { if (!aPayer().length) return; try { const avant = aPayer().length; appliquer(await fn({ action: 'verifier' }));  } catch (e) { } }
  function merci(L) { const tot = (L || []).reduce((t, f) => t + (+f.montant || 0), 0); let t = document.getElementById('faMerci'); if (!t) { t = document.createElement('div'); t.id = 'faMerci'; document.body.appendChild(t); }
    t.style.cssText = 'position:fixed;left:12px;right:12px;top:12px;z-index:2147483000;background:#15803D;color:#fff;border-radius:16px;padding:14px 16px;font:600 15px/1.35 system-ui,sans-serif;box-shadow:0 12px 30px -10px #0008;text-align:center;cursor:pointer';
    t.innerHTML = '✅ Paiement bien reçu, merci !' + (L && L.length ? '<br><small style="font-weight:500;opacity:.9">' + L.map(f => esc(nomF(f))).join(', ') + ' · ' + eur(tot) + '</small>' : '');
    t.onclick = () => t.remove(); setTimeout(() => t.remove(), 10000); }
  async function charger() { try { appliquer(await etat()); } catch (e) { } if (aPayer().length) verifier(); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) verifier(); });
  setInterval(() => { const b = document.getElementById('faBand'); if (C.visible() !== !!b || (b && !b.isConnected)) dessiner(); }, 1500);
  setInterval(() => { if (!document.hidden) charger(); }, 5 * 60 * 1000);
  setTimeout(charger, 800);
  window.FACTURE_ATOM_OUVRIR = feuille;
})();
