import { CONFIG } from './config.js';
import { BATE, CAPITULOS, MAGICAS, ELENCO, CAMPOS, PUTZ } from './dados.js';
import { criaToque } from './toque.js';
const $ = (q) => document.querySelector(q),
  $$ = (q) => [...document.querySelectorAll(q)],
  arq = (p) => new URL(import.meta.env.BASE_URL + p, document.baseURI).href,
  lim = (x, a, b) => Math.max(a, Math.min(b, x)),
  calmo = matchMedia('(prefers-reduced-motion: reduce)').matches,
  N = CAPITULOS.length,
  TINTA = '#17121f';
// ---- conteudo
$('#magB').innerHTML = MAGICAS.map(
  (m, i) => `<button data-i="${i}" style="--c:${m.cor}" aria-pressed="false">${m.nome}</button>`,
).join('');
$('#eleB').innerHTML = ELENCO.map(
  (p, i) =>
    `<button data-i="${i}" aria-pressed="false" aria-label="${p.nome}"><img src="${arq('img/' + p.id + '.webp')}" alt="" loading="lazy"></button>`,
).join('');
$('#camB').innerHTML = CAMPOS.map(
  (c) =>
    `<article><img src="${arq('img/' + c.id + '.webp')}" alt="Arte de ${c.nome}" loading="lazy"><small>${c.est}</small><h3>${c.nome}</h3><p>${c.txt}</p></article>`,
).join('');
const link = (q, u) => {
  const e = $(q);
  if (u) {
    e.href = u;
    e.hidden = false;
  } else e.hidden = true;
};
link('#lSteam', CONFIG.steam);
link('#lDisc', CONFIG.discord);
link('#lDobra', CONFIG.dobra);
const mostra = $('#mostra');
const descricoes = [
  mostra.alt,
  'Vexa com três combinações de roupas',
  'Seis tacos com a skin quadriculada Pista Veloz',
];
const abas = $$('#clube button');
abas.forEach(
  (b, i) =>
    (b.onclick = () => {
      abas.forEach((x) => x.setAttribute('aria-pressed', x === b));
      $$('#planos p').forEach((p, j) => (p.hidden = i !== j));
      mostra.src = arq('img/' + b.dataset.arte + '.webp');
      mostra.alt = descricoes[i];
      toca('clique');
    }),
);
let magia = 0;
function video(v, n) {
  v.dataset.nome = n;
  if (!v.dataset.on) return;
  if (v.dataset.fonte !== n) {
    v.dataset.fonte = n;
    v.poster = arq('video/' + n + '.jpg');
    v.src = arq('video/' + n + '.mp4');
  }
  if (!calmo) v.play().catch(() => {});
  v.setAttribute(
    'aria-label',
    n === 'talo'
      ? 'Impacto perfeito'
      : n === 'primeira'
        ? 'Vexa comemora o acerto de primeira'
        : 'Tacada ' + MAGICAS[magia].nome,
  );
}
for (const v of $$('video')) {
  const b = document.createElement('button');
  b.className = 'controle';
  const atualiza = () => {
    b.setAttribute('aria-label', v.paused ? 'Reproduzir vídeo' : 'Pausar vídeo');
    b.textContent = v.paused ? '▶' : 'Ⅱ';
  };
  v.onplay = v.onpause = atualiza;
  b.onclick = () =>
    v.paused ? v.play().catch(() => avisa('Não foi possível reproduzir este vídeo.')) : v.pause();
  atualiza();
  v.after(b);
}
function poeMagia(i) {
  magia = i;
  const m = MAGICAS[i];
  $('#magT').innerHTML = '<strong>' + m.nome + '. </strong>' + m.txt;
  $$('#magB button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  video($('#magV'), m.id);
  toca('magia');
}
function poeElenco(i) {
  const p = ELENCO[i];
  $('#eleT').style.setProperty('--c', p.cor);
  $('#eleT').innerHTML = `<b>${p.nome}</b>${p.quem}<span><strong>${p.poder}.</strong> ${p.faz}</span>`;
  $$('#eleB button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  toca('clique');
}
$('#magB').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) poeMagia(+b.dataset.i);
};
$('#eleB').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) poeElenco(+b.dataset.i);
};
$('#taloB').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  $$('#taloB button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  video($('#taloV'), b.dataset.v);
  toca('clique');
};
let iP = 0;
$('#putzB').onclick = () => {
  iP = (iP + 1) % PUTZ.length;
  const [im, t] = PUTZ[iP],
    b = $('#putzB');
  b.firstElementChild.src = arq('img/' + im + '.webp');
  $('#putzF').textContent = t;
  b.classList.remove('soco');
  void b.offsetWidth;
  b.classList.add('soco');
  toca('putz');
};
// ---- som, desligado ate a pessoa pedir
let ac = null,
  ligado = false;
