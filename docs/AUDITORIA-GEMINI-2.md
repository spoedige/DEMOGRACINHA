# Auditoria DEMOGRACINHA (Gemini 2)

Base auditada: `main` (commit `a162273`, após a consolidação da auditoria 1, Diretas Já, exílio com anistia, novo caixa e 84 lembranças).
Fuzzing executado em Node (somente leitura): 400 carreiras completas (50.922 passos, todas as 6 faixas de idade, 18 origens, 30 partidos e 8 UFs incluindo DF), 0 crashes, 0 NaN e 0 placeholders sem substituição.
Total de achados novos: 14 (3 travas, 9 incoerentes, 2 detalhes), ordenados do mais grave ao menor.

---

## Travas

### B1 (trava)
- **Onde:** `public/index.html`, função `filiar` (linhas 1708 e 1709).
- **Como acontece:** Jogador Chefe do Executivo em exercício (`PREF`, `GOV` ou `PRES`), filiado ao partido A (`S.gov[k].p === A` e `S.gov[k].al === 1`), troca para o partido B. A linha 1708 roda antes da 1709: vê `S.gov[k].p === de` e zera `S.gov[k].al = 0`. Em seguida, a linha 1709 muda `S.gov[k].p = id` sem restaurar `al = 1`. O governante passa a ser neutro em relação ao próprio governo (afetando `vale`, `titular`, `desfecho` e convites).
- **Trecho exato que prova:**
```js
["m", "e", "f"].forEach(function (k) { if (S.gov[k].p === id) S.gov[k].al = 1; else if (S.gov[k].p === de || (S.gov[k].al === 1 && !podeAliar(C, id, S.gov[k].p, k))) S.gov[k].al = 0; });
var l = S.linha[S.linha.length - 1]; l.partido = id; l.ev.push("partido"); if (d && d.exe) S.gov[d.es === "n" ? "f" : d.es].p = id;
```
- **Correção sugerida:** Atualizar `if (d && d.exe) S.gov[d.es === "n" ? "f" : d.es] = { p: id, al: 1, novo: 0 };` depois do `forEach` (ou mover a atualização de `S.gov` do Executivo para antes dele).
- **Certeza:** confirmado no código.

### B2 (trava)
- **Onde:** `public/index.html`, função `escolherDestino` (linha 1542).
- **Como acontece:** Dois vazamentos na preservação de licença parlamentar (`S.lic`): (1) mesmo após a correção de G4 em `convites`, a linha 1542 continua checando `NOM.indexOf(p.c) >= 0` (que inclui `"est"`), então um Deputado Federal ou Senador que aceita presidir estatal/autarquia (`BNDES`, `Correios`, `Ibama`) ainda mantém `S.lic` ativo, violando a Constituição Federal, art. 54, I, "b" e II, "b" c/c art. 55, I e art. 56, I; (2) no ramo `else` (`S.lic && S.lic.fim > ano ? S.lic : null`), um parlamentar já licenciado que aceita posto `fora` ou `bas` (ex.: `sabatico`, `palestras`, `podcast`, `pres-partido`) preserva `S.lic` indefinidamente.
- **Trecho exato que prova:**
```js
if (o.k === "posto") { var p = posto(C, o.id), guarda = LEG.indexOf(d.c) >= 0 && S.cargo.fim > ano && NOM.indexOf(p.c) >= 0 ? S.cargo : (S.lic && S.lic.fim > ano ? S.lic : null); prox = { id: o.id, fim: 0, lic: guarda }; }
```
- **Correção sugerida:** Permitir `guarda` somente quando `["nmu", "nes", "nfe"].indexOf(p.c) >= 0` (tanto para nova licença quanto para manter `S.lic`).
- **Certeza:** confirmado no código.

