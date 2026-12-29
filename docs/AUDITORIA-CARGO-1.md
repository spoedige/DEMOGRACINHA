# Auditoria de Adequação de Cargo e Escala (DEMOGRACINHA)

- **Base auditada:** commit `2eecfd3` (`main`), branch `auditoria/cargo-1`
- **Catálogo auditado:** 1.038 cartas em 35 arquivos de `data/catalogo/carreira/*.txt`
- **Simulação:** 600 carreiras completas em Node (todas as 21 origens, idades iniciais de 15 a 65 anos, 3 ritmos, 29 partidos, 8 UFs incluindo DF), totalizando 16.715 eventos e 840 cartas únicas observadas.
- **Total de achados:** 36 (14 de gravidade alta, 15 de gravidade média, 7 de gravidade baixa).

---

## Achados de gravidade alta (E1 a E14)

### E1 (alta)
- **Carta:** `02-municipal.txt`, `@v-tarifa-onibus`, `onde=lmu`, `se=` (vazio)
- **Trecho exato:** `Votação da tarifa | A empresa de ônibus pede aumento. A galeria está cheia e o presidente da casa quer votar hoje.` / `- Votar a favor :: cx+7 base+4 pop-8 do+1 :: Tarifa sobe 40 centavos no dia seguinte`
- **Quem recebe e por que não combina:** Vereador vota reajuste da tarifa de ônibus, mas fixar tarifa de transporte coletivo municipal é ato privativo do Prefeito por decreto (CF/88, art. 2º e art. 30, V; jurisprudência do STF sobre separação de poderes).
- **Frequência nas simulações:** 24 vezes em 600 carreiras (24 em `lmu`).
- **Correção:** Trocar o texto para votação de subsídio (competência legislativa orçamentária):
  `Subsídio do ônibus | A prefeitura pede subsídio para segurar a tarifa. A galeria está cheia e o presidente quer votar hoje.`
  `- Votar a favor :: cx+7 base+4 pop-8 do+1 :: Subsídio passa e a tarifa sobe mesmo assim no mês seguinte`

### E2 (alta)
- **Carta:** `36-tentacoes.txt`, `@c-apps`, `onde=lmu,lfe`, `se=` (vazio)
- **Trecho exato:** `Piso do entregador | O aplicativo quer enterrar o piso mínimo dos entregadores. Oferece apoio e um cupom de dez reais.`
- **Quem recebe e por que não combina:** Vereador (`lmu`) legisla sobre piso mínimo trabalhista de entregadores de aplicativo, mas Direito do Trabalho é competência privativa da União (CF/88, art. 22, I).
- **Frequência nas simulações:** 29 vezes em 600 carreiras (26 em `lmu`, 3 em `lfe`).
- **Correção:**
  `@c-apps onde=lfe,sen ic=carro`

### E3 (alta)
- **Carta:** `32-arquetipos.txt`, `@z-est-fe`, `onde=man`, `se=arq:fe`
- **Trecho exato:** `A torcida cobrou | Sua torcida quer o que você prometeu no palanque. O partido oferece caixa para você votar o contrário.` / `- Faltar à votação :: base-5 rede-5 com-1 part+3 :: {nome} falta por motivo de dentista, no domingo`
- **Quem recebe e por que não combina:** Prefeito (`emu`), governador (`ees`), presidente (`efe`) e vice (`vic`) recebem ordem de "votar o contrário" e "faltar à votação", mas o Executivo não tem voto em plenário legislativo.
- **Frequência nas simulações:** 17 vezes em 600 carreiras (6 vezes no Executivo: 4 em `ees`, 2 em `emu`).
- **Correção:**
  `@z-est-fe onde=leg tipo=fixa ic=familia se=arq:fe`

### E4 (alta)
- **Carta:** `20-imprensa.txt`, `@i-documentario`, `onde=man,nom`, `se=nome>45`
- **Trecho exato:** `Câmera no corredor | Uma equipe quer filmar seu gabinete por seis meses.` / `// nome+6 pop-7 :: Documentário mostra {nome} dormindo na comissão`
- **Quem recebe e por que não combina:** Prefeito, governador, presidente, ministro, secretário e presidente de estatal aparecem "dormindo na comissão", mas comissão parlamentar só existe no Legislativo.
- **Frequência nas simulações:** 147 vezes em 600 carreiras (mais de 80 vezes fora do Legislativo, incluindo 35 em `nes`, 15 em `est`, além de `emu`, `ees`, `efe`, `nmu`, `nfe`).
- **Correção:** Ajustar a manchete de falha para valer em qualquer gabinete:
  `// nome+6 pop-7 :: Documentário mostra {nome} dormindo na reunião`

