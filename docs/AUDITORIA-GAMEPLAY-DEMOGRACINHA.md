# DEMOGRACINHA 2.0: Auditoria de Gameplay e Proposta de Reestruturação

**Autoria:** Direção de Jogo e Game Design Sênior  
**Escopo analisado:** `public/index.html` (motor completo, `Carreira`, `Turno`, `Candidatura`, `Modelos`, `Nomeacoes`, `Mudancas`, `Eventos`, `Cartas` e interface unificada), `data/catalogo/` (97 cartas, 76 eventos, 66 momentos, 15 posições, 5 personagens, origens, estilos, espectro), `data/consolidado/` (29 partidos e dados reais TSE) e documentos de design em `docs/`.  
**Restrição:** documento estritamente analítico e propositivo. Nenhuma alteração de código ou commit foi realizada nesta etapa.

---

## Síntese Executiva

O DEMOGRACINHA possui uma base técnica rara em jogos independentes: motor eleitoral determinístico com dados reais de 5.570 municípios, regra proporcional com quociente eleitoral e federações, cláusula de barreira (EC 97/2017), desincompatibilização, licença parlamentar e sistema de save versionado.

Ainda assim, jogar dez carreiras seguidas produz a sensação de percorrer o mesmo trilho burocrático. O problema não é falta de volume (há **239 peças de conteúdo** entre 97 cartas, 76 eventos e 66 momentos), mas **arquitetura de experiência**:

1. **Três camadas de conteúdo competem pelo mesmo turno** (`cartas.json`, `eventos` antigos e `momentos.json`), gerando choque de escala (Ministro limpando praça, Governador cobrando o próprio governo, jovem sem cargo disputando relatoria de CPI).
2. **O jogo confunde atividade com agência:** o jogador clica repetidamente em micro-tarefas administrativas de `+2% / -2%` em vez de enfrentar poucas escolhas irreversíveis que redefinem sua identidade, seus aliados e seu destino eleitoral.
3. **O mundo não tem autonomia narrativa nem choques históricos:** sem atores persistentes que evoluem junto com o jogador e sem grandes crises (tragédias climáticas, greves gerais, escândalos de repercussão nacional, recessões, ondas ideológicas), toda década parece neutra e intercambiável.

A proposta **DEMOGRACINHA 2.0** preserva o motor eleitoral real e a tela única inspirada no Copero, mas **reorganiza radicalmente o loop de jogo, o elenco autônomo, o sistema narrativo e a interface** para transformar o simulador em uma experiência emergente, tensa e altamente rejogável.

---

## BLOCO 1. AUDITORIA DO GAMEPLAY

### 1.1 Ações funcionalmente redundantes
- **Três filas de decisão fazendo o mesmo papel:** hoje um único turno pode interromper o jogador com `momento` (`momentos.json`), depois um `evento` antigo (`degrau-1..5.json` / `eventos-autonomos.json`) e ainda exigir uma carta de `rotina` (`cartas.json`). Para o jogador, tudo parece "mais um card de texto com botões" que mexe nos mesmos indicadores.
- **Bastidor vs. Cartas de Rotina:** várias jogadas de `Turno.jogadasBastidor` (como `pressionar-direcao`, `apadrinhar-aliado`, `pleitear-coalizao`) executam exatamente a mesma função mecânica de cartas de rotina (`reuniao-diretorio`, `circular-ministerios`, `apresentar-resultados`), apenas acessadas por um botão separado.
- **Convites do motor vs. Convites extras:** `Nomeacoes.ofertas` e `Turno.convitesExtras` coexistem com regras distintas de filtragem e licença, criando inconsistências (convites duplicados, licença não aplicada em um caminho, ou desaparecimento de convites em outro).

### 1.2 Ações que deveriam ser automáticas (ou absorvidas pela rotina do cargo)
- **Agenda administrativa trivial (`cartas.json`):** "Cumprir a rotina em Brasília", "Ouvir apoiadores sem prometer nada", "Mutirão de limpeza na praça", "Café com vereador" e "Reunião com associação" são trabalho de fundo de qualquer político. Não merecem interromper o jogador com uma pausa obrigatória; deveriam ser absorvidas pela **postura/foco do ciclo** ou pela manutenção automática do mandato.
- **Compromissos burocráticos de baixo impacto:** o passo `p.compromissos` hoje já é resolvido quase sempre de forma automática em `Turno.decidir` (`cumprir` se tiver saldo, `romper` se não tiver), provando que compromissos menores não geram dilema real.
- **Desincompatibilização sem alternativa real:** perguntar a um Governador/Prefeito em 1º mandato se deseja renunciar sem distinguir claramente reeleição (que não exige renúncia) de disputa a outro cargo gera erros acidentais (como renunciar ao Governo para disputar a própria reeleição).