### B3 (trava)
- **Onde:** `public/index.html`, funções `jogarToga` (linhas 879 e 880) e `jogarExil` (linhas 1108 e 1109), em conjunto com `virar` (linha 1584).
- **Como acontece:** Tanto durante o salto de anos no Supremo (`jogarToga`, `S.salto = 1`) quanto durante rodadas no Exílio (`jogarExil`, `S.salto = 1`), `virar(S, C)` chama `posse(S, C, ...)` a cada eleição geral. Se o Marechal Gabriel Higa der o golpe durante esse salto, `posse` grava `S.dj = { p: [] }` e `S.aviso = ...`. Em seguida, `jogarToga` (linha 880) e `jogarExil` (linha 1109) apagam `S.aviso = null` sem limpar `S.dj`. O golpe some sem aviso e a tela das Diretas Já dispara fora de hora (anos depois ao sair do STF, ou em pleno exílio no exterior).
- **Trecho exato que prova:**
```js
// jogarToga (linhas 879-880):
for (c = 0; c <= o.n / 2; c++) { fecharLinha(S, C); S.prox = c < o.n / 2 ? { id: "stf" } : null; virar(S, C); ... }
S.salto = 0; S.notas = []; S.pedeRol = 0; S.pedeClau = 0; S.aviso = null;
// jogarExil (linhas 1108-1109):
S.salto = 1; fecharLinha(S, C); S.prox = null; virar(S, C); S.salto = 0; ... S.aviso = null;
```
- **Correção sugerida:** Não chamar `posse` em `virar` quando `S.salto` for verdadeiro (ou bloquear golpe do Marechal durante salto do STF e exílio).
- **Certeza:** confirmado no código.

---

## Incoerentes

### B4 (incoerente)
- **Onde:** `public/index.html`, funções `filiar` (linha 1705) e `podeTrocar` (linha 1714).
- **Como acontece:** Jogador Vereador (`VER`), Deputado Estadual (`EST`) ou Federal (`FED`) que se licenciou para assumir Secretaria ou Ministério (`S.cargo.id` é o posto nomeado e `S.lic` guarda o mandato proporcional). Ao trocar de partido fora da janela, `EL[S.cargo.id]` é `undefined`, então `risco` vira falso tanto na tela quanto no motor. O parlamentar licenciado escapa da regra de fidelidade partidária (Constituição Federal, art. 17, § 6º; Lei 9.096/1995, art. 22-A).
- **Trecho exato que prova:**
```js
// filiar (linha 1705):
var dist = Math.abs(part(C, id).es - part(C, de).es), d = EL[S.cargo.id], risco = d && d.prop && S.cargo.fim > S.ano + 1;
// podeTrocar (linha 1714):
function podeTrocar(S, C) { var d = EL[S.cargo.id]; return { pode: !!S.tela && (S.tela.t === "destino" || S.tela.t === "evento") && !S.trocou && S.cargo.id !== "regime", risco: !!(d && d.prop && S.cargo.fim > S.ano + 1) }; }
```
- **Correção sugerida:** Calcular `var m = EL[S.cargo.id] ? S.cargo : S.lic, d = m && EL[m.id];` para que o risco de perda do mandato proporcional valha também para quem está licenciado.
- **Certeza:** confirmado no código.

### B5 (incoerente)
- **Onde:** `public/index.html`, função `telaColig` (linha 1170).
- **Como acontece:** Em disputa majoritária (`PREF`, `GOV`, `PRES`, `SEN`), `telaColig` não usa `podeAliar(C, S.partido, p.id, es)` (decisão D94-63). O filtro só restringe `FECHADOS` fora da cidade e deixa partidos de pontas opostas (ex.: `PT` `es=0` com `PL` `es=4`, distância 4) se coligarem até para Governador e Presidente, além de permitir `PCB`/`PSTU`/`UP` com distância 4 na cidade.
- **Trecho exato que prova:**
```js
var l = C.partidos.filter(function (p) { return !fam[p.id] && ISOLADOS.indexOf(p.id) < 0 && !(es !== "m" && Math.abs(p.es - eu.es) > 1 && (FECHADOS.indexOf(p.id) >= 0 || FECHADOS.indexOf(S.partido) >= 0)) && !(c.adv && (c.adv.p === p.id || (p.fed && p.fed === part(C, c.adv.p).fed))) && g.v.indexOf(p.id) < 0; })
```
- **Correção sugerida:** Trocar o teste manual de `ISOLADOS`/`FECHADOS` por `podeAliar(C, S.partido, p.id, es)` em `telaColig`.
- **Certeza:** confirmado no código.

