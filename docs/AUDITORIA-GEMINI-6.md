# Auditoria 6 do DEMOGRACINHA (STF, Perfil, Miragem na Toga, Ritmo e Penduricalhos)

Base auditada: branch `main`, commit `87493e2` (`Caso Miragem dentro do Supremo: relatoria, celular, ligação vazada e delação`).
Branch desta entrega: `auditoria/gemini-6`.

## Resumo das verificações executadas

- `node tools/carreira.js --verificar`: 0 erros (`1299 cartas, 3074 escolhas, 133 postos. Histórias com 2, 3 e 4+ capítulos: 164, 15, 0`).
- `node --test --test-name-pattern "Supremo|perfil|Miragem|auxílio|penduricalho" tests/carreira/motor.test.js`: 7 testes executados, 7 aprovados, 0 falhas, 0 pulados. Os demais testes de `motor.test.js` não foram rodados nesta rodada para evitar estouro de tempo.
- `node --test tests/carreira/tela.test.js`: 23 testes pulados porque o pacote `playwright` não está instalado neste ambiente. Para cobrir a verificação de tela a `360x640` e `390x844`, foi rodado um script próprio via Google Chrome headless + CDP sobre 131 telas (avisos, fases, `DOIS`, julgamentos, queda, Miragem na Toga, destino no STF, auxílios 1 a 3 e todas as cartas de `45-penduricalhos.txt`, `46-supremo.txt` e `47-supremo-2.txt`).
- Simulação própria 1 (Foco 1 e 2): 300 passagens pelo Supremo a partir de `Motor.telaChato` (idades 40, 50 e 62, homem e mulher, ritmos 0, 1 e 2) + 300 passagens completas de 40 a 75 anos com escolhas ao acaso para medir a distribuição limpa dos 6 perfis.
- Simulação própria 2 (Foco 3): matriz exaustiva de Caso Miragem na Toga nos 4 estados de entrada (foi à festa, recusou a festa, nunca convidado sem jato, nunca convidado com jato), homem e mulher, todas as 81 combinações de opções nos 4 capítulos (648 percursos).
- Simulação própria 3 (Foco 4): 300 carreiras completas variando todas as profissões, 6 idades iniciais, 8 UFs incluindo DF, todos os partidos e 25% começando sem partido (`SEM`). Resultado geral de integridade: 0 erros de execução, 0 `NaN`, 0 chaves `{...}` sem trocar e 0 travessões.

Observação: os 12 achados de `docs/PERFIL-STF.md` (parte d) e as decisões registradas em `docs/decisoes.md` (209 a 222) não são repetidos aqui como bugs.

---

## Achados (18 no total: 4 alta, 10 média, 4 baixa)

### 1. Impeachment no Supremo não marca `S.marcas.impedido` e libera convites internacionais vedados a impedidos
- **Gravidade:** alta
- **Onde:** `public/index.html`, função `jogarQueda` (linha 1220) e funções `bancoMundial` (linha 2152) / `bancoBrics` (linha 2158)
- **Como reproduzir:** Semente `imp-t` (ou qualquer passagem no STF em que `podeQueda` dispare e o jogador perca a votação no Senado em `jogarQueda`). Frequência: 3 em 300 passagens na simulação geral do STF; 100% dos impeachments no STF.
- **Trecho exato:**
```js
else { S.marcas.caiustf = { ano: S.ano, r: o.r, t: "Supremo" }; S.linha[S.linha.length - 1].ev.push("caiu"); comando(S, C, ["ineleg", 7]); paraFora(S, C); ... }
```
- **Correção sugerida:** Gravar `S.marcas.impedido = { ano: S.ano, r: o.r, t: "Supremo" }` junto com `S.marcas.caiustf` em `jogarQueda`, ou incluir `S.marcas.caiustf` nos filtros de `onu`, `bancoMundial` e `bancoBrics`.
- **Status:** Reproduzido

