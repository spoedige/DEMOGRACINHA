# Auditoria Gemini 5 (DEMOGRACINHA)

- **Base auditada:** commit `cd49546` (`main`), branch `auditoria/gemini-5`
- **Catálogo validado:** `node tools/carreira.js --verificar` passou com zero erros (`1189 cartas, 2749 escolhas, 133 postos. Histórias com 2, 3 e 4+ capítulos: 151, 15, 0`).
- **Simulações próprias:** 1.000 carreiras completas em Node (600 gerais cobrindo todas as 20 origens, 6 faixas etárias, 8 estados incluindo DF, 300 com partido e 300 começando sem partido `SEM`; 200 dirigidas na toga; 200 dirigidas na Presidência).
- **Total de achados:** 19 (0 travas de tela, 15 incoerentes, 4 detalhes).

---

## Achados (J1 a J19)

### J1 (incoerente)
- **Onde:** `protesto()` em `public/index.html` (linha 767)
- **Como acontece:** Jogador na ativa como juiz federal, promotor, procurador ou desembargador (`naToga(S) === true`) que já entrou filiado a partido chega ao destino de ano de eleição geral. `protesto()` não bloqueia `naToga(S)` e, como `podeDisputar()` retorna `false` para quem está na toga, a linha 768 oferece candidatura de protesto para Governador ou Presidente na ativa, violando a vedação constitucional à atividade político-partidária de magistrados e membros do MP (Constituição, art. 95, parágrafo único, III, e art. 128, § 5º, II, e).
- **Semente e escolhas que reproduzem:** `toga-0` (juiz, UP, anos 2033, 2037 e 2041), `toga-1` (desembargador, PV/CIDADANIA, anos 2041 e 2045) e `general-84` (juiz disputando `GOV` por protesto).
- **Trecho exato que prova:**
  ```js
  function protesto(S, C, ano, x) {
    if (sem(S) || municipal(ano) || EXE.indexOf(x) >= 0 || x === "vic" || S.bag || S.lic || (S.proN || 0) >= 3 || (S.ineleg || 0) >= ano || idade(S) >= limite(S)) return null;
    var l = ["PRES", "GOV"].filter(function (id) { return !(S.nega && S.nega.q === S.ciclo) && ano + 1 - S.nasc >= EL[id].id && !podeDisputar(S, C, id, ano); });
  ```
- **Frequência em carreiras simuladas:** 258 vezes em 200 carreiras dirigidas na toga e 1 vez nas 600 carreiras gerais.
- **Correção sugerida:** Adicionar `naToga(S) || S.cargo.id === "stf"` à guarda inicial de `protesto()`.
- **Certeza:** reproduzido

### J2 (incoerente)
- **Onde:** `convites()` em `public/index.html` (linhas 796 a 814)
- **Como acontece:** Promotor, juiz, procurador ou desembargador na ativa tem `atual.c === "fora"`. Como `convites()` não bloqueia `naToga(S)`, o jogador recebe no destino convites para secretarias estaduais, ministérios, autarquias/estatais e cargos de direção partidária (`bas`), violando a proibição de exercer outro cargo ou função na ativa (Constituição, art. 95, parágrafo único, I e III, e art. 128, § 5º, II, d e e).
- **Semente e escolhas que reproduzem:** `toga-0` (juiz recebendo `dnit` e `ses-educacao` em 2035; desembargador recebendo `porto` e `anvisa` em 2047), `toga-1` (procurador recebendo `ses-cultura`, `ses-educacao`, `ses-justica`, `incra`) e `general-4` (promotor recebendo `anp`, `sec-executivo`, `codevasf`).
- **Trecho exato que prova:**
  ```js
  function convites(S, C, n, soFora) {
    var cac = cacife(S, C) + (fama(S) === "tecnico" ? 6 : 0), atual = def(S, C, S.cargo.id);
    var l = C.postos.filter(function (p) { ...
  ```
  (nenhuma checagem de `naToga(S)` ou `S.cargo.id === "stf"`).
- **Frequência em carreiras simuladas:** 2.343 convites indevidos em 200 carreiras dirigidas na toga e 31 em 600 carreiras gerais.
- **Correção sugerida:** Retornar lista vazia em `convites()` quando `naToga(S)` ou `S.cargo.id === "stf"`, deixando as saídas da toga exclusivas para `telaLarga()`, `toga()` e `pgr`.
- **Certeza:** reproduzido

