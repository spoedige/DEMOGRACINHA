# Auditoria de Design 1: DEMOGRACINHA (commit `abf7cd1`)

Auditoria visual, de acessibilidade e de direção de arte do DEMOGRACINHA a partir da `main` (`abf7cd1`). Foram capturadas **57 telas** em Chrome headless nas larguras `360x640`, `390x844` e `1280x800` (salvas em `docs/design/capturas/`), usando nomes longos (`Epaminondas Barbalho Pinto`, `Hermenegildo Vasconcelos Neto`, `São José do Rio Preto`, `SOLIDARIEDADE`) e números grandes (`18,0M`, `14.892.340`).

---

## Parte 1: Bugs de design

### D1 | atrapalha | Título `DEMOGRACINHA` cortado na borda direita da capa
* **Tela:** Capa
* **Largura:** `360x640`
* **Captura:** `docs/design/capturas/360x640-01-capa.png`
* **Regra CSS:** `.capa h1 { font-size: 39px; font-weight: 850; letter-spacing: -.035em; }` (`public/index.html`, linha 109)
* **Problema:** Com `padding: 0 20px` (320 px úteis), `DEMOGRACINHA` em `39px` ultrapassa a largura e corta a letra final `"A"` na margem direita; logo abaixo, o botão `"Desafio do dia"` encosta o texto na borda interna direita.
* **Correção:** Usar `font-size: clamp(28px, 9.2vw, 39px)` em `.capa h1` e `font-size: 14px` nos dois botões secundários de `.capa .lin .bt`.

### D2 | atrapalha | Sobreposição de partido longo sob a pílula de Cacife na linha do tempo
* **Tela:** Todas as telas de jogo (carta, resultado, debate, apuração, CPI, esquema, cerco)
* **Largura:** `360x640` e `390x844`
* **Captura:** `docs/design/capturas/360x640-04-carta-comum.png`
* **Regra CSS:** `.ln .cg small { display: flex; ... white-space: nowrap; }` (`public/index.html`, linha 51)
* **Problema:** Sem `overflow: hidden` no `small` da linha do tempo, siglas longas como `2035 SOLIDARIEDADE` invadem a coluna seguinte e passam por baixo do badge de Cacife (`79`, `77`) e dos ícones de evento.
* **Correção:** Adicionar `overflow: hidden; text-overflow: ellipsis;` em `.ln .cg small` e permitir que a sigla encolha com `min-width: 0`.

### D3 | atrapalha | Contraste abaixo de 4,5:1 (e até abaixo de 3:1) na metade inferior do card de Cacife
* **Tela:** Todas as telas de jogo
* **Largura:** `360x640`, `390x844` e `1280x800`
* **Captura:** `docs/design/capturas/360x640-04-carta-comum.png`
* **Regra CSS:** `.cac { background: linear-gradient(160deg, var(--nv), color-mix(in srgb, var(--nv) 45%, #000)); color: #0A0D12; }` (`public/index.html`, linha 27)
* **Problema:** O texto escuro `#0A0D12` sobre a base escurecida do degradê mede **1,83:1** (`n0`), **2,08:1** (`ne`), **2,32:1** (`nm`), **2,41:1** (`np`) e **2,97:1** (`nf`), falhando no mínimo de 4,5:1 (e até no de 3,0:1 para texto grande).
* **Correção:** Remover o escurecimento de 45% para preto em `.cac` (usar cor sólida `--nv` ou degradê suave com no mínimo 85% de `--nv`).

### D4 | atrapalha | Botão `"Toque para seguir"` com altura de 26 px (abaixo do mínimo de 44 px)
* **Tela:** Resultado
* **Largura:** `360x640`, `390x844` e `1280x800`
* **Captura:** `docs/design/capturas/360x640-05-resultado.png`
* **Regra CSS:** `.seg { height: 26px; ... }` (`public/index.html`, linha 90)
* **Problema:** O botão de avanço da tela de resultado mede `316x26 px` em 360 px, violando o alvo mínimo de toque de `44 px` (e foi excluído à mão no teste `tela.test.js`, linha 14: `!b.classList.contains("seg")`).
* **Correção:** Aumentar `.seg` para `min-height: 44px` (ou tornar toda a área `.man` clicável como um único botão acessível).

