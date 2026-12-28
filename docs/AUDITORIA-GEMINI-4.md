# Auditoria Gemini 4 (commit `abf7cd1`)

Auditoria do motor e dos novos sistemas de ritmo, arcos e memória do DEMOGRACINHA, a partir da `main` no commit `abf7cd1`.

## Resumo numérico

* `node tools/carreira.js --verificar`: 0 erros (`867 cartas, 1936 escolhas, 102 postos. Histórias com 2, 3 e 4+ capítulos: 115, 15, 0`).
* Simulador próprio (fora do repositório): **1.200 carreiras** (400 ao acaso, 400 sempre no esquema, 400 sempre honesto), cobrindo todas as 18 origens, 6 faixas etárias, 3 ritmos (0, 1 e 2), 30 partidos e 8 UFs incluindo DF.
* Crashes, `NaN`, placeholders não substituídos, travessões, cargos municipais para o jogador no DF e colisões ativas de papel (rival, afilhado, titular, investigador, jornalista): **0 ocorrências**.
* **12 achados confirmados/reproduzidos** (0 travas, 9 incoerentes, 3 detalhes).

---

## Achados

### H1 | incoerente
* **Onde:** `seguirCampanha` (`public/index.html`, linha 2141) e `ovo` (`public/index.html`, linha 1067)
* **Como acontece:** O jogador disputa um cargo majoritário (`PREF`, `GOV` ou `PRES`) com uma cena de negociação sorteada (`prom`, `colig` ou `pf`). O adversário sorteado é `José Augusto` e o evento `ovo(S, C)` dispara (`c.deb = 1`). Em `seguirCampanha`, quando `c.adv.n === "José Augusto"`, o código mantém `c.cf = "deb"` em vez de consumir a vaga de disputa pública, abrindo depois o debate de três blocos e, no segundo turno, a tela `apoio`. A campanha fecha com **4 cenas** (`prom -> ovo -> deb -> apoio`), acima do teto de três cenas.
* **Semente e escolhas:** `aud4-random-33` (modo acaso, `GOV`, ano 2057, adversário `José Augusto`, cenas `["prom", "ovo", "deb", "apoio"]`).
* **Trecho exato que prova:**
  ```js
  // public/index.html, linha 2141
  if (c.adv && !c.ov) { c.ov = 1; if (c.cf !== "abs" && ovo(S, C)) { if (c.adv.n !== "José Augusto") { c.deb = 0; c.cf = "ovo"; } else c.cf = "deb"; return; } if (c.deb) c.cf = "deb"; }
  ```
* **Frequência em carreiras simuladas:** 14/1.200 carreiras (1,17%, 28 ocorrências).
* **Correção sugerida:** Tratar a notícia de `ovo` de José Augusto como a própria cena de disputa pública (sem abrir `apoio` como quarta cena) ou pular a negociação quando `ovo` já forçar o debate.
* **Certeza:** reproduzido.

---

### H2 | incoerente
* **Onde:** `virar` (`public/index.html`, linha 2252) e `novoRival` (`public/index.html`, linha 307)
* **Como acontece:** Em carreiras iniciadas ou sediadas no Distrito Federal (`S.uf === "DF"`), `S.rival` nasce com esfera municipal (`es: "m"`). Em `virar`, o sorteio de cargo do rival filtra `EL[k].es === re` sem verificar se `S.uf === "DF"`, atribuindo ao rival os cargos de `VER` ou `PREF`, que não existem no Distrito Federal (Constituição Federal, art. 32, § 1º).
* **Semente e escolhas:** `aud4-random-3` (modo acaso, UF `DF`, ano 2027, `S.rival.cargo === "VER"`).
* **Trecho exato que prova:**
  ```js
  // public/index.html, linha 2252
  if (!(S.rival.ate > ano) && rnd(S, "mundo") < 0.4) { var re = S.rival.es || "m", lad = Object.keys(EL).filter(function (k) { return EL[k].es === re && !EL[k].vice && !(k === "VER" && S.max > 4); }); S.rival.cargo = um(S, "mundo", lad); }
  ```
