# Auditoria DEMOGRACINHA (Gemini 1)

Base auditada: branch `claude/vigilant-fermi-25i6co` (commit `7f9b7ff`).
Total de achados: 19 (3 travas, 12 incoerentes, 4 detalhes), ordenados do mais grave ao menor.

---

## Travas

### G1 (trava)
- **Onde:** `public/index.html`, função `destino` (linhas 1261 e 1279).
- **Como acontece:** Jogador de qualquer partido, idade válida (ex.: 35 anos), eleito Vice-prefeito (`VPREF`) em 2024 (mandato 2025 a 2028) ou Vice-governador (`VGOV`) / Vice-presidente (`VPRES`) em 2026 (mandato 2027 a 2030). No último ano do primeiro mandato (2028 ou 2030), `destino` monta `ids` excluindo todos os vices (`!EL[id].vice`), deixando `ree` vazio; depois, `vices` exclui `id !== S.cargo.id`. O jogador nunca consegue disputar reeleição como vice.
- **Trecho exato que prova:**
```js
var ids = Object.keys(EL).filter(function (id) { return !EL[id].vice && podeDisputar(S, C, id, ano); });
var ree = ids.filter(function (id) { return id === S.cargo.id || (S.lic && S.lic.id === id && S.lic.fim <= ano); })[0]
...
var vices = ["VPREF", "VGOV", "VPRES"].filter(function (id) { var e = EL[id]; return podeDisputar(S, C, id, ano) && id !== S.cargo.id && DEG[id] >= (DEG[topo] || 0) && e.v <= S.max + 2 && S.nm[e.es] > (e.es === "m" ? 28 : e.es === "e" ? 24 : 20) && !(d.exe && meio); });
```
- **Correção sugerida:** Permitir reeleição de vice no fim do primeiro mandato (incluindo `S.cargo.id` em `ree` quando `d.vice && vence && podeDisputar(S, C, S.cargo.id, ano)`), conforme a Constituição Federal, art. 14, § 5º.
- **Certeza:** confirmado no código.

### G2 (trava)
- **Onde:** `public/index.html`, função `podeDisputar` (linha 572).
- **Como acontece:** Jogador de qualquer partido, eleito Vice-prefeito (`VPREF`) por dois mandatos seguidos (2025 a 2028 e 2029 a 2032, sem assumir a prefeitura). Ao consultar `podeDisputar(S, C, "VPREF", 2032)`, a trava só verifica `terceiroSeguido(S, d.tit, ano)` (isto é, `PREF`), nunca `terceiroSeguido(S, "VPREF", ano)`. Assim que a reeleição de vice (G1) estiver habilitada ou em qualquer retorno ao cargo, o motor não impede 3º mandato consecutivo de vice, violando a Constituição Federal, art. 14, § 5º.
- **Trecho exato que prova:**
```js
if (d.exe && terceiroSeguido(S, id, ano)) return false;
if (d.vice && terceiroSeguido(S, d.tit, ano)) return false; // o vice pode herdar a cadeira
```
- **Correção sugerida:** Checar `terceiroSeguido(S, id, ano) || terceiroSeguido(S, d.tit, ano)` quando `d.vice` for verdadeiro.
- **Certeza:** confirmado no código.

### G3 (trava)
- **Onde:** `public/index.html`, função `destino` (linha 1276) e `data/catalogo/carreira/00-mundo.json` (`desfechos`, linhas 91 a 95).
- **Como acontece:** Jogador de qualquer partido com 46 anos ou mais e `S.max >= 4`, mesmo que esteja condenado ou preso (`S.ineleg > S.ano`), tenha 70 anos ou mais (ex.: ex-STF `togado` até 82 anos ou parlamentar/executivo acima de 70) ou seja Presidente da República em exercício no meio do mandato. Se `S.gov[z[3]].al === 1`, `destino` oferece `tce`, `tcu` ou `embaixada` sem chamar `barrado`, sem teto de idade e sem bloquear chefe do Executivo no meio do mandato. Pela Constituição Federal, art. 73, § 1º, I e II (redação da EC 122/2022) e art. 75, ministro do TCU e conselheiro do TCE exigem menos de 70 anos e reputação ilibada.
- **Trecho exato que prova:**
```js
if (idd >= 46 && S.max >= 4 && rnd(S, "cartas") < 0.22) { var dz = C.desfechos.filter(function (z) { return z[2] <= cacife(S, C) && S.gov[z[3]].al === 1; }); if (dz.length) { var z = um(S, "cartas", dz); ops.push({ k: "desfecho", id: z[0], ic: z[4] }); } }
```
- **Correção sugerida:** Exigir `!S.marcas.condenado && !S.marcas.preso && (S.ineleg || 0) <= S.ano`, bloquear `tce`/`tcu` com `idd >= 70` e impedir a oferta a chefe do Executivo no meio do mandato ou a Presidente para o TCE.
- **Certeza:** confirmado no código.