### D5 | atrapalha | Palavra quebrada no meio em opções de três colunas
* **Tela:** Carta comum (3 opções)
* **Largura:** `360x640`
* **Captura:** `docs/design/capturas/360x640-04-carta-comum.png`
* **Regra CSS:** `.op .ro { overflow-wrap: anywhere; hyphens: auto; }` (`public/index.html`, linha 70)
* **Problema:** Em três colunas a 360 px, `"Maior pagamento"` quebra como `"Maior / pagament / o"`, dificultando a leitura rápida.
* **Correção:** Trocar `overflow-wrap: anywhere` por `overflow-wrap: break-word` e reduzir o `padding` lateral de `.tres .op` de `8px` para `6px`.

### D6 | atrapalha | Carimbo `"ELEITO"` sobrepõe o nome do 3º e 4º candidatos na apuração
* **Tela:** Apuração (4 candidatos)
* **Largura:** `360x640` e `390x844`
* **Captura:** `docs/design/capturas/360x640-08-apuracao.png`
* **Regra CSS:** `.carimbo { position: absolute; left: 50%; top: 74%; margin-left: 26px; ... }` (`public/index.html`, linha 100)
* **Problema:** O carimbo `"ELEITO"` pousa diretamente sobre a 3ª e 4ª barras da apuração, tapando quase inteiro o nome de `"Marlúcia Albuquerque Reis"`.
* **Correção:** Ancorar `.carimbo` no canto superior direito da faixa de título da apuração (`top: 6px; right: 10px; left: auto;`) ou sobre o espaço entre as barras e o botão `"Tomar posse"`.

### D7 | atrapalha | Idade cortada e UF escondida no cabeçalho com sigla partidária longa
* **Tela:** Todas as telas de jogo
* **Largura:** `360x640`
* **Captura:** `docs/design/capturas/360x640-04-carta-comum.png`
* **Regra CSS:** `.chips { white-space: nowrap; overflow: hidden; }` e `.chip { flex: none; }` (`public/index.html`, linhas 33 e 34)
* **Problema:** Com `"SOLIDARIEDADE"`, o chip `"49 anos"` é cortado como `"49 an"` e a sigla do estado (`SP`) desaparece totalmente fora da área visível.
* **Correção:** Permitir que o chip do partido encolha (`min-width: 0; max-width: 112px;`) ou abreviar a idade para `"49a"` em telas de até 380 px.

### D8 | atrapalha | Gaveta de menu (`role="dialog"`) sem prisão de foco, sem foco inicial e sem fechar no `Escape`
* **Tela:** Menu com 4 abas e gaveta de Redes Sociais
* **Largura:** `360x640`, `390x844` e `1280x800`
* **Captura:** `docs/design/capturas/360x640-15-menu-fama.png`
* **Função:** `abrirGaveta`, `abrirRedes` e `pintarGaveta` (`public/index.html`, linhas 2923 a 2965)
* **Problema:** Ao abrir o diálogo modal, o foco de teclado continua no botão atrás do véu escuro, permitindo tabular por elementos cobertos, e não há tecla `Escape` para fechar nem `role="tablist"` / `aria-selected` nas abas `.abas`.
* **Correção:** Mover o foco para o botão fechar ao abrir `.gav`, prender o `Tab` dentro do diálogo, fechar ao pressionar `Escape` e marcar `.abas` com `role="tablist"` e `aria-selected`.

### D9 | atrapalha | Animações de mini-jogos ignoram `prefers-reduced-motion` ou atrasam o avanço
* **Tela:** Corrida de jegue, Triturador e Jingle
* **Largura:** Todas
* **Captura:** Auditado no código (`public/index.html`, linhas 2806 a 2815 e 2916 a 2920)
* **Função:** `pintarBarra` e `correr` (`public/index.html`, linhas 2804 e 2916)
* **Problema:** Em `pintarBarra`, mesmo com `calmo` (movimento reduzido), o cursor continua animando em `requestAnimationFrame` (apenas 1,8x mais devagar); em `correr`, `transition` e `setTimeout` de `2,4 s + 0,5 s` rodam sem checar `calmo` se chamado fora do desvio de `escolher`.
* **Correção:** Em `calmo`, destacar o botão `"Mandar o assessor"` em `pintarBarra` sem cursor contínuo e concluir `correr` imediatamente.