### 2. Renunciar após abertura do impeachment no Senado evita inelegibilidade e concede marca positiva do Supremo (`S.marcas.togado`)
- **Gravidade:** alta
- **Onde:** `public/index.html`, funções `jogarQueda` (linha 1218) e `sairSupremo` / `fimToga` (linhas 1228 a 1236)
- **Como reproduzir:** Entrar em `telaQueda` com o processo já aberto no Senado e escolher a opção 2 (`"Renunciar antes"`). O jogador sai sem `S.ineleg`, recebe `S.marcas.togado = { ano, r: "Renúncia", t: "Supremo" }` e ainda ganha pisos altos de fama e popularidade (`nm.n >= 74`, `pop >= 50`, `opo <= 25`). Frequência: 100% quando a opção `"Renunciar antes"` é escolhida.
- **Trecho exato:**
```js
if (o.k === "renuncia") { sairSupremo(S, C, "Renúncia"); return { ok: true, passo: 1 }; }
```
- **Nota jurídica:** Pela Constituição Federal, art. 52, parágrafo único, e pela jurisprudência do STF no MS 21.689 (caso Collor), a renúncia após instaurado o processo de impeachment no Senado não impede a aplicação da pena de inabilitação por oito anos (a aplicação exata do art. 1º, I, "q" da LC 64/1990 a ministro do STF em crime de responsabilidade fica em "A confirmar").
- **Correção sugerida:** Se a escolha for `"Renunciar antes"` em `jogarQueda`, não aplicar os bônus de saída honrosa de `fimToga` e avaliar a inabilitação/inelegibilidade ou ao menos gravar marca negativa específica em vez de saída premiada.
- **Status:** Reproduzido

### 3. Auxílio renomeado em `jogarAux3` quebra a concordância ("o verba de...") e acumula "Verba de Verba de..."
- **Gravidade:** alta
- **Onde:** `public/index.html`, funções `telaAux3` (linha 2206) e `jogarAux3` (linhas 2210 a 2213)
- **Como reproduzir:** Criar qualquer auxílio (`aux1`/`aux2`), escolher `"Mudar o nome dele"` em `aux3` e passar no teste de chance (`a.n` vira `"Verba de <nome>"`). Três ciclos depois no mesmo cargo, `telaAux3` volta a disparar. Reproduzido na carreira 138 de 300 (`semente: aud6-car-138`): aparece `"Descobriram o verba de plenário."` e, ao escolher `"Mudar o nome dele"` de novo, o nome vira `"Verba de Verba de plenário"`. Frequência: 1 em 300 carreiras (1 em 27 trocas de nome testadas).
- **Trecho exato:**
```js
return cen(S, C, "aux3", "jornal", a.n, "O jornal leu o contracheque", "Descobriram o " + a.n.toLowerCase() + ". A foto da capa é a do seu contracheque, com uma seta vermelha.", ...);
...
if (o.k === "troca") { a.n = "Verba de " + nm.replace("Auxílio-", ""); ... }
```
- **Correção sugerida:** Tratar o artigo conforme o gênero do nome (`/^Verba/i.test(a.n) ? "a " : "o "`, e `"pela "`/`"pelo "`) e remover qualquer prefixo anterior (`nm.replace(/^(Auxílio-|Verba de )/i, "")`) ou trocar para um segundo prefixo ("Gratificação de ") na segunda renomeação.
- **Status:** Reproduzido

### 4. Três telas novas estouram o limite de texto ou título a `360x640`
- **Gravidade:** alta
- **Onde:** `public/index.html` (`telaMi` linha 1152), `data/catalogo/carreira/45-penduricalhos.txt` (`@pn-terno-gala` linha 11) e `data/catalogo/carreira/47-supremo-2.txt` (`@s2-ga-prova`)
- **Como reproduzir:** Abrir `public/index.html` em viewport `360x640` com nome longo de banqueiro (`Carlos Eduardo Cavalcanti`) e renderizar `stmi` capítulo 2 (`foi=1`), `@pn-terno-gala` e `@s2-ga-prova`. Em `390x844` as 131 telas passaram sem erro; em `360x640`, essas 3 falharam. Frequência: 3 em 131 telas testadas a `360x640`.
- **Trecho exato:**
  - `stmi:2` (`public/index.html:1152`): `"A polícia quer abrir o celular de {banqueiro}. São 40 mil mensagens. Em uma delas, você pergunta o traje da festa."` (`scrollHeight: 77`, `clientHeight: 60`)
  - `@pn-terno-gala` (`45-penduricalhos.txt:11`): `"Um programa de TV reconheceu o terno pago com o auxílio. Ele foi a três casamentos, um batizado e nenhuma votação."` (`scrollHeight: 77`, `clientHeight: 60`)
  - `@s2-ga-prova` (`47-supremo-2.txt`): `"Endereço trocado no mandado"` (`scrollWidth: 322`, `clientWidth: 316`)
