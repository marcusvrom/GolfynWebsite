// Uma tacada no campo de verdade: prepara o corpo, bate, voa com a fisica do jogo e segue a bola com a camera do Diretor.cs.
import { T } from './atleta3d.js';
import { V } from './motor/mundo.js';
import { lancar, simular, rumoPino, TACOS, MAGIA } from './motor/core.js';
import { mix, lim } from './lugar.js';
const TIPO = { madeira: 'Madeira', ferro: 'Ferro', cunha: 'Cunha' }, BATE = 1.2;
export function criaJogada(palco, tinta, toca, pele) {
  const bola = new T.Group().add(new T.Mesh(new T.SphereGeometry(1, 24, 16), new T.MeshBasicMaterial({ map: pele })), new T.Mesh(new T.SphereGeometry(1.2, 20, 14), new T.MeshBasicMaterial({ color: '#17121f', side: T.BackSide })));
  const sombra = new T.Mesh(new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#17121f', transparent: true, opacity: 0.4, depthWrite: false }));
  let J = null, A = new T.Vector3(), B = new T.Vector3(), fov = 56, corte = true;
  const pA = new T.Vector3(), pB = new T.Vector3(), q = new T.Vector3(), at = [0, 0, 0];
  function onde(R, t) { const L = R.tr; let i = J.i; while (i < L.length - 1 && L[i + 1][3] < t) i++; J.i = i; const a = L[i], b = L[Math.min(L.length - 1, i + 1)], k = b[3] > a[3] ? lim((t - a[3]) / (b[3] - a[3])) : 1; for (let j = 0; j < 3; j++) at[j] = mix(a[j], b[j], k); return at; }
  const X = {
    get fase() { return J?.fase; }, get J() { return J; },
    /** m: campo montado. t: { taco, forca, cx, cy, magia }. Devolve com o personagem na preparacao. */
    arma(m, P, t, fade = 0.3) {
      const c = m.c, rumo = rumoPino(c, [0, 0]) * (t.reto ? 0 : 1) + (t.rumo || 0), tipo = TACOS[t.taco].tipo, y = c.alt(0, 0), novo = !J || J.P !== P || J.m !== m;
      const recuo = (P.recuos ||= {})[tipo] ?? (P.recuos[tipo] = P.recuo(tipo));
      J = { m, c, P, t, tipo, rumo, y, recuo, fase: 'mira', i: 0, R: null, T: 0, previa: simular(c, [0, 0], lancar(t.taco, t.forca, t.cx, t.cy, 0, rumo, 'tee', 'talo', t.magia), { previa: true }) };
      if (P.G.parent !== m.S) m.S.add(P.G);
      m.S.add(bola, sombra); const e = [Math.cos(rumo), -Math.sin(rumo)];
      P.G.position.copy(V(-e[0] * recuo, y, -e[1] * recuo)); P.G.rotation.y = Math.PI / 2 - rumo; P.chao(y); P.rosto(null);
      P.toca('Endereco_' + TIPO[tipo], { fade: novo ? 0 : fade }); if (novo) P.E.teleporta();
      m.M.band.userData.haste.forEach((o) => (o.visible = true)); bola.visible = true; if (novo) corte = true; return J;
    },
    /** er vai de -1 a 1 e vem de julga(); cena: o NO TALO assume o impacto. */
    bate(qualidade, er, cena, aoFim) {
      if (!J || J.fase !== 'mira') return; J.fase = 'golpe'; J.q = qualidade; J.fim = aoFim; J.cena = cena;
      const t = J.t; J.R = simular(J.c, [0, 0], lancar(t.taco, t.forca, t.cx, t.cy, er, J.rumo, 'tee', qualidade, t.magia)); J.ev = 0;
      if (cena) { J.fase = 'cena'; cena(() => X.voa()); } else { J.P.rosto(['bravo', 'foco']); J.P.toca('Tacada_' + TIPO[J.tipo], { uma: true, fade: 0.15, vel: 1.5 }); }
    },
    voa() { if (!J) return; J.fase = 'voo'; J.T = 0; J.i = 0; J.P.rosto(J.q === 'vergonha' ? ['susto', 'grito'] : ['feliz', 'grito']); toca(J.q === 'talo' ? 'tac-talo' : J.tipo === 'madeira' ? 'tac-madeira' : 'tac-ferro', 0.8); if (J.t.magia) toca('mag-lanca', 0.5); if (J.cena) { J.P.E.em('Tacada_' + TIPO[J.tipo], BATE + 0.02, 0); J.P.E.solta(1); corte = true; } },
    larga() { J = null; },
    /** Devolve a leitura do voo para a HUD, ou nulo. */
    passo(dt, ag) {
      if (!J) return null; const { P, c, R, rumo, y, m } = J, s = [Math.sin(rumo), Math.cos(rumo)], e = [s[1], -s[0]]; let p = [0, y + 0.0214, 0], saida = null, k = 9, fv = 56, rola = false;
      if (J.fase === 'golpe' && P.E.tempo >= BATE) X.voa();
      if (J.fase === 'voo' || J.fase === 'fim') {
        if (J.fase === 'voo') { J.T += dt * (J.T > 3.4 ? 1.35 : 1); while (J.ev < R.ev.length && R.ev[J.ev].t <= J.T) X.evento(R.ev[J.ev++]); if (J.T >= R.t) { J.T = R.t; J.fase = 'fim'; J.fim?.(R); if (!J) return null; } }
        p = [...onde(R, J.T)]; const L = R.tr, a = L[J.i], b = L[Math.min(L.length - 1, J.i + 1)], dd = Math.max(1e-3, b[3] - a[3]); saida = { dist: Math.hypot(p[0], p[2]), alt: Math.max(0, p[1] - y), vel: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / dd, fim: J.fase === 'fim' };
        rola = p[1] - c.alt(p[0], p[2]) < 0.06;
      }
      // camera
      if (J.fase === 'mira') { pA.copy(V(-s[0] * 6.4 + e[0] * 0.55, y + 2.9, -s[1] * 6.4 + e[1] * 0.55)); pB.copy(V(s[0] * 15, y + 1.9, s[1] * 15)); k = 8; }
      else if (J.fase === 'golpe') { pA.copy(V(-s[0] * 5.2 + e[0] * 0.55, y + 2.5, -s[1] * 5.2 + e[1] * 0.55)); pB.copy(V(s[0] * 15, y + 1.9, s[1] * 15)); k = 8; fv = 52; }
      else {
        const pin = c.pino, D = Math.hypot(pin[0] - p[0], pin[1] - p[2]);
        if (R.fim === 'vazio' && p[1] < y - 3 && !c.piso(p[0], p[2])) { pA.copy(A); pB.copy(V(...p)); k = 6; }
        else if (D < 17 && J.T > 1) { const u = [pin[0] - s[0] * 9.5 + e[0] * 4, pin[1] - s[1] * 9.5 + e[1] * 4]; pA.copy(V(u[0], Math.max(p[1], c.alt(...u)) * 0.4 + c.alt(...pin) * 0.6 + 3.4, u[1])); pB.copy(V(mix(p[0], pin[0], 0.5), mix(p[1], c.alt(...pin), 0.55) + 0.25, mix(p[2], pin[1], 0.5))); k = 4.5; fv = 50; }
        else { const al = Math.max(0, p[1] - c.alt(p[0], p[2])), h = rola ? 7 : 8.5 + Math.min(9, al * 0.32); pA.copy(V(p[0] - s[0] * h + e[0] * 4.4, p[1] + (rola ? 2.8 : 2.6 + al * 0.1), p[2] - s[1] * h + e[1] * 4.4)); pB.copy(V(p[0] + s[0] * 9, p[1] - al * 0.12 + 0.4, p[2] + s[1] * 9)); k = J.T < 0.35 ? 5 : 8; fv = rola ? 54 : 64;
          for (const o of c.obst) if (o.t === 'caixa' && Math.abs(pA.x - o.x) < o.w / 2 + 1 && Math.abs(-pA.z - o.z) < o.d / 2 + 1.5 && pA.y > o.y0 - 1 && pA.y < o.y1 + 1) { pA.y = o.y1 < p[1] ? o.y1 + 3 : Math.max(p[1] + 0.5, Math.min(pA.y, o.y0 - 1.2)); if (pA.y > o.y0 && pA.y < o.y1) pA.z = -(o.z - o.d / 2 - 2); } }
      }
      if (palco.W < palco.H) fv += 12;
      if (corte) { A.copy(pA); B.copy(pB); fov = fv; corte = false; } else { A.lerp(pA, 1 - Math.exp(-k * dt)); B.lerp(pB, 1 - Math.exp(-(k + 3) * dt)); fov = mix(fov, fv, 1 - Math.exp(-7 * dt)); }
      palco.poe(A, B, fov);
      // bola e sombra
      bola.position.copy(V(...p)); const d = A.distanceTo(bola.position), r = Math.max(0.05, d * 0.0085), some = J.fase === 'fim' && R.fim === 'buraco'; bola.scale.setScalar(r); bola.position.y += r * 0.6; bola.visible = !some; if (saida && !saida.fim) bola.rotation.x -= dt * 26;
      const solo = c.piso(p[0], p[2]); sombra.visible = !!solo && !some; if (solo) { sombra.position.copy(V(p[0], c.alt(p[0], p[2]) + 0.05, p[2])); sombra.scale.setScalar(r * 1.25); }
      m.M.pano.rotation.y = Math.sin(ag / 340) * 0.3; if (J.T > 1 && R?.fim === 'buraco' && Math.hypot(c.pino[0] - p[0], c.pino[1] - p[2]) < 9) m.M.band.userData.haste.forEach((o) => (o.visible = false));
      const dist = A.distanceTo(P.G.position); if (dist < 60) P.passo(dt, palco.traco(dist), dist);
      return saida;
    },
    evento(e) { const J0 = J; if (e.tipo === 'quique') { toca('chao-grama', lim(e.f / 22, 0.15, 0.8)); } else if (e.tipo === 'magia') toca(e.k === 'coelho' ? 'mag-pulo' : 'mag-lanca', 0.6); else if (e.tipo === 'crava') { toca('mag-crava', 0.8); J0.tremor = 1; } else if (e.tipo === 'arranca') toca('mag-arranca', 0.6); else if (e.tipo === 'buraco') toca('alvo-copo', 0.9); J0.aoEvento?.(e); },
    /** Linha prevista na mira e rastro no voo, a pincel. */
    pincel(mostraLinha) {
      if (!J) return; const P = []; const poe = (p) => { const t = palco.tela(V(p[0], p[1], p[2])); if (t[2]) P.push(t); };
      if (J.fase === 'mira' && mostraLinha) { const L = J.previa.tr, n = Math.max(1, (L.length / 46) | 0); for (let i = n; i < L.length; i += n) poe(L[i]); tinta.tracejado(P); }
      else if (J.fase === 'voo' || (J.fase === 'fim' && J.R.fim !== 'buraco')) {
        const L = J.R.tr, t0 = J.T - 0.62; for (let i = 0; i <= 22; i++) { const t = t0 + (i / 22) * 0.62; if (t < 0) continue; let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (L[m][3] <= t) a = m; else b = m; } const k = lim((t - L[a][3]) / Math.max(1e-4, L[b][3] - L[a][3])); poe([mix(L[a][0], L[b][0], k), mix(L[a][1], L[b][1], k) + 0.05, mix(L[a][2], L[b][2], k)]); }
        if (J.fase === 'voo' && P.length > 2) tinta.rastro(P, J.t.magia ? MAGIA[J.t.magia].cor : '#ff86be', Math.min(palco.W, palco.H) * 0.013);
      }
    },
  };
  return X;
}