### D10 | detalhe | Texto abaixo de 12 px espalhado por quase toda a interface
* **Tela:** Cadastro, Urna de partido, Cabeçalho, Medidores, Linha do tempo e Escada
* **Largura:** `360x640`, `390x844` e `1280x800`
* **Captura:** `docs/design/capturas/360x640-03-urna-partido.png` e `360x640-02-cadastro.png`
* **Regras CSS:** `.grade small.lg` (`9.5px`, linha 119), `.cust b` (`9px`, linha 88), `.tres .set` (`9px`, linha 185), `.esc span` (`10px`, linha 140), `.org button` (`10.5px`, linha 162), `.cac small` (`11px`, linha 28), `.md` (`11px`, linha 37), `.lh` (`11px`, linha 47), `.ln .cg small` (`11px`, linha 51)
* **Problema:** 51 das 57 capturas apresentaram texto legível abaixo de `12px`, chegando a `9.5px` em `"REPUBLICANOS"` na urna de partidos.
* **Correção:** Fixar piso mínimo de `12px` para todo texto informativo (usar 3 colunas em `.grade` em 360 px para siglas longas caberem em `12px`).

### D11 | detalhe | Títulos de seção do cadastro somem visualmente em `max-height: 699px`
* **Tela:** Cadastro
* **Largura:** `360x640`
* **Captura:** `docs/design/capturas/360x640-02-cadastro.png`
* **Regra CSS:** `@media (max-height: 699px) { .hq { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } }` (`public/index.html`, linha 162)
* **Problema:** Em telas de 640 px de altura, a tela de cadastro perde todos os cabeçalhos visuais (`"Quem vai para a urna?"` e `"O que você fazia antes"`), abrindo direto em um campo de texto solto com 18 botões abaixo.
* **Correção:** Manter um título compacto de `15px` em uma linha única no topo em vez de esconder `.hq` por completo.

### D12 | detalhe | Mesmos ícones com significados conflitantes em telas vizinhas
* **Tela:** Jogo principal, Pílulas de opção, Cadastro e Rodapé
* **Largura:** Todas
* **Captura:** `docs/design/capturas/360x640-04-carta-comum.png` e `360x640-02-cadastro.png`
* **Função:** Mapa `IC` (`public/index.html`, linha 2468)
* **Problema:** O ícone `documento` representa simultaneamente `"Partido"` (rodapé e pílulas), `"Trabalhador CLT"` (cadastro), `"Assessor"` (cargo) e `"Aprovar projetos"` (destino); o ícone `lupa` representa `"Rastro/Corrupção"` (pílulas), `"Ibama"` (cargo) e `"CPI"` / `"Busca"`.
* **Correção:** Separar ícones de atributo (`part` como bandeira ou estrela de partido, `risco` como impressão digital ou olho) dos ícones temáticos de cargo.

### D13 | detalhe | Subtítulo do cartão de rede social corta a contagem de seguidores
* **Tela:** Celular da rede social (`posta`)
* **Largura:** `360x640`
* **Captura:** `docs/design/capturas/360x640-09-celular-redes.png`
* **Regra CSS:** `.fon small { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }` (`public/index.html`, linha 148)
* **Problema:** Com jornal de cidade longa (`"Tribuna de São José do Rio Preto · 18,0 mi seguem você"`), o texto trunca em `"Tribuna de São José do Rio Preto · 18,0 ..."`, escondendo o número e a palavra `"seguem você"`.
* **Correção:** Inverter a ordem para `"18,0 mi seguidores · Tribuna de..."`, garantindo que o número nunca seja truncado.