- **Correção sugerida:** Encurtar a situação de `stmi:2` (deixar abaixo de 95 caracteres antes da interpolação de `{banqueiro}`), encurtar em cerca de 15 caracteres a situação de `@pn-terno-gala` e reduzir em 1 palavra o título de `@s2-ga-prova` (ex.: `"Endereço errado no mandado"` ou `"Mandado no endereço errado"`).
- **Status:** Reproduzido

### 5. Desequilíbrio forte nos perfis do STF ao acaso: 72,7% ficam sem perfil e Linha-dura sai 4,2x mais que Estrela
- **Gravidade:** média
- **Onde:** `public/index.html`, tabela `PF` (linhas 1123 a 1130) e função `pesaPerfil` (linhas 1131 a 1135)
- **Como reproduzir:** Simular 300 passagens completas no STF entrando aos 40 anos e ficando até os 75, com escolhas ao acaso nos três ritmos (`sim_extra`, sementes `pf-0` a `pf-299`). Resultado: `nenhum: 218` (72,7%), `L: 25`, `C: 17`, `D: 16`, `G: 11`, `I: 7`, `E: 6`. Mesmo somando toda a tabela `PF`, há disparidade de volume (`D: 93 pts / 62 ops`, `L: 83 / 48`, `C: 81 / 56`, `E: 75 / 46`, `G: 60 / 40`, `I: 56 / 30`), e em `JUL` (que sai todo ciclo) o perfil `E` aparece em apenas 4 opções contra 14 de `L`. Frequência: 300 em 300 passagens simuladas.
- **Trecho exato:**
```js
if (p[k] < 6 + 5 * (u.bat || 0) || p[k] < seg + 2) return;
```
- **Correção sugerida:** Balancear os pesos de `PF` em `JUL` e `FASE` para aproximar a oferta de `E`, `I` e `G` da de `L`, `C` e `D`, e revisar o corte `6 + 5 * bat` se a intenção for que jogadores menos radicais também ganhem apelido.
- **Status:** Reproduzido

### 6. Apelido do ministro troca com frequência (57% dos batizados) sem explicação narrativa da virada
- **Gravidade:** média
- **Onde:** `public/index.html`, função `pesaPerfil` (linhas 1133 a 1135)
- **Como reproduzir:** Nas mesmas 300 passagens completas (40 a 75 anos, escolhas ao acaso), 82 receberam apelido: 43 ficaram com 1 apelido, 31 trocaram 1 vez e 8 trocaram 2 vezes (47 trocas no total). O primeiro apelido também pode chegar muito cedo, já no ciclo 2 (mínimo 2, média 6,13, máximo 14). Quando o apelido muda, a manchete usa o texto genérico de primeiro batismo, sem mencionar que a imprensa mudou de rótulo. Frequência: 39 em 82 passagens batizadas (47,6% trocaram ao menos uma vez).
- **Trecho exato:**
```js
if (u.per === k || (u.bat || 0) >= 3) return; Object.keys(p).forEach(function (x) { if (x !== k) seg = Math.max(seg, p[x]); }); if (p[k] < 6 + 5 * (u.bat || 0) || p[k] < seg + 2) return;
```
- **Correção sugerida:** Exigir vantagem maior para trocar de perfil já estabelecido (ex.: `seg + 3` quando `u.bat > 0`) e usar uma linha própria de virada de imagem na nota quando `u.bat >= 1` ("Antes chamado de X, agora virou Y").
- **Status:** Reproduzido

