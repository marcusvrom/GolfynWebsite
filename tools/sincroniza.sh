#!/bin/sh
# Traz do projeto do jogo o que o site usa: motor (fisica, mundo, personagem) e a demo pronta.
J=${1:-/home/claude/jogo}; for f in core campos mundo vexa; do cp $J/src/$f.js src/motor/; done; (cd $J && python3 monta_demo.py "$OLDPWD")