---

## Incoerentes

### G4 (incoerente)
- **Onde:** `public/index.html`, função `convites` (linha 653).
- **Como acontece:** Jogador Deputado Federal (`lfe`) ou Senador (`sen`), qualquer partido, no meio do mandato (ex.: 2028), recebe convite para presidir estatal ou autarquia federal (`est`, como BNDES, Correios ou Ibama) ou para secretaria municipal (`nmu`). `convites` marca `lic: 1` para todo `NOM` (`nmu`, `nes`, `nfe`, `est`), mantendo o mandato parlamentar licenciado. Pela Constituição Federal, art. 56, I, deputado federal e senador só não perdem o mandato ao assumir Ministro de Estado, Secretário de Estado/DF ou Secretário de Prefeitura de Capital (ou missão diplomática temporária); assumir diretoria ou presidência de estatal/autarquia implica perda do mandato (CF, art. 54, I, "b" e II, "b" c/c art. 55, I).
- **Trecho exato que prova:**
```js
return out.map(function (p) { return { k: "posto", id: p.id, ic: p.ic, lic: LEG.indexOf(atual.c) >= 0 && NOM.indexOf(p.c) >= 0 ? 1 : 0 }; });
```
- **Correção sugerida:** Conceder `lic: 1` apenas para cargos de secretário/ministro compatíveis com o art. 56, I da Constituição, exigindo renúncia ao mandato parlamentar para `est` (estatais e autarquias).
- **Certeza:** confirmado no código.

### G5 (incoerente)
- **Onde:** `data/catalogo/carreira/00-mundo.json` (`postos`, linha 78), `data/catalogo/carreira/04-federal.txt` (`@t-concurso`, `@t-diretoria-politica`) e `data/catalogo/carreira/09-lote-2.txt` (`@t-tecnico-demitido`).
- **Como acontece:** Jogador advogado que ingressa no MPF e assume como Procurador-Geral da República (`pgr`, aos 36+ anos). Como `pgr` tem contexto `"est"` em `00-mundo.json`, ele recebe cartas genéricas de `onde=est` sem `se=pasta:`, nas quais dirige uma "estatal" com cinco diretorias apadrinhadas e sofre ordem de um ministro para demitir técnico. Na Constituição Federal, art. 127, § 2º e art. 128, § 1º, o PGR chefia o Ministério Público da União, instituição autônoma sem subordinação a ministros e distinta de empresa estatal.
- **Trecho exato que prova:**
```json
["pgr","Procurador-geral da República|Procuradora-geral da República","est",7,"f",46,"balanca","pgr","nome+10 hon+1","procurador"],
```
```text
@t-concurso onde=est ic=povo
Dois mil terceirizados | A estatal funciona com terceirizados indicados. O concurso está parado há nove anos.

@t-tecnico-demitido onde=est ic=documento
O parecer incômodo | Quem escreveu o parecer que irritou o ministro tem 26 anos de casa. Pedem a demissão.
```
- **Correção sugerida:** Restringir as cartas genéricas de empresa estatal em `onde=est` para excluir `pasta:pgr` (ou separar `pgr` das cartas sem `se=pasta:`).
- **Certeza:** confirmado no código.