### 1.3 Decisões que são apenas variações de ganho e perda de indicadores
- **Mais de 70% das 97 cartas e metade dos 42 momentos genéricos** seguem o mesmo padrão aritmético:
  - Opção A: `+3% popularidade`, `+2% rejeição`.
  - Opção B: `+5% cúpula`, `-R$ 10.000`.
  - Opção C (segura): `+2% credibilidade`, sem risco.
- **Por que isso mata a tensão:** no Copero, escolher um clube, renovar contrato, forçar transferência ou aceitar jogar machucado **muda o estado estrutural da carreira** (liga, titularidade, lesão, troféus possíveis). No DEMOGRACINHA atual, escolher A ou B raramente muda *quem você é*, *quem te odeia*, *qual crise vai explodir daqui a 4 anos* ou *qual palanque se abre*.
- **Vantagem explícita na UI (já identificada e removida):** quando o jogo avisa qual botão dá bônus, a decisão vira um teste de leitura, não um dilema político.

### 1.4 Eventos que se repetem sem acrescentar novas informações
- **Os 26 eventos de `eventos-autonomos.json` e os 42 momentos sem `patamar`:** como não possuem evolução de fase nem filtro rigoroso de cargo/estado, o mesmo personagem encontra repetidamente `Jairo oferece uma ponte`, `Boato no bairro`, `Ouvir servidores`, `Desemprego em alta` ("Cobrar o governo", mesmo quando o jogador é o Governador) e `Vídeo na feira`.
- **Falta de memória narrativa:** se você já rompeu com Osvaldo ou já venceu 4 eleições estaduais, o texto seguinte não lembra disso. O evento entra como se fosse a primeira vez, apagando a sensação de história construída.

### 1.5 Sistemas que competem pela atenção do jogador
Hoje a tela única expõe ou esconde **9 sistemas simultâneos**:
1. Cartão de Cacife + Papel + Alinhamento + Saúde + Troféus.
2. Botões `Partido`, `Cidade`, `Bastidor`.
3. Gaveta `Dossiê` (com Ritmo, Indicadores e bolsos, Partido e filiações, Save, Aposentar).
4. Faixa de `Imprensa`.
5. Painel de decisão (`Momento` / `Evento` / `Rotina` / `Convite` / `Candidatura` / `Desincompatibilização`).
6. Faixa verde de retorno de resultado.
7. Linha do Tempo com parágrafos longos por ano.
8. Arquivo Vermelho (invisível na tela principal até explodir).
9. Relações Pessoais (`relacoesPessoais`, 100% invisível na interface!).

O excesso de canais paralelos dilui o foco: em vez de olhar para **o acontecimento da temporada e suas consequências humanas**, o jogador divide atenção entre menus utilitários e blocos de texto longos.

### 1.6 Funcionalidades escondidas ou mal posicionadas
- **Elenco e Relações (`relacoesPessoais`):** o jogo já guarda confiança de `-2` a `2` para 5 personagens, mas **não existe nenhuma tela ou aba onde o jogador veja quem são seus aliados, rivais ou desafetos**. Um sistema de relações invisível não existe para o jogador.
- **Arquivo Vermelho e Risco Jurídico:** o jogador pode acumular rastros no Bastidor ou em momentos, mas não enxerga um termômetro claro de "pressão jurídica / blindagem" até ser surpreendido.
- **Força do partido na criação:** exibir a projeção numérica direta de vagas logo no cadastro tira a descoberta subjetiva e esconde o verdadeiro dilema estratégico (partido grande = mais legenda e menos espaço interno; partido pequeno/médio = mais autonomia para controlar diretório e chapa, mas exige voto próprio).
- **Linha do Tempo poluída:** mostrar um parágrafo de evento abaixo de cada ano alonga a lista e obriga scroll constante.

### 1.7 Mecânicas que não geram consequências perceptíveis
- **Origem e Estilo:** hoje entregam um pequeno ajuste numérico no ano 1 (`+0.05` em aptidão) e depois praticamente desaparecem da experiência. Um *Líder Sindical Combativo* e um *Empresário Técnico* jogam praticamente os mesmos eventos com as mesmas falas.
- **Tagging e Árvore de Consequências subutilizada:** a auditoria do catálogo revelou que apenas **4 tags** são efetivamente criadas em `momentos.json` (`racha:grupo-novo`, `formacao:gestao-publica`, `crise:caixa-dois-aberto`, `oposicao:dura`). Além disso, `acordo:vaga-cedida` é lida por `retorno-da-vaga-cedida`, mas nunca chega a ser gravada em `a-mesma-vaga` por divergência de identificador. Ou seja, a árvore de causa e efeito é quase inexistente na prática.
- **Cargos nomeados vs. Mandatos:** a troca de escopo em `Turno.cacife` fazia assumir BNDES ou Ministério *derrubar* o Cacife em `-7` a `-15` pontos, punindo o jogador justamente ao ser promovido.

