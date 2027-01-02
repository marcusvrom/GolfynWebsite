import { criaGaleria } from './galeria.js';
import { CONFIG } from './config.js';
import { CAPITULOS, MAGICAS, BURACOS, TELAS, PUTZ } from './dados.js';
import { ELENCO } from './fichas.js';
import { som } from './som.js';
import { ICONES } from './icones.js';
import { criaTinta } from './tinta.js';
import { arq, calmo, lim, mix, sua } from './lugar.js';
import { TACOS, ORDEM, julga, lancar, simular } from './motor/core.js';

const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)], N = CAPITULOS.length, corpo = document.body;
const sorteia = (L) => L[(Math.random() * L.length) | 0], liga = (L, on) => L.forEach((b, i) => b.setAttribute('aria-pressed', i === on)), estreita = () => innerWidth <= 900;
const perfil = { le: (k) => { try { return localStorage.getItem('golfyn.' + k); } catch { return null; } }, grava: (k, v) => { try { localStorage.setItem('golfyn.' + k, v); } catch { /* sem armazenamento, sem lembranca */ } } };

// ---- o que e fixo na pagina
$('#abas').innerHTML = CAPITULOS.map(([id, n]) => `<a href="#${id}">${n}</a>`).join('');
$('#altura').innerHTML = CAPITULOS.map(() => '<div></div>').join('');
for (const [q, u] of [['#lSteam', CONFIG.steam], ['#lDisc', CONFIG.discord], ['#lDobra', CONFIG.dobra]]) { const e = $(q); e.hidden = !u; if (u) e.href = u; }
const retrato = (f) => `<i class="retrato" data-id="${f.id}" aria-hidden="true"></i><span>${f.nome}</span>`;
$('#eleB').innerHTML = ELENCO.map(f => `<button aria-pressed="false">${retrato(f)}</button>`).join('');
$('#atalhos').innerHTML = ELENCO.map(f => `<a href="#elenco">${retrato(f)}</a>`).join('');
const abreGaleria = criaGaleria();
$('#magB').innerHTML = MAGICAS.map((m) => `<button style="--c:${m.cor}" aria-pressed="false" aria-label="${m.nome}"><i aria-hidden="true">${ICONES[m.id]}</i><span aria-hidden="true">${m.nome}</span></button>`).join('');
$('#burB').innerHTML = BURACOS.map((b, i) => `<button aria-pressed="false"><img src="${arq(`telas/pista-${i}.webp`)}" alt="" width="640" height="224" loading="lazy"><span>${b.nome}<small>Par ${b.par}, ${b.metros} m</small></span></button>`).join('');
$('#telB').innerHTML = TELAS.map((t) => `<button class="bt" aria-pressed="false">${t.nome}</button>`).join('');
$('.regua').innerHTML = '<b style="left:65%">118 m até o copo</b>';

const secoes = CAPITULOS.map(([id]) => document.getElementById(id)), abas = $$('#abas a'), tinta = criaTinta($('#tinta')), toca = (n, v) => som.toca(n, v);
let quem = Math.max(0, ELENCO.findIndex((f) => f.id === (perfil.le('quem') || 'vexa'))), look = 'original';
let P = null, palco = null, talo = null, jogada = null, putz = null, pet = {}, semGL = false, cap = -1, v3 = null, alvoV = null;
const time = {}, CAP = {}, giro = { a: 0, vel: 0, puxa: null, parado: 0 };

// ---- recados
let fim_aviso; function avisa(t) { $('#aviso').textContent = t; clearTimeout(fim_aviso); fim_aviso = setTimeout(() => ($('#aviso').textContent = ''), 4200); }
const balao = $('#balao'); let falaAte = 0;
function fala(t, s = 2.8) { balao.textContent = t; balao.classList.remove('on'); void balao.offsetWidth; balao.classList.add('on'); falaAte = performance.now() + s * 1000; toca('fala', 0.4); }