$('#som').onclick = () => {
  ligado = !ligado;
  $('#som span').textContent = ligado ? 'Som on' : 'Som off';
  $('#som').setAttribute('aria-pressed', ligado);
  if (ligado) {
    ac = ac || new AudioContext();
    ac.resume();
    toca('clique');
  }
};
function toca(n, f = 1) {
  if (!ligado || !ac) return;
  const t = ac.currentTime + 0.005,
    o = (F, G, d, k, tp = 'triangle', a = 0) => {
      const x = ac.createOscillator(),
        v = ac.createGain();
      x.type = tp;
      x.frequency.setValueAtTime(F, t + a);
      x.frequency.exponentialRampToValueAtTime(G, t + a + d);
      v.gain.setValueAtTime(k, t + a);
      v.gain.exponentialRampToValueAtTime(0.001, t + a + d);
      x.connect(v).connect(ac.destination);
      x.start(t + a);
      x.stop(t + a + d);
    },
    r = (d, F, k, tp = 'bandpass') => {
      const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate),
        x = b.getChannelData(0);
      for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 2;
      const s = ac.createBufferSource(),
        h = ac.createBiquadFilter(),
        v = ac.createGain();
      s.buffer = b;
      h.type = tp;
      h.frequency.value = F;
      v.gain.value = k;
      s.connect(h).connect(v).connect(ac.destination);
      s.start(t);
    };
  if (n === 'bate') {
    o(88, 38, 0.26, 0.7, 'sine');
    r(0.05, 2700, 0.6);
    o(320, 85, 0.15, 0.4);
    [784, 1175, 1568].forEach((h, i) => o(h, h, 0.4, 0.09, 'triangle', 0.05 + i * 0.05));
    r(0.8, 650, 0.12);
  } else if (n === 'quica') {
    o(190, 65, 0.12, 0.3);
    r(0.05, 900, 0.25);
    o(520, 780, 0.09, 0.06, 'square', 0.03);
  } else if (n === 'copo') {
    o(420, 140, 0.12, 0.4);
    o(300, 110, 0.12, 0.3, 'triangle', 0.1);
    [523, 659, 784, 1047, 1319].forEach((h, i) => o(h, h, 0.45, 0.12, 'triangle', 0.25 + i * 0.07));
  } else if (n === 'magia') [440, 660, 880].forEach((h, i) => o(h, h * 1.02, 0.12, 0.08, 'square', i * 0.04));
  else if (n === 'putz')
    [620, 480, 560, 380].forEach((h, i) => o(h, h * 0.9, 0.08, 0.09, 'square', i * 0.08));
  else o(520, 760, 0.06, 0.12);
}
// ---- rolagem nativa: a posicao vertical vira posicao na tira
const tira = $('#tira'),
  sec = CAPITULOS.map(([id]) => document.getElementById(id));
let centros = [],
  W = 1,
  H = 1,
  alvoX = 0,
  u = 0,
  cap = -1,
  cena = null,
  toque = criaToque(calmo);
const mapa = $('#mapa'),
  regua = $('#regua');
const marcadores = CAPITULOS.map(([id, n], i) => {
  const li = document.createElement('li');
  const a = document.createElement('a');
  a.href = '#' + id;
  a.textContent = n;
  li.append(a);
  $('#capitulos').append(li);
  const ponto = document.createElement('div');
  $('#altura').append(ponto);
  return ponto;
});
function menu(aberto) {
  mapa.setAttribute('aria-expanded', aberto);
  regua.classList.toggle('aberto', aberto);
}
mapa.onclick = () => menu(!regua.classList.contains('aberto'));
regua.onfocusout = (e) => {
  if (!regua.contains(e.relatedTarget)) menu(false);
};
function mede() {
  const k = lim(Math.round(u), 0, N - 1);
  W = innerWidth;
  H = innerHeight;
  centros = marcadores.map((s) => s.offsetTop);
  ultimo = -1;
  if (cap >= 0) {
    origem = k;
    scrollTo(0, centros[k]);
    alvoX = centros[k];
  }
  cena?.mede();
  toque.mede();
  const c = $('#rastro'),
    d = Math.min(1.5, devicePixelRatio);
  c.width = W * d;
  c.height = H * d;
}
// Interpola entre as posições reais, inclusive em telas com pixels fracionários.
function paraU(v) {
  const i = centros.findIndex((y) => y > v);
  if (i < 0) return N - 1;
  if (i === 0) return 0;
  return i - 1 + (v - centros[i - 1]) / (centros[i] - centros[i - 1]);
}
function vai(i, suave = true) {
  scrollTo({ top: centros[i], behavior: suave && !calmo ? 'smooth' : 'auto' });
}
function navega(i, suave = true) {
  menu(false);
  history.replaceState(null, '', '#' + CAPITULOS[i][0]);
  vai(i, suave);
}
function muda(d) {
  navega(lim(Math.round(paraU(scrollY)) + d, 0, N - 1));
}
$('#anterior').onclick = () => muda(-1);
$('#proximo').onclick = () => muda(1);
// Preserva a rolagem nativa. Ao soltar a tela ou parar a roda, assenta no capítulo.
let origem = 0,
  pausa;
