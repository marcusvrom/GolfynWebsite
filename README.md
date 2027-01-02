# Golfyn, o site

Oito partes, uma por tela. A capa, os retratos e a galeria usam as ilustrações do Golfyn. Os modelos, a física, os mapas, o som e as telas vêm do GolfynGame. Three.js e Vite, sem framework de interface.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
npm run preview
```

## Antes de divulgar

- Links em `src/config.js`. Botão sem endereço não aparece.
- O endereço da prévia nas redes sociais vem de `SITE` em `vite.config.js`. Com domínio próprio: `SITE=https://seu.dominio/ npm run build`.
- No GitHub: Settings, Pages, Source: GitHub Actions. Todo envio à `main` publica.
- Cada parte tem endereço: `#inicio`, `#talo` (a demo), `#magicas`, `#elenco`, `#galeria`, `#ilha`, `#clube`, `#baixar`. Os links antigos (`#demo`, `#jogar`, `demo/` e os outros) continuam valendo.

## Baixar e criar conta

`conta/` é a página de download e de conta. Ela fala direto com o servidor do jogo, no endereço que está em `public/baixar/versao.json`: cria a conta, mostra o código de recuperação e troca a senha de quem esqueceu. Nada passa pelo GitHub.

`public/baixar/` é o que o launcher lê:

| Arquivo | O que é | Quem escreve |
|---|---|---|
| `versao.json` | Versão atual, endereço do ZIP e a soma de cada arquivo | `launcher/publica.sh`, no GolfynGame |
| `GolfynLauncher.exe` | O launcher que a pessoa baixa | `launcher/publica.sh` |
| `novidades.json`, `destaque.jpg` | As notícias da primeira tela | Você, à mão. Até quatro linhas |

Publique versão nova sempre pelo `publica.sh`: ele põe o ZIP no Release antes de o site apontar para ele. Mudou só um texto ou uma notícia? `git push` basta. A versão, o tamanho e a novidade que o site mostra são lidos daqui.

## Onde mexer

| Quero mudar | Arquivo |
|---|---|
| Textos fixos das partes | `index.html` |
| Mágicas, buracos, telas do Clube, falas do Putz | `src/dados.js` |
| Falas, rostos e gestos de cada personagem | `src/fichas.js` |
| Cores, tamanhos, celular | `src/estilo.css` |
| Navegação e o que cada parte faz | `src/main.js` |
| Cena do NO TALO | `src/talo.js` |
| Tacada, voo e câmera | `src/jogada.js` |
| Página de conta e download | `conta/index.html`, `src/conta.js`, `src/conta.css` |

## O que vem do jogo

Não edite aqui: mude no jogo e rode `sh tools/sincroniza.sh /f/GolfynGame`.

| Pasta | Origem |
|---|---|
| `src/motor/` | Física, campos, mundo e personagem do protótipo, e o porte do shader da Unity |
| `public/modelos/` | Os quatro personagens e a roupa do Circuito Pinball, comprimidos (até 810 KB cada) |
| `public/telas/` | Capturas do jogo |
| `public/som/` | Discos e efeitos |

O script precisa de Python 3 com `numpy`, `soundfile` e `pillow`, e do `ffmpeg` no PATH. Para refazer os retratos do elenco, a capa de espera e a imagem das redes, rode `python3 tools/retratos.py http://localhost:5173/` com o site no ar. Ele usa o Playwright.

## Decisões

**Ilustração e jogo.** A capa alterna entre a arte e o lobby em 3D. Os retratos abrem a ficha do golfista, que também entra na demo. A força é igual para todos. O Clube mostra capturas da pré-alfa. Sem WebGL, o elenco usa os retratos ilustrados.

**Galeria.** Os seis pôsteres vêm do pacote de Instagram. As miniaturas e o primeiro pôster são carregados ao entrar na galeria. Para acrescentar uma arte, inclua a descrição em `src/galeria.js` e os pares numerados `mini-NN.webp` e `post-NN.webp` em `public/arte/`. A folha `rostos.webp` tem duas linhas, com Vexa e Tilt acima de Tia Nena e Lume. O script de retratos do jogo não altera essa pasta.

**A demo é o toque.** Começar, travar a força e bater, com a volta de 750 ms do jogo. A janela de acerto é mais folgada que a real, porque é a primeira tacada de muita gente. Travar no azul leva a bola ao copo; o resto é a física que decide.

**NO TALO ao vivo.** A cena roda com a personagem escolhida, como no jogo. Não é vídeo.

**Rolagem nativa por baixo.** Cada tela de rolagem é uma parte. O corte inclinado acompanha o dedo entre vizinhas e dura 0,6 s quando se pula pelo menu.

**Máquina fraca.** Se o quadro passa de 34 ms por muito tempo, a resolução cai em até dois degraus. Sem WebGL 2, entram imagens no lugar das cenas e um aviso no lugar da demo. Com movimento reduzido, o corte some e a mágica só voa quando a pessoa pede.

## Verificação rápida

- Passe pelas oito partes com a roda, as setas e o menu. No celular, com o dedo.
- Abra o elenco pelos quatro retratos, alterne a capa em 3D e teste a galeria ampliada com as setas e Esc.
- Na demo, acerte uma e erre três: cedo, tarde e com pouca força. Troque de personagem e acerte de novo.
- Lance as cinco mágicas. Troque taco e ponto de contato.
- No elenco, veja as duas roupas e as comemorações dos quatro.
- Ligue o som e troque de parte: o disco muda.
- Em `conta/`, confira o estado do servidor, as duas abas e o download. Criar conta de verdade grava no servidor publicado.

## Licenças

Three.js: MIT. DM Sans e DM Mono: SIL Open Font License 1.1, textos em `public/fontes/`. As outras estão em `public/licencas.txt`.