### E5 (alta)
- **Carta:** `20-imprensa.txt`, `@i-pedido`, `onde=tod so`, `se=` (vazio)
- **Trecho exato:** `O primeiro pedido | O dono da rádio, aquele do seu quadro, precisa de um alvará para ontem. O programa vai ao ar às sete.` / `- Resolver o alvará :: risco+8 im+1 nome+4 hon-1 :: Alvará sai antes do café`
- **Quem recebe e por que não combina:** Pessoa sem cargo (`fora`), dirigente partidário (`bas`), vereador (`lmu`) ou deputado estadual (`les`) emite alvará municipal de um dia para o outro, ato privativo do Executivo municipal (CF/88, art. 30, I e VIII).
- **Frequência nas simulações:** 52 vezes em 600 carreiras (31 vezes fora de Executivo/nomeado: 9 em `bas`, 8 em `fora`, 8 em `les`, 6 em `lmu`; 11 vezes no DF).
- **Correção:**
  `@i-pedido onde=emu,nmu so ic=microfone`

### E6 (alta)
- **Carta:** `36-tentacoes.txt`, `@c-emprestimo`, `onde=fora`, `se=cx<40`
- **Trecho exato:** `Sem data para pagar | Um empresário oferece quitar os seus boletos. Sem juros e sem data.` / `- Vender o carro :: cx+6 hon+1 pop+2 :: {nome} vende o carro e descobre o horário do ônibus`
- **Quem recebe e por que não combina:** Ex-prefeito, ex-governador, ex-senador ou ex-presidente recebe oferta para quitar boletos pessoais e "descobre o horário do ônibus" por falta de dinheiro para o básico.
- **Frequência nas simulações:** 20 vezes em 600 carreiras (4 vezes com `auge>=4`, todas em `fora`).
- **Correção:**
  `@c-emprestimo onde=fora ic=caixa se=cx<40,auge<4`

### E7 (alta)
- **Carta:** `36-tentacoes.txt`, `@c-fundo-pensao`, `onde=est`, `se=` (vazio)
- **Trecho exato:** `O resort do fundo | O fundo de pensão da casa quer comprar um resort de {doador}. O laudo diz "vista para o mar". Fica no cerrado.`
- **Quem recebe e por que não combina:** Autarquias e agências reguladoras (`inss`, `ibge`, `anvisa`, `fnde`, `dnit`, `incra`, `aneel`, `ans`, `funasa`, `embratur`) não possuem fundo de pensão empresarial próprio (entidade fechada de previdência complementar de estatal, LC 108/2001).
- **Frequência nas simulações:** 18 vezes em 600 carreiras (16 de 18 em órgãos sem fundo de pensão próprio, incluindo 3 em `inss`, 3 em `embratur`, 2 em `ebc`, 1 em `ibge`, 1 em `anvisa`, 1 em `fnde`).
- **Correção:**
  `@c-fundo-pensao onde=est ic=predio se=pasta:petroleo,credito,correios,itaipu`

### E8 (alta)
- **Carta:** `36-tentacoes.txt`, `@c-patrocinio`, `onde=est`, `se=` (vazio)
- **Trecho exato:** `Logomarca na festa | Uma produtora ligada ao partido quer patrocínio da estatal para um festival. O orçamento tem dois cachês por cantor.`
- **Quem recebe e por que não combina:** Autarquias como IBGE, INCRA, IBAMA, ANTT, DNIT e Funasa não são empresas estatais nem patrocinam festivais com logomarca.
- **Frequência nas simulações:** 11 vezes em 600 carreiras (10 de 11 em autarquias/agências que não patrocinam festivais, como `ibge`, `incra`, `ibama`, `antt`, `dnit`, `funasa`).
- **Correção:**
  `@c-patrocinio onde=est ic=estrela se=pasta:petroleo,credito,correios,itaipu,turismo`

### E9 (alta)
- **Carta:** `11-profissoes.txt`, `@p-crime-cobranca`, `onde=tod`, `tipo=orig`, `se=origem:crime`
- **Trecho exato:** `A dívida de sempre | O pessoal de antes mandou lembrança. E uma lista de três favores.` / `- Cumprir a lista :: cx+15 base+6 risco+20 hon-3 :: Três nomeações estranhas passam sem pergunta`
- **Quem recebe e por que não combina:** Pessoa sem cargo (`fora`) ou vereador (`lmu`) realiza "três nomeações estranhas" sem ter poder de nomeação em estrutura de governo.
- **Frequência nas simulações:** 30 vezes em 600 carreiras (11 em `fora`, 14 em `lmu`).
- **Correção:** Ajustar a manchete para caber também sem cargo de nomeação:
  `- Cumprir a lista :: cx+15 base+6 risco+20 hon-3 :: Três favores estranhos são atendidos sem pergunta`