### B6 (incoerente)
- **Onde:** `public/index.html`, função `fundo` (linha 563).
- **Como acontece:** Jogador filiado a partido menor dentro de uma federação (ex.: `PCdoB`, `PV`, `REDE`, `CIDADANIA`, `SOLIDARIEDADE`). Enquanto `semTV` (linha 345) soma os votos de toda a federação (Lei 9.096/1995, art. 11-A), `fundo` lê apenas `S.forca.n[S.partido]`, pagando o piso de 40% do fundo eleitoral em vez da força combinada da federação.
- **Trecho exato que prova:**
```js
function fundo(S, C) { return semTV(S, C, S.partido) ? 0.25 : lim(0.4 + (S.forca.n[S.partido] || 0) * 2.5, 0.4, 0.75); }
```
- **Correção sugerida:** Somar `S.forca.n[q.id]` dos partidos da mesma federação em `fundo`, seguindo o mesmo cálculo de `semTV`.
- **Certeza:** confirmado no código.

### B7 (incoerente)
- **Onde:** `public/index.html`, função `jogarFuga` (linha 1073).
- **Como acontece:** Jogador com `S.marcas.reu` perde a Presidência, escolhe fugir para a Flórida e a roleta cai em `"limpo"` (*"Processo de {nome} prescreve durante o voo"*). O código apaga `S.marcas.investigado`, mas esquece `S.marcas.reu`. O processo supostamente prescrito continua ativo e ainda dispara `@j-julgamento` e `@j-prisao` (`se=tem:reu`).
- **Trecho exato que prova:**
```js
else { e.risco = -30; e.pop = -3; delete S.marcas.investigado; m = "Processo de {nome} prescreve durante o voo, e a passagem não tem reembolso"; }
```
- **Correção sugerida:** Apagar também `delete S.marcas.reu;` na casa `"limpo"` de `jogarFuga`.
- **Certeza:** confirmado no código.

### B8 (incoerente)
- **Onde:** `public/index.html`, função `posse` (linhas 273 a 280).
- **Como acontece:** Em uma carreira longa em que o Marechal Gabriel Higa já deu o golpe e foi derrubado nas Diretas Já (`S.marcas.diretas` e `S.marcas.marechal` já existem), se Higa voltar a assumir a Presidência (como rival ou titular), `posse` não testa se o golpe já ocorreu e pode disparar um segundo golpe e uma segunda campanha das Diretas Já na mesma vida.
- **Trecho exato que prova:**
```js
function posse(S, C, n, certo) {
  if (!certo && S.hg === undefined) S.hg = rnd(S, "mundo") < P_HIGA_PRES ? 1 : 0; if (!certo && !S.hg) return false;
  if (!n && amigos(S, NOMES).indexOf(HIGA) >= 0 && rnd(S, "mundo") * (NOMES.length + amigos(S, NOMES).length) < 1) { n = HIGA; S.amg = (S.amg || []).concat(HIGA); }
  if (n !== HIGA) return false;
```
- **Correção sugerida:** Adicionar `if (S.marcas.marechal || S.marcas.diretas) return false;` na primeira linha de `posse`.
- **Certeza:** confirmado no código.