### 7. Caso Miragem na Toga (capítulo 4) cita "cardápio e playlist da festa" para quem nunca foi à festa
- **Gravidade:** média
- **Onde:** `public/index.html`, função `jogarMi` (linha 1173)
- **Como reproduzir:** Entrar em `telaMi` com `foi === 0` (recusou a festa antes do STF, ou nunca foi convidado, com ou sem jatinho), chegar ao capítulo 4 (`"O banqueiro quer falar"`) e escolher a opção 1 (`"Recusar por falta de prova"`). Nenhum capítulo anterior de `foi === 0` menciona festa do banco. Frequência: 100% nesse caminho (reproduzido nos 3 cenários `foi === 0`).
- **Trecho exato:**
```js
t = [foi ? "{nome} homologa a delação que cita {nome}, e a lista vai ao ar em ordem alfabética" : "{nome} abre a lista do Miragem, e o aeroporto de Brasília bate recorde", "Delação recusada: os anexos eram o cardápio e a playlist da festa", "Delação dorme na gaveta, abraçada ao tridente"][i];
```
- **Correção sugerida:** Condicionar a manchete da opção 1 a `foi`: quando `!foi`, usar algo coerente com o cofre/tridente ou com os contratos (ex.: `"Delação recusada: os anexos eram um rascunho e a conta do café"`).
- **Status:** Reproduzido

### 8. Penduricalho (`S.aux`) continua exibido como ativo na Ficha durante todo o primeiro ciclo no cargo novo
- **Gravidade:** média
- **Onde:** `public/index.html`, função `virar` (linhas 3335 e 3370) e renderização da Ficha (linha 4137)
- **Como reproduzir:** Criar e aprovar um auxílio em um cargo (ex.: `VER`), vencer eleição ou assumir outro cargo (ex.: `PREF`). Na virada de ciclo, a linha 3335 roda antes de `assumir` (linha 3370), paga os 4 de caixa do cargo antigo e mantém `S.aux.on = 1`. Durante todo o ciclo seguinte no cargo novo (2 anos), a Ficha exibe o auxílio do cargo anterior como ativo ("Rende caixa enquanto você fica no cargo"), embora ele só seja apagado no `virar` seguinte sem pagar. Frequência: reproduzido em todas as trocas de cargo com `S.aux.on = 1` (600 passos observados em 300 carreiras).
- **Trecho exato:**
```js
// linha 3335 (antes de assumir o novo cargo na linha 3370):
if (S.aux && S.aux.on) { if (S.aux.cg === S.cargo.id) aplicarNumeros(S, C, { cx: 4 }); else S.aux = null; }
// linha 4137:
if (S.aux && S.aux.on) l.push(["caixa", S.aux.n, "Penduricalho criado em " + S.aux.ano + ". Rende caixa enquanto você fica no cargo"]);
```
- **Correção sugerida:** Limpar `S.aux = null` dentro de `assumir` (ou logo após trocar de cargo em `virar`), e também checar `S.aux.cg === S.cargo.id` na linha 4137.
- **Status:** Reproduzido

### 9. Entradas na tabela `PF` pontuam perfis que contradizem o texto da opção
- **Gravidade:** média
- **Onde:** `public/index.html`, tabela `PF` (linhas 1123 a 1130)
- **Como reproduzir:** Inspeção direta das entradas de `PF` cruzadas com `FASE`, `JUL` e `46-supremo.txt`:
  - `fase:rel[1]` (`"Fatiar em doze"`, manchete `"Caso fatiado rende doze processos e um primo em cada"`): pontua `L1` (Linha-dura), quando fatiar escândalo para proteger aliados é o oposto de Linha-dura.
  - `fase:gab[2]` (`"Nomear o sobrinho"`, nepotismo / Súmula 13): pontua `I2` (Lealdade a quem indicou), mas nomear o próprio parente não tem relação com o presidente que o indicou.
  - `jul:morro[0]` e `jul:morro[1]` (`"Ficar com o do norte"` e `"Ficar com o do sul"`): os dois votos opostos de uma disputa territorial entre estados pontuam `L1` (Linha-dura).
  - `sp-sorveteria[2]` (`"Dar uma liminar"`): pontua `E2` (Estrela), embora dar liminar em briga pessoal seja gesto típico de caneta pesada (`L`).
  - `jul:adi[1]` (`"Manter a lei"`, sobre lei da chuva): pontua `E1` (Estrela) sem elemento de holofote.