### D14 | detalhe | Em desktop (`1280x800`), sobram 860 px de preto vazio e um buraco vertical na linha do tempo
* **Tela:** Todas as telas de jogo
* **Largura:** `1280x800`
* **Captura:** `docs/design/capturas/1280x800-04-carta-comum.png`
* **Regra CSS:** `@media (min-width: 520px) { #app { width: 420px; height: min(100dvh, 860px); ... } }` (`public/index.html`, linha 136)
* **Problema:** No desktop, a coluna de 420 px fica isolada em um vazio preto de 860 px e, no início da carreira (2 a 4 mandatos), `.tl` cria um bloco vazio escuro com números apagados (`51`, `53`) entre a linha do tempo e o painel.
* **Correção:** Em `min-width: 960px`, exibir o histórico/ficha lateralmente ao lado do painel ou limitar a altura de `#app` a `740px` para eliminar o vão vazio em `.tl`.

### D15 | detalhe | Na apuração, nomes longos apagam a sigla do partido
* **Tela:** Apuração
* **Largura:** `360x640`
* **Captura:** `docs/design/capturas/360x640-08-apuracao.png`
* **Regra CSS:** `.cd span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }` (`public/index.html`, linha 95)
* **Problema:** Como nome e `<small>` do partido ficam dentro do mesmo `<span>`, nomes longos cortam a sigla do partido (`"Epaminondas Barbalho Pinto s..."`, `"Hermenegildo Vasconcelos Ne..."`).
* **Correção:** Separar nome e partido em dois filhos flexíveis, mantendo o partido (`flex: none`) sempre visível ao lado da porcentagem.

### D16 | detalhe | No cartão final em canvas, a linha de cidade + partido encolhe demais ao lado da fama
* **Tela:** Tela final (Legado)
* **Largura:** `360x640`
* **Captura:** `docs/design/capturas/360x640-19-tela-final.png`
* **Função:** `cartao` (`public/index.html`, linha 3000)
* **Problema:** `txt(sig(s.partido) + ", " + s.cid.nome + " (" + s.uf + ")", 304, 287, "600", 28, "#D3DAE5", 420)` reduz a fonte para caber em 420 px (no canvas de 1080 px), resultando em texto minúsculo (~8 px visuais em 360 px) quando o partido e a cidade são longos.
* **Correção:** Quebrar a fama para a linha de baixo quando `partido + cidade` passar de 24 caracteres.

---

## Parte 2: Cara de IA

Avaliação das seis suspeitas iniciais e de dois sinais extras observados nas capturas:

1. **Fundo azul quase preto (`#0A0D12`) com destaque amarelo (`#FFC93C`)** | **Concordo totalmente.**
   * *Capturas:* `360x640-01-capa.png`, `360x640-04-carta-comum.png`, `360x640-14-cerco.png`.
   * *Motivo:* É a combinação mais usada por geradores de interface web em 2024 a 2026 ("dark SaaS dashboard" em `#0A0D12` / `#141922` / `#1C2330` com botão amarelo-âmbar). Não remete à política brasileira, que na memória visual do país é diurna, impressa em papel, carimbada ou transmitida em TV aberta.
2. **Tudo dentro de caixa arredondada, com o mesmo raio e a mesma borda** | **Concordo totalmente.**
   * *Capturas:* `360x640-02-cadastro.png`, `360x640-04-carta-comum.png`, `360x640-14-cerco.png`.
   * *Motivo:* Cabeçalho (`16px`), medidores (`10px`), linhas (`10px`), painel (`20px`), opções (`16px`), pílulas (`10px`) e botões de rodapé (`13px`) usam todos `box-shadow: inset 0 0 0 1px var(--ln)`. Sem contraste de forma (cantos retos de jornal/ofício vs. etiqueta/selo), a tela inteira vira um mosaico de cards genéricos.
3. **Brilho em volta do painel e degradê no fundo** | **Concordo parcialmente.**
   * *Capturas:* `360x640-19-tela-final.png`, `360x640-04-carta-comum.png`, `public/index.html` linhas 27, 130, 142 e 2989.
   * *Motivo:* O brilho em `.pn.tes` (`box-shadow: 0 0 34px #FFC93C66` + `::after` de reflexo animado) e o `createRadialGradient` no cartão final em canvas têm cara clássica de template gerado por IA. Já o degradê sutil de silhueta de Brasília no topo de `.pn` (`.cena`) ajuda a dar lugar, mas perde impacto porque se mistura ao fundo azul-escuro.
