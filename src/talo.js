// A cena do NO TALO!, ao vivo: porte do Partida.Talo.cs, com os mesmos planos, tempos e paletas. Serve a quem estiver em campo.
import { T } from './atleta3d.js';
import { V } from './motor/mundo.js';
import { COR } from './tinta.js';
import { amort, calmo, lim, mix } from './lugar.js';
const L3 = (h) => new T.Color(h), DUR = 3.42, IMPACTO = 1.34;
const PALETA = [[COR.tinta, COR.roxo, COR.hype, COR.luz], [COR.tinta, '#1b2fb8', COR.agua, '#fff'], [COR.tinta, '#8a1470', COR.rosa, '#fff6cf'], ['#fff', COR.hype, COR.tinta, COR.tinta]].map((p) => p.map(L3));
const TELA = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,.9999,1.);}';
export function criaTalo(palco, tinta) {
  const S = new T.Scene(), q = new T.PlaneGeometry(2, 2);
  const fundo = new T.Mesh(q, new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { _A: { value: L3('#000') }, _B: { value: L3('#fff') }, _C: { value: new T.Vector2(0.5, 0.5) }, _Modo: { value: 0 }, _T: { value: 0 }, _As: { value: 1.78 } }, vertexShader: TELA, fragmentShader: `varying vec2 vU;uniform vec3 _A,_B;uniform vec2 _C;uniform float _Modo,_T,_As;float h(float n){return fract(sin(n*91.7)*4375.5);}
  void main(){vec2 u=vU,d=(u-_C)*vec2(_As,1.);float r=length(d),g=atan(d.y,d.x)/6.28318,n=0.;
  if(_Modo<.5){float a=(g+_T*.035)*46.,k=floor(a),f=fract(a),w=.25+.5*h(k);n=step(abs(f-.5),w*.5)*step(.10+.32*h(k+7.),r);}
  else{float y=u.y*34.+u.x*3.,k=floor(y),f=fract(y),o=fract(u.x*.35-_T*(1.6+3.*h(k))+h(k+3.));n=step(abs(f-.5),.10+.34*h(k+9.))*step(o,.25+.45*h(k+5.));}
  vec2 p=u*vec2(810.*_As,810.),q=vec2(.707*(p.x+p.y),.707*(p.y-p.x));q=q-9.*floor(q/9.)-4.5;float ponto=step(length(q),4.2*clamp(1.-r*1.15,0.,1.));vec3 c=mix(_A,_B,n);c=mix(c,_B,ponto*(1.-n)*step(_Modo,.5));gl_FragColor=vec4(c,1.);}` }));
  fundo.renderOrder = -1000; fundo.frustumCulled = false; S.add(fundo);
  const filtro = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tx: { value: null }, _K: { value: 0 }, _Ab: { value: 0 }, _As: { value: 1.78 }, _P: { value: PALETA[0] } }, vertexShader: TELA, fragmentShader: `varying vec2 vU;uniform sampler2D tx;uniform float _K,_Ab,_As;uniform vec3 _P[4];
  void main(){vec2 u=vU,d=u-.5;vec3 q=vec3(texture2D(tx,u-d*_Ab).r,texture2D(tx,u).g,texture2D(tx,u+d*_Ab).b);float l=pow(clamp(dot(q,vec3(.30,.55,.15)),0.,1.),.4545);
  vec2 p=u*vec2(810.*_As,810.),g=vec2(.866*p.x+.5*p.y,-.5*p.x+.866*p.y);g=g-6.*floor(g/6.)-3.;float s=l-(length(g)-1.9)*.075;vec3 m=s<.20?_P[0]:s<.46?_P[1]:s<.74?_P[2]:_P[3];gl_FragColor=vec4(mix(q,m,_K),1.);
  #include <colorspace_fragment>
  }` }), SF = new T.Scene().add(new T.Mesh(q, filtro)), co = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); SF.children[0].frustumCulled = false;
  const pele = document.createElement('canvas'); pele.width = 256; pele.height = 128;
  { const g = pele.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#cfc8e8'; for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.arc(i * 16 + (j & 1) * 8 + 4, j * 16 + 8, 4.4, 0, 7); g.fill(); } g.fillStyle = COR.hype; g.fillRect(116, 0, 16, 128); }
  const tb = new T.CanvasTexture(pele); tb.colorSpace = T.SRGBColorSpace; tb.anisotropy = 8;
  const bola = new T.Group().add(new T.Mesh(new T.SphereGeometry(1, 32, 22), new T.MeshBasicMaterial({ map: tb })), new T.Mesh(new T.SphereGeometry(1.1, 24, 16), new T.MeshBasicMaterial({ color: COR.tinta, side: T.BackSide })));
  S.add(bola);
  let rt = null, K = null;
  const U = fundo.material.uniforms, pos = new T.Vector3(), alvo = new T.Vector3(), hd = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
  const pinta = (A, B, modo = 0, x = 0.5, y = 0.5) => { U._A.value.set(A); U._B.value.set(B); U._Modo.value = modo; U._C.value.set(x, y); };
  return {
    pele: tb, get viva() { return !!K; },
    /** P entra com corpo e taco ja no lugar: bola na origem da cena, tacada para o fundo. */
    comeca(P, tipo, recuo, fim) { K = { P, clipe: 'Tacada_' + tipo, t: 0, fim, pai: P.G.parent, p: P.G.position.clone(), r: P.G.rotation.y }; S.add(P.G); P.G.position.set(-recuo, 0, 0); P.G.rotation.y = Math.PI / 2; P.E.semSombra(true); const w = palco.W * palco.pr | 0, h = palco.H * palco.pr | 0; if (!rt || rt.width !== w || rt.height !== h) { rt?.dispose(); rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 4 }); } },
    corta() { if (!K) return; const { P, pai, p, r, fim } = K; K = null; pai?.add(P.G); P.G.position.copy(p); P.G.rotation.y = r; P.E.semSombra(false); P.E.aura(0); P.E.vento.set(0, 0, 0); P.rosto(null); palco.cam.up.set(0, 1, 0); tinta.comeca(); fim?.(); },
    passo(dt) {
      if (!K) return; K.t += dt; if (K.t >= DUR) { this.corta(); return; }
      const { P, clipe } = K, E = P.E, F = P.F, t = K.t, W = palco.W, H = palco.H, hI = IMPACTO, z = P.escala, pe = W < H;
      const p = (x, l, h) => V(l, h, x); // (para a frente, para o lado, para cima)
      let fv = 40, rl = 0, ab = 0, tr = 0, pal = 0, pk = 0; const Pal = (i, on) => { pal = i; pk = on ? 1 : 0; };
      palco.centro(0.5, 0.5);
      if (t < 0.55) {
        const u = t / 0.55; E.em(clipe, mix(1.148, 1.194, Math.pow(u, 0.75)), 0.05); P.rosto(['bravo', 'foco']); P.pontaDoTaco(hd);
        pos.copy(hd).add(p(mix(0.5, 0.3, u), mix(0.3, 0.34, u), 0)); pos.y = Math.max(0.045, pos.y - 0.1); alvo.copy(hd).lerp(p(0, 0, 0.04), 0.03 + 0.4 * u * u); fv = mix(44, 40, u); rl = mix(-0.34, -0.1, u); pinta(COR.roxo, '#6f4ad6', 1); Pal(0, t < 0.09); ab = 0.012 + 0.02 * (1 - u); tr = 0.004;
      } else if (t < 1.15) {
        const u = (t - 0.55) / 0.6; E.em(clipe, 1.183, 0.05); P.rosto(['bravo', 'dentes']); E.vento.set(0, 1, 2.6); P.cabeca(hd); const fr = P.eixo('z', new T.Vector3()), la = P.eixo('x', new T.Vector3()).negate(), ci = P.eixo('y', new T.Vector3());
        alvo.copy(hd).addScaledVector(ci, F.olhosY).addScaledVector(fr, F.olhosZ); pos.copy(alvo).addScaledVector(fr, mix(1.05, 0.92, u) * z).addScaledVector(la, mix(0.1, 0.02, u) * z).addScaledVector(ci, -0.2 * z); fv = mix(17, 13.5, amort(u)) * (pe ? 1.5 : 1); rl = mix(0.02, 0.09, u); pinta(COR.hype, COR.luz, 1); Pal(2, t < 0.64); E.aura(0.018 + 0.008 * Math.sin(t * 40)); ab = 0.008;
      } else if (t < hI) {
        const u = (t - 1.15) / 0.19; E.em(clipe, 1.1965, 0.05); E.aura(0); pos.copy(p(mix(0.17, 0.14, u), mix(0.42, 0.38, u), 0.062)); alvo.copy(p(-0.035, 0, 0.062)); fv = mix(33, 28, u); rl = 0.1; pinta(COR.tinta, '#2a2140', 0, 0.56, 0.5);
      } else if (t < hI + 0.5) {
        const u = t - hI, k = Math.exp(-u * 5); E.em(clipe, mix(1.2, 1.214, Math.min(1, u / 0.5)), 0.05); E.vento.set(0, 0, 0); pos.copy(p(mix(0.3, 0.2, k), mix(0.62, 0.36, k), mix(0.1, 0.06, k))); alvo.copy(p(mix(0.1, 0, k), 0, mix(0.09, 0.045, k))); fv = mix(38, 24, k); rl = mix(-0.16, 0.1, k); tr = 0.03 * Math.exp(-u * 6); pinta(COR.hype, COR.luz, 0, 0.5, 0.48); Pal(u < 0.085 ? 3 : 2, u < 0.085 || u > 0.34); ab = 0.07 * Math.exp(-u * 7);
      } else {
        const s = t - 1.84, u = s / 1.58, k = amort(s / 0.3, 4), pt = F.perto || 0, f = t < 2.08 ? 0 : t < 2.62 ? 1 : 2; if (!K.pose) { K.pose = true; P.toca('Talo', { fade: 0.13, uma: true, t: 0.07 }); tinta.chuva(W * 0.55, H * 0.9, 26, 1.1); }
        P.rosto(f === 2 ? F.taloFim || (F.talo ?? ['lado', 'sorriso']) : F.talo || ['bravo', 'dentes']); E.vento.set(0, 1.5, 1.7); const c = (x, l, h) => p(x * z, l * z, h * z), abre = pe ? 1.5 : 1;
        pos.copy(c(mix(1.5, -0.02, k) - 0.2 * u, (mix(1.6, mix(3.2, 2.1, pt), k) - mix(0.3, 0.16, pt) * u) * abre, mix(1.5, mix(0.78, 1.12, pt), k))); alvo.copy(c(mix(0, (pe ? 0 : mix(-0.3, -0.29, pt)) - (F.lado || 0), k), 0, mix(1.6, mix(1.27, 1.37, pt) - (pe ? 0.12 : 0), k))); fv = mix(24, 36, k) - 2.5 * u; rl = mix(0.42, -0.12, k) - 0.03 * u; tr = 0.05 * Math.exp(-s * 9) + (t > 2.08 ? 0.05 * Math.exp(-(t - 2.08) * 9) : 0);
        pinta([COR.roxo, '#c4123a', COR.azul][f], [COR.rosa, COR.roxo, COR.agua][f], 0, 0.56, 0.68); Pal(1, t > 2.62 && t < 2.8); E.aura(0.035 + 0.014 * Math.sin(t * 31)); ab = 0.03 * Math.exp(-s * 6) + (t > 2.08 ? 0.04 * Math.exp(-(t - 2.08) * 7) : 0);
      }
      if (calmo) { pk = ab = tr = 0; rl *= 0.4; }
      P.passo(dt, 2 * pos.distanceTo(alvo) * Math.tan((fv * Math.PI) / 360), pos.distanceTo(alvo));
      pos.x += (Math.random() - 0.5) * tr; pos.y += (Math.random() - 0.5) * tr; palco.poe(pos, alvo, fv, rl);
      const r = 0.04, k = t - hI, am = k < 0 ? 0 : Math.exp(-k * 5.5) * Math.cos(k * 26), av = k < 0 ? 0 : k * 0.16 + 0.012; bola.visible = t < 1.84; bola.position.copy(p(av, 0, r + av * 0.35)); bola.scale.set(r * (1 + 0.3 * am), r * (1 + 0.3 * am), r * (1 - 0.48 * am)); bola.rotation.y = 0;
      U._T.value = t; U._As.value = filtro.uniforms._As.value = W / H; filtro.uniforms._P.value = PALETA[pal]; filtro.uniforms._K.value = pk; filtro.uniforms._Ab.value = ab; filtro.uniforms.tx.value = rt.texture;
      palco.rd.setRenderTarget(rt); palco.rd.render(S, palco.cam); palco.rd.setRenderTarget(null); palco.rd.render(SF, co);
      const [bx, by] = palco.tela(bola.position); this.letreiro(t, hI, bx, by, W, H, dt);
    },
    letreiro(t, hI, bx, by, w, h0, dt) {
      const g = tinta, h = Math.min(h0, w * 0.62), q = (t * 18) | 0, pe = w < h0, Y = (y) => h0 / 2 + (y - 0.5) * (pe ? h0 * 0.8 : h0); g.comeca();
      if (t < 0.55) { if (!calmo) g.riscos(w * 0.42, h0 * 0.5, 22, 0.34, 1, ['#fff', COR.tinta], q); g.letra('VUUUM', w * (pe ? 0.5 : 0.78), Y(0.24), h * 0.14, -0.16, COR.rosa, t / 0.16, 6); }
      else if (t < 1.15) {
        const u = t - 0.55, k = 1 - Math.pow(1 - lim(u / 0.16), 4), b2 = h0 * mix(0.5, pe ? 0.33 : 0.23, k), c = h * 0.07; for (const s of [0, 1]) { const P = (x, y) => (s ? [w - x, h0 - y] : [x, y]); g.poli([P(-9, -9), P(w + 9, -9), P(w + 9, b2 - c), P(-9, b2 + c)], '#fff'); g.poli([P(-9, -9), P(w + 9, -9), P(w + 9, b2 - c - h * 0.012), P(-9, b2 + c - h * 0.012)], COR.tinta); }
        g.letra('DOM', w * 0.16, Y(0.84), h * 0.17, -0.12, COR.hype, (u - 0.08) / 0.12, 7); g.letra('DOM', w * (pe ? 0.5 : 0.38), Y(0.86), h * 0.14, -0.07, COR.hype, (u - 0.23) / 0.12, 7); g.letra('DOM', w * 0.84, Y(0.13), h * 0.13, -0.02, COR.hype, (u - 0.38) / 0.12, 7);
      } else if (t < hI) { const k = amort((t - 1.15) / 0.19), f = h0 * 0.13 * k; g.poli([[0, 0], [w, 0], [w, f], [0, f]], COR.tinta); g.poli([[0, h0], [w, h0], [w, h0 - f], [0, h0 - f]], COR.tinta); }
      else if (t < hI + 0.5) {
        const u = t - hI, k = Math.max(0, u - 0.085); if (u < 0.085 && !calmo) { g.estrela(bx, by, h * 0.95, COR.tinta, 15, 3, 0.9); g.estrela(bx, by, h * 0.42, '#fff', 11, 5); }
        else { if (!calmo) g.riscos(bx, by, 40, 0.2, 1.5, ['#fff', COR.luz, COR.rosa], q); if (k < 0.3) { const a1 = 1 - k / 0.3; g.estrela(bx - h * 0.08, by, h * (0.26 + k * 1.1), COR.luz, 14, q + 2, a1); g.estrela(bx - h * 0.08, by, h * (0.13 + k * 0.5), '#fff', 11, q + 9, a1); } for (let i = 0; i < (k < 0.34 ? 5 : 2); i++) g.raio(bx, by, Math.random() * 6.28, h * (0.35 + Math.random() * 0.4), i & 1 ? '#fff' : COR.agua, h * 0.007); for (const o of [0, 0.07]) { const R = (k - o) * h * 2.6, a1 = lim(1 - (k - o) * 2.4); if (R > 0 && a1 > 0) g.anel(bx, by, R, h * 0.03 * a1 + 1, o ? COR.hype : '#fff', a1); } g.letra('KA-TÁÁÁ!', w * (pe ? 0.5 : 0.66), Y(0.2), h * 0.2, -0.1, COR.hype, k / 0.09, 12 * Math.exp(-k * 5) + 3); }
      } else {
        const u = t - 1.84; if (!calmo) g.riscos(w * 0.5, h0 * 0.48, 16, 0.44, 1, ['#fff', COR.tinta], q); g.festa(dt); if (u < 0.9 && !calmo) for (let i = 0; i < 2; i++) g.raio(w * (0.25 + Math.random() * 0.5), h0 * (0.3 + Math.random() * 0.5), Math.random() * 6.28, h * 0.3, COR.luz, h * 0.006);
        const c = t < 2.62 ? COR.rosa : COR.hype; if (!pe) { g.letra('DOM', w * 0.93, h0 * 0.14, h * 0.1, 0.1, c, (u - 0.45) / 0.12, 4); g.letra('DOM', w * 0.9, h0 * 0.37, h * 0.13, 0.05, c, (u - 0.59) / 0.12, 4); g.letra('DOM', w * 0.885, h0 * 0.65, h * 0.155, 0, c, (u - 0.73) / 0.12, 4); }
        g.letra('NO', pe ? w * 0.28 : h * 0.34, pe ? h0 * 0.2 : h0 * 0.24, h * 0.3, -0.09, COR.luz, (u + 0.02) / 0.1, 2.5); g.letra('TALO!', pe ? w * 0.5 : h * 0.6, pe ? h0 * 0.8 : h0 * 0.72, h * 0.33, -0.07, COR.luz, (u - 0.22) / 0.11, 2.5);
      }
    },
  };
}
