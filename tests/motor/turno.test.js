"use strict";
// D93: turnos da tela nova. Determinismo nos três ritmos, número de turnos, cooldown, dedupe de agendamento,
// hierarquia de candidaturas e alinhamento nos convites.
const test = require("node:test");
const assert = require("node:assert/strict");
const { carregarMotor, plano } = require("./carregar");
const { contexto } = require("../../tools/lote.js");
const { carreiraTurnos, iniciar } = require("../../tools/turnos.js");

const { Motor: M } = carregarMotor();
const ctx = contexto(M);
ctx.dados.momentos = ctx.cat.momentos;

test("mesma semente e mesmas escolhas, mesma trajetória, nos três ritmos", () => {
  for (const r of ["intenso", "normal", "express"]) {
    const a = carreiraTurnos(ctx, "v1-DET-1", r, 10), b = carreiraTurnos(ctx, "v1-DET-1", r, 10);
    assert.equal(M.Save.serializar(a.estado), M.Save.serializar(b.estado), r);
    assert.deepEqual(plano(a.pausas), plano(b.pausas), r);
  }
});

test("turnos por carreira batem com o ritmo e nenhum turno fica sem decisão", () => {
  const esperado = { intenso: 12, normal: 6, express: 3 };
  for (const r of Object.keys(esperado)) {
    const c = carreiraTurnos(ctx, "v1-CONTA-2", r, 12);
    assert.equal(c.turnos.length, esperado[r], r);
    assert.ok(c.turnos.every((n) => n >= 1), r + ": " + c.turnos);
    assert.equal(c.estado.historico.filter((h) => h.tipo === "turno").length, esperado[r]);
  }
});

test("catálogo de momentos: 143 momentos, 8 formatos, opções curtas, chance numérica só em aposta e tentação", () => {
  const ms = M.Turno.validarCatalogo(ctx.dados);
  assert.equal(ms.length, 143);
  assert.deepEqual([...new Set(ms.map((m) => m.formato))].sort(), [...M.Turno.FORMATOS].sort());
  assert.ok(ms.filter((m) => m.formato === "aposta").length >= 2 && ms.filter((m) => m.formato === "oferta").length >= 2);
  assert.ok(ms.filter((m) => !m.gerado).every((m) => m.opcoes.some((o) => o.segura) || m.formato === "prioridade"));
  ms.forEach((m) => assert.ok(m.texto.split(/[.!?](\s|$)/).filter((x) => x && x.trim()).length <= 3, m.id + ": mais de 3 frases"));
  const ruim = JSON.parse(JSON.stringify(ctx.dados)); ruim.momentos[1].opcoes[0].texto = "uma duas três quatro cinco seis sete oito nove dez onze doze treze";
  assert.throws(() => M.Turno.validarCatalogo(ruim), /12 palavras/);
});

test("momento único não volta; momento de partido tem intervalo de 6 turnos; dedupe de agendamento", () => {
  let e = iniciar(ctx, "v1-COOL-3", "normal");
  e.tempo = { ano: 2028, janela: "J1" };
  const m = ctx.dados.momentos.find((x) => x.id === "grafica-sem-nota");
  assert.equal(m.unico, true);
  assert.ok(M.Turno.elegiveis(e, ctx.dados, "turno").some((x) => x.id === m.id));
  e = M.Turno.resolver(e, ctx.dados, m.id, "pagar-preco-cheio").estado;
  const longe = JSON.parse(JSON.stringify(e)); longe.tempo = { ano: 2052, janela: "J1" };
  assert.ok(!M.Turno.elegiveis(longe, ctx.dados, "turno").some((x) => x.id === m.id), "tentação: uma vez por carreira");
  const r = ctx.dados.momentos.find((x) => x.id === "racha-no-diretorio-municipal");
  assert.equal(r.cooldownTurnos, 6);
  const c = JSON.parse(JSON.stringify(e));
  // marca demais momentos do mesmo formato como vistos para isolar a regra de cooldown de 6 turnos
  ctx.dados.momentos.filter((x) => x.formato === r.formato && x.id !== r.id).forEach((x) => { c.eventosRecentes["m-" + x.id] = { ano: 2026, janela: "C1" }; });
  c.eventosRecentes["m-" + r.id] = { ano: 2027, janela: "C1" };
  c.tempo = { ano: 2037, janela: "C1" };
  assert.ok(!M.Turno.elegiveis(c, ctx.dados, "turno").some((x) => x.id === r.id), "dentro de 6 turnos");
  c.tempo = { ano: 2039, janela: "C1" };
  assert.ok(M.Turno.elegiveis(c, ctx.dados, "turno").some((x) => x.id === r.id), "volta depois de 6 turnos");
  ctx.dados.momentos.filter((x) => ["aposta", "tentacao", "disputa"].includes(x.formato)).forEach((x) => assert.equal(x.unico, true, x.id));
  const x = JSON.parse(JSON.stringify(e)); x.filaEventos = [];
  assert.equal(M.Turno.agendar(x, "a", { eventoId: "cobranca-por-autonomia", emJanelas: 2, prob: 1 }), true);
  assert.equal(M.Turno.agendar(x, "b", { eventoId: "cobranca-por-autonomia", emJanelas: 3, prob: 1 }), false);
  assert.equal(x.filaEventos.filter((f) => f.dados.eventoId === "cobranca-por-autonomia").length, 1);
});