// ---- personagem em campo: a escolha vale para o site inteiro, inclusive a cena do NO TALO
function pintaQuem() {
  const f = ELENCO[quem]; $('#rostoGrande').dataset.id = f.id; liga($$('#eleB button'), quem); const placa = $('.placa'); placa.firstElementChild.textContent = f.nome; placa.lastElementChild.textContent = f.apelido + ', ' + (look === 'pinball' ? f.pinball : f.look);
  $('#eleA').textContent = f.apelido; $('#eleN').textContent = f.nome; $('#eleQ').textContent = f.quem; $('#nomao').textContent = f.nome.split(' ').pop(); corpo.style.setProperty('--c1', f.cor); corpo.style.setProperty('--c2', f.cor2);
  $('#eleL').innerHTML = [['original', f.look], ['pinball', f.pinball]].map(([k, n]) => `<button class="bt" data-look="${k}" aria-pressed="${look === k}">${n}</button>`).join('');
  $('#eleG').innerHTML = [['Comemora', 'Par'], ['Vitoria', 'Birdie'], ['Show', 'De primeira']].map(([c, n], i) => `<button data-clipe="${c}"><b>${n}</b>${f.gestos[i]}</button>`).join('');
}
let pedido = 0;
async function escolhe(i, chega = true) {
  quem = (i + ELENCO.length) % ELENCO.length; look = 'original'; perfil.grava('quem', ELENCO[quem].id); pintaQuem(); balao.classList.remove('on'); if (!palco) return; const meu = ++pedido, f = ELENCO[quem];
  try {
    const A = await (time[f.id] ||= criaAtleta3d(f)); if (meu !== pedido) return; await A.veste('original'); if (meu !== pedido) return; if (talo.viva) talo.corta(); P?.G.parent?.remove(P.G); P = A; giro.a = giro.vel = 0; jogada.larga();
    CAP[CAPITULOS[cap][0]]?.entra?.(true); if (chega && !calmo && /inicio|elenco/.test(CAPITULOS[cap][0])) { P.toca('Entrada', { fade: 0, uma: true }); P.E.teleporta(); }
  } catch (e) { delete time[f.id]; console.warn('Golfyn', e); avisa('Não deu para carregar ' + f.nome + '. Tente de novo.'); }
}
let criaAtleta3d = null;
async function veste(n) { const f = ELENCO[quem], A = P; if (!A || A.F !== f) return; toca('ui-equipa', 0.6); try { await A.veste(n); } catch { avisa('Não deu para carregar essa roupa.'); return; } if (A !== P || ELENCO[quem] !== f) return; look = n; pintaQuem(); poePet(); if (!calmo) { A.toca('Vitoria', { uma: true, fade: 0.3 }); } }
async function poePet() { for (const k in pet) pet[k].visible = false; if (look !== 'pinball' || !palco) return; const n = ELENCO[quem].pet.toLowerCase(); pet[n] ||= await criaPet3d(n); if (look === 'pinball' && ELENCO[quem].pet.toLowerCase() === n) { pet[n].visible = true; CAP.elenco.S.add(pet[n]); } }
let criaPet3d = null;
function cutuca() { if (!P) return; const c = ['Comemora', 'Vitoria'][(Math.random() * 2) | 0]; P.toca(c, { uma: true, fade: 0.3 }); fala(sorteia(P.F.lobby)); putz?.pula(); toca('ui-clique', 0.5); }