4. **Ícones de linha genéricos e marca d'água de ícone nos cartões** | **Concordo totalmente.**
   * *Capturas:* `360x640-04-carta-comum.png`, `360x640-02-cadastro.png`.
   * *Motivo:* Os SVGs em `IC` seguem o padrão Lucide/Feather (`stroke-width: 1.9`, traço fino uniforme), idênticos a painéis administrativos de IA. A marca d'água `.op > .fundo` (`font-size: 92px; opacity: .07`) repetida atrás das três opções com o mesmo ícone cria ruído visual sem comunicar nada diferente entre as escolhas.
5. **Todas as telas com a mesma composição: rótulo, título, texto, opções** | **Concordo totalmente.**
   * *Capturas:* comparar `360x640-04-carta-comum.png`, `360x640-07-debate-dados.png`, `360x640-10-cpi.png`, `360x640-12-esquema.png` e `360x640-14-cerco.png`.
   * *Motivo:* Embora o jogo tenha sistemas riquíssimos (CPI, Gato e Rato, Debate, Projeto do Mandato), o painel `.pn` força todos eles no mesmo molde rígido de 4 andares (`.fx` -> `h2` -> `.tx` -> `.ops`). A única tela que quebra esse molde é a **Urna de Partido (`03-urna-partido.png`)** e o **recorte de jornal no Resultado (`05-resultado.png`)**, justamente os dois momentos com mais personalidade do jogo.
6. **Fonte de sistema sem personalidade e excesso de negrito** | **Concordo totalmente.**
   * *Capturas:* `360x640-04-carta-comum.png`, `360x640-07-debate-dados.png`, `360x640-14-cerco.png`.
   * *Motivo:* Quase todos os blocos usam `font-weight: 650` a `850` em sans-serif neutra (`Inter` / `system-ui`). Quando tudo está em negrito, nada tem hierarquia. A única fonte com voz própria no jogo inteiro é a `Georgia` dentro do jornal `.jor`.
7. **Sinal extra 1: Pílulas de atributos com setas coloridas (`▲▲` / `▼▼`) idênticas a UI de prompt de dashboard** | *Captura:* `360x640-04-carta-comum.png` e `360x640-05-resultado.png`. Reduzir o dilema político a caixinhas com ícones miúdos e triângulos verdes/vermelhos faz a carta parecer um formulário de métricas.
8. **Sinal extra 2: Contraste de estilos não resolvido entre objetos físicos e fundo dark SaaS** | *Capturas:* `360x640-03-urna-partido.png` (urna bege clara colada sob grade escura) e `360x640-09-celular-redes.png` (card branco `#F3F5F8` jogado dentro de painel `#141922`). A mistura de peças claras soltas sobre dark mode reforça a sensação de componentes colados sem direção única.

---

## Parte 3: Três direções visuais

Todas as três direções respeitam os limites do projeto: HTML único sem framework/CDN/imagem externa, fontes nativas do sistema (0 KB extras), desenho em SVG/CSS, encaixe sem rolagem no painel a `360x640` e paleta neutra sem associação partidária.

### Direção A: Edição Extra (Jornal Impresso Popular)
* **Maquete HTML (360x640):** [docs/design/maquete-jornal.html](design/maquete-jornal.html)
* **Ideia:** O jogo inteiro assume a materialidade de um tabloide popular brasileiro, com papel jornal quente, tinta preta, fios tipográficos de 1 px e 2 px e carimbos de edição. Tira da interface atual o fundo azul-escuro SaaS, os cantos arredondados de 16 a 20 px, os degradês de brilho e a marca d'água de ícone nos cartões.
* **Paleta e contraste medido:**
  * Papel jornal `#F4EFE4` (fundo) + tinta `#151310`: **16,0:1**
  * Papel secundário `#EAE2D0` + tinta secundária `#4A4338`: **7,4:1**
  * Tinta de manchete/alerta `#B81D24` sobre `#F4EFE4`: **5,4:1**
  * Verde de aprovação/alta `#166534` sobre `#F4EFE4`: **6,3:1**
  * Ocre de arquivo/memória `#8A5A00` sobre `#F4EFE4`: **5,1:1**
