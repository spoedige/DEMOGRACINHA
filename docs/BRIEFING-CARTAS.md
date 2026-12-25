# Encomenda de cartas para outra ferramenta (Gemini ou qualquer redator)

Divisão de trabalho: a outra ferramenta escreve texto. Motor, tela, testes e calibração ficam fora da encomenda.

## O que pode entregar
Um único arquivo novo em `data/catalogo/carreira/`, com o nome indicado no pedido. Só isso.

## O que não pode tocar
`public/index.html`, `tools/`, `tests/`, `wrangler.jsonc`, `netlify.toml` e os lotes já existentes. Não fazer commit na `main`. Postos e cargos novos vão como lista de sugestão no fim da resposta, porque mexem na escada.

## Onde faltam cartas
Cartas próprias (as que valem para até três cargos), hoje:

| Contexto | Quem é | Cartas próprias |
|---|---|---|
| `fora` | Sem cargo | 14 |
| `jov` | Militante Jr., 15 a 17 anos. Só escola, grêmio, família e partido; nada de cargo, bebida ou dívida | 12 |
| `bas` | Partido e gabinete | 13 |
| `lmu` | Vereador | 16 |
| `emu` | Prefeito | 28 |
| `nmu` | Secretaria municipal | 11 |
| `les` | Deputado estadual | 13 |
| `ees` | Governador | 23 |
| `nes` | Secretaria estadual | 12 |
| `lfe` | Deputado federal | 15 |
| `sen` | Senador | 13 |
| `efe` | Presidente da República | 24 |
| `nfe` | Ministério | 16 |
| `est` | Estatal e autarquia federal | 11 |
| `vic` | Vice | 9 |

Antes deste pedido, fazer os lotes de `docs/BRIEFING-RAMIFICACOES.md`, que são a prioridade e usam os arquivos 15 a 19. Este lote avulso passa a ser o `25-lote-9.txt`.

Pedido por lote: 30 cartas. Prioridade: `emu` 8, `lmu` 6, `bas` 5, `les` 5, `fora` 3, `nmu` 3. Um contexto por vez dá texto melhor que tudo de uma vez.

## Texto para colar
> Você vai escrever cartas para um jogo de carreira política brasileira. Leia `.claude/skills/escrever-cartas/SKILL.md` e siga o formato à risca. Leia também dez cartas de `data/catalogo/carreira/02-municipal.txt` para pegar o tom e não repetir tema.
> Cada carta é uma situação concreta, com lugar, prazo e dono, que só aquele cargo pode decidir. Duas ou três saídas, todas com custo. A manchete conta a consequência que ninguém pediu.
> Uma em cada três cartas planta uma semente (`>id@ciclos:chance`) e a carta plantada vem no mesmo arquivo, marcada com `so`.
> Proibido: travessão, pessoa real, sátira de partido, piada às custas de grupo, número oficial inventado, carta genérica do tipo "crise na saúde", e ids que já existam em `data/catalogo/carreira/`.
> Entregue só o arquivo `25-lote-9.txt`. Rode `node tools/carreira.js` e `node --test tests/carreira/*.test.js` e cole a saída completa dos dois, sem resumir. Se algo falhar, corrija a carta, nunca o verificador.

## Como conferir
A verificação é automática: o compilador recusa cargo errado, texto comprido, semente sem carta e travessão, e o teste de tela mede se cada carta cabe no celular. O que sobra para revisão humana é graça, realismo e repetição de tema.

Lição do lote 3: consequência (`so`) que supõe o cargo, como "a ponte que você contratou" na prefeitura, usa o mesmo `onde` da carta que a gerou. `onde=tod` só quando o texto vale para quem já deixou o cargo.