function encaixa() {
  if ($('dialog[open]')) return;
  const pos = paraU(scrollY),
    delta = pos - origem;
  const i =
    Math.abs(delta) < 0.5 && Math.abs(scrollY - centros[origem]) > 44
      ? origem + Math.sign(delta)
      : Math.round(pos);
  origem = lim(i, 0, N - 1);
  if (Math.abs(centros[origem] - scrollY) > 0.5) vai(origem);
}
const fimNativo = 'onscrollend' in document;
if (fimNativo) document.addEventListener('scrollend', encaixa);
addEventListener(
  'scroll',
  () => {
    alvoX = scrollY;
    menu(false);
    if (!fimNativo) {
      clearTimeout(pausa);
      pausa = setTimeout(encaixa, 170);
    }
  },
  { passive: true },
);
addEventListener('resize', mede);
document.addEventListener('click', (e) => {
  if (!regua.contains(e.target)) menu(false);
  if (e.target.closest('[data-demo]')) {
    e.preventDefault();
    abreDemo();
    return;
  }
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const i = CAPITULOS.findIndex(([id]) => '#' + id === a.hash);
  if (i >= 0) {
    e.preventDefault();
    navega(i);
  }
});
addEventListener('keydown', (e) => {
  if ($('dialog[open]') || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.key === 'Escape') {
    menu(false);
    mapa.focus({ preventScroll: true });
  }
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (d) {
    e.preventDefault();
    muda(d);
  }
});
// Arrastar com o mouse também muda o capítulo.
let arr = null;
addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest('button,a,#face,dialog,video'))
    arr = e.clientX;
});
addEventListener('pointerup', (e) => {
  if (arr !== null && Math.abs(arr - e.clientX) > 64) muda(Math.sign(arr - e.clientX));
  arr = null;
});
addEventListener('pointercancel', () => (arr = null));
// ---- rastro da bola, desenhado por cima do 3D
const g = $('#rastro').getContext('2d'),
  fichas = [],
  COR = ['#ffffff', '#ffffff', '#3CC8F0', '#FF3B2F', '#FF86BE', '#2F5BFF', '#B06BFF', '#FFD83D', '#FF3B2F'];