* **Letra, forma, ícone e textura:** Títulos e cargos em `Georgia, "Times New Roman", serif` (tradição de primeira página); corpo em sans-serif de sistema; números, datas e metadados em `ui-monospace` (tabelas de cotação e edição). Cantos retos (`0` a `2px`), divisórias com `border-bottom: 3px double` e linhas pontilhadas. Ícones preenchidos simples ou substituídos por rótulos curtos e selos de carimbo; textura sutil de retícula de impressão em `radial-gradient` de 4 px (CSS puro).
* **Como a tela muda conforme a situação:**
  * **Cidade:** cabeçalho `"CADERNO CIDADE"`, fio simples e tom de jornal local.
  * **Brasília:** cabeçalho `"EDIÇÃO NACIONAL · PODER"`, fio duplo mais grosso e coluna de destaque.
  * **Campanha:** faixa `"ESPECIAL ELEIÇÕES"` no topo, placar de blocos em quadrados de chapa e tabela de pesquisa.
  * **Polícia (esquema/busca/cerco):** caderno `"PLANTÃO POLICIAL"` com fio superior vermelho-escuro `#B81D24` e papel levemente acinzentado `#E7E2D8`.
  * **Derrota:** recorte em tom mais frio (`#E2DDD2`) com chamada de nota de rodapé.
  * **Golpe:** edição censurada com tarjas pretas sólidas (`#151310`) cobrindo partes do cabeçalho e selo `"EDIÇÃO EXTRAORDINÁRIA"`.
* **Custo e riscos:** **Baixo a médio.** Quase tudo é troca de tokens CSS, bordas e tipografia nativa; o único ponto que exige cuidado é ajustar as cores dos partidos claros (como amarelo/branco) sobre o papel claro, colocando uma borda fina `#151310` nas etiquetas de partido, e refazer o fundo do `cartao()` em canvas para papel jornal.

---

### Direção B: Diário Oficial (Repartição, Carimbo e Papel Timbrado)
* **Maquete HTML (360x640):** [docs/design/maquete-reparticao.html](design/maquete-reparticao.html)
* **Ideia:** Cada partida é uma pasta manilha de processo administrativo brasileiro, com folhas de papel timbrado creme, protocolo numerado, tinta azul-caneta e carimbos de borracha (`DEFERIDO`, `INDEFERIDO`, `URGENTE`). Tira o visual de aplicativo noturno, os chips arredondados, os medidores em barra neon e a repetição de caixas idênticas.
* **Paleta e contraste medido:**
  * Pasta manilha `#E4D8BC` + tinta `#1E2124`: **12,4:1**
  * Papel timbrado `#FAF6EC` + tinta `#1E2124`: **15,1:1**
  * Azul-caneta `#1A3B7C` sobre `#FAF6EC`: **9,8:1**
  * Carimbo deferido `#1F5E3B` sobre `#FAF6EC`: **7,1:1**
  * Carimbo indeferido `#9E2A2B` sobre `#FAF6EC`: **6,4:1**
* **Letra, forma, ícone e textura:** Protocolos, números e botões em `ui-monospace` (máquina de escrever e formulário de repartição); títulos dos casos em `Georgia` (despacho solene). Abas de pasta recortadas no topo, bordas de 1,5 px e linhas tracejadas de formulário. Ícones substituídos por carimbos retangulares rotacionados em `-3deg`.
* **Como a tela muda conforme a situação:**
  * **Cidade:** etiqueta `"PROTOCOLO MUNICIPAL"` em pasta manilha comum.
  * **Brasília:** timbre `"DOSSIÊ FEDERAL"` com borda dupla e carimbo azul-marinho.
  * **Campanha:** folha de `"ATA DE DEBATE / REGISTRO DE CHAPA"` com tarja de processo eleitoral.
  * **Polícia:** pasta de `"INQUÉRITO SIGILOSO"` com carimbo vermelho `"CONFIDENCIAL"` e papel pardo mais escuro.
  * **Derrota:** carimbo grande `"ARQUIVADO"` em tinta cinza-escuro.
  * **Golpe:** folha de `"ATO INSTITUCIONAL"` em papel pardo escuro com borda grossa preta.
