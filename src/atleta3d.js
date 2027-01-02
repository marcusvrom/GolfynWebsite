// Um personagem do elenco: o motor do jogo (motor/vexa.js) com a pintura da Unity (motor/pinta.js), o rosto de olhos e bocas e a troca de roupa.
import { T, criaVexa } from './motor/vexa.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { pintura, contorno, sombra, luzM, novoRosto, usaRisco, espessura, chao, tempo, OLHOS, BOCAS } from './motor/pinta.js';
import { arq } from './lugar.js';

/** Os modelos vao em gzip: o GitHub Pages nao comprime .glb. */
async function abre(nome) {
  const r = await fetch(arq(nome));
  if (!r.ok) throw Error(nome + ' ' + r.status);
  const b = await r.arrayBuffer(), u = new Uint8Array(b, 0, 2);
  if (u[0] !== 0x1f || u[1] !== 0x8b) return b; // algum servidor ja abriu
  return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
async function folha(nome, rosto) {
  const t = await new T.TextureLoader().loadAsync(arq(nome));
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  if (!rosto) t.flipY = false;
  return t;
}
export { T };
const tacoDe = (n) => (/Ferro/.test(n) ? 'f5' : /Cunha/.test(n) ? 'cn' : 'w1');
const v = () => new T.Vector3(), nada = new T.MeshBasicMaterial({ visible: false });
const TIPOS = { madeira: 'Madeira', ferro: 'Ferro', cunha: 'Cunha' };
let sobraVexa = null; // distancia entre a cabeca do taco e a bola na preparacao, medida na Vexa

export async function criaAtleta(F) {
  const [glb, corpo, face] = await Promise.all([abre(`modelos/${F.id}.bin`), folha(`modelos/${F.id}.webp`), folha(`modelos/${F.id}-rosto.webp`, true)]);
  const E = await criaVexa(glb), os = E.os, R = novoRosto(), H = os.Head;
  R.uF.value = face;
  usaRisco(R, !!F.risco);

  // materiais: o motor cria pintura, contorno, aura e sombra com a mesma geometria; aqui cada um recebe a versao da Unity
  const grupos = new Map(), inv = {};
  E.G.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    o.skeleton.bones.forEach((b, i) => (inv[b.name] = o.skeleton.boneInverses[i]));
    if (!grupos.has(o.geometry)) grupos.set(o.geometry, []);
    grupos.get(o.geometry).push(o);
  });
  const roupa = {}, mapas = [];
  for (const [g, L] of grupos) {
    const tipo = g.userData.tipo, dono = L.find((o) => o.material.map) || L[0], solto = /Taco_|Objeto_/.test(dono.name + (dono.parent?.name || '')), luz = /_Luz$/.test(tipo), rosto = /_Rosto$/.test(tipo);
    if (!solto) roupa[tipo] = L;
    for (const o of L) {
      const c = o.material.color?.getHexString();
      if (o === dono) {
        if (luz) { o.material = luzM(); o.renderOrder = 5; }
        else { o.material = pintura(corpo, rosto ? 'rosto' : solto ? 'taco' : 'corpo', R); if (!solto) mapas.push(o.material); }
      } else if (luz) o.material = nada; // luz nao tem traco, aura nem sombra
      else if (c === '17121f') o.material = contorno;
      else if (c === '5b1b52') o.material = sombra;
    }
  }

  // eixos do rosto no repouso: servem ao perfil da boca e a camera dos olhos
  const rep = inv.Head.clone().invert(), qi = new T.Quaternion().setFromRotationMatrix(rep).invert(), ax = v().set(1, 0, 0).applyQuaternion(qi), ay = v().set(0, 1, 0).applyQuaternion(qi), az = v().set(0, 0, 1).applyQuaternion(qi);
  const escala = v().setFromMatrixPosition(rep).y / 1.52;

  let fixa = null, pisca = 2, look = 'original';
  const looks = { original: { mapa: corpo, malha: Object.fromEntries(Object.entries(roupa).map(([k, L]) => [k, L[0].geometry])) } };
  const poe = ([o, b]) => { R.uO.value = Math.max(0, OLHOS.indexOf(o)); R.uB.value = Math.max(0, BOCAS.indexOf(b)); };

  const P = {
    F, E, os, G: E.G, escala, get look() { return look; },
    toca(n, o) { E.toca(n, o); E.taco((F.semTaco || []).includes(n) ? '-' : tacoDe(n)); },
    rosto(c) { fixa = c; },
    /** Troca so a malha e a textura do corpo. Ossos, clipes e taco continuam os do personagem, como no jogo. */
    async veste(n) {
      if (!looks[n]) {
        const [b, mapa] = await Promise.all([abre(`modelos/${F.id}-${n}.bin`), folha(`modelos/${F.id}-${n}.webp`)]), malha = {};
        (await new GLTFLoader().parseAsync(b, '')).scene.traverse((o) => { if (o.isSkinnedMesh && !/Taco_|Objeto_/.test(o.name + (o.parent?.name || ''))) malha[o.geometry.userData.tipo] = o.geometry; });
        looks[n] = { mapa, malha };
      }
      look = n;
      for (const k in roupa) if (looks[n].malha[k]) for (const o of roupa[k]) o.geometry = looks[n].malha[k];
      for (const m of mapas) m.map = looks[n].mapa;
    },
    eixo(q, alvo) { return alvo.copy(q === 'x' ? ax : q === 'y' ? ay : az).transformDirection(H.matrixWorld); },
    cabeca(alvo) { return alvo.setFromMatrixPosition(H.matrixWorld); },
    pontaDoTaco(alvo) { return alvo.set(0, 1.09 * (F.haste || 1), 0).applyMatrix4(os.Taco.matrixWorld); },
    /** Lugar do corpo para a bola ficar na frente do taco. */
    recuo(tipo) {
      const g = E.G, p = g.position.clone(), r = g.rotation.y, n = 'Endereco_' + TIPOS[tipo];
      g.position.set(0, 0, 0); g.rotation.y = 0;
      P.toca(n, { fade: 0 }); E.teleporta(); E.passo(0.001, 4); g.updateMatrixWorld(true);
      const z = P.pontaDoTaco(v()).z;
      g.position.copy(p); g.rotation.y = r;
      if (F.id === 'vexa' && tipo === 'madeira') sobraVexa = 0.86 - z;
      return z + (sobraVexa ?? 0.03);
    },
    chao(y) { chao.value = y; E.chao(y); },
    /** traco: altura, em metros, do pedaco de mundo que a tela mostra na distancia do corpo. */
    passo(dt, traco, dist = 4) {
      tempo.value += dt;
      E.passo(dt, dist);
      espessura.value = 0.0066 * Math.pow(Math.max(0.3, traco) / 0.6, 0.58);
      pisca -= dt;
      if (pisca < -0.11) pisca = 1.8 + Math.random() * 3;
      let c = fixa || F.repouso;
      const L = !fixa && F.caras[E.atual];
      if (L) for (const x of L) if (E.tempo >= x[0]) c = [x[1], x[2]];
      if (pisca < 0 && /firme|lado|bravo/.test(c[0])) c = ['fechado', c[1]];
      poe(c);
      P.eixo('x', R.uHx.value); P.eixo('z', R.uHz.value); P.cabeca(R.uHp.value);
    },
  };
  P.toca('Espera', { fade: 0 });
  return P;
}