### J3 (incoerente)
- **Onde:** `cabe()` em `public/index.html` (linhas 427 a 431) e `data/catalogo/carreira/00-mundo.json` (linhas 21 a 24)
- **Como acontece:** `procurador`, `juiz`, `promotor` e `desembargador` têm contexto `c: "fora"`. Ao montar o roteiro do ciclo na toga, o motor sorteia cartas comuns de `onde=fora` feitas para quem está desempregado, em campanha, fazendo bico ou lobby pago (`px-segunda`, `c-portais`, `f-convite-tv`, `c-especialista`, `c-destrava`, `c-legenda`, `f-debate-faculdade`), além de cartas de militância (`tipo=mil`).
- **Semente e escolhas que reproduzem:** `toga-0` a `toga-199` (todas as carreiras na toga recebem baralho `fora`).
- **Trecho exato que prova:**
  ```json
  ["procurador","Procurador da República|Procuradora da República","fora",4,"f",999,...],
  ["juiz","Juiz federal|Juíza federal","fora",4,"f",999,...],
  ["promotor","Promotor de Justiça|Promotora de Justiça","fora",4,"e",999,...],
  ["desembargador","Desembargador|Desembargadora","fora",5,"e",999,...]
  ```
- **Frequência em carreiras simuladas:** Em 200 carreiras na toga: `px-segunda` (136x), `px-parquinho` (131x), `c-portais` (93x), `f-convite-tv` (87x), `c-instituto` (86x), `c-especialista` (80x), `c-destrava` (77x), `c-legenda` (62x), `f-debate-faculdade` (62x).
- **Correção sugerida:** Bloquear cartas `onde=fora` (ou criar ramo próprio em `montarRoteiro()` para `naToga(S)` como já existe para `jov` e `dit`) para que a toga jogue só cenas jurídicas e de vida compatíveis.
- **Certeza:** reproduzido

### J4 (incoerente)
- **Onde:** `podeQuinto()` em `public/index.html` (linhas 1851 a 1855)
- **Como acontece:** Juiz, procurador ou promotor com processo disciplinar aberto na Corregedoria (`S.vara.pad >= 2`) cumpre o tempo mínimo de carreira (8 ou 10 anos) e recebe oferta de promoção por merecimento ou Quinto Constitucional para Desembargador, pois `podeQuinto()` checa apenas `S.marcas` criminais e ignora `S.vara.pad`.
- **Semente e escolhas que reproduzem:** `toga-0` (juiz, `pad=2`, ano 2047), `toga-13` (procurador, `pad=2`, ano 2039), `toga-14`, `toga-17` e `toga-41` (promotor, `pad=2`, ano 2039).
- **Trecho exato que prova:**
  ```js
  if (id === "desembargador" || id === "stf" || x === "dit" || (S.quiN || 0) >= 2 || S.ciclo - (S.quiU || -9) < 3 || i < 35 || i >= 65 || ["condenado", "preso", "reu", "investigado", "golpista", "extoga", "togado"].some(function (m) { return S.marcas[m]; })) return false;
  ```
- **Frequência em carreiras simuladas:** 20 vezes em 286 telas de vaga no tribunal nas 200 carreiras dirigidas na toga (7%).
- **Correção sugerida:** Adicionar `(S.vara && S.vara.pad >= 2)` como bloqueio em `podeQuinto()`.
- **Certeza:** reproduzido

### J5 (incoerente)
- **Onde:** `VARA.nome` em `public/index.html` (linha 1835)
- **Como acontece:** A cena `nome` não tem filtro de cargo (`VARA[k][3]` ausente), então sai para os quatro cargos da toga. Promotor e procurador aparecem decidindo "Liberar os trinta" mandados policiais, mas a expedição de mandado de busca ou prisão é reserva de jurisdição exclusiva de magistrado (Constituição, art. 5º, XI e LXI), e desembargador atua em segunda instância, não em plantão de 30 mandados policiais de vara.
- **Semente e escolhas que reproduzem:** Reproduzido em `toga-0` a `toga-199` (ex.: `procurador:nome`, `promotor:nome`, `desembargador:nome`).
- **Trecho exato que prova:**
  ```js
  nome: ["Operação sem nome", "A polícia tem trinta mandados e nenhum nome para a operação. Querem os dois até as seis da manhã.", [["Só o que tem prova", ...], ["Liberar os trinta", ...]]]
  ```