// ---- partes do site
/** Corpo parado, girando com o dedo, e volta a respirar quando o clipe acaba. */
function posa(dt, base, y = 0) { giro.a += giro.vel * dt; giro.vel *= Math.exp(-4 * dt); giro.parado += dt; if (!giro.puxa && giro.parado > 2.5) { giro.a = ((giro.a + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; giro.a *= Math.exp(-2.2 * dt); } P.G.rotation.y = base + giro.a; if (P.E.fim && P.E.atual !== 'Espera') P.toca('Espera', { fade: 0.5 }); P.chao(y); }
const T0 = () => performance.now() / 1000;
let inicio3d = false;
$('#modoCapa').onclick = () => {
  inicio3d = !inicio3d;
  $('#inicio').classList.toggle('mostra3d', inicio3d);
  $('#modoCapa').setAttribute('aria-pressed', inicio3d);
  $('#modoCapa').textContent = inicio3d ? 'Ver ilustração' : 'Ver em 3D';
  $('#ajuda').textContent = CAP.inicio.ajuda = inicio3d ? 'Clique na personagem / arraste para girar' : 'Escolha um retrato para abrir o elenco';
  balao.classList.remove('on');
  if (inicio3d) CAP.inicio.entra();
  else palco.limpa();
};
$('#atalhos').onclick = e => {
  const i = $$('#atalhos a').indexOf(e.target.closest('a'));
  if (i >= 0 && i !== quem && !e.ctrlKey && !e.metaKey && !e.shiftKey) escolhe(i, false);
};
CAP.inicio = {
  disco: 'madrugada', ajuda: 'Escolha um retrato para abrir o elenco',
  entra() { if (!P || !inicio3d) return; const m = palco.mundo('lobby'); this.y = m.c.alt(0, 0); this.m = m; m.S.add(P.G, putz.G); P.G.position.set(0, this.y, 0); P.G.rotation.y = 0; P.chao(this.y); P.rosto(null); P.toca('Espera', { fade: 0 }); P.E.teleporta(); this.solto = 9; },
  quadro(dt) {
    const pe = palco.W / palco.H < 1, z = P.escala, t = T0(); palco.centro(pe ? 0.5 : 0.715, pe ? 0.30 : 0.5);
    const d = pe ? 7.4 : 3.9 * Math.max(1, 1.5 / (palco.W / palco.H)); v3.set(Math.sin(t * 0.35) * 0.05, this.y + 0.98 * z + Math.sin(t * 0.5) * 0.02, d); alvoV.set(0, this.y + (pe ? 0.98 : 1.0) * z, 0); palco.poe(v3, alvoV, 34);
    posa(dt, -0.14, this.y); P.passo(dt, palco.traco(d), d); this.m.M.pano.rotation.y = Math.sin(t * 3) * 0.3;
    v3.set(pe ? 0.72 : 0.93, this.y + (pe ? 1.72 : 1.3), pe ? -0.2 : 0.1); putz.passo(dt, v3, palco.cam.position); palco.desenha(this.m.S, dt);
  },
  clique() { cutuca(); },
};
const barra = { fase: 'espera', x: 0, ms: 0 }, cursor = $('.cursor'), forca = $('.forca'), botao = $('#tacar'), putzD = $('#putz'); let seguidos = 0, tentou = 0;
// VOLTA e fixa, como no jogo. A janela aqui e mais folgada: e a primeira tacada de muita gente
const VOLTA = 750, IDA = 1050, JANELA = [42, 105], AZUL = [0.57, 0.73], CERTAS = [0.58, 0.6, 0.62, 0.64, 0.66, 0.67, 0.7, 0.71, 0.72];
function zoa(tipo) { const img = { torto: 'putz-ri', vergonha: 'putz-susto', bom: 'putz-olha' }[tipo]; putzD.querySelector('img').src = arq(`img/${img}.webp`); putzD.querySelector('p').textContent = sorteia(PUTZ[tipo]); putzD.classList.add('on'); toca('putz', 0.6); }
CAP.talo = {
  disco: 'tacada', ajuda: 'Espaço também vale',
  entra() { if (!P) return; this.m = palco.mundo(3); this.arma(); },
  arma() { barra.fase = 'espera'; barra.x = 0; barra.f = 0; botao.textContent = tentou ? 'De novo' : 'Tacar'; putzD.classList.remove('on'); this.festa = 0; if (P) { P.E.aura(0); jogada.arma(this.m, P, { taco: 'f5', forca: 0.7, cx: 0, cy: 0, reto: true }); } },
  toca() {
    if (!P || talo.viva) return; const b = barra;
    if (b.fase === 'espera') { b.fase = 'ida'; b.t = 0; $('#recado').textContent = ''; putzD.classList.remove('on'); botao.textContent = 'Trava!'; toca('ui-comeca', 0.6); }
    else if (b.fase === 'ida') this.trava();
    else if (b.fase === 'volta') this.bate(b.t + lim(performance.now() - ant, 0, 50) - VOLTA); // o toque vale na hora, nao no ultimo quadro
    else if (b.fase === 'fim') this.arma();
  },
  trava() { const b = barra; b.f = b.x; b.fase = 'volta'; b.t = 0; botao.textContent = 'Bate!'; toca('ui-trava', 0.5); },
  bate(ms) {
    // no azul, a forca escorrega para a mais proxima que emboca: dois quiques mudam tudo no funil
    const f = barra.f, azul = f >= AZUL[0] && f <= AZUL[1]; if (jogada.J) jogada.J.t.forca = azul ? CERTAS.reduce((a, c) => (Math.abs(c - f) < Math.abs(a - f) ? c : a)) : Math.max(0.12, f);
    const r = julga(ms, JANELA), sinal = ms > 0 ? '+' : ''; barra.fase = 'voo'; tentou++; botao.textContent = '…'; toca('ui-trava', 0.5); seguidos = r.q === 'talo' ? seguidos + 1 : 0;
    const nota = (Math.abs(ms) < 400 ? ` ${sinal}${Math.round(ms)} ms` : ''), fim = (R) => {
      barra.fase = 'fim'; botao.textContent = 'De novo';
      if (R.fim === 'buraco') { $('#recado').textContent = 'De primeira!' + (seguidos > 1 ? ` ${seguidos} seguidas.` : ''); this.comemora(); }
      else { zoa(r.q === 'talo' ? 'bom' : r.q); $('#recado').textContent = !azul ? (f < AZUL[0] ? 'Faltou força. O azul era mais longe.' : 'Força demais. O azul ficou para trás.') : { talo: 'No talo, mas o copo fugiu.', bom: 'Bom, mas não no talo.', torto: ms < 0 ? 'Cedo demais.' : 'Tarde demais.', vergonha: 'O Putz viu tudo.' }[r.q] + nota; }
    };
    if (r.q === 'talo') jogada.bate('talo', 0, (voa) => { corpo.classList.add('cena'); som.cena(); talo.comeca(P, 'Ferro', jogada.J.recuo, () => { corpo.classList.remove('cena'); palco.centro(0.5, 0.5); $('#recado').textContent = 'No talo!' + nota; voa(); }); }, fim);
    else jogada.bate(r.q, r.er, null, fim);
  },
  comemora() {
    const c = this.m.c, [x, z] = c.pino; this.festa = 1e-3; this.py = c.alt(x - 1.1, z - 0.6); jogada.larga(); this.m.M.band.userData.haste.forEach((o) => (o.visible = false)); P.G.position.set(x - 0.2, this.py, -(z - 1.6)); P.G.rotation.y = 0; P.chao(this.py); P.rosto(null); P.toca('Show', { uma: true, fade: 0 }); P.E.teleporta(); giro.a = giro.vel = 0; fala(P.F.dePrimeira, 4); toca('alvo-festa', 0.8); tinta.chuva(palco.W * 0.5, palco.H * 0.72, 90, 1.25);
  },
  quadro(dt, ag) {
    const b = barra; if (b.fase === 'ida') { b.t += dt * 1000; b.x = lim(b.t / IDA); if (b.t >= IDA) this.trava(); }
    else if (b.fase === 'volta') { b.t += dt * 1000; b.x = b.f * (1 - b.t / VOLTA); if (b.t > VOLTA + 190) this.bate(b.t - VOLTA); } else if (b.fase === 'espera') b.x = 0;
    const px = 14 + b.x * 82; cursor.style.left = lim(px, 1, 99) + '%'; forca.style.width = (b.fase === 'ida' || b.fase === 'volta' ? Math.max(0, (b.fase === 'volta' ? b.f : b.x) * 82) : 0) + '%'; botao.style.filter = '';
    corpo.classList.toggle('voando', b.fase === 'voo' || b.fase === 'fim');
    if (talo.viva) { talo.passo(dt); return; }
    palco.centro(0.5, estreita() ? 0.4 : this.festa || jogada.fase === 'voo' || jogada.fase === 'fim' ? 0.46 : 0.385);
    if (this.festa) { this.festa += dt; const s = this.festa, z = P.escala, pe = palco.W < palco.H, k = 1 - Math.exp(-s * 1.6), d = mix(2.6, pe ? 5.6 : 4, k), q = mix(-0.5, 0.28, k); v3.copy(P.G.position); alvoV.copy(v3); v3.x += Math.sin(q) * d; v3.z += Math.cos(q) * d; v3.y += mix(0.5, 1.05, k); alvoV.y += 0.98 * z; palco.poe(v3, alvoV, 40); posa(dt, 0, this.py); P.passo(dt, palco.traco(d), d); palco.desenha(this.m.S, dt); tinta.comeca(); tinta.festa(dt); return; }
    if (!jogada.passo(dt, ag) && this.festa) return; palco.desenha(this.m.S, dt); tinta.comeca(); jogada.pincel(false); tinta.festa(dt);
  },
  sai() { if (talo?.viva) talo.corta(); corpo.classList.remove('cena', 'voando'); barra.fase = 'espera'; $('#recado').textContent = ''; putzD.classList.remove('on'); },
};
const tiro = { i: 0, taco: 'f5', forca: 0.8, cx: 0, cy: 0, magia: 're' }; let autoLanca = 0;
CAP.magicas = {
  disco: 'tacada', ajuda: 'Troque o taco e o ponto de contato',
  entra(troca) { if (!P) return; this.m = palco.mundo(MAGICAS[tiro.i].campo); this.arma(0); if (!troca || !calmo) autoLanca = calmo ? 0 : 1.1; },
  arma(fade = 0.3) { if (!P || !this.m) return; jogada.arma(this.m, P, { taco: tiro.taco, forca: tiro.forca, cx: tiro.cx, cy: tiro.cy, magia: tiro.magia, reto: true }, fade); this.volta = 0; },
  poe(i) { tiro.i = i; const m = MAGICAS[i]; Object.assign(tiro, { taco: m.taco, forca: m.forca, cx: m.cx, cy: m.cy, magia: m.id }); pintaTiro(); toca('ui-magia', 0.5); if (!P || CAPITULOS[cap][0] !== 'magicas') return; faixa(() => { this.m = palco.mundo(m.campo); jogada.larga(); this.arma(0); autoLanca = calmo ? 0 : 0.7; }); },
  mexe() { autoLanca = 0; pintaTiro(); this.arma(0.2); },
  toca() { autoLanca = 0; if (!P || !this.m) return; if (jogada.fase !== 'mira') this.arma(0.2); jogada.bate('talo', 0, null, () => (this.volta = 2.4)); },
  quadro(dt, ag) {
    if (autoLanca > 0 && (autoLanca -= dt) <= 0) this.toca(); if (this.volta > 0 && (this.volta -= dt) <= 0) this.arma(0);
    palco.centro(0.5, jogada.fase === 'mira' || jogada.fase === 'golpe' ? (estreita() ? 0.31 : 0.39) : estreita() ? 0.4 : 0.46); const l = jogada.passo(dt, ag), q = $('#leitura'); q.classList.toggle('on', !!l); if (l) { q.firstElementChild.textContent = l.dist.toFixed(1).replace('.', ',') + ' m'; q.lastElementChild.textContent = l.fim ? (jogada.J.R.fim === 'buraco' ? 'De primeira!' : 'Parou') : `altura ${Math.round(l.alt)} m, ${Math.round(l.vel)} m/s`; }
    palco.desenha(this.m.S, dt); tinta.comeca(); jogada.pincel(true); tinta.festa(dt);
  },
  sai() { autoLanca = 0; $('#leitura').classList.remove('on'); },
};
CAP.elenco = {
  disco: 'madrugada', ajuda: 'Arraste para girar', S: null,
  entra() { if (!P) return; this.S.add(P.G); P.G.position.set(0, 0, 0); P.chao(-99); P.E.semSombra(true); P.rosto(null); P.toca('Espera', { fade: 0 }); P.E.teleporta(); poePet(); },
  quadro(dt) { const pe = palco.W / palco.H < 1, z = P.escala, d = pe ? 13 : 7.3 * Math.max(1, 1.5 / (palco.W / palco.H)), t = T0(); palco.centro(pe ? 0.5 : 0.62, pe ? 0.43 : 0.5); v3.set(0, 1.02 * z, d); alvoV.set(0, 0.95 * z, 0); palco.poe(v3, alvoV, 18.5); posa(dt, -0.35, -99); P.passo(dt, palco.traco(d) * 0.9, d * 0.5); const k = pet[ELENCO[quem].pet.toLowerCase()]; if (k?.visible) { k.position.set(pe ? 0.62 : 0.86, 1.3 * z + Math.sin(t * 2.1) * 0.05, 0.3); k.rotation.y = Math.sin(t * 1.1) * 0.35 - 0.2; k.rotation.z = Math.sin(t * 1.6) * 0.07; } palco.desenha(this.S, dt, false); },
  sai() { P?.E.semSombra(false); for (const k in pet) pet[k].visible = false; }, clique() { cutuca(); },
};
let buraco = 0;
CAP.ilha = {
  disco: 'ilha', ajuda: 'Escolha um buraco',
  entra() { if (!palco || semGL) return; this.m = palco.mundo(buraco); this.t = 0; this.poeRotas(); },
  poeRotas() { if (this.g) this.g.parent?.remove(this.g); this.g = fitas3d(this.m, BURACOS[buraco].rotas); this.m.S.add(this.g); this.m.M.feixe.visible = true; },
  poe(i) { buraco = i; pintaBuraco(); toca('ui-clique', 0.6); if (!palco || semGL) return; faixa(() => this.entra()); },
  quadro(dt) {
    this.t += dt; const c = this.m.c, [px, pz] = c.pino, pe = palco.W / palco.H < 1, t = this.t, cz = pz * 0.5, L = pz * (pe ? 1.3 : 0.86) + 74, q = -0.5 + Math.sin(t * 0.12) * 0.3 + (1 - sua(0, 1.8, t)) * 0.35; palco.centro(pe ? 0.5 : 0.53, pe ? 0.4 : 0.37);
    v3.set(px * 0.5 + Math.sin(q) * L * 0.9, L * (pe ? 0.62 : 0.46), -cz + Math.cos(q) * L * 0.9); alvoV.set(px * 0.5, 0, -cz - 8); palco.poe(v3, alvoV, 38); this.g.userData.anda(t); this.m.M.pano.rotation.y = Math.sin(t * 3) * 0.3; palco.desenha(this.m.S, dt);
  },
  sai() { if (this.g) this.g.parent?.remove(this.g); if (this.m) this.m.M.feixe.visible = false; },
};
CAP.galeria = { disco: 'madrugada', ajuda: 'Clique no pôster para ampliar', entra: abreGaleria };
CAP.clube = { disco: 'ilha', ajuda: 'Telas sem retoque' };
CAP.baixar = { disco: 'madrugada', ajuda: 'Contas podem ser zeradas antes do lançamento', entra() { estado(); } };

// ---- corte inclinado: cobre a tela enquanto a parte de baixo troca
const corte = $('#corte'), faixas = [...corte.children]; let tempoCorte = null;
function poeCorte(p) { const on = p > 0 && p < 1; corte.classList.toggle('on', on); if (!on) return; const L = innerWidth + innerHeight * 0.64, fora = L * 1.12; faixas.forEach((f, i) => { const a = (i - 1) * 0.055, k = lim((p - 0.5) * 2.2 + a * (p < 0.5 ? -1 : 1) * (1 - Math.abs(p - 0.5) * 0.6), -1.2, 1.2), x = Math.sign(k) * Math.pow(Math.abs(k), 1.7) * -fora; f.style.transform = `translateX(${x - innerHeight * 0.32}px) skewX(-24deg)`; }); }
function faixa(troca) { if (calmo) { troca(); return; } if (tempoCorte) { tempoCorte.troca?.(); tempoCorte.troca = troca; if (tempoCorte.t > 0.3) tempoCorte.t = 0.6 - tempoCorte.t; return; } tempoCorte = { t: 0, troca }; }

// ---- navegacao: rolagem nativa por baixo, uma parte por tela
let u = 0, origem = 0, pausa, saltando = false;
const passo = () => $('#altura').firstElementChild.offsetHeight, vai = (i, suave = true) => scrollTo({ top: i * passo(), behavior: suave && !calmo ? 'smooth' : 'auto' });
function navega(i) { i = lim(i, 0, N - 1); menu(false); history.replaceState(null, '', '#' + CAPITULOS[i][0]); if (i === cap) { vai(i); return; } toca('ui-clique', 0.5); saltando = true; faixa(() => { vai(i, false); u = i; origem = i; aparece(i); setTimeout(() => (saltando = false), 60); }); }
function menu(on) { $('#topo').classList.toggle('menu', on); $('#menu').setAttribute('aria-expanded', on); }
$('#menu').onclick = () => menu(!$('#topo').classList.contains('menu'));
$('#antes').onclick = () => navega(cap - 1); $('#depois').onclick = () => navega(cap + 1);
function encaixa() { if ($('dialog[open]') || saltando) return; const s = scrollY / passo(), d = s - origem, i = Math.abs(d) < 0.5 && Math.abs(d * passo()) > 40 ? origem + Math.sign(d) : Math.round(s); origem = lim(i, 0, N - 1); if (Math.abs(origem * passo() - scrollY) > 1) vai(origem); else history.replaceState(null, '', '#' + CAPITULOS[origem][0]); }
const nativo = 'onscrollend' in document; if (nativo) document.addEventListener('scrollend', encaixa);
addEventListener('scroll', () => { menu(false); if (!nativo) { clearTimeout(pausa); pausa = setTimeout(encaixa, 160); } }, { passive: true });
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) { if (!e.target.closest('#topo')) menu(false); return; }
  const i = CAPITULOS.findIndex(([id]) => '#' + id === a.hash); if (i >= 0) { e.preventDefault(); navega(i); }
});
addEventListener('keydown', (e) => {
  if ($('dialog[open]') || /INPUT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1, PageDown: 1, PageUp: -1, Home: -N, End: N }[e.key];
  if (d && e.target.id !== 'face') { e.preventDefault(); navega(cap + d); } if (e.key === 'Escape') { menu(false); if (talo?.viva) talo.corta(); }
  const c = CAP[CAPITULOS[cap][0]]; if (e.code === 'Space' && c.toca && (e.target === botao || !e.target.closest('button'))) { e.preventDefault(); if (!e.repeat) c.toca(); } // link em foco nao usa espaco: sem isto a pagina rolava
});
addEventListener('keyup', (e) => { if (e.code === 'Space' && e.target === botao) e.preventDefault(); });
function aparece(k) {
  if (k === cap) return; const antes = CAP[CAPITULOS[cap]?.[0]]; if (palco) { antes?.sai?.(); jogada.larga(); tinta.moedas.length = 0; } cap = k; const [id, nome] = CAPITULOS[k], c = CAP[id];
  secoes.forEach((s, i) => { s.classList.toggle('on', i === k); s.inert = i !== k; }); abas.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  corpo.dataset.cap = id; $('#menu span').textContent = nome; $('#ajuda').textContent = c.ajuda; $('#antes').disabled = k === 0; $('#depois').disabled = k === N - 1; balao.classList.remove('on'); tinta.comeca(); giro.a = giro.vel = 0; som.disco(c.disco); pintaSom(); if (palco) { palco.limpa(); c.entra?.(); } else if (id === 'baixar' || id === 'galeria') c.entra();
}

