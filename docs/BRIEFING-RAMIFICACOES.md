# Encomenda de histórias com ramificação (Gemini ou qualquer redator)

Complementa `docs/BRIEFING-CARTAS.md`: valem as mesmas regras, os mesmos limites e a mesma conferência. Entrega: um arquivo novo por vez, começando em `data/catalogo/carreira/15-lote-4.txt`. Motor, tela, ferramentas e testes ficam fora.

## O problema
Hoje 101 histórias têm dois capítulos e só oito têm três. A escolha volta uma vez e morre. Queremos escolhas que abram caminhos diferentes e cobrem anos depois.

## Formato da ramificação
`>id@ciclos:chance` planta a carta seguinte. Ciclo são dois anos. Cada opção pode plantar uma carta diferente, e a carta plantada leva `so` no cabeçalho. Exemplo completo, já aceito pelo verificador:

```
@k-ponte onde=emu ic=obra
Ponte pela metade | A empreiteira da ponte pede aditivo em dezembro. Sem ele, a obra para no meio do rio.
- Assinar o aditivo :: cx-8 obra+1 risco+4 >k-ponte-nota@2:80 :: Ponte chega à outra margem com três placas de inauguração
- Romper o contrato :: hon+1 pop-5 opo+4 >k-ponte-parada@2:80 :: Moradores batizam a obra de trampolim

@k-ponte-nota onde=emu so ic=documento
A nota da ponte | O aditivo cobrou concreto para duas pontes. A cidade tem uma. O fiscal quer uma explicação até sexta.
- Entregar a empreiteira :: hon+2 cx+4 part-5 >k-ponte-delacao@2:70 :: Empreiteiro promete contar tudo, inclusive o churrasco
- Procurar a outra ponte :: com+1 risco+8 :: Comissão navega o rio por quatro horas e volta sem ponte

@k-ponte-parada onde=emu so ic=obra
Trampolim oficial | O meio da ponte virou ponto de pesca. A associação pede banco, sombra e iluminação.
- Fazer o mirante :: cx-3 pop+6 :: Cidade inaugura a única ponte que só tem ida
- Retomar a obra :: cx-9 obra+1 pop+3 :: Pescadores fazem abaixo-assinado contra a ponte

@k-ponte-delacao onde=tod so ic=martelo
O empreiteiro falou | O dono da empreiteira entregou uma agenda. O seu nome aparece ao lado da palavra "churrasco".
- Mostrar o recibo :: hon+1 risco-6 pop+3 :: {nome} comprova que levou a própria linguiça
- Negar a agenda :: com~42 risco-4 :: Perícia conclui que a letra é de outra pessoa // risco+12 pop-5 :: Agenda tem foto na página seguinte
```

## Regras da árvore
1. Três níveis: 1 carta de abertura, 2 cartas no meio (uma por escolha), 1 ou 2 finais. De 4 a 5 cartas por história.
2. Os caminhos têm de ser diferentes no assunto. Se as duas escolhas levam à mesma cobrança, é uma história só.
3. Abertura e meio usam o `onde` do cargo. O final usa `onde=tod` e texto que sirva para quem já deixou o cargo: nada de "seu gabinete" ou "sua prefeitura".
4. O final cita um detalhe concreto da abertura (o churrasco, o número da placa, o nome da rua).
5. Chance entre 60 e 90, prazo de 1 a 3 ciclos. Nunca fechar círculo: o verificador recusa.
6. Em `nmu`, `nes`, `nfe` e `est`, carta de assunto específico leva `se=pasta:x` (valores na oitava coluna de `postos`, em `00-mundo.json`). O verificador recusa sem isso.
7. Id novo começa com `k-` e não repete id existente.

## Tipos novos que aceitam carta
| Tipo | Onde aparece | Particularidade |
|---|---|---|
| `tipo=imp` | Todos os cargos | Imprensa. Usa `im`, a relação com jornalistas, que abafa ou aumenta crises |
| `tipo=ext` | `efe`, `ees`, `nfe` | Política externa. Ministérios: `se=pasta:exterior`, `defesa`, `agro` ou `saude`. País sempre inventado ou "o vizinho" |
| `tipo=afi` | Todos | Quem você apadrinhou. Usa `le` (lealdade) e o nome `{afilhado}` sem gênero fixo |
| `se=sujo` | Todos | Só para quem já tem rastro. Humor de submundo, sem facção real e sem ensinar crime |

## Lotes, um por pedido
1. (Entregue.) `15-lote-4.txt`: 6 histórias em três níveis para quem está sem cargo e no partido (`fora`, `bas`). É onde o jogo mais repete.
2. (Entregue.) `16-lote-5.txt`: 12 cartas de imprensa e 6 da oposição (`tipo=opo`).
3. `17-lote-6.txt`: 6 histórias para presidente e ministérios, metade com `tipo=ext`.
4. `18-lote-7.txt`: 6 histórias para secretarias (`nmu`, `nes`).
5. `19-lote-8.txt`: 10 cartas `se=sujo` e 8 de quem você apadrinhou.

## Texto para colar
> Leia `docs/BRIEFING-RAMIFICACOES.md`, `docs/BRIEFING-CARTAS.md` e `.claude/skills/escrever-cartas/SKILL.md`. Leia também `data/catalogo/carreira/01-fora-e-bastidor.txt` para não repetir tema. Escreva o lote 1 da lista: `data/catalogo/carreira/15-lote-4.txt`, com 6 histórias de três níveis. Antes do arquivo, mostre a árvore de cada história em uma linha por caminho. Rode `node tools/carreira.js` e cole a saída completa: a contagem de histórias com 3 capítulos tem de subir em 6 ou mais. Suba só esse arquivo, em uma branch chamada `cartas/lote-4`, sem commit na `main`.