- **Frequência em carreiras simuladas:** Em 200 carreiras na toga: 59x para procurador, 34x para promotor e 4x para desembargador.
- **Correção sugerida:** Restringir `VARA.nome` a `["juiz"]` ou trocar "Liberar os trinta" por "Pedir os trinta" quando for MP.
- **Certeza:** reproduzido

### J6 (incoerente)
- **Onde:** `VARA.recado` em `public/index.html` (linha 1837)
- **Como acontece:** A cena `recado` é compartilhada pelos quatro cargos da toga, mas a manchete da terceira opção diz `"silencia o grupo da vara até 2099"`. Promotor atua em promotoria, procurador em procuradoria e desembargador em câmara ou turma de tribunal, não em vara.
- **Semente e escolhas que reproduzem:** Reproduzido em `toga-0` a `toga-199`.
- **Trecho exato que prova:**
  ```js
  ["Silenciar a conversa", "Rastro cai", { risco: -4, sau: 2 }, "{nome} silencia o grupo da vara até 2099", 0]
  ```
- **Frequência em carreiras simuladas:** Em 200 carreiras na toga: 57x para procurador, 39x para promotor e 5x para desembargador.
- **Correção sugerida:** Trocar `"o grupo da vara"` por `"o grupo do gabinete"` na manchete de `VARA.recado`.
- **Certeza:** reproduzido

### J7 (incoerente)
- **Onde:** `VARA.creche` em `public/index.html` (linha 1840)
- **Como acontece:** A cena exclusiva de `promotor` cita `"O prefeito promete a creche há seis anos"` e `"Chamar o prefeito"`, mas não tem trava contra `S.uf === "DF"`. No Distrito Federal não há municípios nem prefeito (Constituição, art. 32).
- **Semente e escolhas que reproduzem:** Reproduzido em carreiras da toga com `uf === "DF"`.
- **Trecho exato que prova:**
  ```js
  creche: ["A creche do ofício", "O prefeito promete a creche há seis anos. Você tem na mesa quarenta ofícios e nenhuma creche.", ..., ["promotor"]]
  ```
- **Frequência em carreiras simuladas:** 6 vezes em 200 carreiras dirigidas na toga (entre as carreiras no DF).
- **Correção sugerida:** Trocar `"O prefeito"` por `S.uf === "DF" ? "O governo" : "O prefeito"` (ou usar `"A gestão"` / `"O governo"`).
- **Certeza:** reproduzido

### J8 (incoerente)
- **Onde:** `RENDA` e `renda()` em `public/index.html` (linhas 657 a 659)
- **Como acontece:** Os cargos `juiz`, `procurador`, `promotor`, `desembargador` e `stf` têm `c: "fora"` em `00-mundo.json` e não constam na tabela `RENDA`. Por isso `renda(S, C)` retorna `0` durante toda a carreira na toga e no Supremo, diferente de qualquer cargo nomeado, estatal ou eletivo.
- **Semente e escolhas que reproduzem:** Qualquer carreira na toga ou no STF (confirmado no código).
- **Trecho exato que prova:**
  ```js
  var RENDA = { VER: 6, VPREF: 5, PREF: 9, EST: 8, VGOV: 5, FED: 8, SEN: 8, VPRES: 5, GOV: 9, PRES: 9, nmu: 4, nes: 4, nfe: 4, est: 5, bas: 2 };
  function renda(S, C) { return RENDA[S.cargo.id] || RENDA[def(S, C, S.cargo.id).c] || 0; }
  ```
- **Frequência em carreiras simuladas:** 100% dos ciclos na toga (200 de 200 carreiras dirigidas).
- **Correção sugerida:** Incluir `juiz: 5, procurador: 5, promotor: 5, desembargador: 6, stf: 7` em `RENDA` (calibrando com o `cx` do posto).
- **Certeza:** confirmado no código

### J9 (incoerente)
- **Onde:** `telaLarga()` em `public/index.html` (linha 1877)
- **Como acontece:** Quando uma juíza, promotora, procuradora ou desembargadora (`S.genero === "f"`) recebe o convite de saída da toga para o Ministério da Justiça, o rótulo do botão aparece no masculino: `"Virar ministro da Justiça"`.
- **Semente e escolhas que reproduzem:** Qualquer carreira feminina na toga com `S.nm.n >= 25` e governo federal não oposição.
- **Trecho exato que prova:**
  ```js
  mj ? { k: "mj", r: "Virar ministro da Justiça", d: "Sai da carreira direto para o governo" }
  ```