* **Custo e riscos:** **Médio.** Exige adaptar cabeçalhos de mini-jogos (como o celular de redes e o debate de TV) para caberem dentro da metáfora de "anexo de processo", o que pode soar frio demais em momentos populares como a maratona do pastel ou o jingle.

---

### Direção C: Urna e Estúdio de Apuração
* **Maquete HTML (360x640):** [docs/design/maquete-urna-tv.html](design/maquete-urna-tv.html)
* **Ideia:** Une o chumbo reto dos estúdios de apuração de TV brasileira no topo (onde ficam a carreira e os números) com a carcaça física da urna eletrônica (`#D8D4C8`) e o visor LCD claro (`#E8EFE6`) no painel de decisão embaixo. Tira o azul-escuro genérico, os cantos super-arredondados (`20px`), os degradês de brilho e transforma os botões de escolha em teclas físicas com relevo (`box-shadow: 0 3px 0`).
* **Paleta e contraste medido:**
  * Chumbo `#14181C` + branco `#F5F6F7`: **16,5:1**
  * Visor LCD `#E8EFE6` + tinta `#14181C`: **15,5:1**
  * Carcaça `#D8D4C8` + tinta `#14181C`: **11,9:1**
  * Verde-confirma `#1B7A43` + branco `#FFFFFF`: **5,3:1**
  * Laranja-corrige `#B44B00` + branco `#FFFFFF`: **5,1:1**
* **Letra, forma, ícone e textura:** Sans-serif reta em caixa alta nas tarjas de TV + `ui-monospace` no visor LCD e placares. Cantos retos (`0` a `4px`), teclas escuras com filete colorido superior (verde, branco, laranja) que remetem ao teclado físico da urna.
* **Como a tela muda conforme a situação:**
  * **Cidade:** tarja superior em cinza-ardósia com rótulo `"LOCAL"`.
  * **Brasília:** tarja superior em chumbo profundo com filete dourado-fino e rótulo `"BRASÍLIA"`.
  * **Campanha:** tarja vermelha `"AO VIVO"` no visor LCD e contagem regressiva de bloco.
  * **Polícia:** visor LCD troca para fundo âmbar-pálido `"PLANTÃO"` com faixa diagonal de alerta.
  * **Derrota:** visor LCD apaga para cinza-frio `"FIM DA APURAÇÃO"`.
  * **Golpe:** visor LCD exibe tela de interferência (`"SINAL INTERROMPIDO"`) em chumbo e vermelho.
* **Custo e riscos:** **Médio a alto.** O contraste forte entre topo escuro e urna clara funciona muito bem no jogo principal, mas exige redesenhar todas as telas secundárias (cadastro, gaveta de 4 abas, estante e tela final) para manter coerência entre "estúdio" e "urna".

---

### Recomendação: Direção A (Edição Extra: Jornal Impresso Popular)
A **Direção A** é a mais forte para o DEMOGRACINHA por quatro motivos concretos ligados ao jogo:
1. **Continuidade com o que já funciona melhor no jogo:** hoje, o recorte de jornal `.jor` na tela de resultado é o elemento com mais carisma e humor do jogo inteiro. Estender a linguagem de jornal impresso para todas as telas elimina a quebra entre "app escuro genérico" e "manchete de jornal".
2. **Abraça todos os tons do catálogo:** jornal popular brasileiro comporta tanto a notícia séria de Brasília (caderno Poder) quanto a crônica absurda da feira (pastel, jegue, teleprompter) e o plantão policial (Gato e Rato, CPI, Operação às Seis) sem parecer forçado.
3. **Legibilidade real no celular:** fundo papel claro `#F4EFE4` com tinta `#151310` entrega contraste de **16:1** e funciona bem no ônibus ou no intervalo do café sob luz forte, ao contrário de painéis cinza-escuro de baixo relevo.
4. **Melhor relação impacto/esforço:** não exige fonte externa (usa `Georgia` + `system-ui` + `ui-monospace`), não altera a estrutura fixa do motor nem a altura do painel `.pn`, e resolve de uma vez quase todos os sinais de "cara de IA".

