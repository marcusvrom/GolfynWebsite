# Golfyn, o site

A capa ilustrada dá acesso à Vexa em 3D, às tacadas mágicas e à demo solo. Na viagem pelas ilhas, a bola quica uma vez por capítulo e cai no copo no último. Three.js e Vite, sem framework de interface.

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
- `…/#jogar` leva ao capítulo final, `…/#demo` abre a demo direto e `…/demo/` é a demo sozinha.

## Baixar e criar conta

`conta/` é a página de download e de conta. Ela fala direto com o servidor do jogo, no endereço que está em `public/baixar/versao.json`: cria a conta, mostra o código de recuperação e troca a senha de quem esqueceu. Nada passa pelo GitHub.

`public/baixar/` é o que o launcher lê:

| Arquivo | O que é | Quem escreve |
|---|---|---|
| `versao.json` | Versão atual, endereço do ZIP e a soma de cada arquivo | `launcher/publica.sh`, no GolfynGame |
| `GolfynLauncher.exe` | O launcher que a pessoa baixa | `launcher/publica.sh` |
| `novidades.json`, `destaque.jpg` | As notícias da primeira tela | Você, à mão. Até quatro linhas |

Publique versão nova sempre pelo `publica.sh`: ele põe o ZIP no Release antes de o site apontar para ele. Mudou só um texto ou uma notícia? `git push` basta.

## Onde mexer

| Quero mudar | Arquivo |
|---|---|
| Textos das seções | `index.html` |
| Página de conta e download | `conta/index.html`, `src/conta.js`, `src/conta.css` |
| Mágicas, elenco, campos, falas do Putz | `src/dados.js` |
| Ilhas, trajetória e câmera | `src/cena.js` |
| Laboratório do toque | `src/toque.js` |
| Cores, tamanhos, celular | `src/estilo.css` e `src/pinball.css` |
| Looks e mascotes | `src/elenco.js` e `public/img/pinball.webp` |

`src/motor/` e `public/demo/` são **gerados** a partir do projeto do jogo. Não edite aqui: mude no jogo e rode `sh tools/sincroniza.sh caminho/do/jogo`.

## Decisões

**Circuito Pinball.** Capa, elenco e Clube reutilizam a mesma prancha de 1672 × 941. Se a arte mudar, ajuste as janelas e os contornos SVG em `src/elenco.js` e as colunas de `#atalhos` em `src/pinball.css`.

**Rolagem nativa por baixo.** A rolagem vertical desloca os capítulos na horizontal. Ao terminar o gesto, o conteúdo se alinha à tela. O menu inferior também abre a lista de capítulos no celular.

**Trajetória ligada à rolagem.** Bola, câmera e balanço do taco saem de um número só (`u`, em capítulos). Voltar desfaz. Só a dança final e as fichas usam relógio.

**Física de verdade no laboratório.** Os seis tacos usam o núcleo do jogo. O putter rola no green. A linha tracejada representa o contato central com o taco selecionado.

**Demo sob demanda.** O código da demo só baixa quando a pessoa clica. O modelo da Vexa é compartilhado com a cena do site. O botão de desafio compartilha o link para a demo solo ou permite copiá-lo.

**Máquina fraca.** Se o quadro passa de 30 ms por muito tempo, a resolução cai em dois degraus. Sem WebGL 2, a página mantém a arte e oferece os vídeos no lugar da demo. Com movimento reduzido, a cena 3D só carrega se a pessoa pedir e os vídeos começam pausados.

## Verificação rápida

- Abra a capa e teste a alternância entre ilustração e 3D. Use a roda, as setas e o índice de capítulos.
- Na capa, selecione cada dupla. Confira o nome, o mascote e a troca entre visual original e Circuito Pinball.
- Em Tacos, mova o ponto de contato com o mouse ou as setas e troque de taco. Confira os gráficos e as medidas.
- Troque as cinco mágicas, pause os vídeos e confira os dois momentos em No talo.
- No Clube, alterne entre a praça, os looks e os tacos Pista Veloz. As imagens são conceituais; os recursos já estão na pré-alfa de PC.
- Em `conta/`, confira o estado do servidor, as duas abas e o download. Criar conta de verdade grava no servidor publicado.
- Abra a demo pelo botão e pelo link compartilhado, inicie a partida e volte ao site.

## Licenças

Three.js: MIT. DM Sans e DM Mono: SIL Open Font License 1.1, textos em `public/fontes/`.
