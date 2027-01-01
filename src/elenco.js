// Coordenadas da prancha original de 1672 × 941. Cada recorte inclui o mascote.
const visuais = {
  vexa: {
    look: 'Volta Relâmpago', pet: 'Faísca', janela: '0 62 488 846',
    contorno: '0,0 422,0 451,342 466,390 473,421 486,440 487,456 441,566 383,589 395,941 0,941',
  },
  tilt: {
    look: 'Fase Secreta', pet: 'Pulo', janela: '396 62 441 846',
    contorno: '422,0 795,0 800,349 810,370 831,416 827,480 790,636 726,786 735,941 395,941 383,589 441,566 487,456 486,440 473,421 466,390 451,342',
  },
  dona: {
    look: 'Jardim Campeão', pet: 'Flora', janela: '733 62 522 846',
    contorno: '795,0 1175,0 1175,344 1255,346 1255,506 1187,522 1153,800 1153,941 735,941 726,786 790,636 827,480 831,416 810,370 800,349',
  },
  lume: {
    look: 'Virada Astral', pet: 'Umbra', janela: '1147 62 525 846',
    contorno: '1175,0 1672,0 1672,941 1153,941 1153,800 1187,522 1255,506 1255,346 1175,344',
  },
};

export function montaElenco(elenco, arq, clique) {
  const painel = document.querySelector('#elenco');
  const retrato = painel.querySelector('#retrato');
  const original = painel.querySelector('#original');
  const troca = painel.querySelector('#trocaLook');
  const opcoes = painel.querySelector('#eleB');
  const atalhos = document.querySelector('#atalhos');
  let atual = elenco[0], pinball = true;

  function exibe() {
    const p = atual, arte = visuais[p.id];
    painel.style.setProperty('--acento', p.cor);
    painel.querySelector('#eleT').innerHTML = `
      <h3>${p.nome}</h3>
      <p>${p.quem}</p>
      <p><strong>${p.poder}.</strong> ${p.faz}</p>
      <p class="detalhe">${pinball ? `<small>Look</small> ${arte.look} <span>✦</span> <small>Mascote</small> ${arte.pet}` : 'Visual original'}</p>`;
    retrato.setAttribute('viewBox', arte.janela);
    retrato.querySelector('polygon').setAttribute('points', arte.contorno);
    retrato.setAttribute('aria-label', `${p.nome} com o visual ${arte.look} e o mascote ${arte.pet}`);
    retrato.style.display = pinball ? '' : 'none';
    original.hidden = pinball;
    if (!pinball) {
      original.alt = p.nome + ' com o visual original';
      original.src = arq('img/' + p.id + '.webp');
    }
    troca.textContent = pinball ? 'Ver original' : 'Ver Circuito Pinball';
    for (const b of opcoes.children) b.setAttribute('aria-pressed', b.dataset.id === p.id);
  }

  for (const p of elenco) {
    const b = document.createElement('button');
    b.textContent = p.nome;
    b.dataset.id = p.id;
    b.onclick = () => { atual = p; exibe(); clique(); };
    opcoes.append(b);

    const a = document.createElement('a');
    a.href = '#elenco';
    a.setAttribute('aria-label', 'Conhecer ' + p.nome);
    a.innerHTML = `<span>${p.nome} ↗</span>`;
    a.onclick = () => { atual = p; pinball = true; exibe(); };
    atalhos.append(a);
  }
  troca.onclick = () => { pinball = !pinball; exibe(); clique(); };
  exibe();
}
