// O elenco, com as falas, os rostos e os tempos das fichas do jogo (Vexa.cs, Tilt.cs, Nena.cs e Lume.cs).
// caras: [segundo do clipe, olhos, boca]. Ninguem tem vantagem: no jogo, a escolha e so de jeito.
export const ELENCO = [
  {
    id: 'vexa', nome: 'Vexa', apelido: 'Olho do furacão', look: 'Uniforme original', pinball: 'Volta relâmpago', pet: 'Faisca', petNome: 'Faísca',
    quem: 'Prodígio do golfe de rua. Joga bonito e sabe disso.', cor: '#2f5bff', cor2: '#ff3b2f', risco: true, repouso: ['firme', 'sorriso'], olhosY: 0.105, olhosZ: 0.09,
    lobby: ['E aí, bora?', 'Cutuca de novo pra ver.', 'Tô aquecida desde ontem.', 'O Putz disse que hoje sai um de primeira.', 'Esse lugar ficou a minha cara.'],
    dePrimeira: 'De primeira! Viu essa?', gestos: ['Soco puxado', 'Poeira no ombro', 'Solo de guitarra'],
    caras: {
      Entrada: [[0, 'feliz', 'grito']],
      Comemora: [[0, 'bravo', 'foco'], [0.42, 'bravo', 'grito'], [0.8, 'feliz', 'grito'], [1.5, 'firme', 'sorriso']],
      Vitoria: [[0, 'lado', 'sorriso'], [0.3, 'fechado', 'sorriso'], [1.1, 'firme', 'sorriso'], [1.42, 'piscada', 'sorriso'], [1.95, 'firme', 'sorriso']],
      Show: [[0, 'bravo', 'dentes'], [0.62, 'feliz', 'grito'], [1.9, 'bravo', 'dentes'], [3.2, 'feliz', 'grito']],
    },
  },
  {
    id: 'tilt', nome: 'Tilt', apelido: 'Atalho', look: 'Moletom de sempre', pinball: 'Fase secreta', pet: 'Pulo', petNome: 'Pulo',
    quem: 'Rato de fliperama. Treina golfe como quem faz speedrun.', cor: '#7a2fd0', cor2: '#ffd83d', repouso: ['firme', 'neutra'], olhosY: 0.078, olhosZ: 0.112,
    talo: ['firme', 'foco'], perto: 1, lobby: ['Hm?', 'Tô ouvindo música.', 'Dormi três horas. Recorde.', 'Cutuca de novo que eu ligo o mudo.', 'O caminho reto é pra quem tem pressa.'],
    dePrimeira: 'Ué. Entrou.', gestos: ['Bocejo e continência', 'Agacha e faz paz', 'Esmaga-botão'],
    caras: {
      Entrada: [[0, 'fechado', 'neutra'], [0.72, 'firme', 'neutra'], [0.95, 'lado', 'torta']],
      Comemora: [[0, 'firme', 'neutra'], [0.3, 'fechado', 'oh'], [1.08, 'firme', 'neutra'], [1.6, 'lado', 'torta'], [2.3, 'firme', 'neutra']],
      Vitoria: [[0, 'firme', 'neutra'], [0.55, 'fechado', 'oh'], [1.2, 'firme', 'foco'], [2.7, 'fechado', 'neutra']],
      Show: [[0, 'firme', 'neutra'], [0.6, 'bravo', 'dentes'], [1.45, 'bravo', 'foco'], [2.2, 'bravo', 'grito'], [2.66, 'surpreso', 'oh'], [3.5, 'firme', 'foco'], [4, 'lado', 'torta']],
    },
  },
  {
    id: 'nena', nome: 'Tia Nena', apelido: 'Quique de ouro', look: 'Florida de domingo', pinball: 'Jardim campeão', pet: 'Flora', petNome: 'Flora',
    quem: 'Lenda aposentada. Voltou porque estava entediada.', cor: '#ff3b2f', cor2: '#b892f0', risco: true, repouso: ['firme', 'sorriso'], olhosY: 0.104, olhosZ: 0.13, haste: 0.8,
    talo: ['fechado', 'neutra'], taloFim: ['lado', 'sorriso'], perto: 0.72, lado: 0.12, semTaco: ['Entrada', 'Show'],
    lobby: ['Já almoçou, meu bem?', 'Ganhei isso aqui antes de você nascer.', 'Cutuca direito, menino.', 'Aposentada, não parada.', 'Me chama de senhora só no placar.'],
    dePrimeira: 'De primeira. Como em 78.', gestos: ['Manda beijo', 'Gargalhada', 'Discoteca de 78'],
    caras: {
      Entrada: [[0, 'fechado', 'foco'], [0.86, 'feliz', 'grito']],
      Comemora: [[0, 'firme', 'sorriso'], [0.3, 'fechado', 'sorriso'], [0.98, 'piscada', 'oh'], [1.55, 'firme', 'sorriso']],
      Vitoria: [[0, 'firme', 'sorriso'], [0.34, 'feliz', 'grito'], [2.05, 'lado', 'sorriso'], [2.45, 'firme', 'sorriso']],
      Show: [[0, 'lado', 'sorriso'], [0.3, 'fechado', 'sorriso'], [1.3, 'firme', 'sorriso'], [2.34, 'feliz', 'grito'], [3.6, 'piscada', 'grito']],
    },
  },
  {
    id: 'lume', nome: 'Lume', apelido: 'Mapa astral', look: 'Céu de bolso', pinball: 'Virada astral', pet: 'Umbra', petNome: 'Umbra',
    quem: 'Astrônomo quieto que calcula tudo pelas estrelas.', cor: '#2b2a8f', cor2: '#ffd83d', repouso: ['firme', 'neutra'], olhosY: 0.104, olhosZ: 0.075,
    talo: ['firme', 'neutra'], taloFim: ['piscada', 'fala'], perto: 0.9, lado: 0.05, semTaco: ['Show'],
    lobby: ['Plutão me deve uma tacada.', 'Não é aura. É iluminação.', 'Hoje o céu está a favor. Eu chequei.', 'Encostou no chapéu, perdeu a órbita.', 'Falo pouco. O placar fala o resto.'],
    dePrimeira: 'Estava escrito. Eu escrevi.', gestos: ['Dedos na aba', 'Linha no céu', 'Planeta em órbita'],
    caras: {
      Entrada: [[0, 'fechado', 'neutra'], [1.05, 'firme', 'neutra']],
      Comemora: [[0, 'firme', 'neutra'], [0.75, 'fechado', 'neutra'], [1.6, 'firme', 'foco']],
      Vitoria: [[0, 'firme', 'neutra'], [0.45, 'lado', 'neutra'], [1.5, 'firme', 'foco'], [2.34, 'fechado', 'neutra'], [2.85, 'firme', 'foco']],
      Show: [[0, 'firme', 'neutra'], [2.3, 'fechado', 'neutra'], [3.45, 'firme', 'neutra'], [3.74, 'piscada', 'fala']],
    },
  },
];