### G6 (incoerente)
- **Onde:** `data/catalogo/carreira/00-mundo.json` (`postos`, linha 65), `data/catalogo/carreira/04-federal.txt` (`@m-policia-federal`) e `data/catalogo/carreira/31-toga-e-tesouro.txt` (`@y-justica-presidio`).
- **Como acontece:** Jogador advogado nomeado Advogado-Geral da União (`agu`). Como `agu` tem `pasta=justica` (igual a `min-justica`), recebe cartas que exigem comando sobre a Polícia Federal e o sistema penitenciário federal. Pela Constituição Federal, art. 131, a AGU representa a União judicial e extrajudicialmente e presta consultoria jurídica ao Executivo, sem poder sobre Polícia Federal ou presídios (atribuições do Ministério da Justiça e Segurança Pública).
- **Trecho exato que prova:**
```json
["agu","Advogado-geral da União|Advogada-geral da União","nfe",6,"f",50,"balanca","justica","nome+6 base+4","advogado"],
```
```text
@m-policia-federal onde=nfe ic=policia se=pasta:justica
O nome na lista | A Polícia Federal avisa: a operação de amanhã chega a um amigo do presidente.

@y-justica-presidio onde=nfe,nes ic=algema se=pasta:justica
Fuga pela porta | Dois presos fugiram do presídio mais seguro do país. Saíram pela porta, que estava em manutenção.
```
- **Correção sugerida:** Dar uma pasta própria (ex.: `agu` ou `advocacia`) para `agu` e `smu-juridico`, mantendo `pasta:justica` apenas para `min-justica` e `ses-justica` (ou separar `seguranca`/`policia`).
- **Certeza:** confirmado no código.

### G7 (incoerente)
- **Onde:** `public/index.html`, função `convites` (linhas 644 e 645).
- **Como acontece:** Jogador em cargo de nomeação (`nmu`, `nes`, `nfe` ou `est`, ex.: Secretário Municipal `v=2`, Secretário Estadual `v=4` ou Ministro da Fazenda `v=7`), com `S.st.part >= 30`, no fim do ciclo. Como `EL[S.cargo.id]` é falso para cargos nomeados, a linha 644 não se aplica e a linha 645 aceita `p.v >= atual.v - 1`. Um Secretário Municipal pode ser convidado a Assessor Parlamentar (`v=1`), um Secretário Estadual a Diretório Estadual (`v=3`) e um Ministro da Fazenda a Presidente do Partido (`v=6`), contrariando a decisão D94-72 ("nunca abaixo do cargo ocupado").
- **Trecho exato que prova:**
```js
if (p.c === "bas" && EL[S.cargo.id] && (S.cargo.fim > S.ano + 1 || p.v < atual.v)) return false; // ninguém larga o mandato para dirigir partido nem vira assessor de colega
if (p.c === "bas") return S.st.part >= 30 && p.v >= atual.v - 1;
```
- **Correção sugerida:** Trocar `p.v >= atual.v - 1` por `p.v >= atual.v` na linha 645 quando `atual.c !== "fora"`.
- **Certeza:** confirmado no código.

### G8 (incoerente)
- **Onde:** `public/index.html`, função `apurar` (linhas 593 e 603).
- **Como acontece:** Em disputa majoritária (`PREF`, `GOV`, `PRES` ou `SEN`), o jogador forma coligação com outros partidos (registrados em `S.camp.colig.ok`). Na linha 593, `usados = familia(S, C)` marca o partido, a federação e a coligação do jogador; porém `tira(rp)` apenas adiciona `S.rival.partido` a `usados` sem testar se `rp` já pertencia a `familia(S, C)`. Se `S.rival.partido` estiver na coligação (ou federação coligada) e `S.rival.cargo === id` (ou `rnd <= 0.45`), a linha 603 coloca `{ n: rn, p: rp, rival: 1 }` como adversário principal, violando D94-55 e D94-71.
- **Trecho exato que prova:**
```js
var rn = S.elenco.rival, rp = S.rival.partido, usados = familia(S, C), tira = function (id) { var fe = part(C, id).fed; C.partidos.forEach(function (q) { if (q.id === id || (fe && q.fed === fe)) usados[q.id] = 1; }); }; tira(rp); if (S.camp && S.camp.adv) tira(S.camp.adv.p);
...
adv = S.camp && S.camp.adv ? S.camp.adv : d.vice || (S.rival.cargo !== id && rnd(S, "urna") > 0.45) ? outro() : { n: rn, p: rp, rival: 1 }
```
- **Correção sugerida:** Antes de usar `{ n: rn, p: rp, rival: 1 }`, verificar se `!usados[rp]` (antes de chamar `tira(rp)`), caindo em `outro()` caso o rival pertença à coligação ou federação do jogador.
- **Certeza:** suspeita (confirmado em `apurar`, mas não lemos `rivalDe` nem o montador de coligação para saber se eles bloqueiam o partido do rival antes).