### 1.8 Momentos em que a carreira parece uma sequência de tarefas
- **Anos calmos entre eleições:** quando não há crise real nem disputa interna em curso, o jogador clica mecanicamente em `Agenda do ciclo -> Próximo ciclo -> Agenda do ciclo`, sem expectativa pelo que vem a seguir.
- **Janela de posse e transição:** quando um Governador eleito em outubro aparece como "Sem cargo" em janeiro (por causa da diferença de 5 dias entre `01/01` e `06/01` na EC 111/2021), ou quando um Vereador no ritmo Expresso pula a eleição geral de Deputado, a sensação de continuidade da carreira quebra imediatamente.

---

## BLOCO 2. NOVO LOOP DE JOGO (DEMOGRACINHA 2.0)

O princípio central do Copero é **ritmo de expectativa**: cada ciclo avança o tempo de forma limpa, mostra o que mudou no mundo e apresenta **poucas decisões de alto peso**, nunca micro-tarefas repetitivas.

### 2.1 Separação clara das 5 camadas do ciclo

Em vez de misturar cartas, eventos e momentos num único balaio, cada **Ciclo Político** (padrão: **2 anos** no ritmo Dinâmico, sempre parando em toda eleição municipal e geral) passa por 5 fases bem definidas, sendo apenas 2 ou 3 interativas para o jogador:

| Camada | Interativa? | O que faz |
| :--- | :--- | :--- |
| **1. Evolução Automática do Mundo** | Não (resumo em 1 manchete) | Atualiza economia/humor nacional, avanços dos rivais e aliados, cláusula de barreira, fusões de partidos, posse/fim de mandatos e manutenção do cargo atual (renda, entregas e desgaste de saúde por idade). |
| **2. Choque ou Acontecimento Espontâneo** | Sim (1 cena forte) | Dispara **1 acontecimento marcante** coerente com o seu patamar (`Local`, `Estadual`, `Brasília`, `Planalto`) e/ou com uma **crise macro ativa no mundo** (greve, tragédia climática, operação policial, escândalo, crise fiscal). |
| **3. Decisão Estratégica do Ciclo** | Sim (opcional ou 1 movimento) | Em vez de "Agenda do ciclo" com cartas de limpar praça, o jogador escolhe **1 Movimento Estratégico** real quando relevante: *Trocar de partido* (na janela), *Mudar de cidade* (incluindo fuga estratégica), *Movimento de Bastidor* (aliança, dossiê, pressão no diretório, licença médica) ou *Foco de Mandato* (Obras, Articulação, Redes, Oposição). |
| **4. Crises e Viradas de Carreira** | Sim (quando engatilhado) | Só interrompe quando há um **ponto de inflexão real**: convite de 1º escalão (Secretaria, Ministério, BNDES, Direção Nacional), oferta de vice, CPI mirando você, rompimento de aliado ou desincompatibilização (apenas se houver cargo acima em jogo). |
| **5. Eleição e Transição de Carreira** | Sim (anos pares) | Convenção/chapa, pesquisa de véspera, noite de apuração enxuta e **posse imediata** no cargo conquistado (encerrando o anterior). |

### 2.2 O que muda na sensação de jogo
- **Fim da "Agenda do ciclo" burocrática:** as 97 cartas antigas deixam de aparecer como tarefas obrigatórias aleatórias. O jogador passa a tomar **2 a 3 decisões memoráveis por ciclo** (em vez de 6 cliques mornos), e cada decisão carrega consequência visível no mundo e nas relações.
- **Fim do descompasso eleitoral:** mesmo no ritmo rápido, o relógio sempre para em anos eleitorais onde o personagem é apto a subir de degrau (ex.: Vereador eleito em 2028 sempre tem a chance de disputar Deputado em 2030).

---

## BLOCO 3. MUNDO AUTÔNOMO E EMERGÊNCIA (FIM DO "SEMPRE O MESMO ROTEIRO")

A razão pela qual 10 partidas parecem iguais hoje é que **o mundo é estático** e o elenco tem 5 bonecos fixos presos ao bairro. Para gerar **alta variabilidade sem precisar escrever 1.000 eventos manuais**, o DEMOGRACINHA 2.0 propõe **3 sistemas combinatórios leves** (100% determinísticos pela semente):

### 3.1 Elenco Persistente por Patamar (Atores com Memória e Carreira Própria)
Em vez de 5 nomes fixos de bairro que perseguem o jogador até os 80 anos, a semente da partida gera um **Elenco Vivo de 8 a 10 figuras fictícias** distribuídas pelos 4 patamares (Local, Estadual, Brasília, Planalto), cada uma com:
- **Nome, partido, cargo atual, ambição e estilo** (ex.: *Prefeito rival*, *Cacique do diretório*, *Jornalista investigativa*, *Líder do Centrão*, *Governador aliado*, *Ministro concorrente*).
- **Memória relacional (`-3` a `+3`) + registro de 1 fato marcante** (ex.: *"Você cedeu a vaga em 2030"*, *"Você votou contra o projeto dele em 2038"*).
- **Evolução autônoma a cada ciclo:** esses personagens também ganham e perdem eleições, mudam de partido, viram ministros, caem em escândalos ou se aposentam. O seu rival da Câmara Municipal em 2028 pode reaparecer como seu adversário ao Governo do Estado em 2042 ou como o relator da sua CPI em Brasília!

