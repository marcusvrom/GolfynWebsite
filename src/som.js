// A trilha e os efeitos do jogo. Nada toca nem baixa antes de a pessoa ligar.
import SONS from './sons.json';
import { arq } from './lugar.js';
let ac = null, geral, trilha, ligado = false, efeitos = null, talo = null, tocando = null, quer = 'madrugada';
const discos = {};
const baixa = async (n) => ac.decodeAudioData(await (await fetch(arq('som/' + n + '.mp3'))).arrayBuffer());
async function disco(id) {
  quer = id; if (!ligado || tocando?.id === id) return;
  try {
    const b = await (discos[id] ||= baixa(id)); if (!ligado || quer !== id || tocando?.id === id) return;
    const d = SONS.discos[id], s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime; s.buffer = b; s.loop = true; s.loopStart = d.de; s.loopEnd = d.de + d.dura; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + 1.2); s.connect(g).connect(trilha); s.start(t, d.de);
    if (tocando) { const v = tocando; v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.linearRampToValueAtTime(0.0001, t + 1); v.s.stop(t + 1.1); } tocando = { id, s, g };
  } catch { delete discos[id]; }
}
export const som = {
  get ligado() { return ligado; }, get nome() { return SONS.discos[quer].nome; }, discos: SONS.discos,
  async liga(on) {
    ligado = on;
    if (on) { if (!ac) { ac = new AudioContext(); geral = ac.createGain(); trilha = ac.createGain(); trilha.gain.value = 0.42; trilha.connect(geral); geral.connect(ac.destination); } geral.gain.setTargetAtTime(1, ac.currentTime, 0.05); await ac.resume(); efeitos ||= baixa('efeitos').catch(() => (efeitos = null)); talo ||= baixa('talo').catch(() => (talo = null)); disco(quer); }
    else if (ac) { geral.gain.setTargetAtTime(0, ac.currentTime, 0.05); tocando?.s.stop(ac.currentTime + 0.3); tocando = null; }
  },
  disco,
  async toca(n, v = 0.6) { if (!ligado || !efeitos) return; const b = await efeitos, e = SONS.efeitos[n]; if (!b || !e) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = v; s.playbackRate.value = 0.96 + Math.random() * 0.08; s.connect(g).connect(geral); s.start(0, e[0], e[1]); },
  /** Musica da cena: a trilha sai da frente enquanto ela toca. */
  async cena() { if (!ligado || !talo) return; const b = await talo; if (!b) return; const s = ac.createBufferSource(), t = ac.currentTime; s.buffer = b; s.connect(geral); s.start(); trilha.gain.setTargetAtTime(0.02, t, 0.04); trilha.gain.setTargetAtTime(0.42, t + 3.6, 0.8); },
  pausa(p) { if (ac && ligado) p ? ac.suspend() : ac.resume(); },
};
