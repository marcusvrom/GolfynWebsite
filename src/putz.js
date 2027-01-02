// O Putz em 3D, montado em codigo: porte do Mascote.cs. Cor chapada por face, casca de tinta e rosto em textura.
import { T } from './motor/vexa.js';
import { arq } from './lugar.js';
const C = { tinta: '#17121f', hype: '#ff3b2f', rosa: '#ff86be', branco: '#ffffff' }, LUZ = new T.Vector3(-0.435, 0.726, 0.532), R = 0.2;
class Molde {
  constructor() { this.v = []; this.c = []; }
  tri(a, b, d, cor, tom) {
    const k = new T.Color(cor), n = new T.Vector3().subVectors(b, a).cross(new T.Vector3().subVectors(d, a)).normalize();
    if (tom && n.dot(LUZ) < 0.05) { k.r *= 0.5; k.g *= 0.36; k.b *= 0.56; }
    for (const p of [a, b, d]) { this.v.push(p.x, p.y, p.z); this.c.push(k.r, k.g, k.b); }
  }
  tubo(cor, p, r, casca = 0.011) {
    const N = 9, u = p.length - 1;
    for (const tinta of [false, true]) {
      const anel = p.map((q, i) => {
        const t = new T.Vector3().subVectors(p[Math.min(i + 1, u)], p[Math.max(i - 1, 0)]).normalize(), x = new T.Vector3().crossVectors(t, Math.abs(t.z) > 0.9 ? new T.Vector3(0, 1, 0) : new T.Vector3(0, 0, 1)).normalize(), y = new T.Vector3().crossVectors(x, t);
        const o = q.clone().addScaledVector(t, tinta ? (i === 0 ? -casca : i === u ? casca : 0) : 0);
        return Array.from({ length: N }, (_, j) => { const a = (j / N) * 6.2832; return o.clone().addScaledVector(x, Math.cos(a) * (r[i] + (tinta ? casca : 0))).addScaledVector(y, Math.sin(a) * (r[i] + (tinta ? casca : 0))); });
      });
      const Q = (a, b, d) => (tinta ? this.tri(a, d, b, C.tinta) : this.tri(a, b, d, cor, true));
      for (let i = 1; i < p.length; i++) for (let j = 0; j < N; j++) { const q = (j + 1) % N; Q(anel[i - 1][j], anel[i][j], anel[i - 1][q]); Q(anel[i - 1][q], anel[i][j], anel[i][q]); }
      for (let j = 1; j < N - 1; j++) { Q(anel[0][0], anel[0][j], anel[0][j + 1]); Q(anel[u][0], anel[u][j + 1], anel[u][j]); }
    }
  }
  folha(cor, m, p, casca = 0.014) {
    const n = p.length, V = (a, z = 0) => new T.Vector3(a[0], a[1], z);
    const f = p.map((q, i) => { const a = p[(i + 1) % n], b = p[(i + n - 1) % n], l = Math.hypot(a[0] - b[0], a[1] - b[1]); let s = [(a[1] - b[1]) / l, -(a[0] - b[0]) / l]; if (s[0] * (q[0] - m[0]) + s[1] * (q[1] - m[1]) < 0) s = [-s[0], -s[1]]; const h = Math.hypot(q[0] - m[0], q[1] - m[1]); return [q[0] + s[0] * casca + ((q[0] - m[0]) / h) * casca * 0.5, q[1] + s[1] * casca + ((q[1] - m[1]) / h) * casca * 0.5]; });
    for (let i = 0; i < n; i++) { const q = (i + 1) % n; for (const z of [-0.004, 0.004]) { this.tri(V(m, z), V(p[i], z), V(p[q], z), cor); this.tri(V(m, z), V(p[q], z), V(p[i], z), cor); } this.tri(V(m), V(f[i]), V(f[q]), C.tinta); this.tri(V(m), V(f[q]), V(f[i]), C.tinta); }
  }
  fecha() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.v, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); return new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true })); }
}
export function criaPutz() {
  const G = new T.Group(), corpo = new T.Group(), asa = [], perna = [], P3 = (x, y, z) => new T.Vector3(x, y, -z), caras = {};
  const carrega = (n) => (caras[n] ||= (() => { const t = new T.TextureLoader().load(arq(`modelos/putz-${n}.webp`)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; })());
  // esfera com a costura atras: u .5 olha para +z
  const e = new T.SphereGeometry(R, 48, 24, -Math.PI / 2), pele = new T.MeshBasicMaterial({ map: carrega('normal') });
  const casca = new T.Mesh(new T.SphereGeometry(R + 0.012, 32, 20), new T.MeshBasicMaterial({ color: C.tinta, side: T.BackSide }));
  G.add(corpo); corpo.add(new T.Mesh(e, pele), casca);
  let m = new Molde();
  for (const s of [-1, 1]) m.tubo(C.hype, [P3(s * 0.085, 0.15, -0.02), P3(s * 0.125, 0.215, -0.03), P3(s * 0.145, 0.27, -0.035), P3(s * 0.135, 0.325, -0.035)], [0.05, 0.042, 0.027, 0.003]);
  corpo.add(m.fecha());
  for (const s of [-1, 1]) {
    const q = (x, y) => [s * x, y];
    m = new Molde(); m.folha(C.rosa, q(0.075, 0.045), [q(0, 0.03), q(0.07, 0.12), q(0.16, 0.175), q(0.255, 0.16), q(0.225, 0.06), q(0.185, 0.075), q(0.16, -0.015), q(0.12, 0.015), q(0.085, -0.06), q(0, -0.04)]);
    const a = m.fecha(); a.position.set(s * 0.17, 0, -0.07); corpo.add(a); asa.push(a);
    m = new Molde(); m.tubo(C.branco, [P3(0, 0, 0), P3(s * 0.012, -0.085, 0)], [0.02, 0.02], 0.009);
    m.tubo(C.hype, [P3(s * 0.012, -0.065, 0.005), P3(s * 0.014, -0.115, 0.004), P3(s * 0.018, -0.155, -0.018), P3(s * 0.024, -0.165, -0.075), P3(s * 0.028, -0.168, -0.125)], [0.036, 0.037, 0.047, 0.045, 0.022]);
    const p = m.fecha(); p.position.set(s * 0.075, -0.175, 0); corpo.add(p); perna.push(p);
  }
  let pulo = 0, volta = 0, a = 0;
  return {
    G, corpo,
    cara(n, dura = 2.4) { pele.map = carrega(n); volta = dura; },
    pula() { pulo = 1; },
    passo(dt, casa, cam) {
      a += dt; pulo = Math.max(0, pulo - dt * 1.1);
      if (volta > 0 && (volta -= dt) <= 0) pele.map = carrega('normal');
      const s = pulo > 0 ? Math.sin((1 - pulo) * Math.PI) : 0, ac = 1 + 0.05 * Math.sin(a * 4.2) * (pulo > 0 ? 2 : 0.5), bate = Math.sin(a * (pulo > 0 ? 34 : 15)) * 30;
      G.position.copy(casa); G.position.y += Math.sin(a * 2.1) * 0.035 + s * 0.22;
      G.rotation.set(0, Math.atan2(cam.x - G.position.x, cam.z - G.position.z), Math.sin(a * 1.3) * 0.07);
      corpo.rotation.y = pulo > 0 ? 6.283 * (1 - pulo) * (1 - pulo) : 0; corpo.scale.set(2 - ac, ac, 2 - ac);
      asa.forEach((o, i) => (o.rotation.y = -(i * 2 - 1) * ((18 + bate) / 57.3)));
      perna.forEach((o, i) => o.rotation.set((-Math.sin(a * 2.1 + i * 1.9) * 14 - s * 30) / 57.3, 0, ((i * 2 - 1) * (6 + s * 16)) / 57.3));
    },
  };
}