### 3.2 Motor de Conjuntura e Crises Históricas (Choques de Mundo)
A cada ciclo de 2 ou 4 anos, o mundo sorteia (pela semente, sem repetir na mesma década) um **Clima / Choque de Conjuntura** que afeta **todos os partidos e muda o tabuleiro daquela eleição**:
1. **Tragédia Climática / Enchente Histórica:** testa gestão e presença; quem entrega vira herói regional/nacional, quem erra na comunicação ou atrasa verba despenca nas pesquisas.
2. **Greve Geral / Paralisação de Serviços:** polariza base sindical vs. setor produtivo; quem governa sangra popularidade, quem está na oposição ganha palanque.
3. **Megaoperação Anticorrupção:** aumenta drasticamente a chance de vazamentos do *Arquivo Vermelho*; partidos tradicionais perdem votos e outsiders/técnicos sobem na urna.
4. **Boom Econômico / Ciclo de Obras:** favorece reeleição de quem está na situação e amplia recursos de entrega.
5. **Recessão / Crise Fiscal e Inflação:** derruba a aprovação do governo em exercício (local, estadual ou nacional) e abre janela de ouro para a oposição.
6. **Onda Digital / Polarização Extrema:** turbina candidatos de estilo *Combativo* e *Influencer*, punindo discursos mornos de centro.
7. **Crise de Segurança Pública:** coloca governadores e parlamentares sob holofote nacional; decisões de mão firme vs. inteligência definem a eleição seguinte.

**Efeito na rejogabilidade:** na Partida 1, você é Prefeito durante um *Boom Econômico* com base aliada forte. Na Partida 2, na mesma cidade e partido, você enfrenta uma *Tragédia Climática* seguida de *Megaoperação Anticorrupção*. O roteiro muda radicalmente mesmo usando os mesmos sistemas base.

### 3.3 Dinâmica Partidária Viva (Disputas Internas e Cláusula de Barreira)
- **Partidos com alas internas:** cada partido tem um índice de *Alinhamento com o Governo* (já implementado em 3 blocos) e uma *Tensão Interna* (ala raiz vs. ala pragmática).
- **Efeito do porte do partido (subjetivo, sem cola numérica):**
  - **Partido grande:** máquina forte e puxadores de voto, mas fila longa na convenção e caciques exigindo obediência.
  - **Partido pequeno/médio:** mais liberdade para mandar no diretório e escolher sua candidatura, mas risco real da **cláusula de barreira** (incorporação por outra legenda) e menos tempo de TV.
- **Consequências tardias (Eco de 4 a 8 anos):** decisões marcantes gravam uma **Marca de Carreira** (ex.: `traicao:diretorio`, `heroi:enchente`, `relator:reforma`, `esquema:caixa2`, `rompimento:aliado`) que é consultada anos depois por jornalistas, adversários de debate e convenções partidárias.

---

## BLOCO 4. SISTEMA NARRATIVO E ARQUÉTIPOS REAIS

### 4.1 Cinco formatos distintos de acontecimentos (com número variável de opções)
Em vez de forçar sempre 3 botões iguais em toda tela, cada acontecimento assume um formato próprio com **2, 3 ou 4 opções genuinamente distintas** conforme a natureza da cena:

1. **Oportunidade (2 ou 3 opções):** convite inesperado, vaga aberta na Mesa Diretora, relatoria de projeto grande, espaço em palanque nacional. (Ex.: agarrar com risco ou manter estabilidade).
2. **Dilema Político (3 opções):** conflito clássico sem resposta "certa" (ex.: agradar o Centrão e garantir governabilidade vs. falar para a militância raiz vs. tentar saída técnica).
3. **Crise / Tragédia (3 opções sob pressão):** enchente, greve, operação policial, escândalo vazado, pauta-bomba no dólar. Sempre tem custo real: a escolha é *quem paga a conta* e *qual narrativa você assume*.
4. **Confronto Direto (2 ou 3 opções):** embate com um personagem nomeado do seu elenco (debate na TV, disputa de diretório, CPI, fritura na Esplanada). Muda permanentemente a relação com aquela pessoa.
5. **Virada de Carreira (2 opções pesadas):** momentos raros que alteram o rumo de uma década (renunciar a um cargo para tentar o salto maior, trocar de campo político, assumir liderança de frente ampla, escolher sucessor no Planalto).