* **Frequência em carreiras simuladas:** 150/1.200 carreiras (12,50%, ou seja, 100% das 150 carreiras no DF; 4.076 ciclos).
* **Correção sugerida:** Quando `S.uf === "DF"`, forçar a esfera do rival para `"e"` ao inicializar e ao sortear `lad` em `virar`.
* **Certeza:** reproduzido.

---

### H3 | incoerente
* **Onde:** `rivalFaz` (`public/index.html`, linha 1264)
* **Como acontece:** O rival vence um cargo do Executivo (`PREF`, `GOV` ou `PRES`, `man = 1`) e renova o mandato em `virar` (`man = 2`, `ate = ano + 4`). No ano em que o segundo mandato vence (`v.ate === ano`), `rivalFaz` não verifica se `v.man < 2` para cargos executivos e exibe `"quer ficar mais um mandato"`, contrariando a vedação ao terceiro mandato consecutivo no Executivo (Constituição Federal, art. 14, § 5º).
* **Semente e escolhas:** `aud4-esquema-7` (modo esquema, ano 2043, rival `PREF`, `man: 2`, `ate: 2044`, `rivalFaz` retorna `"quer ficar mais um mandato"`).
* **Trecho exato que prova:**
  ```js
  // public/index.html, linha 1264
  if (v.ate > ano) return "ocupa " + c + " até " + v.ate; if (v.ate === ano) return "quer ficar mais um mandato";
  ```
* **Frequência em carreiras simuladas:** 94/1.200 carreiras (7,83%, 679 ocorrências).
* **Correção sugerida:** Em `rivalFaz`, só retornar `"quer ficar mais um mandato"` quando `!d.exe || (v.man || 1) < 2`, usando texto de fim de mandato no segundo termo executivo.
* **Certeza:** reproduzido.

---

### H4 | incoerente
* **Onde:** `virar` (`public/index.html`, linha 2237) e `assumir` (`public/index.html`, linha 548)
* **Como acontece:** O rival ocupa um cargo executivo único (`PREF`, `GOV` ou `PRES`, com `rv.ate > S.ano + 1`) e o jogador assume esse mesmo cargo sem derrotar diretamente o rival naquela urna (por exemplo, enfrentando outro adversário na campanha ou assumindo como vice). `assumir` não limpa `rv.ate` do rival daquela esfera (nem em `S.banco`), deixando jogador e rival ocupando o mesmo cargo único no estado da partida (`rivalFaz` apenas oculta o texto na linha 1263, mas o rival continua travado no cargo).
* **Semente e escolhas:** `aud4-honesto-20` (modo honesto, ano 2047, jogador em `PREF` enquanto `S.rival.cargo === "PREF"` com `S.rival.ate === 2052`).
* **Trecho exato que prova:**
  ```js
  // public/index.html, linha 1263
  if (!d || S.cargo.id === v.cargo && v.ate) return "";
  // public/index.html, linha 2237
  var rv = S.rival; if (rv.ate && rv.ate <= ano) { if (!(S.ult && S.ult.cargo === rv.cargo) && (rv.man || 1) < 2 && rnd(S, "mundo") < 0.5) { rv.ate = ano + EL[rv.cargo].anos; rv.man = (rv.man || 1) + 1; } else { rv.ate = 0; rv.man = 0; rv.cargo = null; } }
  ```
* **Frequência em carreiras simuladas:** 23/1.200 carreiras (1,92%, 31 ocorrências).
* **Correção sugerida:** Ao assumir `PREF`, `GOV` ou `PRES` em `assumir()`, zerar `ate`, `man` e `cargo` de `S.rival` e de `S.banco[es]` se estiverem no mesmo cargo.
* **Certeza:** reproduzido.

