export const arq = (p) => new URL(import.meta.env.BASE_URL + p, document.baseURI).href;
export const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mix = (a, b, k) => a + (b - a) * k;
export const sua = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const amort = (u, n = 3) => 1 - Math.pow(1 - lim(u), n);
export const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