function rastro(dt) {
  const d = g.canvas.width / W;
  g.setTransform(d, 0, 0, d, 0, 0);
  g.clearRect(0, 0, W, H);
  if (!cena || calmo) return;
  if (u > BATE + 0.004 && u < N - 1.001) {
    const P = [],
      L = 0.5;
    for (let i = 0; i <= 34; i++) {
      const v = u - L * (1 - i / 34);
      if (v < BATE) continue;
      const p = cena.tela(cena.pos(v));
      if (p[2]) P.push(p);
    }
    if (P.length > 2) {
      const esc = Math.min(1, (u - BATE) * 3),
        faz = (lw, cor) => {
          g.fillStyle = cor;
          const E = [],
            D = [];
          P.forEach((p, i) => {
            const a = P[Math.max(0, i - 1)],
              b = P[Math.min(P.length - 1, i + 1)],
              dx = b[0] - a[0],
              dy = b[1] - a[1],
              h = Math.hypot(dx, dy) || 1,
              w = lw(i / (P.length - 1));
            E.push([p[0] - (dy / h) * w, p[1] + (dx / h) * w]);
            D.unshift([p[0] + (dy / h) * w, p[1] - (dx / h) * w]);
          });
          g.beginPath();
          [...E, ...D].forEach((q) => g.lineTo(q[0], q[1]));
          g.fill();
        },
        m = Math.min(W, H) * 0.012 * esc,
        cor = COR[Math.min(N - 1, Math.round(u))];
      faz((t) => m * t ** 1.4 + 4 * t, TINTA);
      faz((t) => m * t ** 1.4, cor);
      const b = P[P.length - 1],
        q = (performance.now() / 70) | 0,
        R = m * 3.4;
      for (const [k, co] of [
        [1.25, TINTA],
        [1, '#fff'],
        [0.72, cor === '#ffffff' ? '#FFD83D' : cor],
      ]) {
        g.fillStyle = co;
        g.beginPath();
        for (let i = 0; i < 22; i++) {
          const a = (i / 22) * 6.283 + q * 1.9,
            r = (i & 1 ? 0.52 : 0.82 + 0.18 * Math.sin(i * 2.3 + q)) * R * k;
          g.lineTo(b[0] + Math.cos(a) * r, b[1] + Math.sin(a) * r);
        }
        g.fill();
      }
      g.fillStyle = '#fff';
      g.strokeStyle = TINTA;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(b[0], b[1], R * 0.42, 0, 7);
      g.fill();
      g.stroke();
    }
  }
  for (let i = fichas.length; i--;) {
    const f = fichas[i];
    f.t += dt;
    if (f.t > 2.4) {
      fichas.splice(i, 1);
      continue;
    }
    if (f.t < 0) continue;
    f.vy += 1500 * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    const s = Math.abs(Math.cos(f.t * f.w));
    for (const [r, c] of [
      [15, TINTA],
      [11, '#ffc928'],
      [6.5, '#fff0a3'],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(f.x, f.y, Math.max(2, r * s) + (r > 12 ? 2 : 0), r, 0, 0, 7);
      g.fill();
    }
  }
}
function pop(t) {
  const e = document.createElement('div');
  e.className = 'pop';
  e.textContent = t;
  document.body.append(e);
  setTimeout(() => e.remove(), 1000);
}
// ---- cena e navegação
let avisoTimer;
function avisa(texto) {
  const el = $('#aviso');
  el.textContent = texto;
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => (el.textContent = ''), 4200);
}
const botao3d = $('#ver3d');
let pedido3d = false,
  carregando = false,
  semGL = false,
  modelo = false;
function suporta3d() {
  if (semGL) return false;
  if (cena) return true;
  const gl = $('#mundo').getContext('webgl2', {
    antialias: innerWidth > 900,
    powerPreference: 'high-performance',
  });
  semGL = !gl;
  return !!gl;
}
async function preparaCena() {
  if (carregando || cena || botao3d.hidden) return;
  carregando = true;
  try {
    const cv = $('#mundo');
    if (!suporta3d()) {
      throw Error('WebGL 2 indisponível');
    }
    const { criaCena } = await import('./cena.js');
    cena = criaCena(cv, N, calmo);
    await cena.vexa(arq('modelos/vexa.glb'));
    modelo = true;
    ultimo = -1;
  } catch (err) {
    console.warn('Golfyn 3D', err);
    if (pedido3d)
      avisa('Não foi possível abrir a Vexa em 3D. Você pode explorar as ilustrações e os vídeos.');
    pedido3d = false;
    botao3d.hidden = true;
  } finally {
    carregando = false;
    atualiza3d();
  }
}
function atualiza3d() {
  botao3d.setAttribute('aria-pressed', pedido3d);
  botao3d.querySelector('span').textContent = pedido3d
    ? modelo
      ? 'Ver ilustração'
      : 'Carregando…'
    : 'Vexa em 3D';
}
botao3d.onclick = () => {
  pedido3d = !pedido3d;
  atualiza3d();
  if (pedido3d) preparaCena();
};
function aparece(k) {
  cap = k;
  sec.forEach((s, i) => (s.inert = i !== k));
  $$('#regua a').forEach((a, i) =>
    i === k ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'),
  );
  document.body.classList.toggle('nocomeco', k === 0);
  document.body.dataset.cap = CAPITULOS[k][0];
  if (k === 0) bateu = false;
  mapa.textContent = k + 1 + ' / ' + N + '   ' + CAPITULOS[k][1];
  $('#anterior').disabled = k === 0;
  $('#proximo').disabled = k === N - 1;
  for (const [q, i] of [
    ['#magV', 2],
    ['#taloV', 3],
  ]) {
    const v = $(q);
    if (k === i) {
      v.dataset.on = 1;
      video(v, v.dataset.nome || 'talo');
    } else {
      delete v.dataset.on;
      v.pause();
    }
  }
}
let ant = performance.now(),
  bateu = false,
  caiu = false,
  uA = 0,
  visivel = false,
  ultimo = -1;