---

### H5 | incoerente
* **Onde:** `RCPI.con` (`public/index.html`, linhas 1239 a 1241) e `telaCpi` (`public/index.html`, linha 1244)
* **Como acontece:** Qualquer jogador `sujo(S)` ou com `risco >= 30` em `LEG`, `EXE` ou `NOM` pode ser convocado para depor na CPI (`p: "con"`). As três rodadas de `RCPI.con` mencionam fixamente `"Foi o ex-secretário"`, `"A letra é do ex-secretário"` e `"O ex-secretário entrou na sala, de terno novo e com um pen drive"`, o que contradiz o cargo quando o convocado é vereador, deputado, senador, ministro, secretário ou presidente de estatal.
* **Semente e escolhas:** `aud4-honesto-50` (modo honesto, ano 2037, Deputado Estadual `EST`, convocado na CPI).
* **Trecho exato que prova:**
  ```js
  // public/index.html, linhas 1239-1241
  ["ex", "Foi o ex-secretário", ...]
  ["ex", "A letra é do ex-secretário", ...]
  ["Frente a frente", "O ex-secretário entrou na sala, de terno novo e com um pen drive.", ...]
  ```
* **Frequência em carreiras simuladas:** 55/1.200 carreiras (4,58%, 165 rodadas).
* **Correção sugerida:** Trocar o termo `"ex-secretário"` por um auxiliar compatível com o contexto (`"ex-chefe de gabinete"` no Legislativo, `"ex-diretor"` em ministério/estatal e `"ex-secretário"` em Prefeitura/Governo).
* **Certeza:** reproduzido.

---

### H6 | incoerente
* **Onde:** `juntar` (`public/index.html`, linha 1542) e `fase` (`public/index.html`, linha 1120)
* **Como acontece:** Quando ocorre fusão ou incorporação de partidos em `juntar()`, `S.partido` e `S.gov[k].p` são atualizados para a nova `sigla`, mas `S.poder[k].p` permanece com a sigla antiga extinta. Como `fase()` compara `g.p === S.partido` e `contaPoder()` compara `a.p === p`, a contagem de mandatos consecutivos do partido se perde e a fadiga some imediatamente após a fusão. O mesmo descompasso ocorre se um chefe do Executivo troca de partido durante o mandato via `filiar`.
* **Semente e escolhas:** `aud4-random-36` (modo acaso, ano 2063, `S.poder.f` retendo sigla extinta após fusão).
* **Trecho exato que prova:**
  ```js
  // public/index.html, linha 1542
  ["m", "e", "f"].forEach(function (k) { if (de.indexOf(S.gov[k].p) >= 0) { S.gov[k].p = sigla; S.gov[k].al = 1; } });
  // public/index.html, linha 1120
  if (g && g.p === S.partido && g.n >= 3) return "fadiga";
  ```
* **Frequência em carreiras simuladas:** 66/1.200 carreiras (5,50%, 2.132 ciclos com `S.poder` apontando para sigla extinta).
* **Correção sugerida:** Atualizar `S.poder[k].p = troca(S.poder[k].p)` dentro de `juntar()` para as três esferas.
* **Certeza:** reproduzido.

---

### H7 | incoerente
* **Onde:** `videoDe` (`public/index.html`, linha 1152) e `BAND` (`public/index.html`, linhas 1136 a 1141)
* **Como acontece:** `videoDe()` filtra apenas `LEG.concat(EXE, NOM)` e `b.cargo !== S.cargo.id`, sem restringir cada tema aos cargos que têm poder sobre ele. Assim, um secretário estadual (`ses-educacao`) ou vereador (`lmu`) recebe `BAND.reeleicao` (`"Acabar com a reeleição hoje tiraria {rival} da disputa"`), um vereador recebe `BAND.venda` (venda de estatal) e um secretário municipal recebe `BAND.pedagio` (`"A concessionária quer três cancelas novas"`).
* **Sementes e escolhas:** `aud4-random-33` (`ses-educacao`, ano 2045, `reeleicao`); `aud4-honesto-17` (`VER`, ano 2041, `venda`); `aud4-esquema-112` (`smu-transporte`, ano 2047, `pedagio`).
* **Trecho exato que prova:**
  ```js
  // public/index.html, linha 1152
  function videoDe(S, C) { return LEG.concat(EXE, NOM).indexOf(ctx(S, C)) < 0 ? null : (S.band || []).filter(function (b) { return !b.f && S.ciclo - b.q >= 6 && b.cargo !== S.cargo.id; })[0]; }
  ```