### E10 (alta)
- **Carta:** `06-oposicao-e-justica.txt`, `@o-aliado-comprado`, `onde=man`, `tipo=opo`, `se=base<55`
- **Trecho exato:** `Três a menos | {rival} levou três dos seus com promessa de cargo. Eles avisaram por mensagem.` / `- Expor os três :: pop+3 com+1 base-5 nome+3 :: {nome} lê as mensagens na tribuna`
- **Quem recebe e por que não combina:** Prefeito (`emu`), governador (`ees`), presidente (`efe`) e vice (`vic`) aparecem lendo mensagens "na tribuna" e oferecendo "gabinete maior", vocabulário exclusivo de parlamentar.
- **Frequência nas simulações:** 27 vezes em 600 carreiras (15 em `emu`, 1 em `vic`).
- **Correção:**
  `@o-aliado-comprado onde=leg tipo=opo ic=faca se=base<55`

### E11 (alta)
- **Carta:** `07-memoria.txt`, `@hospital-vazio`, `onde=tod so`, `se=` (vazio)
- **Trecho exato:** `Fita cortada, porta fechada | Um paciente filmou os corredores vazios do hospital que você inaugurou.` / `- Correr atrás de médico :: cx-10 pop+2 obra+1 :: Hospital recebe médicos dois anos após a fita`
- **Quem recebe e por que não combina:** Ex-governador que agora está sem cargo (`fora`), no partido (`bas`) ou no Senado (`sen`) contrata médicos para o hospital estadual e ganha `obra+1`.
- **Frequência nas simulações:** 22 vezes em 600 carreiras (6 vezes fora de `ees`: 3 em `sen`, 2 em `fora`, 1 em `bas`).
- **Correção:**
  `@hospital-vazio onde=ees so ic=saude`

### E12 (alta)
- **Carta:** `36-tentacoes.txt`, `@c-ong-padaria`, `onde=tod so`, `se=` (vazio)
- **Trecho exato:** `Sede própria | {jornalista} foi à sede do Instituto Amanhã Melhor. É uma padaria.` / `- Suspender o convênio :: risco-3 cx-5 hon+1 :: {nome} suspende o convênio e leva seis pães`
- **Quem recebe e por que não combina:** Quem deixou o cargo (`fora`, `bas`) ou está em outra esfera não tem competência administrativa para suspender convênio público.
- **Frequência nas simulações:** 23 vezes em 600 carreiras (6 vezes sem mandato público: 3 em `fora`, 3 em `bas`).
- **Correção:** Trocar o texto da segunda opção para servir a quem já saiu do cargo:
  `- Pedir suspensão do convênio :: risco-3 cx-5 hon+1 :: {nome} pede fim do convênio e leva seis pães`

### E13 (alta)
- **Carta:** `36-tentacoes.txt`, `@c-guardanapo-volta`, `onde=tod so`, `se=` (vazio)
- **Trecho exato:** `O guardanapo fala | Um sócio brigou com os outros dois e guardou o guardanapo.` / `- Romper com o clube :: risco+4 cx-7 hon+1 pop+3 :: {nome} cancela os lotes e almoça sem guardanapo`
- **Quem recebe e por que não combina:** Quem já deixou o Executivo (`sen`, `bas`, `est`, `fora`) cancela lotes de licitação de um governo que não comanda mais.
- **Frequência nas simulações:** 22 vezes em 600 carreiras (7 vezes fora do Executivo: 3 em `sen`, 2 em `bas`, 1 em `est`, 1 em `lfe`).
- **Correção:** Trocar a manchete para não exigir caneta do Executivo:
  `- Romper com o clube :: risco+4 cx-7 hon+1 pop+3 :: {nome} rompe com as empreiteiras e almoça sem guardanapo`

### E14 (alta)
- **Carta:** `08-vida-e-conjuntura.txt`, `@c-enchente`, `onde=tod`, `se=clima:enchente`
- **Trecho exato:** `Estado debaixo d'água | Cidades inteiras sumiram no mapa.` / `- Sobrevoar :: nome+4 pop-5 :: Foto na janela do helicóptero sai mal`
- **Quem recebe e por que não combina:** Iniciante sem cargo (`fora`, `bas`, `auge<=1`) ou vereador de cidade pequena aparece sobrevoando o estado de helicóptero.
- **Frequência nas simulações:** 40 vezes em 600 carreiras (23 em `fora`/`bas`, sendo 18 com `auge<=1`).
- **Correção:**
  `@c-enchente onde=exe,nom,lfe,sen ic=chuva se=clima:enchente`

---

## Achados de gravidade média (E15 a E29)