- **Frequência em carreiras simuladas:** ~50% das telas `larga` em carreiras femininas na toga.
- **Correção sugerida:** Usar `S.genero === "f" ? "Virar ministra da Justiça" : "Virar ministro da Justiça"`.
- **Certeza:** confirmado no código

### J10 (incoerente)
- **Onde:** `data/catalogo/carreira/43-blocos.txt`, `@bl-bri-dolar` (linha 107)
- **Como acontece:** A carta declara `onde=efe,nfe` e `se=pasta:exterior,fazenda,moeda`. Porém, em `00-mundo.json`, o único posto com pasta `moeda` é `banco-central`, cujo contexto é `est` (não `nfe`). Assim, o Presidente do Banco Central nunca recebe essa carta, tornando `moeda` morto na condição.
- **Semente e escolhas que reproduzem:** Confirmado no catálogo e em `00-mundo.json` (linha 109).
- **Trecho exato que prova:**
  ```text
  @bl-bri-dolar onde=efe,nfe tipo=ext ic=caixa se=pasta:exterior,fazenda,moeda
  ```
- **Frequência em carreiras simuladas:** 0 aparições para `banco-central` em 1.000 carreiras.
- **Correção sugerida:** Trocar o cabeçalho para `onde=efe,nfe,est` (mantendo `se=pasta:exterior,fazenda,moeda`, que já impede qualquer outra estatal de recebê-la).
- **Certeza:** confirmado no código

### J11 (incoerente)
- **Onde:** `data/catalogo/carreira/43-blocos.txt`, `@bl-bri-taxa` (linhas 113 a 116)
- **Como acontece:** A continuação de `@bl-bri-dolar` usa `onde=efe,nfe so` em vez de `onde=tod so`, então se o jogador deixar o cargo no ciclo seguinte a consequência nunca dispara. Além disso, a segunda manchete diz `"e o ministro perde a voz"`, o que soa estranho quando o jogador é o próprio Presidente (`efe`).
- **Semente e escolhas que reproduzem:** Confirmado no catálogo.
- **Trecho exato que prova:**
  ```text
  @bl-bri-taxa onde=efe,nfe so ic=documento
  - Responder em maiúscula :: com+1 pop+7 cx-7 :: Nota de {nome} sai toda em maiúscula, e o ministro perde a voz
  ```
- **Frequência em carreiras simuladas:** Não disparada para quem saiu do cargo após plantar a semente.
- **Correção sugerida:** Mudar para `onde=tod so` e ajustar a manchete para `"Nota de {nome} sai toda em maiúscula, e o tradutor perde a voz"`.
- **Certeza:** confirmado no código

### J12 (incoerente)
- **Onde:** `data/catalogo/carreira/43-blocos.txt`, `@bl-ue-mapa` (linhas 82 a 85)
- **Como acontece:** Continuação `onde=tod so` plantada por `@bl-ue-satelite` (`nfe`). Se o jogador já saiu do Ministério dois ciclos depois (ex.: está em `fora`, `bas`, `sen`), as opções `"Mandar investigar"` e `"Pedir uma nova medição"` ainda pressupõem caneta de fiscalização ambiental.
- **Semente e escolhas que reproduzem:** Confirmado no catálogo.
- **Trecho exato que prova:**
  ```text
  @bl-ue-mapa onde=tod so ic=mundo
  - Mandar investigar :: hon+2 do-3 nome+6 cx-5 :: Fiscal encontra o parque pela cerca nova
  - Pedir uma nova medição :: do+2 risco+7 hon-1 :: Nova medição conclui que quem invadiu foi o parque
  ```
- **Frequência em carreiras simuladas:** Ocorre sempre que o ex-ministro sai da pasta antes do retorno da semente.
- **Correção sugerida:** Trocar os rótulos para `"Cobrar investigação"` e `"Questionar o mapa"` para que sirvam a quem já deixou o ministério.
- **Certeza:** confirmado no código

