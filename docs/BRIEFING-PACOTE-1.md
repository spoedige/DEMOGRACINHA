# Briefing do Pacote 1: leis que voltam e noite da derrota

Leia antes: `CLAUDE.md`, `.claude/skills/escrever-cartas/SKILL.md`, as decisões 239 e 240 e as cartas-modelo de `data/catalogo/carreira/49-leis.txt`. Entregue só `data/catalogo/carreira/50-leis-2.txt`, na branch `cartas/lote-12`, criada a partir da `main`. Não mexa em código, em `public/` nem nas cartas que já existem.

## 1. Leis (`tipo=lei`)
- Id: `lei-nome`, uma palavra, só letras minúsculas sem acento. Ids já usados: placa, silencio, piso, farol, ponto, fogos.
- `onde=`: lei de `lmu`, `les`, `lfe`, `sen` ou `leg`; decreto de `emu`, `ees`, `efe` ou `exe`. Nunca os dois na mesma carta.
- A opção que aprova leva `+lei-nome`. Pode haver duas (texto inteiro e versão aguada). Recusar não leva marca.
- Lei do Legislativo: a opção 0 é aposta (`base~52`) e o cabeçalho leva `voto=sim:0`. Decreto não vai a voto.
- Assunto do tamanho do cargo: vereador não muda regra de estrada federal. Crime, trânsito e trabalho são assunto federal.
- Sem ano, sem sigla de partido e sem dizer "prefeito" ou "deputado" em carta que serve a mais de um cargo.

## 2. Retornos (`tipo=retorno`)
Não precisam de `so` nem de semente: o jogo chama pelo nome, uma vez por carreira, de 2 a 5 ciclos depois.

| Id | Onde | Quando o jogo usa |
|---|---|---|
| `lei-nome-conta` | `exe`, ou parte dele | Aprovou no Legislativo e agora paga no Executivo. Só para lei, nunca para decreto |
| `lei-nome-acerto` | `tod` | Só se a aprovação tirou povo ou base. Ponha `pop-` ou `base-` na opção que aprova |
| `lei-nome-bumerangue` | `tod` | Sempre pode vir, mais vezes com oposição ou rastro altos |

- Toda lei precisa do bumerangue e de pelo menos um dos outros dois. Variação do mesmo retorno: `lei-nome-acerto-2`.
- `{leiano}` é o ano da aprovação. Também valem `{nome}`, `{rival}`, `{jornalista}`, `{cidade}` e `{uf}`.
- Conta de lei municipal: `emu`. De estadual: `ees`. De federal: `exe`.
- Retorno `tod` aparece para quem está sem cargo: não suponha gabinete, caneta nem plenário.
- Para prêmio de voto, use `!urna:2` ou `!urna:3`, só no acerto e em uma opção.

## 3. Noite da derrota (`so`)
- `noite-faixa-nome`: volta anos depois para quem passou a faixa com educação.
- `noite-sumiu-nome`: volta para quem faltou à posse do vencedor.
- `onde=tod so`, sem tipo e sem semente. O jogo sorteia uma por carreira, três ciclos depois. Ids usados: `noite-faixa-presente`, `noite-sumiu-cadeira`.

## 4. Quantidade
24 leis (5 `lmu`, 4 `les`, 7 federais, 8 decretos: 3 `emu`, 3 `ees`, 2 `efe`), de 48 a 60 retornos, 5 cartas `noite-faixa-` e 5 `noite-sumiu-`.

## 5. Limites
Título 40, situação 120, rótulo 30, manchete 92. Três opções, todas com custo, nenhuma pior em tudo. Ícone que já existe em outra carta. Manchete com virada, sem moral da história. Texto que sirva a homem e mulher ("quem governa", nunca "o autor" para o jogador). Sem travessão, pessoa real, partido, fé ou número oficial. Nada que já esteja nas 49 listas de cartas.

## 6. Conferir
`node tools/carreira.js` aponta lei sem retorno, retorno sem lei, conta de decreto e acerto sem custo. Descarte `public/` antes do commit. Na entrega: lista das leis com um resumo de cada retorno e as dúvidas.
