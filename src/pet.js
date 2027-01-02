// Mascotes do Circuito Pinball: a cor ja vem nos vertices; aqui entram a sombra chapada e o contorno.
import { T } from './atleta3d.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { arq } from './lugar.js';
export async function criaPet(n) {
  let b = await (await fetch(arq(`modelos/pet-${n}.bin`))).arrayBuffer(); const u = new Uint8Array(b, 0, 2);
  if (u[0] === 0x1f && u[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const G = (await new GLTFLoader().parseAsync(b, '')).scene, L = new T.Vector3(-0.45, 0.75, 0.55).normalize(), M = []; G.traverse((o) => o.isMesh && M.push(o));
  for (const o of M) {
    const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
    m.onBeforeCompile = (s) => { s.uniforms.uL = { value: L }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vNo;').replace('#include <project_vertex>', '#include <project_vertex>\n vNo=normalize(mat3(modelMatrix)*normal);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNo;uniform vec3 uL;').replace('#include <color_fragment>', '#include <color_fragment>\n float d_=dot(normalize(vNo),uL);diffuseColor.rgb*=mix(vec3(.50,.38,.62),vec3(1.),smoothstep(-.02,.03,d_));'); };
    o.material = m;
    const k = new T.MeshBasicMaterial({ color: '#17121f', side: T.BackSide }); k.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed+=normalize(normal)*.006;'); }; o.add(new T.Mesh(o.geometry, k));
  }
  G.scale.setScalar(1.25); return G;
}