- **Trecho exato:**
```js
"fase:rel G1L1I2"
"fase:gab D2I2I2"
"jul:morro L1L1C2"
"sp-sorveteria C2D2E2"
"jul:adi G1E1"
```
- **Correção sugerida:** Revisar essas 5 entradas em `PF` (por exemplo: `fase:rel` -> `L1I1I2` ou `G1C1I2`; `fase:gab` -> `D2I2--`; `jul:morro` -> `D1D1C2`; `sp-sorveteria` -> `C2D2L2`; `jul:adi` -> `G1I1` ou `L1D1`).
- **Status:** Só leitura

### 10. Gênero masculino fixo para jogadora mulher no Caso Miragem na Toga ("relator")
- **Gravidade:** média
- **Onde:** `public/index.html`, funções `telaMi` (linha 1151) e `jogarMi` (linha 1160)
- **Como reproduzir:** Jogar com `genero: "f"` e abrir o capítulo 1 de Miragem na Toga (tanto com `foi === 1` quanto `foi === 0`) e aceitar a relatoria (`i === 0`). Frequência: 100% das jogadoras mulheres em Miragem na Toga.
- **Trecho exato:**
```js
foi1 ? "O Banco Miragem quebrou, e o computador sorteou você como relator. Você esteve na festa. O computador, não." : "O Banco Miragem quebrou. No cofre havia um tridente e uma dívida. O computador sorteou o relator: é você."
...
if (i === 0) lembra(S, 6, "{nome} vira relator do caso Miragem");
```
- **Correção sugerida:** Trocar por expressão neutra (`"sorteou o seu gabinete"`, `"a relatoria caiu com você"`, `"{nome} assume a relatoria do caso Miragem"`) ou flexionar com `genero(S, "relator|relatora")`.
- **Status:** Reproduzido

### 11. Artigo masculino fixo no batismo do perfil Discrição total (`"vira o “{ap}”"`) para jogadora mulher
- **Gravidade:** média
- **Onde:** `public/index.html`, constante `PERF.D` (linha 1118)
- **Como reproduzir:** Jogar com `genero: "f"` no STF e alcançar o perfil `D` (`Discrição total`). Frequência: reproduzido nas 300 passagens do STF (ex.: `"Sem uma entrevista no ano, Maria Silva vira o “Voto Sem Microfone”"`).
- **Trecho exato:**
```js
D: { n: "Discrição total", ..., m: ["Sem uma entrevista no ano, {nome} vira o “{ap}”", "“{ap}”: TV procura {nome} sorrindo e só acha capa de processo"], ... }
```
- **Correção sugerida:** Retirar o artigo masculino (`"Sem uma entrevista no ano, {nome} ganha o apelido de “{ap}”"`), seguindo o padrão dos demais perfis em `PERF`.
- **Status:** Reproduzido

### 12. Carta `@pn-decimo` (`onde=lmu,emu`) cita "ano da câmara" e "vizinhos de gabinete" para prefeito (`emu`)
- **Gravidade:** média
- **Onde:** `data/catalogo/carreira/45-penduricalhos.txt`, carta `@pn-decimo` (linhas 68 a 72)
- **Como reproduzir:** Receber `@pn-decimo` exercendo o cargo de prefeito (`emu`). O texto descreve um parecer sobre "o ano da câmara" e a opção `"Recusar"` fala em "os vizinhos de gabinete virados", vocabulário exclusivo de vereador (`lmu`).
- **Trecho exato:**
```txt
@pn-decimo onde=lmu,emu ic=relogio
O décimo quarto | Um parecer descobriu que o ano da câmara tem catorze meses. O décimo quarto cai em julho, com efeito retroativo.
- Recusar :: hon+1 pop+5 base-6 :: {nome} fica com doze meses e com os vizinhos de gabinete virados
```
- **Correção sugerida:** Restringir `@pn-decimo` para `onde=lmu` ou trocar "da câmara" por "da folha" e "vizinhos de gabinete" por "colegas de mandato".
- **Status:** Só leitura