// ---- quadro a quadro
let ant = performance.now();
function quadro(ag) {
  requestAnimationFrame(quadro); const dt = lim((ag - ant) / 1000, 0, 0.05); ant = ag; if (document.hidden || SITE.para) return;
  if (!saltando) u += (scrollY / passo() - u) * (calmo ? 1 : 1 - Math.exp(-16 * dt)); if (Math.abs(u - Math.round(u)) < 0.002) u = Math.round(u);
  if (tempoCorte) { const c = tempoCorte; c.t += dt; if (c.t >= 0.3 && c.troca) { const f = c.troca; c.troca = null; f(); } poeCorte(c.t / 0.6); if (c.t >= 0.6) { tempoCorte = null; poeCorte(0); } }
  else if (!saltando) { const f = u - Math.floor(u); poeCorte(calmo ? 0 : lim((f - 0.06) / 0.88)); aparece(lim(Math.round(u), 0, N - 1)); }
  const c = CAP[CAPITULOS[cap]?.[0]];
  if (c === CAP.inicio && !inicio3d) return;
  if (palco && !semGL && c?.quadro && (P || c === CAP.ilha) && (c !== CAP.ilha || c.m)) {
    if (c !== CAP.ilha && !P.G.parent) c.entra(); c.quadro(dt, ag);
    if (balao.classList.contains('on')) { if (ag > falaAte || !P) balao.classList.remove('on'); else { P.cabeca(v3); v3.y += 0.3; const [x, y] = palco.tela(v3), w = balao.offsetWidth; balao.style.transform = `translate(${lim(x + 34, 10, innerWidth - w - 10)}px,${lim(y - 40, 74, innerHeight - 130)}px)`; } }
  }
}

