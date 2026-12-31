# Golfyn, o site

Uma tacada que atravessa a página. A Vexa bate quando a rolagem começa, a bola quica uma vez por capítulo e cai no copo no último, onde a demo começa. Three.js e Vite, sem framework de interface.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
npm run preview
```

## Antes de divulgar

- Links em `src/config.js`. Botão sem endereço não aparece. Sem Discord, o final avisa que o servidor está sendo montado.
- O endereço da prévia nas redes sociais vem de `SITE` em `vite.config.js`. Com domínio próprio: `SITE=https://seu.dominio/ npm run build`.
- No GitHub: Settings, Pages, Source: GitHub Actions. Todo envio à `main` publica.
- `…/#jogar` leva ao capítulo final, `…/#demo` abre a demo direto e `…/demo/` é a demo sozinha.

## Onde mexer

| Quero mudar | Arquivo |
|---|---|
| Textos das seções | `index.html` |
| Mágicas, elenco, campos, falas do Putz | `src/dados.js` |
| Ilhas, trajetória e câmera | `src/cena.js` |
| Laboratório do toque | `src/toque.js` |
| Cores, tamanhos, celular | `src/estilo.css` |

`src/motor/` e `public/demo/` são **gerados** a partir do projeto do jogo. Não edite aqui: mude no jogo e rode `sh tools/sincroniza.sh caminho/do/jogo`.

## Decisões

**Rolagem nativa por baixo.** A altura da página vira posição horizontal. Roda, trackpad, teclado e toque funcionam sem capturar eventos.

**Tudo é função da rolagem.** Bola, câmera e balanço do taco saem de um número só (`u`, em capítulos). Voltar desfaz. Só a dança final e as fichas usam relógio.

**Física de verdade no laboratório.** O capítulo do toque chama o mesmo núcleo do jogo.

**Demo sob demanda.** O código da demo só baixa quando a pessoa clica. O modelo da Vexa é o mesmo arquivo do site, então já vem do cache.

**Máquina fraca.** Se o quadro passa de 30 ms por muito tempo, a resolução cai em dois degraus. Sem WebGL, fica a arte de fundo.

## Licenças

Three.js: MIT. DM Sans e DM Mono: SIL Open Font License 1.1, textos em `public/fontes/`.