### 13. Cartas `@pn-vice` (`onde=vic`) e `@pn-lagosta` (`onde=lmu,les,lfe`) destoam de cidades pequenas
- **Gravidade:** média
- **Onde:** `data/catalogo/carreira/45-penduricalhos.txt`, `@pn-vice` (linhas 98 a 102) e `@pn-lagosta` (linhas 122 a 126)
- **Como reproduzir:** Receber `@pn-vice` como vice-prefeito (`VPREF`) ou `@pn-lagosta` como vereador (`VER`) em cidade pequena (até 30 mil eleitores). Vice-prefeito de cidade pequena não dispõe de "doze assessores" e "terceiro carro", nem câmara municipal de interior faz licitação de "lagosta" e "água de duas nacionalidades".
- **Trecho exato:**
```txt
@pn-vice onde=vic ic=porta
Gabinete da espera | O vice tem doze assessores, dois carros e uma função: esperar. Agora oferecem um terceiro carro, para esperar em movimento.
...
@pn-lagosta onde=lmu,les,lfe ic=torta
Lanche da sessão | A licitação do lanche inclui lagosta, três queijos e "água de duas nacionalidades". A sessão dura vinte minutos.
```
- **Correção sugerida:** Em `@pn-lagosta`, retirar `lmu` (deixar `onde=les,lfe`) ou travar por tamanho de cidade; em `@pn-vice`, restringir a vice-governador e vice-presidente (`se=cargo:VGOV` / `VPRES`) ou suavizar os números ("três assessores" e "um carro novo").
- **Status:** Só leitura

### 14. Gênero masculino fixo em 3 auxílios inventados (`AUX`) e na carta `@pn-salario-pres`
- **Gravidade:** média
- **Onde:** `public/index.html` (`AUX.emuG` linha 2169, `AUX.lfe` linha 2172, `AUX.vic` linha 2175) e `data/catalogo/carreira/45-penduricalhos.txt` (`@pn-salario-pres`, linha 52)
- **Como reproduzir:** Jogar com `genero: "f"` e receber `aux1` como prefeita de cidade grande, deputada federal ou vice, ou receber `@pn-salario-pres` como presidente.
- **Trecho exato:**
  - `AUX.emuG`: `"Prefeito também espera embaixo"`
  - `AUX.lfe`: `"O voo sai cedo, coitado"`
  - `AUX.vic`: `"Auxílio-espera chega adiantado, para surpresa do vice"`
  - `@pn-salario-pres`: `"- Aceitar calado :: cx+8 base+6 pop-7 ::"`
- **Correção sugerida:** Trocar por formulações neutras: `"A prefeitura também espera embaixo"`, `"O voo sai cedo demais"`, `"chega adiantado, para surpresa da vice-chefia"` (ou `"de {nome}"`) e `"- Aceitar sem comentar"`.
- **Status:** Só leitura

### 15. Gênero masculino em `FASE.rel` ("o relator") ao sortear a relatoria para jogadora mulher
- **Gravidade:** baixa
- **Onde:** `public/index.html`, `FASE.rel` (linha 1102)
- **Como reproduzir:** Chegar à fase `rel` no STF com `genero: "f"`. Frequência: 100% das jogadoras que alcançam a fase 5 do STF.
- **Trecho exato:**
```js
rel: ["Relatoria sorteada", "O sorteio não gosta de você", "O computador sorteou o relator do maior escândalo da década. O seu telefone tocou antes do seu computador.", ...]
```
- **Correção sugerida:** Trocar por `"O computador sorteou a relatoria do maior escândalo da década para você."`
- **Status:** Reproduzido