// ---- mao na cena: arrastar gira, toque cutuca
const mundo = $('#mundo');
mundo.addEventListener('pointerdown', (e) => { if (CAPITULOS[cap][0] === 'talo' && (barra.fase === 'ida' || barra.fase === 'volta')) { CAP.talo.toca(); return; } giro.puxa = { x: e.clientX, x0: e.clientX, t: performance.now() }; mundo.setPointerCapture(e.pointerId); });
mundo.addEventListener('pointermove', (e) => { const p = giro.puxa; if (!p) return; const d = (e.clientX - p.x) * 0.011; p.x = e.clientX; giro.a += d; giro.vel = d * 40; giro.parado = 0; });
mundo.addEventListener('pointerup', (e) => { const p = giro.puxa; giro.puxa = null; if (p && Math.abs(e.clientX - p.x0) < 7 && performance.now() - p.t < 450) { const c = CAP[CAPITULOS[cap][0]]; c.clique?.(); if (c === CAP.talo) c.toca(); } });
mundo.addEventListener('pointercancel', () => (giro.puxa = null));

// ---- controles de cada parte
$('.troca').onclick = (e) => { const b = e.target.closest('button'); if (b) { toca('ui-equipa', 0.5); escolhe(quem + +b.dataset.troca); } };
$('#eleB').onclick = (e) => { const i = $$('#eleB button').indexOf(e.target.closest('button')); if (i >= 0 && i !== quem) { toca('ui-equipa', 0.5); escolhe(i); } };
$('#eleL').onclick = (e) => { const b = e.target.closest('button'); if (b && b.dataset.look !== look) veste(b.dataset.look); };
$('#eleG').onclick = (e) => { const b = e.target.closest('button'); if (!b || !P) return; P.toca(b.dataset.clipe, { uma: true, fade: 0.3 }); giro.parado = 9; if (b.dataset.clipe === 'Show') fala(P.F.dePrimeira); toca('ui-clique', 0.6); };
// conta ao apertar; o clique fica so para quem usa teclado ou leitor de tela
botao.onpointerdown = (e) => { if (e.button === 0) CAP.talo.toca(); };
botao.onclick = (e) => { if (e.detail === 0) CAP.talo.toca(); };
$('#lanca').onclick = () => CAP.magicas.toca();
$('#limpa').onclick = () => { tiro.magia = tiro.magia ? null : MAGICAS[tiro.i].id; toca('ui-magia', 0.4); CAP.magicas.mexe(); };
$('#magB').onclick = (e) => { const i = $$('#magB button').indexOf(e.target.closest('button')); if (i >= 0) CAP.magicas.poe(i); };
for (const [q, d] of [['#tacoA', -1], ['#tacoB', 1]]) $(q).onclick = () => { const L = ORDEM.filter((t) => t !== 'pt'); tiro.taco = L[(L.indexOf(tiro.taco) + d + L.length) % L.length]; toca('ui-equipa', 0.5); CAP.magicas.mexe(); };
$('#burB').onclick = (e) => { const i = $$('#burB button').indexOf(e.target.closest('button')); if (i >= 0 && i !== buraco) CAP.ilha.poe(i); };
let tela = 0; function poeTela(i, clique) { tela = i; const t = TELAS[i], im = $('#tela'); liga($$('#telB button'), i); $('#telT').textContent = t.txt; im.src = arq(`telas/${t.id}.webp`); im.alt = t.alt; if (clique) { im.classList.remove('troca-tela'); void im.offsetWidth; im.classList.add('troca-tela'); toca('ui-clique', 0.6); } }
$('#telB').onclick = (e) => { const i = $$('#telB button').indexOf(e.target.closest('button')); if (i >= 0) poeTela(i, true); };
function pintaBuraco() { const b = BURACOS[buraco]; liga($$('#burB button'), buraco); $('#rotas').innerHTML = `<p>${b.txt}</p>` + b.rotas.map((r) => `<span style="--c:${r.cor}">${r.nome}</span>`).join(''); }
// ponto de contato na bola
const face = $('#face'), g = face.getContext('2d');
function pintaTiro() {
  const m = MAGICAS[tiro.i], t = TACOS[tiro.taco]; liga($$('#magB button'), tiro.magia ? tiro.i : -1); $('#magT').textContent = tiro.magia ? m.txt : 'Sem mágica, é você, o taco e o ponto de contato. O mesmo cálculo decide a tacada no servidor do jogo.'; $('#limpa').setAttribute('aria-pressed', !tiro.magia); $('#tacoC').textContent = t.cod; $('#tacoN').textContent = t.jeito;
  const k = 180, r = 160; g.clearRect(0, 0, 360, 360); g.save(); g.beginPath(); g.arc(k, k, r, 0, 7); g.fillStyle = '#fff'; g.fill(); g.clip(); g.fillStyle = '#cfc8e8'; for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const a = (i + (j & 1) * 0.5) * 34, b = j * 29, q = Math.hypot(a, b) / r; if (q < 1) { g.beginPath(); g.ellipse(k + a, k + b, 10 * (1 - q * 0.4), 9 * (1 - q * 0.4), 0, 0, 7); g.fill(); } } g.fillStyle = '#ff3b2f'; g.fillRect(k - 24, 0, 48, 360); g.fillStyle = '#17121f1f'; g.beginPath(); g.arc(k - 46, k - 52, r * 1.22, 0, 7); g.rect(360, 0, -360, 360); g.fill('evenodd'); g.restore(); g.strokeStyle = '#17121f'; g.lineWidth = 13; g.beginPath(); g.arc(k, k, r, 0, 7); g.stroke();
  const a = k + tiro.cx * r * 0.8, b = k - tiro.cy * r * 0.8; g.fillStyle = '#ffd83d'; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 20; i++) { const q = (i / 20) * 6.283, l = i & 1 ? 19 : 37; g.lineTo(a + Math.cos(q) * l, b + Math.sin(q) * l); } g.closePath(); g.stroke(); g.fill();
  face.setAttribute('aria-label', 'Ponto de contato: ' + ([tiro.cy > 0.25 ? 'em cima' : tiro.cy < -0.25 ? 'embaixo' : '', tiro.cx > 0.25 ? 'à direita' : tiro.cx < -0.25 ? 'à esquerda' : ''].filter(Boolean).join(' e ') || 'no centro') + '. Use as setas.');
}
function toque(x, y) { const h = Math.hypot(x, y), k = h > 1 ? 1 / h : 1; tiro.cx = Math.round(x * k * 20) / 20; tiro.cy = Math.round(y * k * 20) / 20; CAP.magicas.mexe(); }
face.onpointerdown = face.onpointermove = (e) => { if (e.type === 'pointerdown') face.setPointerCapture(e.pointerId); else if (!(e.buttons & 1)) return; const r = face.getBoundingClientRect(); toque(((e.clientX - r.left) / r.width - 0.5) * 2.8, -((e.clientY - r.top) / r.height - 0.5) * 2.8); };
face.onkeydown = (e) => { const d = { ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key]; if (d) { e.preventDefault(); toque(tiro.cx + d[0], tiro.cy + d[1]); } };