### G9 (incoerente)
- **Onde:** `public/index.html`, função `disputar` (linha 623) e constante `EL` (linhas 207, 211 e 214).
- **Como acontece:** Jogador eleito Vice-prefeito (`VPREF`, 2025 a 2028) que disputa Deputado Estadual ou Federal em 2026, ou Vice-governador (`VGOV`, 2027 a 2030) que disputa Prefeito em 2028. Como `EL.VPREF`, `EL.VGOV` e `EL.VPRES` não possuem `exe: 1`, `disputar` marca `custo: "seguro"` (igual a parlamentar), sem regra de desincompatibilização ou renúncia mesmo quando o vice assumiu temporariamente a chefia do Executivo (ex.: carta `@x-viagem-titular`). Pela Constituição Federal, art. 14, § 6º, e LC 64/1990, art. 1º, § 2º (a confirmar o detalhe sobre substituição nos 6 meses anteriores ao pleito), o vice que substituiu ou sucedeu o titular no semestre anterior precisa renunciar para concorrer a outro cargo.
- **Trecho exato que prova:**
```js
VPREF: { n: "Vice-prefeito|Vice-prefeita", c: "vic", v: 3, id: 21, mun: 1, anos: 4, es: "m", ic: "porta", casa: "Prefeitura", tit: "PREF", vice: 1 },
...
custo: (dc.exe && S.cargo.id !== id) ? "renuncia" : NOM.indexOf(dc.c) >= 0 ? "deixa" : meio ? "seguro" : null
```
- **Correção sugerida:** Exigir renúncia (ou ao menos quando houver marca de substituição do titular no ciclo) para vice que disputa outro cargo no meio do mandato.
- **Certeza:** confirmado no código.

### G10 (incoerente)
- **Onde:** `data/catalogo/carreira/07-memoria.txt`, carta `@doador-cobra` (plantada por `@f-conta-atrasada` em `01-fora-e-bastidor.txt`).
- **Como acontece:** Jogador sem cargo (`fora`) aceita empréstimo de `{doador}` em `@f-conta-atrasada`. Dois ciclos depois, mesmo que o jogador continue sem cargo (`fora`), seja assessor (`bas`) ou vereador (`lmu`), `@doador-cobra` (`onde=tod so`) oferece a opção *"Pagar em contrato"*, cuja manchete anuncia que a empresa de `{doador}` vence licitação. Quem está sem cargo ou no Legislativo não tem poder para contratar nem conduzir licitação pública.
- **Trecho exato que prova:**
```text
@doador-cobra onde=tod so ic=caixa
{doador} quer o troco | O empréstimo sem data ganhou data. Ele prefere receber em contrato.
- Pagar em contrato :: risco+12 hon-3 do+2 cx+4 :: Empresa de {doador} vence licitação com um concorrente
```
- **Correção sugerida:** Trocar o `onde` de `@doador-cobra` para `exe,nom` ou substituir "Pagar em contrato" por um favor compatível com `onde=tod` (como indicação política ou apoio em projeto).
- **Certeza:** confirmado no código.