### 4.2 Os 6 Arquétipos Brasileiros (Inspirados nas 14 trajetórias reais citadas)
Respeitando a regra de não usar nomes reais no jogo (`CLAUDE.md`), as 14 trajetórias citadas na sua solicitação (Lula, João Campos, Ciro Gomes, Bolsonaro, Eduardo Paes, Pezão, Davi Alcolumbre, Hugo Motta, Tabata Amaral, Marina Silva, Marcel van Hattem, Zema, Caiado, Ricardo Nunes) traduzem-se em **6 trilhas de Origem + Estilo** que realmente mudam os eventos, jargões e caminhos de vitória:

1. **Liderança de Base / Sindical ou Socioambiental** *(ref.: Lula, Marina Silva)*: força em movimentos sociais, greves e pautas nacionais; enfrenta derrotas iniciais mas constrói base fiel; dilema central entre frente ampla com o centro ("carta de moderação") ou fidelidade à militância.
2. **Gestor de Máquina / Herdeiro de Capital** *(ref.: João Campos, Eduardo Paes, Ricardo Nunes, Pezão)*: domina obras, entregas rápidas, vice-prefeitura/secretarias e comunicação leve; dilema central entre segurar a Câmara de vereadores, herdar o cargo do titular em crise e transformar a gestão da capital em trampolim estadual/nacional.
3. **Articulador de Brasília / Rei do Regimento** *(ref.: Davi Alcolumbre, Hugo Motta)*: cresce no Colégio de Líderes, comissões, emendas e Presidência da Câmara/Senado; poder imenso sem depender de carisma de massa; dilema central entre proteger a autonomia do Congresso e negociar ministérios com o Planalto.
4. **Combate Ideológico / Fenômeno Digital** *(ref.: Bolsonaro, Marcel van Hattem)*: cresce pelo confronto no plenário, cortes virais e oposição dura; baixa dependência de máquina partidária no início, mas alta polarização (popularidade e rejeição sobem juntas) e risco de Conselho de Ética/processos.
5. **Outsider Técnico / Renovação** *(ref.: Zema, Tabata Amaral)*: chega de fora da política tradicional com agenda de eficiência fiscal ou educação/gestão; dilema central no choque com a "velha política", fidelidade partidária em votações impopulares e relação difícil com assembleias corporativas.
6. **Cacique Estadual / Pré-candidato Nacional** *(ref.: Ciro Gomes, Caiado)*: governador ou ex-governador com domínio regional forte, discurso afiado em segurança ou desenvolvimento; dilema central em furar a bolha do próprio estado e montar tempo de TV e alianças nacionais para chegar ao 2º turno presidencial.

### 4.3 Linguagem humana e coerência rigorosa por cargo
- **Regra de Ouro Editorial:** nenhum texto pode soar como planilha. Todo acontecimento começa com uma **cena concreta e humana** (quem ligou, o que vazou na coluna, o que parou a cidade ou o Congresso) usando jargão real brasileiro (*Colégio de Líderes, emenda Pix, porteira fechada, fritura na Esplanada, pauta-bomba, quociente eleitoral, janela partidária, sabatina, base aliada*).
- **Filtro Estrito de Patamar + Mandato:**
  - `Sem cargo`: apenas cenas de diretório, base, trabalho comunitário/setorial, imprensa local e bastidor. Nunca CPI na Câmara nem orçamento municipal.
  - `Local` (Vereador / Prefeito / Sec. Municipal): Câmara, prefeitura, obras, transporte, greve local, TCM.
  - `Estadual` (Dep. Estadual / Governador / Sec. Estadual): Assembleia, segurança pública, ICMS, prefeitos do interior, consórcio de governadores.
  - `Brasília` (Dep. Federal / Senador / Ministro / BNDES): Colégio de Líderes, Centrão, STF, Esplanada, BNDES vs. Faria Lima, CPI no Senado.
  - `Planalto` (Presidente): indicação ao STF, dólar/mercado, reforma ministerial, cúpula externa, impeachment e sucessão.

---

## BLOCO 5. INTERFACE MOBILE-FIRST (ESTILO COPERO REFINADO)

Com base nos seus prints no celular, a interface do DEMOGRACINHA 2.0 deve ser **mais limpa, mais rápida de ler e sem poluição de menus**:

1. **Cartão de Topo (compacto, 1 olhar):**
   - `Cacife (0 a 99)` com faixa visual + `Nome`, `Cargo Principal` (mostrando claramente cargo partidário acumulado ou licença de mandato), `Partido` (badge colorida), `Cidade (UF)` e `Idade`.
   - Apenas **2 etiquetas essenciais**: `Papel/Posição` (ex.: *Protagonista · Oposição*) e `Próxima eleição`. (Saúde só aparece em destaque quando cair abaixo de 70%!).
   - Barra limpa com **3 ações diretas harmonizadas**: `Tabuleiro` (Partido + Cidade + Bastidor unificados em 1 modal com 3 abas internas) | `Relações` (Elenco vivo + memória) | `Dossiê` (Indicadores, Arquivo Vermelho, Ritmo, Save e Aposentar). Isso reduz a sensação de menus espalhados e finalmente **torna o elenco e as relações visíveis**.