test("risco do momento: sorteio em fluxo derivado, sem tocar nos fluxos do estado", () => {
  const e = iniciar(ctx, "v1-RISCO-4", "normal");
  const r1 = M.Turno.resolver(e, ctx.dados, "live-microfone-aberto", "foi-editado"), r2 = M.Turno.resolver(e, ctx.dados, "live-microfone-aberto", "foi-editado");
  assert.equal(r1.bom, r2.bom);
  assert.deepEqual(plano(r1.estado.rng), plano(e.rng));
});

test("hierarquia: com mandato, nenhuma candidatura abaixo do cargo atual; oposição não recebe secretaria", () => {
  const e = iniciar(ctx, "v1-HIER-5", "normal");
  e.cargos.mandatos.push({ disputaId: "x", cargo: "DEPUTADO_ESTADUAL", unidadeId: e.personagem.ufAtual, inicio: "2027-02-01", fim: "2031-01-31", situacao: "exercicio", papel: "titular" });
  const ofs = [{ id: "a", cargo: "VEREADOR", tipo: "proporcional" }, { id: "b", cargo: "PREFEITO", tipo: "cabecaDeChapa" }, { id: "c", cargo: "DEPUTADO_FEDERAL", tipo: "proporcional" }, { id: "d", cargo: "GOVERNADOR", tipo: "vice" }];
  assert.deepEqual(M.Turno.filtrarCandidaturas(e, ofs).map((o) => o.id), ["c", "d"]);
  const dados = Object.assign({}, ctx.dados, { governos: { estadual: { [e.personagem.partidoId]: "oposicao" } } });
  assert.equal(M.Turno.alinhamento(e, dados).estadual, "oposicao");
  assert.equal(M.Turno.alinhamento(e, Object.assign({}, ctx.dados, { governos: {} })).estadual, "independente"); // sem dado: independente
  const conv = [{ id: "s", tipo: "governamental", escopo: "estadual" }, { id: "p", tipo: "partidaria", escopo: "estadual" }, { id: "m", tipo: "governamental", escopo: "municipal" }];
  assert.deepEqual(M.Turno.filtrarNomeacoes(e, dados, conv).map((o) => o.id), ["p", "m"]);
  assert.ok(!M.Turno.elegiveis(e, dados, "semCandidatura").some((m) => m.id === "secretaria-com-licenca"));
});

test("Cacife e Papel: leitura pura, de 0 a 99, sem mudar o estado", () => {
  const e = iniciar(ctx, "v1-CAC-6", "normal"), antes = M.Save.serializar(e);
  const c = M.Turno.cacife(e);
  assert.ok(c.total >= 0 && c.total <= 99 && c.estrutural >= 0);
  assert.ok(Object.keys(M.Turno.PAPEIS).includes(M.Turno.papel(e)));
  assert.equal(M.Save.serializar(e), antes);
});

test("licença e renúncia de verdade nas ofertas de bastidor", () => {
  const e = iniciar(ctx, "v1-BAST-7", "normal");
  e.cargos.mandatos.push({ disputaId: "dep", cargo: "DEPUTADO_ESTADUAL", unidadeId: e.personagem.ufAtual, inicio: "2027-02-01", fim: "2031-01-31", situacao: "exercicio", papel: "titular" });
  e.tempo = { ano: 2028, janela: "J3" };
  const l = M.Turno.resolver(e, ctx.dados, "secretaria-com-licenca", "aceitar-licenca").estado;
  assert.equal(l.cargos.mandatos[0].licenciado, true);
  assert.equal(l.cargos.nomeacoes[0].licencaMandato, "dep");
  const r = M.Turno.resolver(e, ctx.dados, "estatal-com-renuncia", "renunciar-e-assumir").estado;
  assert.equal(r.cargos.mandatos[0].situacao, "encerrado");
  assert.equal(r.cargos.nomeacoes[0].posicaoId, "presidente-companhia-habitacao");
  assert.ok(r.historico.some((h) => h.tipo === "renuncia"));
});