### 16. Sair do STF no meio de Miragem na Toga deixa `S.stf.mi` aberto (`f=2..4`)
- **Gravidade:** baixa
- **Onde:** `public/index.html`, `sairSupremo` (linha 1228) e `jogarQueda` (linha 1220)
- **Como reproduzir:** Abrir o capítulo 1 de Miragem na Toga e renunciar à toga ou sofrer impeachment antes do capítulo 4. Frequência: 7 em 300 passagens na simulação do STF. Não reabre cenas fora do STF porque `miPede` exige `noSup(S)`, mas deixa o estado sujo em `S.stf.mi`.
- **Trecho exato:**
```js
// sairSupremo e jogarQueda não encerram S.stf.mi ao deixar a corte
```
- **Correção sugerida:** Encerrar `if (S.stf && S.stf.mi && S.stf.mi.f < 5) S.stf.mi.f = 5;` ao sair definitivamente do STF (mantendo intacto o `S.caso.f = 4` para quem foi à festa, que já é intencional).
- **Status:** Reproduzido

### 17. Picos de telas por ciclo no STF quando Miragem na Toga dobra capítulos no mesmo ciclo
- **Gravidade:** baixa
- **Onde:** `public/index.html`, `montarRoteiro` (linhas 457 a 459)
- **Como reproduzir:** Comparação nas simulações (300 passagens STF vs 300 carreiras `FED`):
  - STF (telas sem resultado por ciclo): ritmo lento `4,86` (total `8,59`), normal `4,02` (`6,88`), rápido `3,43` (`5,71`), com pico de `7` telas sem resultado quando `mi === 2` coincide com fase, memória, julgamento e queda/destino.
  - Deputado Federal (`FED`, telas sem resultado por ciclo): ritmo lento `7,43` (total `11,64`), normal `6,57` (`10,20`), rápido `6,10` (`9,31`).
  - No geral o STF é mais enxuto que `FED`, mas no ciclo em que `mi === 2` e `podeQueda` disparam juntos o ciclo incha para 6 a 7 cenas seguidas antes do destino.
- **Trecho exato:**
```js
for (var mi = miPede(S), mj = 0; mj < mi; mj++) r.push({ k: "arc", id: "stmi" }); if (podeQueda(S) && rnd(S, "cartas") < (S.stf.mv ? 0.8 : 0.55)) r.push({ k: "arc", id: "stqueda" });
```
- **Correção sugerida:** Quando `mi === 2`, omitir a carta comum extra do ciclo (`while (r.length < ...)`) ou adiar `stqueda` para o ciclo seguinte para evitar ciclos com 7 decisões seguidas.
- **Status:** Reproduzido

### 18. Alta repetição entre carreiras de cartas fixas de afilhado e cartas de imprensa/militância
- **Gravidade:** baixa
- **Onde:** `public/index.html`, `fixas` (linha 520) e baralhos `imp`/`mil`
- **Como reproduzir:** Em 300 carreiras completas variando perfil e estado, as cartas que mais se repetiram entre carreiras foram: `z-afi-cafe` (77/300, 25,7%), `mil-selfie` (60/300, 20,0%), `i-documentario` (55/300, 18,3%), `i-furo` (51/300), `o-fakenews` (51/300), `a-casamento` (51/300) e `i-checagem` (51/300). Entre as manchetes, as de projeto de mandato (`bd1`/`bd2`/`bd3`) lideram a repetição (82, 79, 76 e 74 em 300 carreiras). Dentro do STF (300 passagens), a distribuição foi muito equilibrada: a carta mais vista (`s2-le-ministro-antigo`) apareceu apenas 20 vezes em 300 passagens (6,7%), e 0 cartas ou julgamentos repetiram na mesma passagem.
- **Trecho exato:**
```js
if (a && a.nv >= 1 && a.le <= 1 && S.ciclo - a.desde >= 2 && sorte(0.6)) pede(["z-afi-cafe"]);
```
- **Correção sugerida:** Adicionar mais uma ou duas variações de cena para o afilhado de baixa lealdade e diversificar as manchetes fixas do projeto de mandato (`bd1`/`bd2`/`bd3`).
- **Status:** Reproduzido

---

## A confirmar