### B9 (incoerente)
- **Onde:** `public/index.html`, função `virar` (linha 1581).
- **Como acontece:** Jogador exercendo mandato de Procurador-Geral da República (`pgr`, que tem `c: "est"`, dentro de `NOM`) escolhe continuar no posto em ano de eleição presidencial. Se o governo federal muda e deixa de ser aliado (`S.gov.f.al !== 1`), a linha 1581 exonera o PGR automaticamente. Pela Constituição Federal, art. 128, § 2º, a destituição do PGR antes do fim do mandato de 2 anos depende de autorização da maioria absoluta do Senado Federal, não de livre exoneração presidencial.
- **Trecho exato que prova:**
```js
if (NOM.indexOf(pd.c) >= 0 && mesmo && S.gov[pd.es].al !== 1) { motivo = "exonerado"; if (S.lic) { var li = S.lic; S.lic = null; assumir(S, C, li.id, li); motivo = null; } else assumir(S, C, "profissao"); }
```
- **Correção sugerida:** Excetuar `pgr` da exoneração automática por troca de governo (ou tratá-lo como fim de mandato de 2 anos sem recondução).
- **Certeza:** confirmado no código.

### B10 (incoerente)
- **Onde:** `public/index.html`, constante `TIT`, título `fenomeno` (linha 1602).
- **Como acontece:** Jogador de 34 anos eleito Vice-governador (`VGOV`, `v: 5`, `es: "e"`) ou Governador (`GOV`, `v: 7`, `es: "e"`) sem nunca ter ocupado cargo federal recebe o título *"O Fenômeno: Chegou ao nível federal antes dos 38"*, porque a condição testa apenas `EL[l.cargo].v >= 5`.
- **Trecho exato que prova:**
```js
["fenomeno", "O Fenômeno", "Chegou ao nível federal antes dos 38", function (S) { return S.linha.some(function (l) { return l.idade < 38 && EL[l.cargo] && EL[l.cargo].v >= 5; }); }],
```
- **Correção sugerida:** Checar `["FED", "SEN", "VPRES", "PRES"].indexOf(l.cargo) >= 0` no título `fenomeno`.
- **Certeza:** confirmado no código.

### B11 (incoerente)
- **Onde:** `public/index.html`, constante `TIT`, título `bastidor` (linha 1636).
- **Como acontece:** Jogador que nunca venceu eleição (`!S.vit`) chega a Presidente Nacional do Partido (`pres-partido`, `v: 6`), Presidente do BNDES (`bndes`, `v: 6`), Presidente da Caixa (`caixa`, `v: 6`), PGR (`pgr`, `v: 7`) ou Ministro do STF (`stf`, `v: 7`), sem nunca ocupar um ministério (`nfe`). Mesmo assim recebe o título *"Sem um voto: Chegou a ministro sem vencer eleição"*, porque o teste olha apenas `S.max >= 6`.
- **Trecho exato que prova:**
```js
["bastidor", "Sem um voto", "Chegou a ministro sem vencer eleição", function (S, C) { return !S.vit && S.max >= 6; }],
```
- **Correção sugerida:** Verificar `S.linha.some(function (l) { return def(S, C, l.cargo).c === "nfe"; })` (ou ajustar a descrição para "Chegou ao topo sem vencer eleição").
- **Certeza:** confirmado no código.

### B12 (incoerente)
- **Onde:** `public/index.html`, função `recomecoToga` (linha 884).
- **Como acontece:** Ao sair do Supremo, `recomecoToga` monta os três cartões de recomeço e executa `S.gov.f.al = 1` dentro do `.map(...)`. Mesmo que o jogador recuse o Ministério da Justiça e escolha `memorias` ou `movimento`, o governo federal é silenciosamente transformado em aliado.
- **Trecho exato que prova:**
```js
function recomecoToga(S, C) { return { t: "recomeco", motivo: "toga", ops: [{ k: "posto", id: "min-justica", ic: "balanca" }, { k: "posto", id: "memorias", ic: "livro" }, { k: "posto", id: "movimento", ic: "megafone" }].map(function (o) { if (o.id === "min-justica") S.gov.f.al = 1; return o; }) }; }
```
- **Correção sugerida:** Só definir `S.gov.f.al = 1` em `escolherDestino` caso o jogador efetivamente escolha a opção `min-justica`.
- **Certeza:** confirmado no código.