---

## Parte 4: Dez ganhos rápidos (só CSS ou texto, ordenados por impacto / esforço)

1. **Corrigir o corte de `DEMOGRACINHA` na capa em 360 px:** trocar `font-size: 39px` por `clamp(28px, 9.2vw, 39px)` em `.capa h1`. (Esforço mínimo, elimina bug visível na primeira tela.)
2. **Corrigir a invasão de sigla longa na linha do tempo:** adicionar `overflow: hidden; text-overflow: ellipsis;` em `.ln .cg small` e `max-width: 112px` no chip de partido de `.quem`. (Elimina sobreposição em todas as partidas com `SOLIDARIEDADE` / `REPUBLICANOS`.)
3. **Remover a marca d'água `.op > .fundo` das opções:** `display: none` em `.op > .fundo`. (Remove instantaneamente o principal tique visual de template gerado por IA e limpa a leitura das escolhas.)
4. **Consertar o contraste do card de Cacife (`.cac`):** trocar o degradê com `#000` a 45% por fundo sólido `var(--nv)` com texto `#0A0D12` (sobe o contraste de ~2:1 para >5,6:1 em todos os níveis).
5. **Trocar os raios exagerados (`20px`/`16px`) por geometria editorial (`4px`/`6px`) e tirar o brilho neon de `.pn.tes`:** reduz o visual "dark SaaS" em menos de 10 linhas de CSS.
6. **Usar `Georgia, serif` nos títulos das cartas (`.pn h2`) e da capa (`.capa h1`):** cria hierarquia imediata entre manchete editorial e controles de interface, sem importar fonte.
7. **Aumentar o alvo de toque de `.seg` (`"Toque para seguir"`) de `26px` para `44px`:** corrige a principal falha de toque do fluxo principal.
8. **Trocar `overflow-wrap: anywhere` por `overflow-wrap: break-word` em `.op .ro`:** elimina palavras partidas como `"pagament / o"` em 360 px.
9. **Reposicionar `.carimbo` na apuração para o topo direito (`top: 6px; right: 10px`):** para de tampar o 3º e 4º candidatos.
10. **Colocar os seguidores antes do nome do jornal em `.fon small` (`"18,0M · Tribuna de..."`):** evita truncar o número de seguidores em cidades de nome longo.

---

## O que foi lido, capturado e o que não foi possível verificar

* **Lido:** `CLAUDE.md`, `.claude/skills/animacao-jogo/SKILL.md`, `public/index.html` (bloco `<style>` completo e seção `<script id="ui">`), e `tests/carreira/tela.test.js`.
* **Capturado e medido:** 57 capturas em Chrome headless (`360x640`, `390x844`, `1280x800`) das 19 telas pedidas, salvas em `docs/design/capturas/`, com medição automática de toque, tamanho de fonte, corte, overflow e cálculo exato de contraste WCAG 2.1.
* **Criado:** 3 maquetes HTML autocontidas a `360x640` (4 telas cada) em `docs/design/maquete-jornal.html`, `docs/design/maquete-reparticao.html` e `docs/design/maquete-urna-tv.html`.
* **Não foi possível verificar:**
  * Execução de `tests/carreira/tela.test.js` via Playwright (o pacote `playwright` não está instalado nesta VM; as capturas e medições foram feitas diretamente com `/usr/bin/google-chrome` via CDP).
  * Renderização de áudio sintetizado (`SOM`) e teste real com leitor de tela nativo (TalkBack/VoiceOver) em aparelho físico (a auditoria de acessibilidade de foco e ARIA foi feita por inspeção do DOM e do código JS).