### E15 (média)
- **Carta:** `37-familia.txt`, `@fam-cozinha`, `onde=tod`, `tipo=fixa`, `se=` (vazio)
- **Trecho exato:** `- Entrar na fila da adoção :: fa+3 sau+2 hon+1 cx-3 +familia :: {nome} desmarca três prefeitos para uma visita`
- **Quem recebe e por que não combina:** Iniciante sem cargo (`fora`, `bas`) desmarca "três prefeitos", e jogador no Distrito Federal (onde não há prefeitos, CF/88, art. 32) também recebe a frase.
- **Frequência nas simulações:** 233 vezes em 600 carreiras (132 em `fora`, 19 em `bas`, 144 com `auge<=1`, e 29 vezes no DF).
- **Correção:** Trocar a manchete:
  `- Entrar na fila da adoção :: fa+3 sau+2 hon+1 cx-3 +familia :: {nome} desmarca três reuniões para uma visita`

### E16 (média)
- **Carta:** `08-vida-e-conjuntura.txt`, `@a-casamento`, `onde=tod`, `se=idade>32`
- **Trecho exato:** `Aniversário esquecido | Você lembrou o aniversário de quarenta e um prefeitos. Esqueceu um, na sua casa.`
- **Quem recebe e por que não combina:** Jogador no DF (sem prefeitos, CF/88, art. 32) ou iniciante em `fora`/`bas`/`lmu` que nunca teve agenda com 41 prefeitos recebe a carta.
- **Frequência nas simulações:** 76 vezes em 600 carreiras (13 no DF, 11 em `fora`, 10 em `bas`, 11 em `lmu`).
- **Correção:** Trocar "prefeitos" por "aliados" na situação:
  `Aniversário esquecido | Você lembrou o aniversário de quarenta e um aliados. Esqueceu um, na sua casa.`

### E17 (média)
- **Carta:** `08-vida-e-conjuntura.txt`, `@a-discurso-escola`, `onde=tod`, `se=` (vazio)
- **Trecho exato:** `Sua antiga escola | A escola onde você estudou pede uma palavra na formatura. O teto da quadra caiu faz tempo.` / `- Falar do teto :: pop+5 nome+2 com+1 obra+1 :: {nome} fala do teto e o teto é consertado`
- **Quem recebe e por que não combina:** Pessoa sem cargo (`fora`, `bas`) ganha `obra+1` (feito público) apenas por discursar numa formatura, e presidente em exercício trata de telhado de quadra escolar como feito próprio.
- **Frequência nas simulações:** 56 vezes em 600 carreiras (23 em `fora`, 4 em `bas`, 21 com `auge<=1`, 2 com `auge=9`).
- **Correção:**
  `@a-discurso-escola onde=lmu,emu,nmu,les,ees,nes ic=escola`

### E18 (média)
- **Carta:** `23-afilhado.txt`, `@d-convite-rival`, `onde=tod`, `tipo=afi`, `se=afi>0`
- **Trecho exato:** `Jantar com o outro lado | Viram {afilhado} jantando com {rival}.` / `- Cortar as verbas :: cx+6 le-3 base+2 :: {afilhado} descobre quanto custa a própria gasolina`
- **Quem recebe e por que não combina:** Quem está sem cargo (`fora`) não tem verba pública para cortar do afilhado, mas a opção ainda devolve `cx+6`.
- **Frequência nas simulações:** 131 vezes em 600 carreiras (22 em `fora`).
- **Correção:** Trocar o rótulo para servir também fora do cargo:
  `- Cortar a ajuda :: cx+6 le-3 base+2 :: {afilhado} descobre quanto custa a própria gasolina`

### E19 (média)
- **Carta:** `37-familia.txt`, `@fam-p-rede`, `onde=tod`, `tipo=fixa`, `se=filho>14,filho<36`
- **Trecho exato:** `{filho} posta tudo | Relógio, lancha e a legenda: "trabalho duro". O seu salário é público, e a conta não fecha.`
- **Quem recebe e por que não combina:** Quem está `fora` (sem cargo público) ou em `bas` (partido) não tem salário público no portal da transparência.
- **Frequência nas simulações:** 53 vezes em 600 carreiras (8 em `fora`).
- **Correção:**
  `@fam-p-rede onde=man,nom tipo=fixa ic=telefone se=filho>14,filho<36`

### E20 (média)
- **Carta:** `01-fora-e-bastidor.txt`, `@b-fundo-eleitoral`, `onde=bas`, `se=` (vazio)
- **Trecho exato:** `Dinheiro na conta | O fundo de campanha caiu e a divisão passa pela sua mesa.`
- **Quem recebe e por que não combina:** Assessor parlamentar, coordenador de juventude ou responsável pelas redes (`bas`, nível 1) decide sozinho a divisão do fundo eleitoral do partido (Lei 9.096/1995 e resoluções do TSE atribuem à direção executiva).
- **Frequência nas simulações:** 20 vezes em 600 carreiras (6 vezes em cargos operacionais/iniciantes `auge<=1`: `assessor`, `chefe-gabinete`, `juventude`, `redes-partido`, `mobilizacao`).
- **Correção:**
  `@b-fundo-eleitoral onde=bas ic=caixa se=auge>1`