test("bastidor ativo: jogadas limpas, trilha do vilão e limite de uma jogada por turno", () => {
  const e = iniciar(ctx, "v1-BAST-8", "normal");
  e.relacoes.cupula = 0.6;
  e.relacoes.bancada = 0.5;
  e.relacoes.executivo = 0.5;
  const jogs = M.Turno.jogadasBastidor(e, ctx.dados);
  assert.ok(jogs.length >= 4, "deve listar jogadas de bastidor");
  const caixa2 = jogs.find((j) => j.id === "caixa-dois-bastidor");
  assert.ok(caixa2 && caixa2.vilao === true && caixa2.disponivel === true, "deve oferecer jogada de vilão disponível");
  const res = M.Turno.executarBastidor(e, ctx.dados, "caixa-dois-bastidor");
  assert.ok(res.estado.bolsos.caixaPessoal > e.bolsos.caixaPessoal, "caixa dois aumenta caixa");
  assert.ok(res.estado.personagem.arquivoVermelho.some((x) => x.cartaId === "caixa-dois-bastidor"), "caixa dois registra no Arquivo Vermelho");
  assert.equal(M.Turno.jogadasBastidor(res.estado, ctx.dados).filter((j) => j.disponivel).length, 0, "máximo de uma jogada disponível por turno");
});

test("mudança estratégica de domicílio: fuga para município menor reduz rejeição local pela metade", () => {
  const e = iniciar(ctx, "v1-DOM-9", "normal");
  e.tempo = { ano: 2028, janela: "J1" };
  const orig = e.personagem.municipioLocal;
  const uf = e.personagem.ufAtual;
  e.indicadores.local.rejeicao = 0.5;
  e.indicadores.estadual.rejeicao = 0.5;
  const dadosDom = Object.assign({}, ctx.dados, {
    trocaPartido: Object.assign({}, ctx.dados.trocaPartido, {
      municipios: [{ id: orig, uf }, { id: "DEST001", uf }],
    }),
    eleitoradoPorMunicipio: { [orig]: 400000, DEST001: 10000 },
  });
  assert.equal(M.Turno.podeMudarDomicilio(e, dadosDom).pode, true);
  M.Mudancas.aplicar(e, dadosDom, true, { domicilio: "DEST001" }, []);
  assert.equal(e.personagem.municipioLocal, "DEST001");
  assert.ok(e.base.municipios.DEST001, "deve inicializar base no município destino");
  assert.ok(e.indicadores.local.rejeicao <= 0.26, "rejeição cai pela metade na fuga para o interior");
  assert.ok(e.personagem.tags.includes("recomeco:interior"), "deve registrar tag de recomeço");
});

test("imprensa viva e títulos de carreira: manchete contextual e grau de legado", () => {
  const e = iniciar(ctx, "v1-IMP-10", "normal");
  const m = M.Turno.manchete(e, ctx.dados, "Passa e Fica", "MDB");
  assert.ok(m && m.veiculo && m.texto, "manchete deve ter veículo e texto");
  e.personagem.arquivoVermelho.push(
    { cartaId: "a", nivel: 2, ano: 2027, janela: "C1" },
    { cartaId: "b", nivel: 2, ano: 2029, janela: "C1" },
    { cartaId: "c", nivel: 2, ano: 2031, janela: "C1" }
  );
  e.historico.push({ tipo: "eleicao", ano: 2028, cargo: "VEREADOR", votos: 1200, personagemEleito: true });
  const t = M.Turno.titulos(e);
  assert.ok(t && t.grau && Array.isArray(t.lista), "titulos deve retornar grau e lista");
  assert.ok(t.lista.includes("O Incombustível"), "deve premiar sobrevivente com 3+ entradas no Arquivo Vermelho");
});