// ---- som
function pintaSom() { const b = $('#som'); b.setAttribute('aria-pressed', som.ligado); b.lastElementChild.textContent = som.ligado ? som.nome : 'Som desligado'; b.setAttribute('aria-label', som.ligado ? 'Desligar o som. Tocando ' + som.nome : 'Ligar a trilha do jogo'); }
$('#som').onclick = async () => { const ir = !som.ligado; try { await som.liga(ir); } catch { avisa('Este navegador não liberou o som.'); } pintaSom(); if (ir) toca('ui-clique'); };
document.addEventListener('visibilitychange', () => som.pausa(document.hidden));

// ---- versao, novidade e servidor: tudo lido do que o launcher le
let servidor = null, perguntou = false;
const jotas = (n) => fetch(arq('baixar/' + n), { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : Promise.reject()));
jotas('versao.json').then((v) => { servidor = v.servidor; $('#versao').textContent = `Windows 10 e 11, 64 bits. Versão ${v.versao}, ${Math.round(v.tamanho / 1048576)} MB`; if (cap === N - 1) estado(); }).catch(() => {});
jotas('novidades.json').then(({ destaque: d }) => { if (!d?.titulo) return; const s = $('#novidade span'); s.children[1].textContent = d.titulo; s.children[2].textContent = d.texto; }).catch(() => {});
function estado() { if (perguntou || !servidor) return; perguntou = true; try { const w = new WebSocket(servidor), t = setTimeout(() => w.close(), 9000); w.onopen = () => w.send(JSON.stringify({ op: 'aberto', id: 'site', d: {} })); w.onmessage = (e) => { let j; try { j = JSON.parse(e.data); } catch { return; } if (j.re !== 'site') return; clearTimeout(t); w.close(); if (!j.ok) return; const s = $('#servidor'), n = j.d?.ligadas | 0; s.className = 'on'; s.textContent = 'Servidor no ar' + (n > 1 ? `, ${n} jogando` : n ? ', 1 pessoa jogando' : ''); }; } catch { /* fica a frase padrao */ } }