### E21 (média)
- **Carta:** `01-fora-e-bastidor.txt`, `@b-pacto-madrugada`, `onde=bas`, `se=npartido:PCO`
- **Trecho exato:** `Pizza às duas | Três partidos na mesma sala. Falta alguém ceder a vice.` / `- Oferecer secretarias :: base+9 risco+4 +secretarias-prometidas >promessa-secretaria@2:70`
- **Quem recebe e por que não combina:** Assessor parlamentar ou chefe de gabinete (`bas`, nível 1) negocia a vaga de vice e oferece secretarias de madrugada em nome do partido.
- **Frequência nas simulações:** 20 vezes em 600 carreiras (8 vezes com `auge<=1`, incluindo 6 em `chefe-gabinete` e 2 em `assessor`).
- **Correção:**
  `@b-pacto-madrugada onde=bas ic=aperto se=npartido:PCO,auge>1`

### E22 (média)
- **Carta:** `01-fora-e-bastidor.txt`, `@b-comissao-etica`, `onde=bas`, `se=` (vazio)
- **Trecho exato:** `Processo interno | A comissão de ética vai julgar um deputado do partido. Ele tem voto e culpa.` / `- Expulsar :: hon+2 part-6 nome+4 pop+2`
- **Quem recebe e por que não combina:** Assessor ou coordenador de rua (`bas`, nível 1) decide a expulsão de um deputado do partido.
- **Frequência nas simulações:** 11 vezes em 600 carreiras (4 com `auge<=1`: `assessor`, `chefe-gabinete`, `mobilizacao`).
- **Correção:**
  `@b-comissao-etica onde=bas ic=balanca se=auge>2`

### E23 (média)
- **Carta:** `16-lote-5.txt`, `@l5-opo-processo-fala`, `onde=fora`, `tipo=opo`, `se=` (vazio)
- **Trecho exato:** `Notificação na porta | {rival} protocolou ação pedindo multa e direito de resposta por uma crítica sua na rádio do bairro.`
- **Quem recebe e por que não combina:** Ex-presidente (`auge=9`) ou ex-governador (`auge=7`) aparece restrito a polêmica de "rádio do bairro" sem trava de porte.
- **Frequência nas simulações:** 29 vezes em 600 carreiras (14 com `auge>=4`, 7 com `auge>=6`, 1 com `auge=9`).
- **Correção:**
  `@l5-opo-processo-fala onde=fora tipo=opo ic=balanca se=auge<6`

### E24 (média)
- **Carta:** `18-lote-7.txt`, `@l7-fora-velho-cabo`, `onde=fora`, `se=` (vazio)
- **Trecho exato:** `Cabo eleitoral caro | Um cabo eleitoral famoso no bairro oferece "garantir mil votos" em troca de pagamento adiantado em dinheiro.`
- **Quem recebe e por que não combina:** Ex-prefeito, ex-senador ou ex-governador (`auge>=4`) negocia "mil votos no bairro" com cabo eleitoral local como se fosse candidato de primeira viagem.
- **Frequência nas simulações:** 13 vezes em 600 carreiras (8 com `auge>=4`, 1 com `auge>=6`).
- **Correção:**
  `@l7-fora-velho-cabo onde=fora ic=mascara se=auge<4`

### E25 (média)
- **Carta:** `01-fora-e-bastidor.txt`, `@f-depois-da-derrota`, `onde=fora`, `se=perdeu`
- **Trecho exato:** `Comitê vazio | O dono do imóvel quer a chave do comitê. Sobraram três voluntários e uma dívida.` / `Gráfica cobra {nome} no jornal local`
- **Quem recebe e por que não combina:** Ex-governador ou ex-presidente que perde uma eleição aparece com "três voluntários" e cobrança de gráfica no jornal local.
- **Frequência nas simulações:** 7 vezes em 600 carreiras (6 com `auge>=4`).
- **Correção:**
  `@f-depois-da-derrota onde=fora ic=porta se=perdeu,auge<5`

