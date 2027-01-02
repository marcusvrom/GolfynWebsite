import { arq } from './lugar.js';

const artes = [
  ['Todo mundo na foto', 'Tilt, Lume e Vexa posam com Tia Nena, que faz um V com os dedos sobre fundo amarelo.'],
  ['Drive relâmpago', 'Vexa termina a tacada com um rastro de raios sobre o campo violeta.'],
  ['Abraço de tia', 'Tia Nena abraça Tilt por trás. Ele apoia o rosto na mão, de fones.'],
  ['Caiu aí?', 'Do fundo do buraco, vemos Tilt e Lume olhando direto para a câmera.'],
  ['Olha quem apareceu', 'Tilt, Vexa e Lume posam para uma selfie. Tia Nena espia da colina.'],
  ['Sol na cara', 'O quarteto posa com óculos coloridos. Tia Nena cai na gargalhada.'],
];
const numero = n => String(n).padStart(2, '0');

export function criaGaleria() {
  const lista = document.querySelector('#miniaturas');
  const poster = document.querySelector('#poster');
  const zoom = document.querySelector('#zoom');
  const grande = zoom.querySelector('img');
  let atual = 0;

  function mostra(i) {
    atual = (i + artes.length) % artes.length;
    const [nome, alt] = artes[atual];
    poster.src = arq(`arte/post-${numero(atual + 1)}.webp`);
    poster.alt = alt;
    document.querySelector('#tituloArte').textContent = nome;
    document.querySelector('#numero').textContent = `${numero(atual + 1)} / ${numero(artes.length)}`;
    Array.from(lista.children).forEach((b, n) => b.setAttribute('aria-pressed', n === atual));
    if (zoom.open) amplia();
  }

  function amplia() {
    grande.src = poster.src;
    grande.alt = poster.alt;
    if (!zoom.open) zoom.showModal();
  }

  document.querySelector('#ampliar').onclick = amplia;
  document.querySelectorAll('[data-passo]').forEach(b => {
    b.onclick = () => mostra(atual + Number(b.dataset.passo));
  });
  zoom.onclick = e => { if (e.target === zoom) zoom.close(); };
  zoom.onkeydown = e => {
    if (e.key === 'ArrowLeft') mostra(atual - 1);
    if (e.key === 'ArrowRight') mostra(atual + 1);
  };

  // Nenhum pôster é transferido antes da primeira visita à galeria.
  return () => {
    if (lista.childElementCount) return;
    artes.forEach(([nome], i) => {
      const b = document.createElement('button');
      const img = new Image();
      img.src = arq(`arte/mini-${numero(i + 1)}.webp`);
      img.alt = nome;
      b.append(img);
      b.onclick = () => mostra(i);
      lista.append(b);
    });
    mostra(0);
  };
}