function quadro(ag) {
  requestAnimationFrame(quadro);
  const dt = lim((ag - ant) / 1000, 0, 0.05);
  ant = ag;
  if (dl.open || $('#convite').open || document.hidden) return;
  u = lim(paraU(alvoX), 0, N - 1);
  if (calmo) u = Math.round(u);
  if (u !== ultimo) {
    tira.style.transform = 'translate3d(' + -u * 100 + 'vw,0,0)';
    if (u > 0 && !calmo && !semGL && !cena) preparaCena();
    if (uA <= BATE && u > BATE && u < 0.6) {
      toca('bate');
      if (!bateu && !calmo) pop('No talo!');
      bateu = true;
    }
    for (let k = 1; k < N - 1; k++) if (uA < k !== u < k && Math.abs(u - uA) < 0.4) toca('quica');
    if (u > N - 1.004 && !caiu) {
      caiu = true;
      toca('copo');
      if (cena && !calmo) {
        const p = cena.tela(cena.pos(N - 1));
        for (let i = 0; i < 34; i++)
          fichas.push({
            x: p[0],
            y: p[1],
            vx: (Math.random() - 0.5) * 620,
            vy: -520 - Math.random() * 520,
            w: 7 + Math.random() * 9,
            t: -i * 0.018,
          });
      }
    }
    if (u < N - 1.3) caiu = false;
    uA = u;
  }
  const k = Math.round(u);
  if (k !== cap) aparece(k);
  const ver = !!cena && (u > 0.08 || (pedido3d && modelo));
  if (ver && (u !== ultimo || !visivel || (!calmo && (u < 0.004 || u > N - 1.03 || fichas.length)))) {
    cena.passo(u, dt, ag);
    rastro(dt);
  }
  if (ver !== visivel) {
    visivel = ver;
    document.body.classList.toggle('com3d', ver);
    if (!ver) g.clearRect(0, 0, g.canvas.width, g.canvas.height);
  }
  ultimo = u;
  toque.passo(dt, k === 1);
}
// ---- Compartilha um desafio solo, sem criar uma sala.
async function desafia() {
  const url = new URL('#demo', location.href).href;
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'Golfyn',
        text: 'Quantas tentativas você leva pra embocar de primeira na Ilha Arcade?',
        url,
      });
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    avisa('Link da demo copiado! Agora é mandar pra turma.');
  } catch {
    const input = $('#convite input');
    input.value = url;
    $('#convite').showModal();
    input.select();
  }
}
$$('[data-share]').forEach((b) => (b.onclick = desafia));
// ---- Demo sob demanda
const dl = $('#demo'),
  fr = dl.querySelector('iframe'),
  falha = $('#falha');
function abreDemo() {
  if (dl.open) return;
  dl.showModal();
  $$('video').forEach((v) => v.pause());
  // O jogo precisa de WebGL 2 mesmo quando o site exibe só a arte.
  if (!suporta3d()) {
    falha.hidden = false;
    $('#falha p').textContent =
      'A demo precisa de WebGL 2. Ative a aceleração gráfica ou assista às tacadas gravadas no protótipo.';
    return;
  }
  fr.src = arq('demo/index.html');
  fr.focus();
}
$('#fecha').onclick = () => dl.close();
$('#alternativa').onclick = () => {
  dl.close();
  navega(2);
};
dl.addEventListener('close', () => {
  fr.removeAttribute('src');
  falha.hidden = true;
  if (location.hash === '#demo') navega(N - 1, false);
  cap = -1;
  alvoX = scrollY;
});
addEventListener('message', (e) => {
  if (e.origin !== location.origin || e.source !== fr.contentWindow || !dl.open) return;
  if (e.data?.golfyn === 'fechar') {
    dl.close();
    navega(1, false);
  }
  if (e.data?.golfyn === 'pronto') fr.focus();
});
// ---- Início
poeMagia(0);
poeElenco(0);
mede();
function destino() {
  const i = CAPITULOS.findIndex(([id]) => '#' + id === location.hash);
  if (i >= 0) vai(i, false);
  if (location.hash === '#demo') abreDemo();
  alvoX = scrollY;
}
destino();
addEventListener('hashchange', destino);
requestAnimationFrame(quadro);
window.SITE = {
  get u() {
    return u;
  },
  vai,
  get cena() {
    return cena;
  },
};