### E26 (média)
- **Carta:** `10-lote-3.txt`, `@e-emenda-asfalto`, `onde=les`, `se=` (vazio)
- **Trecho exato:** `Estrada de um dono só | Um prefeito aliado pede sua emenda estadual para asfaltar seis quilômetros que terminam na porteira do irmão dele.`
- **Quem recebe e por que não combina:** Deputado distrital no DF (`uf=DF`, `onde=les`) recebe pedido de "prefeito aliado", mas o Distrito Federal não possui municípios nem prefeitos (CF/88, art. 32). O mesmo ocorre no segundo capítulo `@estrada-fazenda`.
- **Frequência nas simulações:** 28 vezes em 600 carreiras (5 vezes no DF).
- **Correção:** Adaptar o texto para "administrador aliado" ou adicionar suporte a `se=nuf:DF` no motor; sem mudar o motor, ajustar situação e manchete:
  `Estrada de um dono só | Um líder local pede sua emenda estadual para asfaltar seis quilômetros que terminam na porteira do irmão dele.`
  `- Redirecionar para hospital :: hon+1 pop+4 base-7 obra+1 :: Líder aliado tira sua placa da entrada da cidade`

### E27 (média)
- **Carta:** `03-estadual.txt`, `@e-base-regional`, `onde=les`, `se=` (vazio)
- **Trecho exato:** `Quarenta prefeituras | Para se reeleger você precisa rodar o interior. O aniversário na sua casa também é na sexta.` / `Prefeito espera {nome} e recebe uma ligação`
- **Quem recebe e por que não combina:** Deputado distrital no DF (`uf=DF`, `onde=les`) roda "quarenta prefeituras" no interior, inexistentes no Distrito Federal (CF/88, art. 32).
- **Frequência nas simulações:** 27 vezes em 600 carreiras (3 vezes no DF).
- **Correção:** Ajustar título e manchete para valer no DF e nos estados:
  `Quarenta redutos | Para se reeleger você precisa rodar toda a região. O aniversário na sua casa também é na sexta.`
  `- Voltar na sexta :: fa+2 sau+4 base-2 :: Aliado espera {nome} e recebe uma ligação`

### E28 (média)
- **Carta:** `03-estadual.txt`, `@e-divisao-municipio`, `onde=les`, `se=` (vazio)
- **Trecho exato:** `Um distrito quer virar cidade | O distrito cresce e quer se separar. A cidade-mãe perderia metade da receita.`
- **Quem recebe e por que não combina:** Deputado distrital no DF (`uf=DF`) vota emancipação de município, vedada constitucionalmente no Distrito Federal (CF/88, art. 32), além de depender de lei complementar federal desde a EC 15/1996 (CF/88, art. 18, §4º).
- **Frequência nas simulações:** 23 vezes em 600 carreiras (2 vezes no DF).
- **Correção:** Trocar para criação de região administrativa / subprefeitura ou restringir com `se=nuf:DF` (se adicionado ao motor); sem mudar o motor, adaptar o texto:
  `Autonomia de bairro | Um distrito cresceu e quer virar região própria. A sede perderia metade da receita.`

### E29 (média)
- **Carta:** `11-profissoes.txt`, `@p-atl-pelada`, `onde=tod`, `tipo=orig`, `se=origem:atleta`
- **Trecho exato:** `- Dar o pontapé inicial :: pop+5 nome+3 :: Pontapé de {nome} acerta o prefeito e ganha replay`
- **Quem recebe e por que não combina:** Jogador no DF (`uf=DF`) acerta "o prefeito", cargo que não existe no Distrito Federal (CF/88, art. 32).
- **Frequência nas simulações:** 30 vezes em 600 carreiras (15 vezes no DF).
- **Correção:** Trocar "o prefeito" por "o árbitro" na manchete:
  `- Dar o pontapé inicial :: pop+5 nome+3 :: Pontapé de {nome} acerta o árbitro e ganha replay`

---

## Achados de gravidade baixa (E30 a E36)

### E30 (baixa)
- **Carta:** `07-memoria.txt`, `@lei-funciona`, `onde=tod so`, `se=` (vazio)
- **Trecho exato:** `A lei que pegou | A lei da creche completou anos.` / `- Ampliar a lei :: obra+2 tec+1 pop+5 :: Lei da creche passa a valer até os seis anos`
- **Quem recebe e por que não combina:** Ex-senador que hoje está sem cargo (`fora`) amplia uma lei federal e ganha `obra+2`.
- **Frequência nas simulações:** 8 vezes em 600 carreiras (2 em `fora`).
- **Correção:**
  `@lei-funciona onde=sen,lfe,efe so ic=estrela`

### E31 (baixa)
- **Carta:** `07-memoria.txt`, `@creche-rachadura`, `onde=tod so`, `se=` (vazio)
- **Trecho exato:** `A parede abriu | A creche barata rachou de ponta a ponta.` / `- Mandar rebocar :: risco+10 hon-3 :: Reboco novo cobre rachadura antiga`
- **Quem recebe e por que não combina:** Ex-prefeito que já deixou a prefeitura (`fora`, `bas`, `sen`) "manda rebocar" a creche municipal.
- **Frequência nas simulações:** 4 vezes em 600 carreiras (1 em `fora`, 1 em `bas`).
- **Correção:**
  `@creche-rachadura onde=emu so ic=predio`

