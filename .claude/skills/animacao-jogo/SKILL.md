---
name: animacao-jogo
description: Criar ou revisar animação, som e movimento no DEMOGRACINHA (public/index.html). Use ao mexer em transição de carta, apuração, medidores, confete, carimbo ou som.
---

# Animação no DEMOGRACINHA

Movimento só entra para responder a uma destas perguntas do jogador: o que mudou, quem ganhou, o que vem agora. Se não responde a nenhuma, sai.

## Regras
1. Animar só `transform` e `opacity`. Nunca altura, margem ou posição: o painel `.pn` tem altura fixa e os testes conferem.
2. Durações: toque 0,18 s; carta 0,3 a 0,45 s; suspense de aposta até 1,2 s; apuração até 5 s com 2º turno. Nada em laço, fora o piscar das janelas da capa e o cursor da urna.
3. Curvas: `--mola` para o que chega com peso (carta, carimbo); `--sai` para o resto. Não criar outras.
4. O resultado é decidido pelo motor antes da animação. A tela só revela. Sorteio visual usa `acaso()`, nunca o RNG da partida.
5. Todo suspense tem saída: com `prefers-reduced-motion` (`calmo`) o estado final aparece de imediato, sem confete nem espera.
6. Linha do tempo, medidores e manchete não podem entregar o resultado antes da revelação.
7. Som é sintetizado em `SOM`, curto e com volume até 0,05. Respeita o botão de som. Sem arquivo de áudio.

## Roteiro
1. Localizar `/* == UI == */` com `grep -n`; não ler o arquivo inteiro.
2. Escrever o estado final primeiro; a animação parte de outro lugar até ele (`from`), com `backwards`.
3. Usar `ocupado` para travar toque duplo durante a sequência.
4. Conferir a 360x640 e 390x844: `node --test tests/carreira/tela.test.js`.
