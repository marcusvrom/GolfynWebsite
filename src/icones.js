// Icones das magicas, das mesmas formas do Icones.cs. Coordenadas de -1 a 1, y para cima.
const svg = (d) => `<svg viewBox="-1 -1 2 2"><g transform="scale(1 -1)" fill="currentColor" stroke="currentColor" stroke-width="0" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
const estrela = Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 + Math.PI / 2, r = i % 2 ? 0.27 : 0.6; return (0.32 + Math.cos(a) * r).toFixed(3) + ',' + (0.05 + Math.sin(a) * r).toFixed(3); }).join(' ');
const onda = Array.from({ length: 21 }, (_, i) => { const u = i / 20; return (Math.sin(u * Math.PI * 2.2) * 0.42).toFixed(3) + ',' + (-0.78 + u * 1.34).toFixed(3); }).join(' ');
const fx = Math.sin(Math.PI * 2.2) * 0.42;
export const ICONES = {
  re: svg('<path d="M-.4 .1A.45 .45 0 0 0 .5 .1V-.55" fill="none" stroke-width=".28"/><path d="M-.82 .14H.02L-.4-.52Z" stroke-width=".1"/>'),
  meteoro: svg('<path fill-rule="evenodd" d="M-.62 0-.08 .84 0 .36 .78 .8 .38 .05 .84 .02 0-.66A.46 .46 0 1 0-.62 0ZM-.32-.15A.2 .2 0 1 1-.32-.55 .2 .2 0 1 1-.32-.15Z" stroke-width=".06"/>'),
  cometa: svg(`<polygon points="${estrela}" stroke-width=".1"/><path d="M-.8 .34H-.3M-.62 .02H-.22M-.84-.32H-.16" stroke-width=".15"/>`),
  coelho: svg('<path fill-rule="evenodd" stroke="none" d="M-.47-.32A.47 .47 0 1 0 .47-.32 .47 .47 0 1 0-.47-.32ZM-.265-.24A.085 .085 0 1 0-.095-.24 .085 .085 0 1 0-.265-.24ZM.095-.24A.085 .085 0 1 0 .265-.24 .085 .085 0 1 0 .095-.24ZM-.08-.42H.08L0-.53Z"/><path d="M-.2 .05-.3 .66M.2 .05 .38 .62" stroke-width=".32" fill="none"/>'),
  serpente: svg(`<polyline points="${onda}" fill="none" stroke-width=".25"/><path fill-rule="evenodd" stroke="none" d="M${fx - 0.27} .62A.27 .27 0 1 0 ${fx + 0.27} .62 .27 .27 0 1 0 ${fx - 0.27} .62ZM${fx} .68A.08 .08 0 1 0 ${fx + 0.16} .68 .08 .08 0 1 0 ${fx} .68Z"/>`),
};