### E32 (baixa)
- **Carta:** `07-memoria.txt`, `@agua-publica`, `onde=tod so`, `se=` (vazio)
- **Trecho exato:** `Cano de 1962 | A companhia que você não vendeu precisa de obra e não tem dinheiro. Estourou a adutora.` / `- Buscar financiamento :: tec+1 cx-6 obra+2 pop+3 :: Companhia troca 200 quilômetros de cano`
- **Quem recebe e por que não combina:** Ex-governador que agora é prefeito (`emu`) ou senador (`sen`) busca financiamento e toca obra da companhia estadual de água.
- **Frequência nas simulações:** 3 vezes em 600 carreiras (1 em `emu`, 1 em `sen`).
- **Correção:**
  `@agua-publica onde=ees so ic=agua`

### E33 (baixa)
- **Carta:** `30-amazonia.txt`, `@am-bio-volta`, `onde=tod so`, `se=` (vazio)
- **Trecho exato:** `Bula em outra língua | O remédio daquela casca brasileira voltou. Custa 40 vezes mais.` / `- Quebrar a patente :: com+1 pop+9 cx-4 do-1 :: Genérico de {nome} usa a mesma foto`
- **Quem recebe e por que não combina:** Ex-presidente fora do cargo (`fora`) decreta licenciamento compulsório (quebra de patente, ato do Poder Executivo Federal previsto na Lei 9.279/1996, art. 71).
- **Frequência nas simulações:** 1 vez em 600 carreiras (justamente em `fora`).
- **Correção:**
  `@am-bio-volta onde=efe so ic=saude`

### E34 (baixa)
- **Carta:** `07-memoria.txt`, `@doador-cobra`, `onde=tod so`, `se=` (vazio)
- **Trecho exato:** `{doador} quer o troco | O empréstimo sem data ganhou data. Ele prefere receber em favor.` / `- Pagar em favor :: risco+12 hon-3 do+2 cx+4 :: {doador} ganha a reunião que a cidade inteira espera na fila`
- **Quem recebe e por que não combina:** Quem continuou sem cargo (`fora`) concede "a reunião que a cidade inteira espera na fila" como se ocupasse cargo público.
- **Frequência nas simulações:** 13 vezes em 600 carreiras (3 em `fora`, 3 em `bas`).
- **Correção:**
  `@doador-cobra onde=man,nom so ic=caixa`

### E35 (baixa)
- **Carta:** `22-submundo.txt`, `@s-rachadinha`, `onde=leg`, `se=sujo`
- **Trecho exato:** `Contribuição voluntária | Seus onze assessores devolvem parte do salário todo dia cinco.`
- **Quem recebe e por que não combina:** Vereador de município pequeno (`lmu`) dificilmente dispõe de onze assessores no gabinete (estrutura típica de deputado estadual, federal ou senador).
- **Frequência nas simulações:** 9 vezes em 600 carreiras (2 em `lmu`).
- **Correção:**
  `@s-rachadinha onde=les,lfe,sen se=sujo ic=povo`

### E36 (baixa)
- **Carta:** `03-estadual.txt`, `@g-prefeitos-fila`, `onde=ees`, `se=` (vazio)
- **Trecho exato:** `Duzentos prefeitos | Eles lotam o palácio atrás de convênio. Metade apoiou {rival}.`
- **Quem recebe e por que não combina:** Governador do Distrito Federal (`uf=DF`, `onde=ees`) recebe "duzentos prefeitos", mas o DF não possui municípios nem prefeitos (CF/88, art. 32).
- **Frequência nas simulações:** 26 vezes em 600 carreiras (0 no DF nesta amostra, mas sem trava alguma contra `uf=DF`).
- **Correção:** Trocar o texto para valer também no DF (ou usar `se=nuf:DF` caso adicionado ao motor):
  `Duzentos gestores | Líderes locais lotam o palácio atrás de convênio. Metade apoiou {rival}.`
  `- Atender só aliados :: base+9 opo+7 hon-1 :: Gestor de oposição sai do palácio sem café`

---

## Tabela de impacto por contexto (cartas não-`so` disponíveis)

A tabela abaixo mostra quantas cartas principais (não-`so`) existem hoje para cada contexto, quantas são retiradas ou restringidas pelas correções acima (considerando o pior caso de restrição por `auge` ou troca de `onde=`) e quantas sobram. **Nenhum contexto fica abaixo de 15 cartas.**

