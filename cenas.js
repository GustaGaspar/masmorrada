// ===== Cenas das cartas que resolvem algo sozinhas: gênio, pato, chá, dado, níveis, baú... =====
// cor do fundo, duração e som de cada cena
const CENA_CARTA = {
  genio: ['110,60,170', 3000, 'fumaca'], pato: ['60,130,120', 3000, 'fumaca'], cha: ['90,120,60', 3000, 'fraqueza'], encanto: ['120,60,160', 3000, 'fx:c_magia'],
  capanga: ['90,70,130', 3000, 'fumaca'], lugar: ['130,60,100', 3800, 'fx:c_vento'], dado: ['150,60,50', 2700, 'dado'], voo: ['60,90,170', 2700, 'fx:c_vento'], anel: ['60,120,170', 2700, 'fx:c_sagrado'], nivel: ['160,120,40', 2300, 'nivel'], bau: ['160,110,40', 2600, 'tesouro'],
  nivelDe: ['150,90,50', 2700, 'nivel'], jeito: ['60,130,80', 2500, 'nivel'], virou: ['80,110,150', 2200, 'fx:eq_magico'], duplo: ['120,90,160', 2500, 'fx:c_clone'], milagre: ['180,150,80', 2700, 'fx:c_sagrado'],
};
// lê as linhas novas do registro e monta as cenas; vale para todo mundo da mesa
function acharCenas(a, ev) {
  const L = [], c = E.combate, eu_ = meu(), nm = i => i === eu_ ? 'Você' : E.jog[i].nome, nmin = i => i === eu_ ? 'você' : E.jog[i].nome;
  const usados = [...(c ? c.usados || [] : []), ...E.jog.flatMap(p => p.equip.map(k => k.jeitinho).filter(Boolean))];
  const saiu = (i, f) => { for (const id of a.maos[i] || []) { if (E.jog[i].mao.some(k => k.id === id)) continue; const k = acharCarta(id) || usados.find(x => x.id === id); if (k && f(k)) return k; } return null; };
  for (const l of ev.linhas) {
    const i = acharAtor([l]); let x;
    const ef = (...n) => k => n.includes(k.ef), mago = () => E.jog[i].classes.find(k => k.cl === 'feiticeiro');
    const add = (tipo, k, tit, sub, o = {}) => L.push({ tipo, i, k, tit, sub, mons: [], ...o });
    if ((x = l.match(/^💫 O (.+) de (.+) cancelou a maldição!$/))) {
      const q = E.jog.findIndex(p => p.nome === x[2]);
      if (q >= 0) L.push({ tipo: 'anel', i: q, k: saiu(q, ef('anel')) || E.descTes.find(k => k.ef === 'anel'), tit: `💫 ${nm(q)} ${q === eu_ ? 'se protegeu' : 'escapou'} da maldição!`, sub: `${x[1]} foi gasto e a maldição não fez nada.`, mons: [], fim: true });
      continue;
    }
    if (i < 0) continue;
    if ((x = l.match(/^🪔 .+: o gênio sumiu com (.+)\.$/))) add('genio', saiu(i, ef('lampada')), `🪔 O gênio levou ${x[1]}!`, `${nm(i)} usou a carta: o monstro foi embora da luta.`, { mons: [acharMonstro(x[1])] });
    else if ((x = l.match(/^🦆 .+: (.+) virou (pato|sapo) e foi embora\.$/))) add('pato', saiu(i, ef('polimorfo')), `${x[1]} virou ${x[2]}!`, `${nm(i)} usou a carta: o monstro foi embora da luta.`, { mons: [acharMonstro(x[1])] });
    else if (/^🍵 .+ os monstros foram embora felizes\.$/.test(l)) add('cha', saiu(i, ef('amizade')), '🍵 Os monstros foram embora felizes!', `${nm(i)} acabou com a luta: ninguém ganha nível nem tesouro.`, { mons: a.mons.map(id => acharCarta(id) || acharCarta(id.split('~')[0])).filter(Boolean).slice(0, 4) });
    else if ((x = l.match(/^🔮 .+ encantou (.+) e ficou com (.+)\.$/))) add('encanto', mago(), `🔮 ${nm(i)} encantou ${x[1]}!`, `O monstro foi embora e deixou ${x[2]}.`, { mons: [acharMonstro(x[1])] });
    else if ((x = l.match(/^🔮 .+ voou e escapou de (.+)!$/))) add('voo', mago(), `🔮 ${nm(i)} voou para longe!`, `Escapou de ${x[1]} descartando cartas.`, { mons: [acharMonstro(x[1])] });
    else if ((x = l.match(/^🎲 .+ usou (.+): virou 6 contra (.+): escapou!$/))) add('dado', saiu(i, ef('dado')), `🎲 ${x[1]}: virou 6!`, `${nm(i)} escapou de ${x[2]}.`, { mons: [acharMonstro(x[2])] });
    else if ((x = l.match(/^🫡 .+ deixou (.+) no lugar e escapou de (.+)!$/))) add('capanga', [...E.descTes].reverse().find(k => k.nome === x[1]), `🫡 ${x[1]} ficou no lugar!`, `${nm(i)} escapou de ${x[2]}. O capanga foi para o descarte.`, { mons: [acharMonstro(x[2])] });
    else if (/^🗺️ .+ levou todo mundo para .+!$/.test(l) && E.masm) add('lugar', E.masm, `${nm(i)} levou todo mundo para ${E.masm.nome}!`, E.masm.txt);
    else if ((x = l.match(/ usou (.+) e subiu para o nível (\d+)\.$/))) add('nivel', saiu(i, k => k.tipo === 'nivel'), `⬆ ${nm(i)} subiu para o nível ${x[2]}!`, `Carta usada: ${x[1]}.`, { nv: +x[2] });
    else if ((x = l.match(/^🧰 .+ abriu um (.+) e pegou (\d+) tesouros\.$/))) add('bau', saiu(i, ef('bau')), `🧰 ${nm(i)} usou ${x[1]}!`, `Pegou ${x[2]} tesouros.`, { n: +x[2] });
    else if ((x = l.match(/^🫴 .+ pegou emprestado um nível de (.+)\.$/))) { const q = E.jog.findIndex(p => p.nome === x[1]); if (q >= 0) add('nivelDe', saiu(i, ef('roubaNivel')), `🫴 ${nm(i)} pegou um nível de ${nmin(q)}!`, `${nm(i)} sobe 1 nível e ${nmin(q)} desce 1.`, { q }); }
    else if ((x = l.match(/^🤞 .+ deu um jeitinho e (equipou|liberou) (.+)\.$/))) add('jeito', saiu(i, ef('jeitinho')), `🤞 ${nm(i)} deu um jeitinho!`, `Agora pode usar ${x[2]}, mesmo sem poder.`, { item: E.jog[i].equip.find(k => k.jeitinho && k.nome === x[2]) });
    else if (/ jogou .+: agora pode ter duas (classes|raças)\.$/.test(l)) { const s = / classes\.$/.test(l); add('duplo', saiu(i, ef('super', 'mestico')), `✨ ${nm(i)} agora pode ter duas ${s ? 'classes' : 'raças'}!`, 'A carta fica na mesa: toque nela para ver.'); }
    else if (/ agora é .+\.$/.test(l)) { const k = saiu(i, q => q.tipo === 'classe' || q.tipo === 'raca'); if (k) add('virou', k, `${nm(i)} virou ${k.nome}!`, k.txt); }
    else if (/ abriu a porta: [^(]+!$| jogou [^:]+\.$/.test(l)) {
      const k = E.descPorta.find(q => q.ef === 'milagre'); if (!k || !(l.endsWith(`: ${k.nome}!`) || l.endsWith(` jogou ${k.nome}.`))) continue;
      const cl = E.jog.map((p, q) => q).filter(q => ev.linhas.some(t => t.startsWith(`🙏 ${E.jog[q].nome} (Clérigo)`)));
      add('milagre', k, `🙏 ${k.nome}!`, cl.length ? `${cl.map(nm).join(' e ')}: +1 nível por ser Clérigo.` : 'Ninguém é Clérigo: nada aconteceu.', { santos: cl });
    }
  }
  return L.slice(0, 3);
}
// toca uma cena depois de "atraso" e devolve quanto ela ocupa; tocar na tela pula
function cenaCarta(x, atraso) {
  const [cor, t0, sm] = CENA_CARTA[x.tipo], T = t0 * ritmo(), fig = i => `<div class="fumH cH"><img src="${figUrl(E.jog[i])}" alt=""></div>`;
  const pufs = n => Array.from({ length: n }, (_, k) => `<u style="--x:${18 + (k * 37) % 66}%;--y:${20 + (k * 53) % 62}%;--s:${46 + (k * 29) % 40}%"></u>`).join('');
  const solta = (e, n) => Array.from({ length: n }, (_, k) => `<s style="left:${8 + (k * 41) % 84}%;top:${30 + (k * 23) % 55}%">${e}</s>`).join('');
  const mons = x.mons.map(m => `<div class="cM"><i class="mq" style="background-image:${urlsDe(m)}"></i>${x.tipo === 'pato' ? `<em${x.k ? ` style="background-image:${urlsDe(x.k)}"` : ''}></em>` : ''}${x.tipo === 'genio' || x.tipo === 'pato' ? pufs(8) : ''}${x.tipo === 'cha' || x.tipo === 'encanto' ? solta(x.tipo === 'cha' ? '♥' : '✦', 6) : ''}</div>`).join('');
  const herois = (x.tipo === 'milagre' ? x.santos : x.q != null ? [x.q, x.i] : ['genio', 'pato', 'cha', 'lugar'].includes(x.tipo) ? [] : [x.i]).slice(0, 4).map(fig).join(x.q != null ? '<b class="cSeta">+1 ➜</b>' : '');
  const extra = x.tipo === 'dado' ? `<div class="cDado">${'<i></i>'.repeat(6)}</div>` : x.tipo === 'nivel' ? `<b class="cNv">${x.nv}</b>` : x.tipo === 'bau' ? `<div class="cBau">${versoHTML('tes').repeat(Math.min(3, x.n))}</div>` : x.item ? cartaHTML(x.item, 'p') : '';
  const html = ic(`<div class="fumP n${x.mons.length}">${x.k ? cartaHTML(x.k, 'p') : ''}${herois}${extra}${mons}</div><b>${esc(x.tit)}</b><span>${esc(x.sub)}</span><small>Toque para pular</small>`);
  const pend = { quando: Date.now() + atraso, fn: () => {
    if (esperaLer()) return; malPend.delete(pend); if (!E) return;
    const el = document.createElement('div'); el.className = 'fumG cenC c-' + x.tipo; el.style.setProperty('--c', cor); el.innerHTML = html; document.body.appendChild(el);
    const some = el.animate([{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .9 }, { opacity: 0 }], { duration: T, fill: 'both' }), nasceu = Date.now(); let foi = false;
    some.onfinish = () => el.remove();
    el.onclick = () => { const p = Date.now() - nasceu; if (foi || p < 400 || p > T * .88) return; foi = true; el.style.pointerEvents = 'none'; some.currentTime = T * .9; pularCena(T * .9 - p); };
    setTimeout(() => { if (el.isConnected && !foi) { const sc = Sabor.somCarta(x.k); if (x.nv) som('nivel', '', x.nv / Math.max(1, meta() - 1)); else som(sc && sm !== 'fumaca' ? 'fx:' + sc : sm, 'nivel'); if (sc && (x.nv || sm === 'fumaca')) som('fx:' + sc); if (x.i === meu()) vibrar([40, 40, 100]); } }, T * .25);
    if (!CALMO.matches) animarCena(el, x.tipo, T);
  } };
  malPend.add(pend); pend.timer = setTimeout(pend.fn, atraso);
  return T + 100;
}
function animarCena(el, tipo, T) {
  const cada = (s, kf, o = {}) => el.querySelectorAll(s).forEach((e, n) => e.animate(kf, { duration: T, fill: 'both', easing: 'ease-in-out', ...o, delay: (o.delay || 0) + n * (o.passo || 0) }));
  const N = 'none', carta = el.querySelector('.carta');
  if (carta) carta.animate([{ transform: 'translateY(40%) scale(.6) rotate(-10deg)' }, { transform: N }], { duration: 420, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards' });
  const puf = () => cada('.cM u', [{ opacity: 0, transform: 'scale(.2)' }, { opacity: .95, transform: 'scale(1)', offset: .35 }, { opacity: 0, transform: 'scale(1.6) translateY(-20%)' }], { duration: T * .32, delay: T * .15, passo: 25, easing: 'ease-out' });
  const flutua = () => cada('.cM s', [{ opacity: 0, transform: 'translateY(40%) scale(.4)' }, { opacity: 1, transform: N, offset: .3 }, { opacity: 0, transform: 'translateY(-160%) scale(1.3)' }], { duration: T * .5, delay: T * .15, passo: T * .05, easing: 'ease-out' });
  const heroi = kf => cada('.cH img', kf);
  if (tipo === 'genio') { puf(); cada('.mq', [{ opacity: 1, transform: N }, { transform: 'rotate(-6deg)', offset: .22 }, { opacity: 1, transform: 'rotate(10deg) scale(1.05)', offset: .34 }, { opacity: 0, transform: 'translate(-60%,-10%) rotate(200deg) scale(.05)', offset: .62 }, { opacity: 0, transform: 'translate(-60%,-10%) scale(.05)' }]); }
  else if (tipo === 'pato') {
    puf(); cada('.mq', [{ opacity: 1, transform: N }, { opacity: 1, transform: 'scale(1.06)', offset: .3 }, { opacity: 0, transform: 'scale(.3)', offset: .42 }, { opacity: 0 }]);
    cada('.cM em', [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 0, transform: 'scale(.2)', offset: .38 }, { opacity: 1, transform: 'scale(1.2)', offset: .48 }, { opacity: 1, transform: 'rotate(-8deg)', offset: .56 }, { opacity: 1, transform: 'translateX(12%) rotate(8deg)', offset: .64 }, { opacity: 1, transform: 'translateX(28%) rotate(-8deg)', offset: .72 }, { opacity: 1, transform: 'translateX(48%) rotate(8deg)', offset: .8 }, { opacity: 0, transform: 'translateX(90%)' }]);
  }
  else if (tipo === 'cha' || tipo === 'encanto') { flutua(); cada('.mq', [{ opacity: 1, transform: N }, { transform: 'translateY(-5%) rotate(-3deg)', offset: .2 }, { transform: 'rotate(3deg)', offset: .32 }, { transform: 'translateY(-5%) rotate(-3deg)', offset: .44 }, { opacity: 1, transform: N, offset: .56 }, { opacity: 0, transform: 'translateX(45%) scale(.8)', offset: .86 }, { opacity: 0, transform: 'translateX(45%) scale(.8)' }]); }
  else if (tipo === 'dado') { cada('.cDado', [{ transform: 'translateY(-60%) rotate(0) scale(.6)' }, { transform: 'rotate(720deg) scale(1)', offset: .36 }, { transform: 'rotate(720deg) scale(1.3)', offset: .44 }, { transform: 'rotate(720deg)', offset: .54 }, { transform: 'rotate(720deg)' }]); heroi([{ transform: N, opacity: 1 }, { transform: N, opacity: 1, offset: .55 }, { transform: 'translate(-60%,-4%) rotate(-8deg)', opacity: 0, offset: .85 }, { transform: 'translate(-60%,-4%)', opacity: 0 }]); }
  else if (tipo === 'capanga') { heroi([{ transform: N, opacity: 1 }, { transform: N, opacity: 1, offset: .3 }, { transform: 'translate(-70%,-4%) rotate(-8deg)', opacity: 0, offset: .6 }, { transform: 'translate(-70%,-4%)', opacity: 0 }]); cada('.mq', [{ transform: N }, { transform: N, offset: .5 }, { transform: 'scale(1.12) translateX(-8%) rotate(-4deg)', offset: .66 }, { transform: N, offset: .8 }, { transform: N }]); }
  else if (tipo === 'voo') heroi([{ transform: N, opacity: 1 }, { transform: 'translateY(4%) scale(1.04,.94)', offset: .24 }, { transform: 'translateY(-16%) rotate(4deg)', opacity: 1, offset: .5 }, { transform: 'translate(-20%,-120%) rotate(-10deg)', opacity: 0, offset: .84 }, { transform: 'translate(-20%,-120%)', opacity: 0 }]);
  else if (tipo === 'nivelDe') { cada('.cSeta', [{ opacity: 0, transform: 'translateX(-60%)' }, { opacity: 0, transform: 'translateX(-60%)', offset: .2 }, { opacity: 1, transform: N, offset: .42 }, { opacity: 1, transform: 'translateX(10%)' }]); const [de, para] = el.querySelectorAll('.cH img'); if (de) de.animate([{ transform: N }, { transform: N, offset: .3 }, { transform: 'translateY(3%) scale(.88)', offset: .5 }, { transform: 'translateY(3%) scale(.88)' }], { duration: T, fill: 'both' }); if (para) para.animate([{ transform: N }, { transform: N, offset: .42 }, { transform: 'translateY(-6%) scale(1.1)', offset: .6 }, { transform: 'scale(1.05)' }], { duration: T, fill: 'both' }); }
  else heroi([{ transform: N, filter: 'brightness(1)' }, { transform: 'translateY(2%) scale(1.03,.95)', filter: 'brightness(1)', offset: .22 }, { transform: 'translateY(-8%) scale(1.06)', filter: 'brightness(1.6) drop-shadow(0 0 16px #ffd45a)', offset: .4 }, { transform: N, filter: 'brightness(1.1) drop-shadow(0 0 12px #ffd45a)', offset: .6 }, { transform: N, filter: 'brightness(1.1) drop-shadow(0 0 12px #ffd45a)' }]);
  cada('.cNv', [{ opacity: 0, transform: 'scale(2.6)' }, { opacity: 0, transform: 'scale(2.6)', offset: .3 }, { opacity: 1, transform: N, offset: .42 }, { opacity: 1, transform: N }]);
  cada('.cBau .verso', [{ opacity: 0, transform: 'translate(-120%,40%) scale(.3) rotate(-40deg)' }, { opacity: 1, transform: N }], { duration: T * .22, delay: T * .22, passo: T * .08, easing: 'cubic-bezier(.2,1.3,.4,1)' });
}