2. **Acontecimento Principal em Destaque (acima da dobra, sem scroll):**
   - **Faixa de Imprensa + Clima do Mundo** (1 linha de manchete + selo de crise ativa se houver, ex.: *Crise Fiscal* ou *Enchente Histórica*).
   - **Cena atual** (título curto + 2 a 3 linhas de contexto vivo).
   - **Opções compactas:** cada botão exibe **apenas o título da escolha + 1 linha direta de direção** (sem bloco de 5 linhas!). Um ícone discreto `(i)` ou toque longo/hover abre a descrição estendida sob demanda (atendendo exatamente ao Item 13).
3. **Feedback Narrativo após cada decisão:**
   - Em vez de uma linha seca, um cartão curto de consequência conta **o que aconteceu na história** (1 frase) + **o que mudou de fato** (ex.: `Cacife +5 · Renato virou rival · Crise armada`).
4. **Linha do Tempo Limpa (abaixo do painel, estilo Copero):**
   - **Uma única linha por ano:** `2034 · Deputado federal · PT · Cacife 54` (sem parágrafo de evento ocupando espaço vertical, atendendo exatamente ao Item 14). Clicar em um ano expande os detalhes se o jogador quiser rever.
5. **Tela de Legado:**
   - Cartão biográfico legível (sem `<textarea>` visível), grau da carreira, títulos conquistados, passagens coloridas por partidos, rivais marcantes e botão `Copiar resumo`.

---

## BLOCO 6. PLANO DE REFORMA CLASSIFICADO (P0 / P1 / P2)

### Mapa de Decisões Arquiteturais

| Categoria | Itens |
| :--- | :--- |
| **1. Manter intacto** | Motor eleitoral determinístico (`Eleicao`, `Maquina`, `Elegibilidade`, `Modelos` com dados reais TSE), sistema de save versionado (`Save`), RNG determinístico por domínio (`RNG`), cláusula de barreira e reacomodação partidária, aposentadoria voluntária. |
| **2. Remover** | Cartas triviais de micro-tarefa na rotina de cargos altos (*Mutirão de limpeza na praça*, *Operador por R$ 50*, *Ouvir apoiadores*); eventos antigos de bairro/prefeitura disparando para cargos estaduais/federais/Planalto; etiqueta explícita de "cola" da vantagem; `<textarea>` visível na tela de legado; parágrafo longo por ano na linha do tempo; sigla fixa `(SAAE)` na autarquia. |
| **3. Fundir** | Unificar `Nomeacoes.ofertas` + `Turno.convitesExtras` em um único gerador coerente de convites; fundir `Partido`, `Cidade` e `Bastidor` sob uma visão coerente de movimentos estratégicos sem duplicar o que já existe nas decisões do ciclo; fundir o papel das cartas de rotina em *Foco de Ciclo* + *Acontecimentos*. |
| **4. Redesenhar** | Fórmula de `Turno.cacife` (preservar melhor base consolidada ao assumir Ministério/BNDES + prestígio de ex-mandatário); posse em `Carreira.abrir` (mês/ano para EC 111/2021 + encerramento automático do mandato anterior); desincompatibilização (explicar reeleição sem renúncia); opções compactas com detalhes sob demanda; linha do tempo de 1 linha; força subjetiva de partido na criação. |
| **5. Desenvolver do zero** | **Motor de Conjuntura e Crises Históricas** (7 choques macro combinatórios por década); **Elenco Persistente com Memória e Evolução** (tela de `Relações` visível); **Trilhas de Arquétipo** ligando Origem + Estilo a arcos narrativos inspirados na política brasileira real; **Termômetro de Risco Jurídico / Arquivo Vermelho**. |
| **6. Simplificar** | Ciclo de turnos (menos cliques administrativos, 2 a 3 escolhas de alto impacto por ciclo); texto dos botões de ação (título forte + 1 linha, detalhe sob demanda); gaveta `Dossiê`. |

### Priorização de Execução

#### P0: Essencial para tornar o jogo divertido e coerente (fazer primeiro)
1. **Corrigir bugs de lógica e escala:** posse por mês/ano (fim do Governador "Sem cargo"), reeleição de Executivo sem renúncia, Cacife preservando base consolidada ao assumir Ministério/BNDES, CPI exigindo mandato legislativo, SAAE genérico, Vereador podendo disputar Deputado no ciclo geral, cargo partidário exibido como simultâneo ao mandato.
2. **Eliminar a burocracia e o choque de cargos:** desativar cartas municipais/triviais e eventos antigos conflitantes para cargos médios/altos; garantir que toda cena respeite `patamar` + `mandato` + `cargo`.
3. **Limpar a interface mobile:** linha do tempo de 1 linha (`Ano · Cargo · Partido · Cacife`), opções compactas com detalhe sob demanda (`i` / hover / long-press), força de partido subjetiva na criação.
4. **Consertar e expandir a árvore de consequências:** corrigir tags desconectadas (como `acordo:vaga-cedida`), garantir pesos reais nas escolhas e feedback narrativo claro.