### J13 (incoerente)
- **Onde:** `data/catalogo/carreira/43-blocos.txt`, `@bl-mer-parlasul` (linhas 28 a 31)
- **Como acontece:** A carta tem `onde=lfe,sen`, mas a manchete da opção `"Ficar em Brasília"` diz `"ganha uma mala de outro deputado"`. Quando o jogador é Senador (`sen`), a frase o chama indiretamente de deputado.
- **Semente e escolhas que reproduzem:** Confirmado no catálogo.
- **Trecho exato que prova:**
  ```text
  @bl-mer-parlasul onde=lfe,sen ic=congresso
  - Ficar em Brasília :: base+5 nome-1 :: Cadeira de {nome} em Montevidéu ganha uma mala de outro deputado
  ```
- **Frequência em carreiras simuladas:** Toda vez que um senador escolhe a segunda opção em `@bl-mer-parlasul`.
- **Correção sugerida:** Trocar `"de outro deputado"` por `"de outro colega"`.
- **Certeza:** confirmado no código

### J14 (incoerente)
- **Onde:** `destino()` (linha 2831) e `bancoBrics()` (linhas 1966 a 1970) em `public/index.html`
- **Como acontece:** Em `destino()`, o curto-circuito `onu(S, C, vence) || bancoMundial(S, C) || bancoBrics(S, C)` impede que o Banco dos BRICS seja sequer avaliado sempre que ONU ou Banco Mundial disparam. Além disso, `bancoBrics()` checa `!EL[S.cargo.id]`, o que impede o convite na saída direta da Presidência (`vence=true`, diferente de `onu()`), mas permite que apareça enquanto o jogador ainda ocupa `min-fazenda`, `min-exterior`, `min-planejamento`, `banco-central` ou `bndes` (pois não são cargos eletivos).
- **Semente e escolhas que reproduzem:** Nas 200 carreiras dirigidas de Presidência: `onu` saiu 220x, `bird` 36x, `ndb` 38x, e o BRICS foi sombreado por ONU/BIRD em 75 ciclos elegíveis pós-2030.
- **Trecho exato que prova:**
  ```js
  var un = onu(S, C, vence) || bancoMundial(S, C) || bancoBrics(S, C); if (un) ops.push(un);
  ```
  ```js
  if (S.ano < 2030 || (S.ndN || 0) >= 2 || EL[S.cargo.id] || S.lic || naToga(S) || S.cargo.id === "stf" ...) return null;
  ```
- **Frequência em carreiras simuladas:** 75 ciclos pós-2030 sombreados em 200 carreiras de Presidência.
- **Correção sugerida:** Sortear entre os desfechos internacionais elegíveis (em vez de curto-circuito fixo `||`) e usar o mesmo critério `saindo` para permitir BRICS na saída da Presidência e exigir saída de pasta em `NOM`/`est`.
- **Certeza:** reproduzido

### J15 (incoerente)
- **Onde:** `bancoMundial()` em `public/index.html` (linha 1961)
- **Como acontece:** Diferente de `bancoBrics()` (que bloqueia `naToga(S)`), `bancoMundial()` só checa `S.cargo.id === "stf"`. Um advogado que comandou a Fazenda (sem mandato eletivo) e entrou como desembargador pelo Quinto Constitucional pode receber convite do Banco Mundial enquanto está na toga.
- **Semente e escolhas que reproduzem:** Confirmado no código (caso raro).
- **Trecho exato que prova:**
  ```js
  if (!fez || S.marcas.planoruim || (S.bmN || 0) >= 3 || EL[S.cargo.id] || S.lic || S.cargo.id === "stf" || S.ax.hon < -1 ...) return null;
  ```
- **Frequência em carreiras simuladas:** 0 nas 1.000 carreiras (caminho raro), confirmado no código.
- **Correção sugerida:** Adicionar `|| naToga(S)` na guarda de `bancoMundial()`.
- **Certeza:** confirmado no código

### J16 (detalhe)
- **Onde:** `togaPede()` e `jogarQuinto()` em `public/index.html` (linhas 1847 e 1864)
- **Como acontece:** Ao subir para `desembargador`, `jogarQuinto()` mantém `S.vara` intacto sem zerar `v.v.length`. Como `togaPede()` só chama `vara` se `v.v.length < 6`, um juiz ou promotor que já viu 6 cenas antes da promoção nunca recebe `plantao` nem `vista` como desembargador.
- **Semente e escolhas que reproduzem:** Confirmado nas 200 carreiras na toga: 130 viraram desembargador, mas apenas 42 viram `vista` e 34 viram `plantao`.
- **Trecho exato que prova:**
  ```js
  return v.v.length < 6 && sorte(0.9) ? { k: "arc", id: "vara" } : null;
  ```