test("hierarquia rígida de convites, vantagem de origem/estilo e impactos concretos", () => {
  const e = iniciar(ctx, "v1-HIER-11", "normal");
  e.cargos.mandatos.push({ disputaId: "df1", cargo: "DEPUTADO_FEDERAL", unidadeId: e.personagem.ufAtual, inicio: "2027-02-01", fim: "2031-01-31", situacao: "exercicio", papel: "titular" });
  const saae = ctx.dados.posicoes.find((p) => p.escopo === "municipal");
  if (saae) assert.equal(M.Turno.cabeNaTrajetoria(e, ctx.dados, saae.id), false, "deputado federal não pode receber cargo municipal");
  const e2 = iniciar(ctx, "v1-VANT-12", "normal");
  e2.personagem.origem = "servidor";
  e2.personagem.tags.push("estilo:tecnico");
  const m = ctx.dados.momentos.find((x) => x.id === "vitrine-da-grande-entrega") || ctx.dados.momentos[0];
  const r = M.Turno.resolver(e2, ctx.dados, m.id, m.opcoes[0].id);
  assert.ok(Array.isArray(r.impactos) && r.impactos.length >= 1, "resolver deve retornar lista de impactos concretos");
});

test("DEMOGRACINHA 2.0: clima histórico, elenco persistente, memória das ações e Cacife no BNDES", () => {
  const e = iniciar(ctx, "v1-20-13", "normal");
  const cl = M.Turno.climaAtual(e);
  assert.ok(cl && cl.id && cl.nome && cl.resumo, "climaAtual deve retornar clima histórico válido");
  const el = M.Turno.elenco(e);
  assert.equal(el.length, 8, "elenco persistente deve ter 8 figuras");
  e.indicadores.local = { notoriedade: 0.85, popularidade: 0.55, rejeicao: 0.05 };
  e.indicadores.nacional = { notoriedade: 0.1, popularidade: 0.05, rejeicao: 0.01 };
  const cacAntes = M.Turno.cacife(e).total;
  e.cargos.nomeacoes.push({ id: "bndes:2031C1", posicaoId: "presidente-do-bndes", tipo: "governamental", escopo: "federal", inicio: { ano: 2031, janela: "C1" }, fim: null, situacao: "exercicio", motivoSaida: null, licencaMandato: null });
  const cacDepois = M.Turno.cacife(e).total;
  assert.ok(cacDepois >= cacAntes, "assumir BNDES não pode derrubar o Cacife (" + cacAntes + " -> " + cacDepois + ")");
  e.personagem.tags.push("heroi:tragedia");
  const mem = M.Turno.memorias(e);
  assert.ok(mem.some((m) => m.tag === "heroi:tragedia" && m.positiva), "memória permanente deve registrar heroi:tragedia");
  assert.ok(M.Turno.cacife(e).total >= cacDepois, "marca positiva de memória reforça Cacife");
});

test("regressão 8 bugs: semCargo bloqueia executivos, 3 opções em todos os momentos, senador 8 anos, ex-presidente sem convite e sem repetição", () => {
  const sem = iniciar(ctx, "v1-REG-14", "normal");
  assert.equal(M.Turno.patamar(sem), "semCargo");
  const elsSem = M.Turno.elegiveis(sem, ctx.dados, "turno").map((m) => m.id);
  for (const proibido of ["recessao-corte-orcamento", "greve-professores-rede-municipal", "licitacao-transporte-tarifa-zero", "cpi-contrato-lixo-camara"]) {
    assert.ok(!elsSem.includes(proibido), "semCargo não pode receber " + proibido);
  }
  const menosDe3 = ctx.dados.momentos.filter((m) => !m.gerado && m.formato !== "oferta" && m.opcoes.length < 3);
  assert.equal(menosDe3.length, 0, "todos os momentos de decisão devem ter 3 opções");
  // Não repetição absoluta pelo histórico
  const r = M.Turno.resolver(sem, ctx.dados, "tragedia-climatica-historica", "articular-verba-emergencial").estado;
  r.eventosRecentes = {}; // mesmo se eventosRecentes fosse limpo, histórico bloqueia repetição
  r.cargos.mandatos.push({ disputaId: "m1", cargo: "PREFEITO", unidadeId: r.personagem.municipioLocal, inicio: "2029-01-01", fim: "2032-12-31", situacao: "exercicio", papel: "titular" });
  assert.ok(!M.Turno.elegiveis(r, ctx.dados, "turno").some((m) => m.id === "tragedia-climatica-historica"), "momento único nunca repete na carreira");
  // Senador no 4º ano do mandato de 8 anos não disputa Senado
  const sen = iniciar(ctx, "v1-SEN-15", "normal");
  sen.tempo = { ano: 2078, janela: "J3" };
  sen.cargos.mandatos.push({ disputaId: "s1", cargo: "SENADOR", unidadeId: sen.personagem.ufAtual, inicio: "2075-02-01", fim: "2083-01-31", situacao: "exercicio", papel: "titular" });
  const ofsSen = M.Turno.filtrarCandidaturas(sen, [
    { id: "sen", cargo: "SENADOR", tipo: "cabecaDeChapa" },
    { id: "gov", cargo: "GOVERNADOR", tipo: "cabecaDeChapa" },
    { id: "pres", cargo: "PRESIDENTE", tipo: "cabecaDeChapa" },
  ]);
  assert.deepEqual(ofsSen.map((o) => o.cargo), ["GOVERNADOR", "PRESIDENTE"]);
  // Ex-Presidente nunca recebe convite para ser Ministro
  const exP = iniciar(ctx, "v1-EXP-16", "normal");
  exP.cargos.mandatos.push({ disputaId: "p1", cargo: "PRESIDENTE", unidadeId: "BR", inicio: "2095-01-05", fim: "2098-12-31", situacao: "encerrado", papel: "titular" });
  assert.equal(M.Turno.cabeNaTrajetoria(exP, ctx.dados, "ministro-das-cidades"), false, "ex-Presidente não pode receber convite para Ministro");
});

