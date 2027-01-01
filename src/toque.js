// O laboratorio usa a fisica do jogo, sem copia nem atalho.
import { lancar, simular, monta, ret, TACOS, ORDEM } from './motor/core.js';
const K = { i: '#17121f', r: '#ff3b2f', b: '#2f5bff', m: '#cfc8e8', p: '#ff86be' },
  plano = (piso) =>
    monta({
      fundo: -9,
      pino: [9e3, 9e3],
      relevo: [],
      zonas: [{ piso, pol: ret(0, 250, 600, 700) }],
      obst: [],
    });
const campo = plano('fairway'),
  green = plano('green');
export function criaToque(calmo) {
  const $ = (q) => document.querySelector(q),
    F = $('#face'),
    g = F.getContext('2d'),
    A = $('#lado'),
    B = $('#cima');
  let x = 0,
    y = -0.7,
    vis = false,
    neutro,
    anim = 1,
    tr,
    taco = 'f5',
    mx,
    my,
    curvaMax;
  const sim = (a, b) =>
    simular(
      taco === 'pt' ? green : campo,
      [0, 0],
      lancar(taco, 1, a, b, 0, 0, taco === 'pt' ? 'green' : 'tee', 'talo'),
    );
  const botoes = ORDEM.map((id) => {
    const btn = document.createElement('button');
    btn.textContent = TACOS[id].cod;
    btn.title = TACOS[id].nome;
    btn.setAttribute('aria-label', btn.title);
    btn.onclick = () => escolhe(id);
    $('#tacos').append(btn);
    return btn;
  });
  function escolhe(id) {
    taco = id;
    const putter = id === 'pt';
    botoes.forEach((bt, i) => bt.setAttribute('aria-pressed', id === ORDEM[i]));
    $('#dica').innerHTML = '<strong>' + TACOS[id].nome + '</strong> · ' + TACOS[id].jeito;
    $('#instrucao').textContent = putter
      ? 'No green, o putter rola sem efeito lateral.'
      : 'Mexa no ponto vermelho. A linha tracejada mostra o toque no centro.';
    F.tabIndex = putter ? -1 : 0;
    F.setAttribute('aria-disabled', putter);
    neutro = sim(0, 0).tr;
    calc();
  }
  const nome = () =>
    taco === 'pt'
      ? 'no centro'
      : [
          y > 0.25 ? 'em cima' : y < -0.25 ? 'embaixo' : '',
          x > 0.25 ? 'à direita' : x < -0.25 ? 'à esquerda' : '',
        ]
          .filter(Boolean)
          .join(' e ') || 'no centro';
  function face() {
    const k = 180,
      r = 158;
    g.clearRect(0, 0, 360, 360);
    g.fillStyle = '#fff';
    g.strokeStyle = K.i;
    g.lineWidth = 14;
    g.beginPath();
    g.arc(k, k, r, 0, 7);
    g.fill();
    g.stroke();
    g.fillStyle = K.m;
    for (let j = -6; j <= 6; j++)
      for (let i = -6; i <= 6; i++) {
        const a = (i + (j & 1) * 0.5) * 32,
          b = j * 28,
          q = Math.hypot(a, b) / r;
        if (q < 0.9) {
          g.beginPath();
          g.ellipse(k + a, k + b, 9.5 * (1 - q * 0.4), 8 * (1 - q * 0.4), 0, 0, 7);
          g.fill();
        }
      }
    const a = k + (taco === 'pt' ? 0 : x) * r * 0.86,
      b = k - (taco === 'pt' ? 0 : y) * r * 0.86;
    g.fillStyle = K.r;
    g.lineWidth = 7;
    g.lineJoin = 'round';
    g.beginPath();
    for (let i = 0; i < 20; i++) {
      const q = (i / 20) * 6.283,
        l = i & 1 ? 17 : 36;
      g.lineTo(a + Math.cos(q) * l, b + Math.sin(q) * l);
    }
    g.closePath();
    g.fill();
    g.stroke();
    F.setAttribute('aria-label', 'Contato ' + nome() + '. Use as setas para ajustar.');
  }
  function curva(cv, fx, fy, mx, my, y0) {
    const d = Math.min(2, devicePixelRatio),
      w = (cv.width = cv.clientWidth * d),
      h = (cv.height = cv.clientHeight * d),
      c = cv.getContext('2d');
    if (!w) return;
    const X = (v) => 12 * d + (v / mx) * (w - 24 * d),
      Y = (v) => y0 * h - (v / my) * (h * 0.72);
    c.fillStyle = K.p;
    if (y0 > 0.7) c.fillRect(0, y0 * h, w, h);
    else {
      c.fillStyle = '#ffe3f0';
      c.fillRect(0, h * 0.2, w, h * 0.6);
    }
    c.lineJoin = 'round';
    const l = (T, cor, lw, n, tr) => {
      c.setLineDash(tr || []);
      c.strokeStyle = cor;
      c.lineWidth = lw * d;
      c.beginPath();
      for (let i = 0; i < n; i++) c.lineTo(X(fx(T[i])), Y(fy(T[i])));
      c.stroke();
      c.setLineDash([]);
    };
    l(neutro, '#a99bd0', 2.5, neutro.length, [6 * d, 6 * d]);
    const n = Math.max(2, Math.round(tr.length * anim));
    l(tr, K.i, 8, n);
    l(tr, K.r, 4, n);
    const p = tr[n - 1];
    c.fillStyle = '#fff';
    c.strokeStyle = K.i;
    c.lineWidth = 3 * d;
    c.beginPath();
    c.arc(X(fx(p)), Y(fy(p)), 6 * d, 0, 7);
    c.fill();
    c.stroke();
  }
  function calc() {
    const r = sim(x, y);
    tr = r.tr;
    mx = Math.max(1, ...tr.map((p) => p[2]), ...neutro.map((p) => p[2])) * 1.04;
    my = Math.max(42, r.alt * 1.15);
    curvaMax = Math.max(86, Math.abs(r.final[0]) * 1.9);
    const f = (v, s = 0) => v.toLocaleString('pt-BR', { maximumFractionDigits: s }),
      cu = r.final[0];
    $('#num').innerHTML = [
      ['Altura', f(r.alt) + ' m'],
      ['Alcance', f(r.final[1]) + ' m'],
      ['Curva', Math.abs(cu) < 1 ? 'reta' : f(Math.abs(cu)) + ' m'],
    ]
      .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`)
      .join('');
    face();
    anim = 0.02;
  }
  const desenha = () => {
    curva(
      A,
      (p) => p[2],
      (p) => Math.max(0, p[1]),
      mx,
      my,
      0.86,
    );
    curva(
      B,
      (p) => p[2],
      (p) => -p[0],
      mx,
      curvaMax,
      0.5,
    );
  };
  const poe = (a, b) => {
      if (taco === 'pt') return;
      const d = Math.hypot(a, b);
      if (d > 1) {
        a /= d;
        b /= d;
      }
      x = a;
      y = b;
      calc();
    },
    de = (e) => {
      const r = F.getBoundingClientRect();
      poe(((e.clientX - r.left) / r.width - 0.5) * 2.3, -((e.clientY - r.top) / r.height - 0.5) * 2.3);
    };
  F.onpointerdown = (e) => {
    F.setPointerCapture(e.pointerId);
    de(e);
    e.stopPropagation();
  };
  F.onpointermove = (e) => {
    if (e.buttons) de(e);
  };
  F.onkeydown = (e) => {
    const k = { ArrowUp: [0, 0.15], ArrowDown: [0, -0.15], ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0] }[
      e.key
    ];
    if (k) {
      e.preventDefault();
      e.stopPropagation();
      poe(x + k[0], y + k[1]);
    }
  };
  escolhe(taco);
  return {
    passo(dt, on) {
      if (on && !vis) anim = 0.02;
      vis = on;
      if (!on) return;
      if (anim < 1) {
        anim = calmo ? 1 : Math.min(1, anim + dt / 0.9);
        desenha();
      }
    },
    mede() {
      anim = 0.99;
    },
  };
}
