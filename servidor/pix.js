// Doações automáticas: lê os pedidos do jogo no Firebase, cria o Pix no Mercado Pago, espera cair e libera o brinde.
// Roda num servidor sem abrir porta nenhuma. As chaves ficam só nele (arquivo .env e credencial do Firebase), nunca aqui.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const env = f => { try { for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z_]+)=(.*)$/); if (m && process.env[m[1]] == null) process.env[m[1]] = m[2].trim(); } } catch (e) { } };
env(path.join(__dirname, '.env'));
const BANCO = process.env.BANCO || 'https://hexastra-9b819-default-rtdb.firebaseio.com', MP = process.env.MP_API || 'https://api.mercadopago.com', TOKEN = process.env.MP_TOKEN || '';
const RAIZ = '/masmorradaApoio', NIVEIS = [1, 5, 10, 15, 20, 25, 30, 35, 40, 50], VALE = 60 * 60e3, RITMO = +process.env.RITMO || 4000, TESTE = process.env.TESTE === '1';
const diz = (...a) => console.log(new Date().toISOString().slice(0, 19), ...a), espera = ms => new Promise(r => setTimeout(r, ms));
const HORA = { '.sv': 'timestamp' };

// ===== Firebase (só enxerga masmorradaApoio, porque entra como "servidor-apoio") =====
let cred = null, passe = { t: '', ate: 0 };
async function acesso() {
  if (process.env.SEM_LOGIN) return 'teste'; if (passe.ate > Date.now() + 120e3) return passe.t;
  cred = cred || JSON.parse(fs.readFileSync(process.env.CREDENCIAL || path.join(__dirname, 'firebase.json'), 'utf8'));
  const b = o => Buffer.from(JSON.stringify(o)).toString('base64url'), s = Date.now() / 1000 | 0;
  const c = b({ alg: 'RS256', typ: 'JWT' }) + '.' + b({ iss: cred.client_email, scope: 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email', aud: 'https://oauth2.googleapis.com/token', iat: s, exp: s + 3600 });
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: c + '.' + crypto.sign('sha256', Buffer.from(c), cred.private_key).toString('base64url') }), signal: AbortSignal.timeout(15000) });
  const j = await r.json(); if (!r.ok) throw Error('login no Firebase: ' + (j.error_description || r.status));
  passe = { t: j.access_token, ate: Date.now() + j.expires_in * 1000 }; return passe.t;
}
const url = c => BANCO + RAIZ + c + '.json?auth_variable_override=' + encodeURIComponent('{"uid":"servidor-apoio"}');
async function banco(metodo, caminho, corpo) {
  const r = await fetch(url(caminho), { method: metodo, headers: { Authorization: 'Bearer ' + await acesso(), 'Content-Type': 'application/json' }, body: corpo === undefined ? undefined : JSON.stringify(corpo), signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw Error(`banco ${metodo} ${caminho}: ${r.status} ${(await r.text()).slice(0, 120)}`); return r.json();
}

// ===== Mercado Pago =====
async function mp(metodo, caminho, corpo, chave) {
  const r = await fetch(MP + caminho, { method: metodo, headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json', ...(chave ? { 'X-Idempotency-Key': chave } : {}) }, body: corpo && JSON.stringify(corpo), signal: AbortSignal.timeout(20000) });
  const j = await r.json().catch(() => ({})); if (!r.ok) { const e = Error(`Mercado Pago ${r.status}: ${j.message || j.error || (j.errors || []).map(x => x.code + ' ' + (x.message || '')).join('; ')}`); e.status = r.status; throw e; } return j;
}
const pixDe = g => ((g.transactions || {}).payments || [])[0] || {}, codigoDe = g => (pixDe(g).payment_method || {}).qr_code, cent = v => Math.round(Number(v) * 100);
const fila = new Map(), fazendo = new Set(), usos = new Map(); // fila: pagamentos esperando cair

function pedidoBom(p) { return p && /^MSM[A-Z0-9]{5}$/.test(p.cod) && Number.isInteger(p.centavos) && p.centavos >= 100 && p.centavos <= 50000 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email || ''); }
async function novoPedido(uid, p) {
  const k = uid + '-' + (p && p.cod); if (fazendo.has(k)) return; fazendo.add(k);
  try {
    if (!pedidoBom(p)) return await banco('DELETE', '/pedidos/' + uid);
    const meus = (usos.get(uid) || []).filter(t => t > Date.now() - 36e5);
    if (meus.length >= 8) return await banco('PATCH', '', { ['pix/' + uid]: { cod: p.cod, estado: 'muitos', t: HORA }, ['pedidos/' + uid]: null });
    usos.set(uid, [...meus, Date.now()]);
    const ate = Date.now() + VALE; let g;
    try {
      const valor = (p.centavos / 100).toFixed(2);
      g = await mp('POST', '/v1/orders', { type: 'online', processing_mode: 'automatic', total_amount: valor, external_reference: p.cod, payer: { email: p.email }, transactions: { payments: [{ amount: valor, payment_method: { id: 'pix', type: 'bank_transfer' }, expiration_time: 'PT1H' }] } }, crypto.createHash('sha256').update(uid + p.cod + p.t).digest('hex').slice(0, 36));
    } catch (e) {
      if (!e.status || e.status >= 500 || e.status === 429) throw e; // instabilidade: tenta de novo
      diz('recusado', p.cod, e.message); return await banco('PATCH', '', { ['pix/' + uid]: { cod: p.cod, estado: 'erro', t: HORA }, ['pedidos/' + uid]: null });
    }
    for (let i = 0; i < 5 && !codigoDe(g) && g.id; i++) { await espera(1500); g = await mp('GET', '/v1/orders/' + g.id); } // às vezes o código demora
    const codigo = codigoDe(g); if (!codigo) throw Error('Pix sem código');
    const f = { uid, cod: p.cod, centavos: p.centavos, nome: String(p.nome || 'Jogador').slice(0, 14), t: Date.now(), ate };
    await banco('PATCH', '', { ['fila/' + g.id]: f, ['pix/' + uid]: { cod: p.cod, centavos: p.centavos, codigo, ate, estado: 'esperando', t: HORA }, ['pedidos/' + uid]: null });
    fila.set(String(g.id), f); diz('pix criado', p.cod, (p.centavos / 100).toFixed(2));
  } catch (e) { diz('ERRO pedido', e.message); await espera(5000); fazendo.delete(k); return reler(uid); } finally { setTimeout(() => fazendo.delete(k), 60e3); }
}
const reler = async uid => { try { const p = await banco('GET', '/pedidos/' + uid); if (p) novoPedido(uid, p); } catch (e) { setTimeout(() => reler(uid), 15000); } };

async function conferir(id, f) {
  const g = await mp('GET', '/v1/orders/' + id), agora = Date.now();
  if (g.status === 'processed' && g.status_detail === 'accredited') {
    const teste = g.live_mode === false || /\/sandbox\//.test((pixDe(g).payment_method || {}).ticket_url || '');
    if (g.external_reference !== f.cod || cent(g.total_amount) !== f.centavos || g.total_paid_amount != null && cent(g.total_paid_amount) !== f.centavos || teste && !TESTE) { diz('ATENÇÃO: pagamento não bate', id); fila.delete(id); return banco('DELETE', '/fila/' + id); }
    const [rec, ant, px] = await Promise.all([banco('GET', '/recibos/' + f.uid), banco('GET', '/apoiadores/' + f.uid), banco('GET', '/pix/' + f.uid)]);
    const total = Object.entries(rec || {}).reduce((s, [c, r]) => s + (c === f.cod ? 0 : r.centavos), f.centavos); // as doações somam
    await banco('PATCH', '', { ['apoiadores/' + f.uid]: { nivel: Math.max(ant ? ant.nivel : 0, NIVEIS.filter(n => n * 100 <= total).pop() || 1), nome: f.nome, desde: ant ? ant.desde : HORA }, [`recibos/${f.uid}/${f.cod}`]: { centavos: f.centavos, nome: f.nome, t: HORA }, ['fila/' + id]: null, ...(px && px.cod === f.cod ? { ['pix/' + f.uid]: { cod: f.cod, estado: 'pago', t: HORA } } : {}) });
    fila.delete(id); return diz('LIBERADO', f.cod, (f.centavos / 100).toFixed(2));
  }
  if (['canceled', 'cancelled', 'failed', 'expired', 'refunded', 'charged_back'].includes(g.status) || g.status_detail === 'expired' || agora > f.ate + 2 * 36e5) {
    const px = await banco('GET', '/pix/' + f.uid); await banco('PATCH', '', { ['fila/' + id]: null, ...(px && px.cod === f.cod ? { ['pix/' + f.uid]: null } : {}) }); fila.delete(id); diz('encerrado', f.cod, g.status);
  }
}
// quem acabou de pedir é conferido a cada 4 s; depois de 15 min, a cada 30 s
async function ronda() {
  for (;;) {
    const agora = Date.now(), L = [...fila].filter(([, f]) => agora - f.t < 9e5 || agora - (f.visto || 0) > 3e4);
    for (let i = 0; i < L.length; i += 5) await Promise.all(L.slice(i, i + 5).map(async ([id, f]) => { f.visto = agora; try { await conferir(id, f); } catch (e) { diz('ERRO conferir', id, e.message); if (e.status === 429) await espera(10000); } }));
    await espera(RITMO);
  }
}
const visto = uid_f => { const { visto: _, ...f } = uid_f; return f; };
// escuta os pedidos na hora em que chegam
async function escutar() {
  for (;;) {
    const c = new AbortController(); let cao; const vivo = () => { clearTimeout(cao); cao = setTimeout(() => c.abort(), 90e3); };
    try {
      vivo(); const r = await fetch(url('/pedidos'), { headers: { Accept: 'text/event-stream', Authorization: 'Bearer ' + await acesso() }, signal: c.signal }); if (!r.ok) throw Error('escuta: ' + r.status);
      let t = ''; const D = new TextDecoder();
      for await (const b of r.body) {
        vivo(); t += D.decode(b, { stream: true }); let i;
        while ((i = t.indexOf('\n\n')) >= 0) {
          const L = t.slice(0, i).split('\n'), ev = (L.find(l => l.startsWith('event:')) || '').slice(6).trim(), d = (L.find(l => l.startsWith('data:')) || '').slice(5).trim(); t = t.slice(i + 2);
          if (ev === 'auth_revoked' || ev === 'cancel') { passe.ate = 0; throw Error('renovar'); }
          if (ev !== 'put' && ev !== 'patch') continue; const { path: q, data } = JSON.parse(d), uid = q.split('/')[1];
          if (uid) { if (data) reler(uid); } else for (const [u, p] of Object.entries(data || {})) novoPedido(u, p);
        }
      }
    } catch (e) { if (e.message !== 'renovar') diz('escuta caiu:', e.message); } finally { clearTimeout(cao); c.abort(); }
    await espera(2000);
  }
}
// avisa o jogo que as doações estão no ar; se o servidor cair, o aviso envelhece e o botão some
async function pulso() { for (;;) { try { await banco('PUT', '/config', { vivo: HORA }); } catch (e) { diz('ERRO pulso', e.message); } await espera(4 * 60e3); } }
(async () => {
  if (!TOKEN) { console.error('Falta o MP_TOKEN no .env'); process.exit(1); }
  for (;;) { try { await mp('GET', '/users/me'); const F = await banco('GET', '/fila'); for (const [id, f] of Object.entries(F || {})) fila.set(id, visto(f)); break; } catch (e) { diz('ERRO início', e.message); await espera(15000); } }
  diz('no ar;', fila.size, 'pix esperando'); pulso(); escutar(); ronda();
})();
process.on('unhandledRejection', e => diz('ERRO', e && e.message));