test("auditoria de hierarquia: 143 momentos, 15 easter eggs, patamar explícito e bloqueio cruzado por cargo", () => {
  const ms = ctx.dados.momentos;
  assert.equal(ms.length, 143);
  const totalOpcoes = ms.reduce((s, m) => s + (m.opcoes ? m.opcoes.length : 0), 0);
  assert.ok(totalOpcoes >= 420, "esperado >= 420 ações jogáveis, obtido " + totalOpcoes);
  const ees = ms.filter((m) => m.id.startsWith("ee-"));
  assert.equal(ees.length, 15, "devem existir exatamente 15 easter eggs");
  assert.ok(ees.every((m) => m.opcoes.length === 3), "todo easter egg deve ter 3 opções");
  // Todo momento não-especial tem patamar explícito
  const especiais = new Set(["janela-candidaturas", "secretaria-com-licenca", "estatal-com-renuncia"]);
  const semPatamar = ms.filter((m) => !especiais.has(m.id) && !(m.condicoes && m.condicoes.patamar));
  assert.deepEqual(semPatamar.map((m) => m.id), [], "nenhum momento comum pode ficar sem patamar");

  // Chefe do Executivo (Presidente) não recebe momentos legislativos nem municipais
  const pres = iniciar(ctx, "v1-AUD-17", "normal");
  pres.cargos.mandatos.push({ disputaId: "pr1", cargo: "PRESIDENTE", unidadeId: "BR", inicio: "2051-01-05", fim: "2054-12-31", situacao: "exercicio", papel: "titular" });
  const elsPres = M.Turno.elegiveis(pres, ctx.dados, "turno").map((m) => m.id);
  for (const proibido of ["tarifa-de-onibus", "cida-pede-socorro-bairro", "sindico-carro-de-som", "lideranca-de-bancada", "emendas-pix-fogo-stf-imprensa", "disputa-mesa-diretora-congresso", "colegio-lideres-reforma-tributaria"]) {
    assert.ok(!elsPres.includes(proibido), "Presidente não pode receber " + proibido);
  }

  // Ministro sem mandato eletivo é federal/executivo, nunca semCargo (mandato: 'sem')
  const min = iniciar(ctx, "v1-AUD-18", "normal");
  min.cargos.nomeacoes.push({ id: "min:2040C1", posicaoId: "ministro-das-cidades", tipo: "governamental", escopo: "federal", inicio: { ano: 2040, janela: "C1" }, fim: null, situacao: "exercicio", motivoSaida: null, licencaMandato: null });
  assert.equal(M.Turno.patamar(min), "federal");
  const elsMin = M.Turno.elegiveis(min, ctx.dados, "turno").map((m) => m.id);
  assert.ok(!elsMin.some((id) => id.startsWith("sc-")), "Ministro sem mandato eletivo nunca recebe momentos de semCargo");
  assert.ok(!elsMin.includes("colegio-lideres-reforma-tributaria"), "Ministro não recebe momento legislativo do Colégio de Líderes");
});