// ---- desafio
$('#desafia').onclick = async () => { const url = new URL('#talo', location.href).href; if (navigator.share) { try { await navigator.share({ title: 'Golfyn', text: 'Quantos NO TALO! seguidos você acerta?', url }); return; } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(url); avisa('Link copiado. Agora é mandar para alguém.'); } catch { const i = $('#convite input'); i.value = url; $('#convite').showModal(); i.select(); } };

// ---- rotas em 3D na Ilha
let fitas3d = null;
async function sobe() {
  const teste = document.createElement('canvas').getContext('webgl2'); if (!teste || !('DecompressionStream' in window)) throw Error('sem WebGL 2'); teste.getExtension('WEBGL_lose_context')?.loseContext();
  await Promise.all([document.fonts.load('40px Arr'), document.fonts.load('700 16px DM')]);
  const [{ T, V, criaPalco, criaAtleta }, { criaTalo }, { criaJogada }, { criaPutz }, { criaPet }] = await Promise.all([import('./palco.js'), import('./talo.js'), import('./jogada.js'), import('./putz.js'), import('./pet.js')]);
  v3 = new T.Vector3(); alvoV = new T.Vector3(); criaAtleta3d = criaAtleta; criaPet3d = criaPet; const pal = criaPalco($('#mundo')); pal.mede(); talo = criaTalo(pal, tinta); jogada = criaJogada(pal, tinta, toca, talo.pele); putz = criaPutz(); CAP.elenco.S = new T.Scene();
  fitas3d = (m, L) => { const G = new T.Group(), ms = []; for (const r of L) { const R = simular(m.c, [0, 0], lancar(r.taco, r.forca, r.cx, r.cy, 0, r.rumo, 'tee', 'talo', r.magia)), n = Math.max(1, (R.tr.length / 130) | 0), pts = R.tr.filter((_, i) => i % n === 0).map((p) => V(p[0], p[1] + 0.9, p[2])), c = new T.CatmullRomCurve3(pts, false, 'centripetal'); for (const [w, cor, lado] of [[1.25, '#17121f', T.BackSide], [0.78, r.cor, T.FrontSide]]) { const t = new T.Mesh(new T.TubeGeometry(c, 220, w, 7), new T.MeshBasicMaterial({ color: cor, side: lado, fog: false })); t.userData.n = t.geometry.index.count; G.add(t); ms.push(t); } } G.userData.anda = (t) => ms.forEach((o, i) => o.geometry.setDrawRange(0, ((o.userData.n * sua(0.5, 2.6, t - (i >> 1) * 0.5)) / 42 | 0) * 42)); return G; };
  // A pessoa pode escolher outro retrato enquanto o primeiro modelo carrega.
  let A;
  do {
    const f = ELENCO[quem];
    A = await (time[f.id] ||= criaAtleta(f));
  } while (A.F.id !== ELENCO[quem].id);
  palco = pal; P = A; corpo.classList.remove('carregando'); corpo.classList.add('pronto'); CAP[CAPITULOS[cap][0]].entra?.();
  // adianta o que vem a seguir, com a pessoa ainda na capa
  setTimeout(() => { if (cap === 0) palco.mundo(3); }, 2500);
}
function mede() { tinta.mede(); palco?.mede(); }
addEventListener('resize', mede);

const SITE = (window.SITE = { para: false, CAP, tinta, barra, navega, escolhe, tiro, get cap() { return cap; }, get P() { return P; }, get palco() { return palco; }, get talo() { return talo; }, get jogada() { return jogada; } });
// enderecos antigos continuam valendo: a demo virou a parte No talo
const ANTES = { '#demo': '#talo', '#capa': '#inicio', '#toque': '#magicas', '#campos': '#ilha', '#putz': '#inicio', '#treino': '#clube', '#jogar': '#baixar' }, daBarra = () => CAPITULOS.findIndex(([id]) => '#' + id === (ANTES[location.hash] || location.hash));
history.scrollRestoration = 'manual'; pintaQuem(); pintaBuraco(); pintaTiro(); poeTela(0); pintaSom(); mede();
{ const i = daBarra(); origem = Math.max(0, i); u = origem; vai(origem, false); aparece(origem); }
addEventListener('hashchange', () => { const i = daBarra(); if (i >= 0 && i !== cap) navega(i); });
requestAnimationFrame(quadro);
sobe().catch((e) => { console.warn('Golfyn 3D', e); semGL = true; corpo.classList.remove('carregando'); corpo.classList.add('sem3d'); });
