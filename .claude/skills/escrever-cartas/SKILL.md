---
name: escrever-cartas
description: Escrever ou revisar cartas de carreira do DEMOGRACINHA em data/catalogo/carreira/*.txt. Use ao criar evento, jogada da oposição, consequência ou posto novo.
---

# Cartas de carreira

Fonte: `data/catalogo/carreira/*.txt`. Depois de editar, `node tools/carreira.js` confere e embute em `public/index.html`.

## Formato
```
@id onde=lmu,les ic=onibus [tipo=opo|jus|orig|rara|golpe] [se=condição] [so]
Título | Situação em até 135 letras
- Rótulo :: pop+6 cx-4 >semente@2:60 :: Manchete do dia seguinte
- Aposta :: 45% pop+9 :: Deu certo // opo+6 risco+4 :: Deu errado
```
`voto=sim:0` no cabeçalho abre o plenário quando a opção 0 (aposta) é escolhida; regras `sim`, `q35`, `cai` e `fica`. Só use quando algo vai a voto na carta.
`onde` é obrigatório e aceita: fora bas lmu emu nmu les ees nes lfe sen efe nfe est vic, ou os grupos leg exe nom man tod. `tipo=orig` exige `se=origem:id` e é a carta exclusiva da profissão. `tipo=rara` é o achado: aceita uma última linha `* fato real` (até 130 letras), sem nome de pessoa ou partido e com fonte em `docs/fontes-raras.md`. Outros tipos: `imp` (imprensa), `ext` (política externa, só efe, ees e nfe), `afi` (quem o jogador apadrinhou, efeito `le`, `{afilhado}`) e `her` (carreira anterior, `se=antigo`). Condição `se=sujo` é de quem tem rastro. Histórias em três níveis: `docs/BRIEFING-RAMIFICACOES.md`. O contexto `dit` é só do regime. `so` marca carta que só aparece como consequência. Limites: título 40, texto 135, rótulo 30, manchete 92.

## Antes de escrever
1. Quem ocupa esse cargo pode tomar essa decisão? Em nmu, nes, nfe e est, assunto específico (obra, escola, hospital, estrada) exige `se=pasta:x`; sem isso, a carta cai na pasta errada. Contexto `jov` é de quem tem 15 a 17 anos: escola, grêmio, família; nada de cargo, bebida ou dívida. Vereador fiscaliza e vota. Prefeito executa. Presidente de estatal não vota projeto. Se a dúvida existe, a carta está no cargo errado.
2. O problema tem dono, prazo e lugar? "Crise na saúde" não serve. "O tomógrafo está na caixa há oito meses" serve.
3. As duas saídas custam alguma coisa? Se uma é claramente melhor, reescrever.

## Ao escrever
- O rótulo é um verbo com objeto e cabe em três ou quatro palavras.
- A manchete conta a consequência que ninguém pediu, com uma virada. Sem moral da história.
- Uma em cada três cartas deve plantar semente. A consequência volta ciclos depois e cita a escolha.
- Cada baralho precisa de saída honesta, desonesta, conciliadora, brigona, populista e técnica. Nenhuma é a certa.
- Sem pessoa real, sátira de partido só em `29-militancia.txt` (`tipo=mil`, `se=partido:`), nunca sobre fé, sem piada às custas de grupo, sem travessão, sem número oficial inventado.

## Conferir
`node tools/carreira.js --verificar` e `node --test tests/carreira/*.test.js` (o teste de tela mede se toda carta cabe a 360x640).

## Recursos do 14º pedido

- `rede+N` ou `rede-N`: seguidores. `se=arq:out,sal,fe,vil`: carta só de quem tem o arquétipo (outsider, salvador, fé família e pátria, vilão).
- `!urna:N`: soma N na próxima eleição. `!trai`, `!posto:id` e `!rompe` são reservados às cartas `z-` de `32-arquetipos.txt`.
- `tipo=fixa` depende de regra no motor: carta nova com esse tipo nunca aparece sem ela. Não usar em lote.
- `se=auge>N` ou `se=auge<N`: maior posto da carreira (2 vereador, 4 prefeito, 6 senador ou ministro, 7 governador, 9 presidente). Carta de vida de iniciante leva `auge<4`; pós-cargo fica em `40-pos-cargo.txt`.