* **Frequência em carreiras simuladas:** `reeleicao` fora de cargo compatível em 78/1.200 carreiras (6,50%); `venda` em 12/1.200 (1,00%); `pedagio` em 11/1.200 (0,92%).
* **Correção sugerida:** Definir contextos permitidos por tema em `BAND` (ex.: `reeleicao` só em `lfe`, `sen` e `efe`; `venda` e `pedagio` fora de `lmu`/`nmu`).
* **Certeza:** reproduzido.

---

### H8 | incoerente
* **Onde:** `telaProj` (`public/index.html`, linha 1182) e `jogarReta` (`public/index.html`, linhas 1197 a 1199)
* **Como acontece:** No segundo mandato consecutivo de `PREF`, `GOV` ou `PRES` (`S.cargo.man === 2`), o jogador não pode tentar a reeleição (Constituição Federal, art. 14, § 5º). Ainda assim, `bd1` e `bd3` prometem `"Pronto antes da urna, vira voto"` e `"Vale voto na próxima urna"`, e `jogarReta` grava `S.impulso = { f: p[4], ate: S.ciclo }`, que expira no fim do ciclo sem efeito em nenhuma urna quando o jogador está impedido de concorrer (como `PREF` em ano municipal ou ao lançar sucessor).
* **Semente e escolhas:** `aud4-honesto-20` (modo honesto, `PREF`, `man: 2`, `bd1` em 2057 e `bd3` em 2059, fim 2060).
* **Trecho exato que prova:**
  ```js
  // public/index.html, linhas 1197 e 1199
  imp = function (f) { if (!(S.impulso && S.ciclo <= S.impulso.ate && S.impulso.f > f)) S.impulso = { f: f, ate: S.ciclo }; };
  ...
  return fimCen(S, C, T, p[2], p[1], true, ..., "Vale voto na próxima urna");
  ```
* **Frequência em carreiras simuladas:** `bd1` no 2º mandato em 141/1.200 carreiras (11,75%); `bd3` com impulso sem urna imediata em 92/1.200 carreiras (7,67%).
* **Correção sugerida:** No 2º mandato executivo, aplicar o bônus também na eleição do sucessor (ou estender `ate: S.ciclo + 1`) e ajustar o texto para mencionar o sucessor e o legado.
* **Certeza:** reproduzido.

---

### H9 | incoerente
* **Onde:** `telaGr` (`public/index.html`, linha 1302) e `telaOp6` (`public/index.html`, linha 1913)
* **Como acontece:** `S.op6` é gravado no nível da carreira (`S.op6 = S.ciclo`). Se o jogador passa pela busca no 1º esquema, esfria o caso (até 1 caixa) e depois entra em um 2º esquema que também atinge 6 provas, `telaGr` vê `S.op6` preenchido e vai direto para `telaCerco` sem busca (e com `g.cx === undefined`, ou seja, `aj = 0` em `telaCerco`, linha 1418).
* **Semente e escolhas:** reproduzido na varredura de 600 carreiras (10 de 81 cercos ocorreram sem busca no esquema atual).
* **Trecho exato que prova:**
  ```js
  // public/index.html, linha 1302
  if (g.fio >= 6) return S.op6 ? telaCerco(S, C) : telaOp6(S, C);
  ```