| Contexto | Próprias atuais | Total atual (com `tod`) | Removidas / travadas | Próprias após correção | Total após correção | Alerta (< 15?) |
|---|---:|---:|---:|---:|---:|---|
| `jov` | 73 | 73 | 0 | 73 | 73 | Não |
| `fora` | 139 | 291 | 8 (`c-emprestimo`, `l5-opo-processo-fala`, `l7-fora-velho-cabo`, `f-depois-da-derrota` travadas por `auge`; `c-enchente`, `a-discurso-escola`, `fam-p-rede` saem de `tod`) | 135 (para `auge>=6`: ~60+) | 283 | Não |
| `bas` | 81 | 233 | 6 (`b-fundo-eleitoral`, `b-pacto-madrugada`, `b-comissao-etica` travadas por `auge`; `c-enchente`, `a-discurso-escola`, `fam-p-rede` saem de `tod`) | 78 (para `auge<=1`: 78) | 227 | Não |
| `lmu` | 72 | 224 | 3 (`c-apps`, `s-rachadinha`, `c-enchente`) | 70 | 221 | Não |
| `emu` | 73 | 225 | 2 (`z-est-fe`, `o-aliado-comprado`) | 71 | 223 | Não |
| `nmu` | 39 | 191 | 0 | 39 | 191 | Não |
| `les` | 57 | 209 | 1 (`c-enchente`) | 57 | 208 | Não |
| `ees` | 60 | 212 | 2 (`z-est-fe`, `o-aliado-comprado`) | 58 | 210 | Não |
| `nes` | 52 | 204 | 0 | 52 | 204 | Não |
| `lfe` | 68 | 220 | 1 (`a-discurso-escola`) | 68 | 219 | Não |
| `sen` | 62 | 214 | 1 (`a-discurso-escola`) | 62 | 213 | Não |
| `efe` | 74 | 226 | 3 (`z-est-fe`, `o-aliado-comprado`, `a-discurso-escola`) | 72 | 223 | Não |
| `nfe` | 75 | 227 | 1 (`a-discurso-escola`) | 75 | 226 | Não |
| `est` | 101 | 253 | 3 (`c-fundo-pensao`, `c-patrocinio` restritas a pastas estatais; `a-discurso-escola`) | 99 (autarquias sem pasta estatal) | 250 | Não |
| `vic` | 31 | 183 | 4 (`z-est-fe`, `o-aliado-comprado`, `c-enchente`, `a-discurso-escola`) | 29 | 179 | Não |
| `dit` | 21 | 21 | 0 | 21 | 21 | Não |

Nota sobre cartas `so`: restringir os 6 segundos capítulos (`@i-pedido`, `@hospital-vazio`, `@lei-funciona`, `@creche-rachadura`, `@agua-publica`, `@am-bio-volta`, `@doador-cobra`) ao cargo compatível faz com que a consequência só dispare se o jogador ainda tiver poder para tomar aquela decisão (evitando absurdos sem reduzir o baralho principal de sorteio).

---

## O que foi lido, simulado e o que não foi possível verificar

- **Lido:** `CLAUDE.md`, `.claude/skills/escrever-cartas/SKILL.md`, `docs/decisoes.md` (decisões 164 a 169), `data/catalogo/carreira/00-mundo.json`, `public/index.html` (funções `vale`, `cabe`, `sorteavel`, `sortearCarta`, `montarRoteiro`), `tests/carreira/motor.test.js` (harness de simulação), e varredura completa das 1.038 cartas em todos os 35 arquivos `data/catalogo/carreira/*.txt` (com leitura detalhada de todas as 132 `onde=tod` não-`so`, todas as 176 `so`, todas as 85 `fora`/`bas` sem `se=auge`, todas as 64 de grupos `leg`/`exe`/`nom`/`man`, todas as 33 com vocabulário municipal fora de `lmu`/`emu`/`nmu`, e varredura de competência nas cartas específicas de cargo).
- **Simulado:** 600 carreiras completas em Node (16.715 eventos, 840 cartas únicas vistas), com distribuição entre 8 UFs (incluindo DF), todas as 21 origens, 6 faixas etárias iniciais (15 a 65 anos) e 3 ritmos.
- **Não verificado:** 198 cartas do catálogo não apareceram nenhuma vez nas 600 carreiras simuladas (em geral cartas raras, finais de arcos longos de 3 capítulos como `@l6-vaso-racha`, `@l6-vaga-erro`, `@ponte-nada`, `@rombo-estatal`, e profissões antigas como `administrador` em `@p-adm-consultor`); esses casos foram inspecionados estaticamente no texto, mas sem frequência observada na simulação. Também não foi alterado nem testado o suporte a `se=nuf:DF` no motor (que hoje só tem `se=uf:...`), por isso as correções de DF foram propostas via ajuste de texto dentro dos limites de caracteres.