#### P1: Importante para rejogabilidade e profundidade (coração do 2.0)
5. **Motor de Conjuntura e Crises Históricas:** implementar os 7 choques macro (enchente/tragédia, greve geral, megaoperação anticorrupção, boom econômico, recessão, onda digital, crise de segurança) com eventos dedicados que mudam o tabuleiro de cada partida.
6. **Elenco Persistente + Aba `Relações`:** gerar 8 a 10 figuras fictícias por patamar que sobem/caem de cargo, lembram de acordos e traições e aparecem nos momentos e na imprensa.
7. **Reescrita humanizada por Arquétipo (Origem + Estilo):** vincular cada Origem/Estilo aos 6 arquétipos da política brasileira real, com cenas, jargões e dilemas próprios.

#### P2: Expansão futura
8. **Debates eleitorais interativos de 2º turno** (3 perguntas rápidas com impacto direto na última pesquisa).
9. **Relatório histórico de "Momentos que definiram sua carreira"** na tela final de Legado (listando os 3 marcos decisivos e os maiores rivais da trajetória).
10. **Modo "Crise Histórica / Cenários Especiais"** (começar já como Prefeito em recessão, ou como Vice assumindo após queda do titular).

---

## PROPOSTA CONCRETA: DEMOGRACINHA 2.0 EM 5 TURNOS CONSECUTIVOS

Para ilustrar como a experiência muda na prática (menos cliques burocráticos, mais tensão, memória, crises reais e sensação de carreira viva), veja uma sequência real de **5 turnos consecutivos** de um personagem criado como **Líder Comunitário + Estilo Articulador** em **Campinas (SP)**, começando num **partido médio** (mais liberdade no diretório, menos legenda pronta).

### Turno 1 (2026 a 2027) | Sem cargo | Clima do Mundo: *Onda Digital*
- **Evolução automática:** você constrói presença no bairro e participa das reuniões do diretório municipal. O partido médio te dá espaço rápido, mas a legenda tem pouco fundo.
- **Imprensa (*Gazeta de Campinas*):** *"Oposição municipal sobe o tom nas redes enquanto prefeitura enfrenta desgaste no transporte."*
- **Acontecimento (Confronto com ator do elenco: *Cida Ramos*, líder comunitária, relação `0`):** *"Ônibus parado na zona sul"*. Moradores fecharam a avenida após corte de linhas noturnas. Cida te chama para encabeçar a comissão na Câmara, mas *Osvaldo* (presidente do seu diretório, relação `+1`) avisa que o dono da viação financia parte da chapa.
  - **Opção 1:** Subir no carro de som com Cida e cobrar a viação *(compacto: ganha base popular e Cida `+2`; rompe com financiador e Osvaldo `-1`)*.
  - **Opção 2:** Articular audiência técnica na Câmara sem atacar a empresa *(compacto: mantém Osvaldo `+1`; Cida esfria `0`)*.
- **Escolha do jogador:** Opção 1.
- **Feedback narrativo:** *"O vídeo da sua fala na avenida circulou na cidade. Cida virou aliada fiel (+2), mas Osvaldo avisou que você terá de bancar sua campanha quase sozinho."* (`Cacife 14 -> 19` · Marca gravada: `base:transporte-zona-sul`).

### Turno 2 (2028 a 2029) | Eleição Municipal | Clima do Mundo: *Recessão Local*
- **Evolução automática:** o desemprego regional desgasta o prefeito atual. Na aba `Relações`, Cida (`+2`) mobiliza cabos eleitorais; *Renato Faria* (rival da sua geração, `-1`) larga na frente na chapa do partido grande.
- **Janela de Candidatura (sem burocracia extra):** você disputa **Vereador** pelo seu partido médio. Como construiu base própria no Turno 1, entra competitivo mesmo com legenda menor.
- **Noite de Apuração:** **Eleito Vereador** com 4.820 votos. Posse imediata em janeiro de 2029.
- **Acontecimento pós-posse (Dilema de Câmara: *Patamar Local, Mandato Legislativo*):** *"Emendas impositivas travam a Câmara"*. O novo prefeito (oposição) oferece a presidência da Comissão de Transportes se você votar a favor do aumento do IPTU.
  - **Opção 1:** Aceitar a comissão e entregar linhas novas na zona sul *(Cida aprova a entrega, mas oposição te chama de vendido)*.
  - **Opção 2:** Votar contra o IPTU e virar rosto da oposição na Câmara *(popularidade sobe, mas sem verba de emenda)*.
  - **Opção 3:** Negociar emenda de isenção para bairros populares em troca da abstenção *(saída de articulador)*.
- **Escolha do jogador:** Opção 3.
- **Feedback narrativo:** *"A emenda de isenção passou no voto de minerva. Você virou referência de articulação na Câmara sem perder a rua."* (`Cacife 24 -> 31`).