### G11 (incoerente)
- **Onde:** `data/catalogo/carreira/07-memoria.txt`, carta `@promessa-secretaria` (plantada por `@b-pacto-madrugada` em `01-fora-e-bastidor.txt`).
- **Como acontece:** Jogador no partido (`bas`) promete secretarias em `@b-pacto-madrugada`. Dois ciclos depois, mesmo que o jogador esteja sem cargo (`fora`), seja vereador (`lmu`) ou deputado (`les`/`lfe`), `@promessa-secretaria` (`onde=tod so`) cobra *"Cadê a secretaria? ... Existe uma cadeira"* e oferece *"Inventar duas vagas"*, poder exclusivo de chefe do Executivo.
- **Trecho exato que prova:**
```text
@promessa-secretaria onde=tod so ic=aperto
Cadê a secretaria? | Os três partidos daquela pizza querem o prometido. Existe uma cadeira.
- Cumprir com um :: base-3 part+3 :: Dois partidos descobrem que a promessa era a mesma
- Inventar duas vagas :: base+7 pop-5 tec-1 cx-4 :: Nasce a Assessoria de Assuntos Especiais
```
- **Correção sugerida:** Restringir `@promessa-secretaria` a `onde=exe` (ou `exe,bas` ajustando o texto para mediação partidária sem criar cargos públicos).
- **Certeza:** confirmado no código.

### G12 (incoerente)
- **Onde:** `data/catalogo/carreira/07-memoria.txt`, carta `@cpi-relatoria` (plantada por `@e-cpi-pedagio` em `03-estadual.txt`).
- **Como acontece:** Jogador Deputado Estadual (`les`) assina pedido de CPI em `@e-cpi-pedagio`. No ciclo seguinte, se o jogador já deixou a Assembleia (ex.: assumiu prefeitura, secretaria, ministério ou ficou sem cargo), `@cpi-relatoria` (`onde=tod so`) ainda oferece redigir o relatório final da CPI. Pela Constituição Federal, art. 58, § 3º (por simetria estadual), apenas parlamentares em exercício integram e relatam CPIs.
- **Trecho exato que prova:**
```text
@cpi-relatoria onde=tod so ic=documento
Relatório final | A CPI que você ajudou a abrir termina. Querem você na redação do relatório.
- Pedir indiciamentos :: nome+7 hon+1 com+1 obra+1 opo+3 :: CPI pede indiciamento de nove
```
- **Correção sugerida:** Mudar `@cpi-relatoria` de `onde=tod` para `onde=les` (mesmo cargo da abertura `@e-cpi-pedagio`).
- **Certeza:** confirmado no código.

### G13 (incoerente)
- **Onde:** `data/catalogo/carreira/22-submundo.txt`, carta `@s-cobranca` (plantada por `@s-velhos-amigos`).
- **Como acontece:** Jogador com rastro (`sujo`) em qualquer cargo, inclusive sem cargo (`fora`) ou parlamentar (`leg`), aceita dinheiro em espécie em `@s-velhos-amigos`. Quando `@s-cobranca` (`onde=tod so`) retorna, oferece a opção *"Nomear o indicado"* para chefiar a fiscalização, ato impossível fora do Executivo ou de órgão fiscalizador.
- **Trecho exato que prova:**
```text
@s-cobranca onde=tod so ic=mascara
A turma quer troco | Quem pagou a sua agenda social apareceu sem marcar. Quer nomear o chefe da fiscalização.
- Nomear o indicado :: risco+16 base+6 hon-2 cx+5 :: Fiscalização nunca foi tão compreensiva
```
- **Correção sugerida:** Restringir `@s-cobranca` a `onde=exe,nom` ou reescrever o pedido para algo que qualquer cargo (inclusive `fora`) possa atender, como "apadrinhar um nome no partido".
- **Certeza:** confirmado no código.

### G14 (incoerente)
- **Onde:** `data/catalogo/carreira/22-submundo.txt`, carta `@s-extrato` (plantada por `@s-rachadinha`).
- **Como acontece:** Jogador parlamentar (`leg`) com rastro joga `@s-rachadinha`. Dois ciclos depois, mesmo que o jogador tenha perdido a eleição e esteja sem cargo (`fora`), `@s-extrato` (`onde=tod so`) fala em *"A maquininha do seu gabinete"*, pressupondo mandato ou gabinete ativo.
- **Trecho exato que prova:**
```text
@s-extrato onde=tod so ic=lupa
Bolo de pote | A maquininha do seu gabinete vendeu noventa mil em bolo de pote. O fiscal pediu a receita.
```
- **Correção sugerida:** Trocar "do seu gabinete" por "do seu antigo gabinete" (ou "daquele gabinete") para valer em `onde=tod`.
- **Certeza:** confirmado no código.