* **Frequência em carreiras simuladas:** 10/81 cercos (12,3% dos cercos no recorte de 600 carreiras).
* **Correção sugerida:** Registrar a busca por esquema (`S.gr.op6`) ou, se a regra de uma busca por carreira for mantida, mencionar no texto do 2º cerco que o processo dispensou nova busca.
* **Certeza:** reproduzido.

---

### H10 | detalhe
* **Onde:** `jogarCpi` (`public/index.html`, linha 1252)
* **Como acontece:** Um vereador (`lmu`) que relata uma CPI municipal (`"do Wi-Fi da Praça"`, `"do Asfalto Fino"`) e conclui com saldo `s >= 4` recebe o selo `"Holofote nacional"`, desproporcional à esfera municipal.
* **Semente e escolhas:** `aud4-honesto-80` (modo honesto, `VER`, ano 2039, CPI `"do Asfalto Fino"`).
* **Trecho exato que prova:**
  ```js
  // public/index.html, linha 1252
  if (s >= 4) { S.marcas.relator = { ano: S.ano, r: o[1], t: T }; return fimCen(S, C, T, "estrela", o[1], true, "Relatório de {nome} pede onze indiciamentos e uma segunda edição", soma({ nome: 12, pop: 7, opo: 5 }), "Holofote nacional"); }
  ```
* **Frequência em carreiras simuladas:** 84/1.200 carreiras (7,00%) tiveram vereador como relator de CPI.
* **Correção sugerida:** Adaptar o selo à esfera do cargo (`"Holofote na cidade"` em `lmu`, `"Holofote no estado"` em `les` e `"Holofote nacional"` em `lfe`/`sen`).
* **Certeza:** reproduzido.

---

### H11 | detalhe
* **Onde:** `telaProj`, `jogarProj`, `telaReta` (`public/index.html`, linhas 1182, 1186 e 1194), `telaJogo` (`cinco`) e `telaPesq`
* **Como acontece:** Jogadores que acumulam três ou mais mandatos executivos veem exatamente o mesmo texto fixo em `bd1` (`"Qual vai ser a sua marca?"`), `bd2` (`"Quem paga a conta?"`) e `bd3` (`"Falta pouco. Falta?"`) até 6 vezes na mesma carreira. `cen:cinco` repete o mesmo enunciado nas 3 rodadas da cena e `cen:pesq` repete `"Ouviram 800 pessoas e um papagaio..."` até 5 vezes. Em contrapartida, nenhuma carta de evento (`t.t === "evento"`) repetiu 3 vezes na mesma carreira.
* **Sementes e escolhas:** `aud4-esquema-1` (`bd1`, `bd2` e `bd3` 6x na mesma carreira); `aud4-esquema-10` (`cinco` 3x); `aud4-honesto-20` (`pesq` 5x).
* **Trecho exato que prova:**
  ```js
  // public/index.html, linhas 1182, 1186 e 1194
  return cen(S, C, "bd1", "trator", ..., "Qual vai ser a sua marca?", "Um projeto para quatro anos. Pronto antes da urna, vira voto. Parado, vira apelido.", ...);
  S.tela = cen(S, C, "bd2", p[2], p[1], "Quem paga a conta?", "O projeto cabe no papel. Falta caber no orçamento.", ...);
  return cen(S, C, "bd3", p[2], p[1], "Falta pouco. Falta?", "A urna chega antes do fim do mandato. A fita já foi comprada, e a placa tem o seu nome.", ...);
  ```
* **Frequência em carreiras simuladas (3x ou mais na mesma carreira em 1.200 carreiras):**
  * `cen:cinco`: 158/1.200 (13,17%, máximo 3x)
  * `cen:bd1` e `cen:bd2`: 108/1.200 (9,00%, máximo 6x)
  * `cen:bd3`: 31/1.200 (2,58%, máximo 6x)
  * `cen:pesq`: 8/1.200 (0,67%, máximo 5x)
  * `cen:apoio` (com o mesmo adversário): 6/1.200 (0,50%, máximo 3x)
  * Cartas de evento (`t.t === "evento"`): 0/600 (0,00%)