---

## Detalhes

### B13 (detalhe)
- **Onde:** `public/index.html`, `PRECO` e `telaApoio` / `jogarApoio` (linhas 1503 a 1513).
- **Como acontece:** No 2º turno, um dos derrotados sorteia o preço `"dinheiro"` (`{ cx: -10 }`). Um jogador com caixa zerado (`S.st.cx === 0`) pode aceitar o acordo mesmo sem caixa, receber `cx` clampado em `0` e ganhar o bônus completo de votos sem custo real.
- **Trecho exato que prova:**
```js
var PRECO = [["uma pasta", { base: -5, part: -4 }], ["dinheiro", { cx: -10 }], ["que você recue", { hon: -0.8, pop: -2 }], ["a sua agenda", { sau: -5, nome: 2 }]];
```
- **Correção sugerida:** Não sortear o preço `"dinheiro"` quando `S.st.cx < 10` (ou descontar de `base`/`risco` quando faltar caixa).
- **Certeza:** confirmado no código.

### B14 (detalhe)
- **Onde:** `public/index.html`, função `pintarDiretas` (linhas 2053, 2080 e 2082).
- **Como acontece:** Os botões `"Pular o ato"` e `"Desistir"` (`opSimples(t.ops)`) continuam visíveis e clicáveis depois que o jogador inicia o minigame em `djA`. No Ato 5 ("A queda"), o jogador pode errar 2 vezes e clicar em `"Pular o ato"` antes do 3º erro para trocar a derrota quase certa pela rolagem de sorte.
- **Trecho exato que prova:**
```js
painel("jus djp0", ic("megafone") + "Diretas Já, ato " + (t.f + 1) + " de 5", A[0], A[1], '<div class="dj" id="dj"><button class="bt" id="djA">' + A[2] + "</button></div>" + opSimples(t.ops), "congresso");
```
- **Correção sugerida:** Desabilitar ou ocultar `"Pular o ato"` assim que `#djA` iniciar o ato.
- **Certeza:** confirmado no código.

---

## O que foi lido e testado

### Lido e inspecionado
- `docs/decisoes.md` (decisões 66 a 88)
- `public/index.html`: `posse`, `criar`, `iniciarMundo`, `novoRival`, `rivalDe`, `vale`, `cabe`, `proxima`, `aplicarNumeros`, `resolver`, `assumir`, `comando`, `renda`, `fundo`, `campanhaCusta`, `chance`, `telaToga`, `jogarToga`, `recomecoToga`, `observar`, `largarPapel`, `telaTri`, `jogarTri`, `telaCaso`, `jogarCaso`, `podeFugir`, `telaFuga`, `jogarFuga`, `telaDiretas`, `jogarDiretas`, `casasExil`, `telaExil`, `jogarExil`, `telaColig`, `jogarColig`, `roleta`, `girar`, `postar`, `seguidores`, `conviteClausula`, `moverPartidos`, `primeiroTurno`, `telaApoio`, `jogarApoio`, `finalizarCampanha`, `escolherDestino`, `virar`, `TIT`, `legado`, `filiar`, `podeTrocar`, `agir`, `pintarDiretas`
- `data/catalogo/carreira/33-lembrancas.json` (validação cruzada de todas as condições `tem:` e `fim:`)
- Simulação exploratória em Node (400 carreiras, 50.922 passos, sem alterar arquivos)

### Não lido nesta rodada
- Camada de renderização SVG (`/* == PIXEL == */`), geração do cartão PNG (`cartao`) e `public/classico.html`
- Testes de tela Playwright (`tests/carreira/tela.test.js`)
