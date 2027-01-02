#!/bin/sh
# Traz do projeto do jogo tudo o que o site usa. Rode quando o elenco, os campos, as telas ou o som mudarem.
#   sh tools/sincroniza.sh /f/GolfynGame
set -e
J=${1:?Diga onde esta o GolfynGame}
cp "$J"/ferramentas/prototipo/{core,campos,mundo,vexa}.js src/motor/ 2>/dev/null || for f in core campos mundo vexa; do cp "$J/ferramentas/prototipo/$f.js" src/motor/; done
cp "$J/arte/cabelos/fontes/salao/pinta.js" src/motor/
python3 tools/recursos.py "$J"
echo 'Pronto. Confira com: npm run dev'