### Turno 3 (2030 a 2031) | Eleição Geral | Clima do Mundo: *Tragédia Climática no Estado*
- **Evolução automática:** chuvas históricas atingem o interior paulista. O governo estadual é criticado pela lentidão na defesa civil. Como o relógio sempre para em eleições gerais, você (Vereador aos 26 anos) pode tentar o salto para **Deputado Estadual** agora: sem precisar esperar 2032!
- **Acontecimento (Crise / Tragédia: *Eco do Clima*):** *"Enchente histórica isola três bairros"*. Você coordena abrigos com Cida e recebe ligação de *Lúcia Prado* (jornalista) perguntando se o atraso da drenagem é culpa da prefeitura ou do estado.
  - **Opção 1:** Apontar o dedo para o governador ao vivo e cobrar verba emergencial *(projeção estadual dispara; entra na mira do Palácio dos Bandeirantes)*.
  - **Opção 2:** Focar só no mutirão de socorro e evitar briga política *(credibilidade sobe forte; menor alcance fora da cidade)*.
- **Escolha do jogador:** Opção 1. Marca gravada: `heroi:enchente-2030`.
- **Eleição Geral 2030:** você disputa **Deputado Estadual**, surfa a visibilidade da crise e é **Eleito** com 68.400 votos! Em janeiro de 2031, a posse na Assembleia **encerra automaticamente** o mandato de Vereador.

### Turno 4 (2032 a 2033) | Deputado Estadual | Clima do Mundo: *Megaoperação Anticorrupção*
- **Evolução automática:** uma operação policial atinge contratos de infraestrutura no estado. Seu antigo rival de Campinas, *Renato Faria* (agora secretário estadual!), aparece citado em planilhas vazadas. Seu partido médio supera por pouco a cláusula de barreira.
- **Imprensa (*Diário do Estado*):** *"Operação atinge secretaria estadual e abre racha na base da Assembleia."*
- **Virada de Carreira (Convite + Confronto com ator do elenco):** o governador tenta estancar a crise e te convida para assumir a **Secretaria Estadual de Infraestrutura** no lugar de Renato: exigindo que você se licencie da Assembleia e segure a CPI na base.
  - **Opção 1:** Aceitar a Secretaria *(licencia o mandato de Deputado Estadual, Cacife sobe `+8`, controla bilhões em obras, mas herda o desgaste da crise)*.
  - **Opção 2:** Recusar o cargo e pedir a relatoria da CPI contra a pasta de Renato *(Renato vira inimigo mortal `-3`, mas você vira capa estadual mirando o Governo/Câmara Federal)*.
- **Escolha do jogador:** Opção 1 (assume a Secretaria de Infraestrutura, licenciado da Assembleia).
- **Feedback narrativo:** *"Você assumiu a Secretaria no olho do furacão. A imprensa cobra resultados rápidos; prefeitos do interior já fazem fila na sua porta."* (`Cacife 44 -> 53`).

### Turno 5 (2034 a 2035) | Secretário Estadual (lic. Dep. Estadual) | Clima do Mundo: *Ciclo de Obras*
- **Evolução automática:** você entrega a obra de drenagem que prometeu na enchente de 2030 (eco direto do Turno 3!). O cartão mostra `Secretário Estadual de Infraestrutura (lic. Dep. estadual)` e a timeline registra em 1 linha limpa cada ano.
- **Prazo de Desincompatibilização (claro e honesto):** *"Para disputar Deputado Federal, Senador ou Governador em 2034, a lei exige deixar a Secretaria até abril (você retorna automaticamente à cadeira de Deputado Estadual sem perder mandato). Se ficar na Secretaria, cumpre a gestão até 2035 sem concorrer."*
- **Escolha do jogador:** Deixa a Secretaria em abril, reassume a Assembleia e entra na convenção.
- **Acontecimento pré-convenção (Eco do Elenco + Partido):** *Osvaldo* (com quem você se desentendeu em 2026) agora preside o diretório estadual de um **partido grande** e oferece legenda forte + fundo eleitoral gordo para você sair candidato a **Deputado Federal** puxando a chapa deles: em troca de apoiar o candidato dele a Governador.
  - **Opção 1:** Migrar na janela partidária para o partido grande de Osvaldo *(quase garante vaga em Brasília, mas você entra sob o comando dele)*.
  - **Opção 2:** Ficar no seu partido médio e liderar a chapa própria *(mais difícil na urna, mas você vira o dono do partido no estado)*.
- **Resultado:** em apenas 5 turnos, o jogador viveu ascensão coerente, crise climática, operação anticorrupção, retorno de personagens com memória real, licença verdadeira de secretaria e um dilema político digno de carreira real: sem limpar nenhuma praça e sem repetir nenhum evento.

---

*Fim da auditoria. Nenhuma alteração de código foi executada. Aguardando validação deste diagnóstico e da priorização P0/P1/P2 para iniciar a implementação do DEMOGRACINHA 2.0.*