### G15 (incoerente)
- **Onde:** `data/catalogo/carreira/00-mundo.json` (`postos`, linhas 27 a 88) e `public/index.html` (`destino`, linha 1274).
- **Como acontece:** Há inversões fortes entre nível hierárquico (`v`) e cacife mínimo (`cac`) na tabela de postos: (a) `pgr` tem `v=7` com `cac=46` (e em `destino` linha 1274 exige só `cacife >= 38`), muito abaixo de `casa-civil` (`v=7`, `cac=68`), `min-fazenda` (`v=7`, `cac=68`) e abaixo até de `casa-civil-est` (`v=5`, `cac=48`); (b) `chefe-gabinete` (`bas`, `v=1`, `cac=20`) exige mais cacife do que seis cargos de `nmu` com `v=2` (`smu-esporte` `14`, `smu-cultura`/`smu-social`/`procon` `16`, `smu-ambiente`/`smu-juridico` `18`); (c) `pres-partido` (`bas`, `v=6`, `cac=60`) exige mais cacife do que 13 ministérios de `v=6` (`cac` de `50` a `58`).
- **Trecho exato que prova:**
```json
["chefe-gabinete","Chefe de gabinete","bas",1,"m",20,"documento","","base+5 tec+1 cx+3"],
["smu-esporte","Secretário de Esportes|Secretária de Esportes","nmu",2,"m",14,"trofeu","esporte","pop+3 nome+3"],
["casa-civil-est","Chefe da Casa Civil do estado","nes",5,"e",48,"aperto","articulacao","base+8 part+3"],
["pres-partido","Presidente nacional do partido","bas",6,"f",60,"coroa","","base+9 part+9 nome+4"],
["pgr","Procurador-geral da República|Procuradora-geral da República","est",7,"f",46,"balanca","pgr","nome+10 hon+1","procurador"],
```
- **Correção sugerida:** Alinhar `cac` de forma monotônica por nível `v` (em especial elevar o piso de `pgr` e baixar `chefe-gabinete` abaixo de `nmu`).
- **Certeza:** confirmado no código.

---

## Detalhes

### G16 (detalhe)
- **Onde:** `public/index.html`, função `destino` (linha 1274), em comparação com `toga` (linha 627).
- **Como acontece:** Um procurador da República com exatamente 35 anos recebe convite para PGR porque a linha 1274 checa `idd >= 35`. Já `toga` (STF) usa `i <= 35` (exige mais de 35). A Constituição Federal, art. 128, § 1º, usa para PGR a mesma regra do art. 101 para o STF: "maiores de trinta e cinco anos" (acima de 35).
- **Trecho exato que prova:**
```js
// linha 627 (toga):
if (... || i <= 35 || i >= 70 || ...) return null;
// linha 1274 (destino, PGR):
if (S.cargo.id === "procurador" && !S.ofertas.pgr && (S.ineleg || 0) <= S.ano && idd >= 35 && cacife(S, C) >= 38 && S.gov.f.al >= 0)
```
- **Correção sugerida:** Alterar `idd >= 35` para `idd > 35` (ou `idd + 1 > 35` na posse, igual a `toga`).
- **Certeza:** confirmado no código.

### G17 (detalhe)
- **Onde:** `public/index.html`, constante `ALVOS` (linhas 559 e 560).
- **Como acontece:** Jogador cujo topo é Prefeito (`PREF`, `DEG=3`) ou Deputado Federal (`FED`, `DEG=4`) pode disputar Presidência (`PRES`, `DEG=7`), mas está fora de `VPRES` (`DEG=6`), que fica um degrau abaixo e é historicamente mais acessível em chapas nacionais.
- **Trecho exato que prova:**
```js
PREF: ["PREF", "EST", "FED", "VGOV", "SEN", "GOV", "PRES"], EST: ["PREF", "EST", "FED", "VGOV", "SEN", "GOV"], FED: ["PREF", "FED", "VGOV", "SEN", "GOV", "PRES"],
```
- **Correção sugerida:** Incluir `"VPRES"` em `ALVOS.FED` (e, se fizer sentido na escada, em `ALVOS.PREF`).
- **Certeza:** confirmado no código.