* **Correção sugerida:** Usar `semRepetir` com 3 ou 4 variações de título/texto em `bd1`, `bd2`, `bd3` e `telaPesq`.
* **Certeza:** reproduzido.

---

### H12 | detalhe
* **Onde:** `derrotou` (`public/index.html`, linha 1211) e `daTurma` (`public/index.html`, linha 1213)
* **Como acontece:** Como `c.adv` na primeira vitória majoritária é frequentemente o próprio `S.elenco.rival` (45%+ de chance), `derrotou()` ocupa a única vaga `p: "d"` de `S.turma` com o rival atual. Como `daTurma()` bloqueia `t.n !== S.elenco.rival`, esse personagem fica impedido de aparecer na `turma` enquanto seguir como rival, desperdiçando a vaga `p: "d"` por vários ciclos. (Não gera colisão visível em tela porque `daTurma` filtra corretamente.)
* **Semente e escolhas:** `aud4-random-0` (modo acaso, ano 2055, `Marlúcia Alvorada` registrada em `S.elenco.rival` e em `S.turma` como `p: "d"`).
* **Trecho exato que prova:**
  ```js
  // public/index.html, linha 1211
  if (!S.turma || S.turma.some(function (t) { return t.p === "d"; }) || !c.adv || c.adv.n === HIGA || c.adv.n === "Yan Vieira") return; S.turma.push({ n: c.adv.n, p: "d", nv: 0, ano: S.ano + 1, id: c.id });
  ```
* **Frequência em carreiras simuladas:** 482/1.200 carreiras (40,17%).
* **Correção sugerida:** Em `derrotou()`, ignorar também `c.adv.rival` para reservar a vaga `p: "d"` a um adversário distinto do rival fixo.
* **Certeza:** reproduzido.

---

## O que foi lido, rodado e o que não foi possível verificar

* **Lido:**
  * `CLAUDE.md`
  * `docs/decisoes.md` (decisões 106 a 126)
  * `public/index.html` (trechos: `novoRival`, `rivalDe`, `montarRoteiro`, `aplicarNumeros`, `assumir`, seção `ARCOS` completa, `arco`, `telaArc`, `fase`, `contaPoder`, `cansaco`, `rivalFaz`, `gato`, `telaGr`, `telaCerco`, `juntar`, `extra`, `telaOp6`, `jogarOp6`, `iniciarCampanha`, `seguirCampanha`, `virar`)
  * `tests/carreira/motor.test.js` (seção `Auditoria 4` completa, linhas 504 a 534)
* **Rodado:**
  * `node tools/carreira.js --verificar`: passou com 0 erros (`867 cartas, 1936 escolhas, 102 postos`).
  * Simulador próprio (`scratch/sim_auditoria4.js`, fora do repositório): 1.200 carreiras completas (400 ao acaso, 400 sempre no esquema, 400 sempre honesto) + recorte focado de 600 carreiras para contagem exata de repetição por `t.id`, colisões ativas de papel e `Op6`/`Cerco`.
  * `node --test tests/carreira/motor.test.js`: iniciado, mas excedeu mais de 5 minutos sem finalizar o buffer TAP neste ambiente (provavelmente pelo volume acumulado de simulações estatísticas internas no arquivo de teste).
* **Não verificado:**
  * Resultado final consolidado de `node --test tests/carreira/motor.test.js` (não terminou dentro da janela de tempo) e `tests/carreira/tela.test.js` (Playwright não está instalado na VM).
  * Renderização visual em tela de 360 px das novas telas (`posta`, `band`, `volta`, `print`, `bd1`/`bd2`/`bd3`, `turma`, `cpi`).