- **Frequência em carreiras simuladas:** Mais da metade dos 130 desembargadores simulados não chegou a ver as duas cenas próprias do cargo.
- **Correção sugerida:** Checar se ainda há cenas elegíveis para `S.cargo.id` não vistas em `VARA` (em vez de `v.v.length < 6`).
- **Certeza:** reproduzido

### J17 (detalhe)
- **Onde:** `montarRoteiro()` em `public/index.html` (linha 483)
- **Como acontece:** A vaga própria de `ext` para `efe` é adicionada ao final do roteiro, após todos os `enxuga()`. Somada a `esp1`, `bd`, `posta`, `nv`, `fix`, `ex` e cenas multi-etapas, o mandato presidencial alcança média de 14,83 telas por ciclo (excluindo telas `res`), com picos de até 31 telas num único ciclo de dois anos. Por outro lado, `ext` passou a sair em 51,6% dos ciclos presidenciais (20 cartas externas distintas vistas).
- **Semente e escolhas que reproduzem:** 200 carreiras dirigidas de Presidência (`pres-0` a `pres-199`, 954 ciclos presidenciais).
- **Trecho exato que prova:**
  ```js
  if (x === "efe" && !r.some(function (y) { return y.k === "ext"; }) && sorte(S.ritmo === 2 ? 0.3 : 0.55)) r.push({ k: "ext" });
  ```
- **Frequência em carreiras simuladas:** Média de 14,83 telas/ciclo e máximo de 31 telas/ciclo em 954 ciclos presidenciais.
- **Correção sugerida:** Quando adicionar `ext` na linha 483, enxugar uma carta comum do roteiro (`enxuga(r, 1)`) para não alongar o ciclo presidencial.
- **Certeza:** reproduzido

### J18 (detalhe)
- **Onde:** `data/catalogo/carreira/43-blocos.txt`, `@bl-ue-carne` (linhas 70 a 74)
- **Como acontece:** A carta tem `onde=efe,nfe` com `se=pasta:exterior,agro,empresas` e traz a opção `Ameaçar o vinho deles :: Brasil ameaça o vinho`. Enquanto o Presidente (`efe`), Itamaraty (`exterior`) e Indústria/Comércio (`empresas`) atuam diretamente em política comercial externa e CAMEX, o Ministro da Agricultura (`agro`) não decreta retaliação tarifária externa sozinho (Constituição, art. 84, VIII; competência tarifária colegiada da CAMEX, a confirmar).
- **Semente e escolhas que reproduzem:** Confirmado no catálogo.
- **Trecho exato que prova:**
  ```text
  @bl-ue-carne onde=efe,nfe tipo=ext ic=trator se=pasta:exterior,agro,empresas
  - Ameaçar o vinho deles :: com+1 pop+6 opo+3 cx-3 :: Brasil ameaça o vinho, e o vinho nacional comemora sem provar
  ```
- **Frequência em carreiras simuladas:** Ocorre sempre que `min-agro` sorteia `@bl-ue-carne`.
- **Correção sugerida:** Trocar o rótulo para `"Propor retaliação ao vinho"` ou restringir `se=pasta:exterior,empresas`.
- **Certeza:** confirmado no código

### J19 (detalhe)
- **Onde:** `fixas()` em `public/index.html` (linhas 504 e 507)
- **Como acontece:** Embora a sobreposição entre duas carreiras consecutivas seja excelente (apenas 2,9% em média nas 600 carreiras gerais), as cartas fixas de herança municipal (`h-mun-cofre`: 229x, `h-mun-obra`: 223x) e de afilhado (`z-afi-cafe`: 212x) dominam o topo das mais vistas (mais de 35% das carreiras), seguidas por `i-documentario` (122x), `i-furo` (121x), `i-microfone-aberto` (118x), `d-erro-bobo` (112x), `i-checagem` (110x), `z-afi-palanque` (103x) e `a-padrinho-ordem` (96x).
- **Semente e escolhas que reproduzem:** Distribuição observada em 600 carreiras gerais (`general-0` a `general-599`).
- **Trecho exato que prova:**
  ```js
  if (temHeranca(S) && EXE.indexOf(x) >= 0) { if (S.heranca.c === S.cargo.id) pede({ emu: ["h-mun-cofre", "h-mun-obra"], ... }[x]); return l; }
  ```
