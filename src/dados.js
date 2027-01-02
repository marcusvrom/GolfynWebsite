export const CAPITULOS = [['inicio', 'Início'], ['talo', 'No talo'], ['magicas', 'Mágicas'], ['elenco', 'Elenco'], ['galeria', 'Galeria'], ['ilha', 'Ilha'], ['clube', 'Clube'], ['baixar', 'Baixar']];
// cada magica leva uma tacada que funciona na fisica do jogo: campo, taco, forca e contato
export const MAGICAS = [
  { id: 're', nome: 'Ré', campo: 4, cor: '#3cc8f0', taco: 'f5', forca: 0.8, cx: 0, cy: 0, txt: 'Passa do buraco, patina no lugar e volta rolando. Quanto mais embaixo o toque, mais ela volta.' },
  { id: 'meteoro', nome: 'Meteoro', campo: 7, cor: '#ff3b2f', taco: 'w1', forca: 0.735, cx: 0, cy: -0.4, txt: 'Sobe, para no ar e desaba reto. Crava onde cair. Com o copo perto, a cratera engole.' },
  { id: 'cometa', nome: 'Cometa', campo: 2, cor: '#ffd83d', taco: 'f5', forca: 0.65, cx: 0, cy: -0.3, txt: 'Sai rasante, passa por baixo do letreiro e só depois sobe.' },
  { id: 'coelho', nome: 'Coelho', campo: 3, cor: '#ff86be', taco: 'f5', forca: 0.78, cx: 0, cy: 0, txt: 'Tocou o chão, pulou. Três quiques longos, um atrás do outro.' },
  { id: 'serpente', nome: 'Serpente', campo: 5, cor: '#b06bff', taco: 'w3', forca: 0.8, cx: 0, cy: 0, txt: 'Abre para um lado, cruza para o outro e volta à linha. As torres que se virem.' },
];
export const BURACOS = [
  { nome: 'Ficha na fenda', par: 3, metros: 150, txt: 'O fliperama fecha a linha reta. Passe por cima ou contorne.', rotas: [{ nome: 'Por cima', cor: '#ff3b2f', taco: 'f5', forca: 0.95, cx: 0, cy: -0.8, rumo: 0 }, { nome: 'Contornando', cor: '#3cc8f0', taco: 'w1', forca: 0.7, cx: 0.9, cy: 0.4, rumo: 0.2 }] },
  { nome: 'WASD', par: 4, metros: 288, txt: 'A faixa dá a volta. As teclas cortam caminho, e a acesa joga a bola para cima.', rotas: [{ nome: 'Pela tecla acesa', cor: '#ff3b2f', taco: 'w3', forca: 0.9, cx: -0.5, cy: 0, rumo: 0 }, { nome: 'Pela faixa', cor: '#3cc8f0', taco: 'w3', forca: 0.95, cx: 0, cy: 0.4, rumo: 0.2 }] },
  { nome: 'Por baixo do letreiro', par: 4, metros: 316, txt: 'O letreiro barra a bola alta. Passe rasante, ou use o Cometa.', rotas: [{ nome: 'Rasante', cor: '#3cc8f0', taco: 'w3', forca: 0.95, cx: 0.5, cy: 0.4, rumo: 0.1 }, { nome: 'Com o Cometa', cor: '#ff3b2f', taco: 'f5', forca: 0.65, cx: 0, cy: -0.3, rumo: 0, magia: 'cometa' }] },
];
// telas do jogo, sem retoque. Saem das conferencias da Unity por tools/recursos.py
export const TELAS = [
  { id: 'lobby', nome: 'Lobby', txt: 'Sua personagem, seu mascote e quem aceitou o convite, no mesmo palco. Cutuque que eles respondem.', alt: 'Lobby do Golfyn com a Vexa, o Tilt de uma amiga e o Putz' },
  { id: 'sala', nome: 'Sala', txt: 'Até três pessoas por sala. Ninguém por perto? Abra uma e comece sozinho.', alt: 'Sala com três pessoas prontas e os três buracos do circuito' },
  { id: 'partida', nome: 'Partida', txt: 'Trinta segundos por vez, e quem está mais longe joga primeiro. Os amigos ficam ao lado do tee, olhando.', alt: 'Partida em grupo no buraco Ficha na fenda, com a Vexa na vez' },
  { id: 'praca', nome: 'Praça', txt: 'Passeie, faça pose e espie o visual dos outros antes de voltar para o campo.', alt: 'Praça com o monumento da bola, a loja e as salas' },
  { id: 'loja', nome: 'Loja', txt: 'Roupas, tacos, bolas e mascotes, com provador. Você paga com fichas ganhas jogando, sem sorteio, e nada muda a tacada.', alt: 'Loja com oito itens e a Vexa no provador' },
  { id: 'passe', nome: 'Passe', txt: 'Órbita Neon é gratuito do primeiro ao último nível. Nenhum nível é vendido.', alt: 'Passe Órbita Neon completo, com seis recompensas' },
];
export const PUTZ = { torto: ['Essa foi para outro fuso.', 'Recalculando a rota.', 'Atalho por dentro? Hoje não.'], vergonha: ['Foi buscar peixe.', 'A grama sentiu.', 'Faltou só tudo.'], bom: ['Quase. Dói mais, né?', 'Chegou perto. O copo viu.'] };