1. **Renúncia de ministro do STF em processo de impeachment e LC 64/1990:** O art. 52, parágrafo único da CF/88 e o MS 21.689 (STF) tratam da inabilitação por 8 anos após instaurado o processo de impeachment no Senado; já a inelegibilidade automática por renúncia na pendência de processo disciplinar consta na LC 64/1990, art. 1º, I, "q" (magistrados em PAD). Vale confirmar se a regra do jogo quer equiparar a renúncia em `telaQueda` à perda de elegibilidade ou mantê-la como "saída política" sem bônus de `fimToga`.
2. **Semelhança do Caso Miragem na Toga com pessoas reais:** O arco reúne elementos que remetem ao debate público brasileiro recente (banco que quebra, festa, jatinho, contrato de escritório de parente, celular do banqueiro), mas sem nome, apelido, frase literal ou caso reconhecível específico. Todos os detalhes são fictícios (Banco Miragem, tridente, máscara, amendoim, prima). A confirmar com o autor se o trecho `"O escritório da sua prima tem contrato com o Banco Miragem"` está confortável no limite editorial desejado.
3. **Suite completa de `tests/carreira/tela.test.js`:** Como `playwright` não está instalado neste ambiente, os 23 testes de `tela.test.js` foram pulados (verificados 131 estados críticos via Chrome headless + CDP, mas não o fluxo completo de cliques de `tela.test.js` nem o visual `Jornal`).

---

## Sugestões (separadas dos bugs)

1. **Mostrar sutilmente a reputação na corte antes do batismo:** Hoje 72,7% das passagens completas ao acaso terminam sem perfil. Um piso de 5 pontos no primeiro batismo (em vez de 6) e vantagem de 2 pontos deixaria o sistema de perfis mais perceptível para jogadores que não clicam sempre na mesma linha.
2. **Texto dedicado para troca de apelido:** Quando o ministro muda de perfil (`u.bat >= 1`), uma manchete do tipo `"Antes 'Bombeiro da Praça', {nome} agora atende por 'Xerife da Toga'"` daria peso narrativo à virada em vez de parecer uma troca aleatória.
3. **Feedback visual do perfil na tela de resultado de `JUL`:** Quando o bônus do perfil ajuda a virar um placar apertado (ex.: 6 a 5), mencionar no selo ou subtítulo que a fama na corte pesou na maioria reforça a sensação de consequência.
4. **Selo específico para `AUX` na Ficha com o nome do cargo:** Exibir `"Penduricalho (Vereador) criado em 2030"` ajudaria o jogador a entender por que o benefício some ao trocar de cadeira.
5. **Mais variações de manchete no projeto do mandato (`bd1`, `bd2`, `bd3`):** Como aparecem em quase 1 a cada 4 carreiras, ter 2 ou 3 manchetes alternadas por opção reduziria bastante a sensação de repetição entre partidas.
6. **Cartas de `45-penduricalhos.txt` com filtro de porte da cidade:** Assim como `AUX` já separa `P/M/G` por eleitorado, aplicar `se=eleitorado>100000` (ou restringir `onde`) em cartas de luxo municipal evita incongruências em cidades de 5 mil eleitores.

---

## Cinco correções que eu faria primeiro

1. **Corrigir os 3 estouros de layout a `360x640`** (`stmi:2`, `@pn-terno-gala` e `@s2-ga-prova`) para zerar qualquer corte de texto em telas pequenas.
2. **Corrigir `telaAux3`/`jogarAux3` para "Verba de..."** (artigo feminino e bloqueio de `"Verba de Verba de..."`) e limpar `S.aux` em `assumir` para não ficar fantasma na Ficha.
3. **Fechar as brechas de `jogarQueda` no STF:** gravar `S.marcas.impedido` no impeachment e remover os bônus de saída honrosa de `fimToga` quando o ministro renuncia já com o impeachment aberto no Senado.
4. **Corrigir a contradição de Miragem na Toga (capítulo 4, opção 1 para `foi === 0`) e os textos com gênero masculino fixo** (`telaMi`, `jogarMi`, `PERF.D`, `FASE.rel`, `AUX` e `@pn-salario-pres`).
5. **Reequilibrar a tabela `PF` e o corte de `pesaPerfil`** (corrigindo as 5 entradas incoerentes e ampliando opções de `E`, `I` e `G` em `JUL`) para que todos os 6 perfis sejam igualmente alcançáveis.