- **Frequência em carreiras simuladas:** `h-mun-cofre` em 38,2% das carreiras, `h-mun-obra` em 37,2% e `z-afi-cafe` em 35,3%.
- **Correção sugerida:** Adicionar mais 2 ou 3 variantes de herança municipal ou aplicar `S.recentes` também às cartas `fixas()` de herança.
- **Certeza:** reproduzido

---

## Verificações que passaram sem erros

- **Sem partido (`SEM`, 300 carreiras):** 0 vazamentos de texto citando partido/sigla/diretório/convenção em cartas ou cenas, 0 disputas sem filiação, 0 telas sem saída, e `sgl("SEM")` exibe `"Sem partido"` corretamente no cartão de compartilhar (`cartao()`, linha 3939).
- **Banco dos BRICS (regras temporais e de ficha):** 0 convites antes de 2030, 0 para condenados/presos e 0 para detentores de mandato eletivo.
- **Fatos geopolíticos (`43-blocos.txt` e `00-mundo.json`):**
  - **Acordo Mercosul-União Europeia:** aplicação provisória confirmada a partir de 1º de maio de 2026 após aprovação no Congresso brasileiro em março de 2026 (fontes: Portal Gov.br / MAPA nov/2026; Siscomex / MDIC). Tratar o acordo como em vigor a partir de 2027 está correto.
  - **Banco dos BRICS (NDB):** sede em Xangai (China); presidência de Dilma Rousseff renovada em março de 2025 por cinco anos até julho de 2030 (fonte: NDB / imprensa oficial). A trava `S.ano < 2030` está correta.
  - **Mercosul:** presidência pro tempore semestral, sede do Parlasul em Montevidéu e rede Mercocidades corretos (fonte: mercosur.int / Gov.br).
  - **ALADI:** sede em Montevidéu e acordo automotivo com o México (ACE 55) corretos (fonte: ALADI / MRE).
  - **CPLP:** sede em Lisboa, Assembleia Parlamentar com encontros em Estados-membros como Luanda e mobilidade estudantil com Angola e Moçambique corretos (fonte: cplp.org).
- **Balanço de escolhas em `43-blocos.txt`:** 0 opções estritamente dominantes e 0 apostas invertidas nas 34 cartas do arquivo.
- **Quinto Constitucional (tempo e limite):** 0 aparições antes de 8 anos (`juiz`) ou 10 anos (`promotor`/`procurador`) e 0 carreiras com mais de 2 ofertas.

---

## O que foi lido, rodado e o que não foi possível verificar

- **Lido:** `CLAUDE.md`, `docs/decisoes.md` (decisões 196 a 203), `.claude/skills/escrever-cartas/SKILL.md`, `data/catalogo/carreira/43-blocos.txt` (inteiro), `data/catalogo/carreira/31-toga-e-tesouro.txt` (inteiro), `data/catalogo/carreira/00-mundo.json` (`postos` e `desfechos`), e os trechos solicitados de `public/index.html` (`SEM`, `falaPartido`, `cabe`, `sortearCarta`, `montarRoteiro`, `enxuga`, `fixas`, `RENDA`, `renda`, `podeDisputar`, `elegivel`, `telaFil`, `protesto`, `toga`, `convites`, `convitePartido`, `NATOGA`, `VARA`, `podeQuinto`, `telaQuinto`, `jogarQuinto`, `togaPede`, `telaLarga`, `jogarLarga`, `telaRegis`, `bancoMundial`, `bancoBrics`, `onu`, `destino`, `sgl`, `cartao`).
- **Rodado:** `node tools/carreira.js --verificar` (0 erros), `node --test tests/carreira/*.test.js` (iniciado em background), e simulação própria de 1.000 carreiras (600 gerais + 200 toga + 200 Presidência) em script fora do repositório.
- **Não foi possível verificar visualmente:** O render real do canvas PNG de `cartao()` no navegador para um desembargador pós-posse (validado apenas pela leitura do código das linhas 3920 a 3972 e por `sgl()`). O teste de interface em Chromium (`tests/carreira/tela.test.js`) demorou além da janela de espera na VM e teve seu resultado não incluído neste relatório.
