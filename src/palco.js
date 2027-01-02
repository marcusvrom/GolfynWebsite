// O palco: um so renderizador, os campos do jogo montados quando fazem falta e uma camera que sabe desviar do texto.
import { T, criaAtleta } from './atleta3d.js';
import { monta3D, V } from './motor/mundo.js';
import { CAMPOS, LOBBY } from './motor/campos.js';
import { criaCeu, hora } from './ceu.js';
import { lim } from './lugar.js';
export { T, V, criaAtleta };

/** O tee visto de perto: o mesmo desenho do campo, com resolucao para a camera baixa. */
function placaDoTee(c) {
  const L = 7.2, N = 1440, k = N / L, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); g.translate(N / 2, N / 2); g.scale(k, k);
  for (const [r, cor] of [[3.5, '#17121f'], [3.3, '#ffd83d'], [2.85, '#17121f'], [2.7, '#ff86be']]) { g.fillStyle = cor; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); }
  g.fillStyle = '#fff'; for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.2832; g.save(); g.rotate(a); g.beginPath(); g.ellipse(3.08, 0, 0.1, 0.2, 0, 0, 7); g.fill(); g.restore(); }
  g.scale(0.72, 0.72); for (const o of [0, 1.5, 3]) { g.beginPath(); for (const [x, y] of [[-1.5, 1.7], [0, 0.3], [1.5, 1.7], [1.5, 2.5], [0, 1.1], [-1.5, 2.5]]) g.lineTo(x, y - o + 0.6); g.fill(); }
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16;
  const m = new T.Mesh(new T.PlaneGeometry(L, L, 12, 12).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: t, transparent: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })), p = m.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, c.alt(p.getX(i), -p.getZ(i)) + 0.012);
  m.renderOrder = -1; return m;
}
const campoDe = (id) => (id === 'lobby' ? LOBBY : CAMPOS[id]);
export function criaPalco(cv) {
  const leve = innerWidth < 900, rd = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, stencil: false, powerPreference: 'high-performance' });
  rd.setClearColor(0, 0);
  const cam = new T.PerspectiveCamera(40, 1, 0.05, 1400), ceu = criaCeu(), mundos = new Map(), MAX = leve ? 2 : 4;
  let W = 1, H = 1, pr = 1, lentos = 0, degrau = 0, foco = [0.5, 0.5];

  function solta(m) {
    m.S.traverse((o) => { if (!o.isMesh && !o.isInstancedMesh) return; o.geometry?.dispose(); for (const k of [o.material].flat()) { if (!k) continue; if (k.map && k.map !== m.M.pt) k.map.dispose(); } });
  }
  /** Monta o campo na primeira vez. Guarda poucos: a textura de cada um passa de 20 MB na placa de video. */
  function mundo(id) {
    let m = mundos.get(id);
    if (m) { mundos.delete(id); mundos.set(id, m); return m; }
    const c = campoDe(id), M = monta3D(c), S = new T.Scene();
    S.fog = new T.Fog('#c9b9f3', 190, 760); S.add(M.G); M.feixe.visible = false; S.add(placaDoTee(c));
    m = { id, c, M, S }; mundos.set(id, m);
    if (mundos.size > MAX) for (const [k, x] of mundos) if (k !== id && k !== 'lobby') { solta(x); mundos.delete(k); break; }
    return m;
  }
  function mede() {
    W = innerWidth; H = innerHeight; const teto = leve ? 1.6 : W > 1700 ? 1.25 : 1.6;
    pr = Math.min(devicePixelRatio, teto) * [1, 0.78, 0.6][degrau];
    rd.setPixelRatio(pr); rd.setSize(W, H, false); cam.aspect = W / H; aplica();
  }
  function aplica() { cam.setViewOffset(W, H, (0.5 - foco[0]) * W, (0.5 - foco[1]) * H, W, H); cam.updateProjectionMatrix(); }
  const q = new T.Vector3();
  return {
    rd, cam, mundo, mede, leve, get W() { return W; }, get H() { return H; }, get pr() { return pr; },
    /** Onde o assunto cai na tela, de 0 a 1. O texto ocupa o resto. */
    centro(x, y = 0.5) { if (foco[0] === x && foco[1] === y) return; foco = [x, y]; aplica(); },
    poe(pos, alvo, fov, rol = 0) { cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(alvo); if (rol) cam.rotateZ(rol); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); },
    tela(p) { q.copy(p).project(cam); return [((q.x + 1) / 2) * W, ((1 - q.y) / 2) * H, q.z < 1]; },
    /** Altura de mundo que cabe na tela a esta distancia: manda na espessura do traco. */
    traco(dist) { return 2 * dist * Math.tan((cam.fov * Math.PI) / 360); },
    desenha(S, dt, comCeu = true) {
      // antes do desenho: trocar o tamanho limpa a tela, e depois dele o quadro sairia vazio
      if (dt > 0.034) lentos++; else lentos = Math.max(0, lentos - 2); // maquina fraca: cai a resolucao, nao o quadro
      if (lentos > 50 && degrau < 2) { degrau++; lentos = 0; mede(); }
      hora.value += dt; ceu.visible = comCeu;
      if (ceu.parent !== S) S.add(ceu);
      ceu.position.copy(cam.position); rd.setRenderTarget(null); rd.render(S, cam);
    },
    limpa() { rd.setRenderTarget(null); rd.clear(); }, lim,
  };
}
