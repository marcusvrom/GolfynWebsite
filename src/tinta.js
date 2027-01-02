// Tudo que e desenhado a pincel por cima do 3D: rastro, estalos, riscos, moedas e letreiros. Mesmas formas do Tinta.cs.
import { lim } from './lugar.js';
export const COR = { tinta: '#17121f', luz: '#ffd83d', hype: '#ff3b2f', rosa: '#ff86be', agua: '#3cc8f0', azul: '#2f5bff', lilas: '#b06bff', roxo: '#4b2a9b', branco: '#ffffff' };
const ac = (n) => { const x = Math.sin(n * 91.7) * 4375.5; return x - Math.floor(x); };
export function criaTinta(cv) {
  const g = cv.getContext('2d'); let W = 1, H = 1, d = 1, sujo = false; const moedas = [], papeis = [];
  const T = {
    g, moedas,
    mede() { W = innerWidth; H = innerHeight; d = Math.min(1.5, devicePixelRatio); cv.width = W * d; cv.height = H * d; },
    comeca() { if (!sujo) { g.setTransform(d, 0, 0, d, 0, 0); return; } g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H); sujo = false; },
    poli(P, c, a = 1) { sujo = true; g.globalAlpha = a; g.fillStyle = c; g.beginPath(); for (const p of P) g.lineTo(p[0], p[1]); g.closePath(); g.fill(); g.globalAlpha = 1; },
    estrela(x, y, r, c, n, s = 0, a = 1) { const P = []; for (let i = 0; i < n * 2; i++) { const q = (i / (n * 2)) * 6.283 + s * 1.9, k = i & 1 ? 0.5 : 0.78 + 0.22 * ac(i + s * 13); P.push([x + Math.cos(q) * r * k, y + Math.sin(q) * r * k]); } T.poli(P, c, a); },
    riscos(x, y, n, dentro, larg, cores, s = 0) { const R = Math.hypot(W, H); for (let i = 0; i < n; i++) { const q = ((i + ac(i + s) * 0.8) / n) * 6.283, r0 = H * (dentro + 0.5 * ac(i * 3 + s)) , w = H * 0.012 * larg * (0.4 + ac(i * 7 + s)), c = Math.cos(q), t = Math.sin(q); T.poli([[x + c * r0, y + t * r0], [x + c * R - t * w, y + t * R + c * w], [x + c * R + t * w, y + t * R - c * w]], cores[i % cores.length]); } },
    raio(x, y, q, l, c, w) { sujo = true; let a = x, b = y; g.beginPath(); g.moveTo(a, b); for (let i = 1; i < 6; i++) { const k = (l / 6) * i, o = (Math.random() - 0.5) * l * 0.22; a = x + Math.cos(q) * k - Math.sin(q) * o; b = y + Math.sin(q) * k + Math.cos(q) * o; g.lineTo(a, b); } g.lineJoin = 'miter'; g.strokeStyle = COR.tinta; g.lineWidth = w * 2.4; g.stroke(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); },
    anel(x, y, r, w, c, a) { sujo = true; g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, 7); g.stroke(); g.globalAlpha = 1; },
    /** Letreiro do jogo: cor, filete branco e um bloco de tinta que escorre para baixo. */
    letra(s, x, y, tam, ang, cor, k, treme = 0) {
      if (k <= 0) return; sujo = true; const e = k < 1 ? 1.9 - 0.9 * lim(k) : 1;
      g.save(); g.translate(x + (Math.random() - 0.5) * treme, y + (Math.random() - 0.5) * treme); g.rotate(ang); g.scale(e, e); g.globalAlpha = lim(k * 2);
      g.font = `${tam}px Arr`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'miter'; g.miterLimit = 3;
      g.strokeStyle = g.fillStyle = COR.tinta; g.lineWidth = tam * 0.2; for (let i = 5; i >= 0; i--) g.strokeText(s, tam * 0.012 * i, tam * 0.022 * i);
      g.strokeStyle = '#fff'; g.lineWidth = tam * 0.085; g.strokeText(s, 0, 0); g.fillStyle = cor; g.fillText(s, 0, 0); g.restore();
    },
    /** Rastro: fita que afina para tras, com borda de tinta e um estalo na bola. */
    rastro(P, cor, m) {
      if (P.length < 3) return; const fita = (f, c) => { const E = [], D = []; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], h = Math.hypot(x, y) || 1, w = f(i / (P.length - 1)); E.push([p[0] - (y / h) * w, p[1] + (x / h) * w]); D.unshift([p[0] + (y / h) * w, p[1] - (x / h) * w]); }); T.poli([...E, ...D], c); };
      fita((t) => m * t ** 1.3 + 3.5 * t, COR.tinta); fita((t) => m * t ** 1.3, cor); fita((t) => m * 0.38 * t ** 1.6, '#fff');
    },
    tracejado(P, cor = '#fff') { if (P.length < 2) return; sujo = true; g.lineCap = 'round'; for (const [w, c] of [[6, COR.tinta], [3, cor]]) { g.setLineDash([11, 11]); g.lineWidth = w; g.strokeStyle = c; g.beginPath(); for (const p of P) g.lineTo(p[0], p[1]); g.stroke(); } g.setLineDash([]); },
    chuva(x, y, n, forca = 1) { for (let i = 0; i < n; i++) { const o = { x, y, vx: (Math.random() - 0.5) * 760 * forca, vy: (-460 - Math.random() * 620) * forca, w: 6 + Math.random() * 9, t: -i * 0.014, c: [COR.luz, COR.hype, COR.agua, '#fff', COR.rosa][i % 5], q: Math.random() * 6 }; (i % 3 ? papeis : moedas).push(o); } },
    festa(dt) {
      for (const L of [moedas, papeis]) for (let i = L.length; i--;) {
        const f = L[i]; f.t += dt; if (f.t > 2.6 || f.y > H + 60) { L.splice(i, 1); continue; } if (f.t < 0) continue; f.vy += 1400 * dt; f.x += f.vx * dt; f.y += f.vy * dt; const s = Math.abs(Math.cos(f.t * f.w)); sujo = true;
        if (L === moedas) for (const [r, c] of [[17, COR.tinta], [13, '#ffc928'], [7.5, '#fff0a3']]) { g.fillStyle = c; g.beginPath(); g.ellipse(f.x, f.y, Math.max(2, r * s) + (r > 14 ? 2 : 0), r, 0, 0, 7); g.fill(); }
        else { g.save(); g.translate(f.x, f.y); g.rotate(f.q + f.t * 3); g.fillStyle = f.c; g.fillRect(-7, -4 * s - 1, 14, 8 * s + 2); g.restore(); }
      }
    },
    get vivo() { return moedas.length + papeis.length > 0; },
  };
  return T;
}