### G18 (detalhe)
- **Onde:** `data/catalogo/carreira/08-vida-e-conjuntura.txt`, carta `@r-empresario`.
- **Como acontece:** Jogador de origem `empresario` que ainda está sem cargo (`fora`, início da carreira) recebe `@r-empresario` (`onde=tod`), na qual a antiga empresa disputa um contrato público e a opção *"Fingir que não soube"* pode disparar `>operacao-policial@2:50`, como se o jogador tivesse influência sobre o edital público.
- **Trecho exato que prova:**
```text
@r-empresario onde=tod ic=predio se=origem:empresario
Sua empresa no edital | Sua antiga empresa quer disputar um contrato público. O sócio é seu irmão.
- Pedir que não dispute :: hon+2 fa-2 cx-3 :: Empresa da família fica fora do edital
- Fingir que não soube :: cx+12 risco+10 hon-2 >operacao-policial@2:50 :: Empresa vence e o nome do sócio passa batido
```
- **Correção sugerida:** Restringir `@r-empresario` para `onde=man,nom` (quem exerce mandato ou cargo nomeado).
- **Certeza:** confirmado no código.

### G19 (detalhe)
- **Onde:** `data/catalogo/carreira/00-mundo.json` (`postos`, linha 88) e `data/catalogo/carreira/26-pastas.txt` (`@y-poco`).
- **Como acontece:** O posto `funasa` (`est`, saneamento rural e saúde ambiental) compartilha `pasta=saude` com `min-saude`, `ses-saude` e `smu-saude`. Hoje `@y-poco` (`onde=est se=pasta:saude`) só cai na Funasa, mas qualquer carta futura `onde=nom se=pasta:saude` sobre hospitais ou vacinas também cairá na Funasa.
- **Trecho exato que prova:**
```json
["funasa","Presidente da Funasa","est",5,"f",42,"saude","saude","obra+2 base+4"],
```
```text
@y-poco onde=est ic=agua se=pasta:saude
Caixa sem cano | O programa instalou quarenta caixas d'água no povoado. Os canos ficaram para a segunda etapa. Não há segunda etapa.
```
- **Correção sugerida:** Dar `pasta=saneamento` (ou `agua`) para `funasa` em `00-mundo.json` e em `@y-poco`, reservando `pasta=saude` para secretarias e ministério da Saúde.
- **Certeza:** confirmado no código.

---

## O que foi lido e o que não foi lido

### Lido integralmente ou nos trechos pedidos
- `CLAUDE.md` (integral)
- `docs/decisoes.md` (decisões D45 a D94-72)
- `docs/regras-e-mundo.md` (integral)
- `data/catalogo/carreira/00-mundo.json` (`postos`, `desfechos`, `origens`, `antigas`)
- `public/index.html`: `EL` (linhas 204 a 230), `DEG`, `ALVOS`, `NATURAL`, `podeDisputar`, `familia`, `apurar`, `disputar`, `serveA`, `toga`, `barrado`, `convites`, `convitePartido`, `podeAliar`, `titular` (linhas 555 a 695) e `destino` (linhas 1255 a 1345)
- Todos os 28 arquivos de `data/catalogo/carreira/*.txt` (varredura completa das 667 cartas e leitura detalhada das cartas suspeitas de `02-municipal.txt`, `03-estadual.txt`, `04-federal.txt`, `05-presidencia-e-vices.txt`, `06-oposicao-e-justica.txt`, `07-memoria.txt`, `08-vida-e-conjuntura.txt`, `09-lote-2.txt`, `10-lote-3.txt`, `22-submundo.txt`, `23-afilhado.txt`, `24-vice-e-heranca.txt`, `26-pastas.txt`, `27-jovem.txt` e `31-toga-e-tesouro.txt`)

### Não lido (fora do escopo pedido)
- Demais trechos de `public/index.html` (incluindo `criar`, `rivalDe`, `coligacao`, `avancar`, `aplicar`, camada de UI e `public/classico.html`)
- `data/catalogo/carreira/14-campanha.json`, `data/consolidado/partidos.json` e `data/catalogo/espectro.json`
- `tools/` e `tests/` (não executados nem alterados)
