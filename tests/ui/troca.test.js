"use strict";
// Troca de partido e de domicílio (D83) na interface: painel na fase de ações, bloqueio explicado e trajetória partidária.
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { chromium } = require("playwright");
const { carregarMotor, mundoQuieto } = require("../motor/carregar");

const RAIZ = path.join(__dirname, "..", "..");
const URL_ = "file://" + path.join(RAIZ, "public", "classico.html") + "?classico=1";
const CAPTURAS = process.env.CAPTURAS_DIR;
const { Motor } = carregarMotor();
const CEN = JSON.parse(fs.readFileSync(path.join(RAIZ, "tools", "cenarios", "carreira.json"), "utf8"));

function save(ano, janela, mod) {
  const c = JSON.parse(JSON.stringify(CEN)); delete c.eleicoes; c.ritmo = "normal";
  const e = JSON.parse(JSON.stringify(Motor.Carreira.criar({}, c, null).resultado));
  e.tempo = { ano, janela }; mundoQuieto(e); if (mod) mod(e);
  return Motor.Save.serializar(e);
}
async function abrir(nav, s) {
  const pg = await (await nav.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: CAPTURAS ? 2 : 1 })).newPage();
  const erros = []; pg.on("pageerror", (x) => erros.push(x.message)); pg.on("console", (m) => { if (m.type() === "error") erros.push(m.text()); });
  await pg.goto(URL_); await pg.evaluate((v) => localStorage.setItem("demogracinha.save", v), s);
  await pg.reload(); await pg.click("[data-acao=continuar-salvo]");
  return { pg, erros };
}
const shot = async (pg, nome, sel) => { if (CAPTURAS) { await pg.waitForTimeout(450); await (sel ? pg.locator(sel) : pg).screenshot({ path: path.join(CAPTURAS, nome + ".png"), ...(sel ? {} : { fullPage: true }) }); } };

test("J1 do ano eleitoral: troca de partido e de domicílio junto com a ação; trajetória com os dois registros", { timeout: 60000 }, async () => {
  const nav = await chromium.launch();
  try {
    const { pg, erros } = await abrir(nav, save(2028, "J1"));
    assert.equal(await pg.textContent("h1.dossier-title"), "Qual é o seu próximo passo?");
    assert.equal(await pg.textContent("[data-janela-partidaria]"), "Janela partidária aberta");   // D92: troca visível na Jornada
    assert.match(await pg.textContent(".painel-mudancas > summary"), /Avaliar mudança de partido/);
    await pg.click(".painel-mudancas > summary");                                    // painel recolhido por padrão
    assert.match(await pg.textContent("[data-consequencias]"), /Credibilidade cai/);
    await pg.selectOption("#troca-partido", "P2"); await pg.selectOption("#troca-domicilio", "EY001");
    assert.equal(await pg.locator(".mudanca-marcada").count(), 0);                   // escolher não é marcar
    await pg.click("[data-acao=troca-marcar]");
    await shot(pg, "troca-painel");
    assert.match(await pg.locator(".mudanca-marcada").first().textContent(), /filiação ao P2, domicílio em EY001/);
    await pg.click("[data-aba=carreira]"); await pg.click("[data-aba=jornada]");    // navegar entre abas não perde
    await pg.reload(); await pg.click("[data-acao=continuar-salvo]");                // reabrir também não
    assert.match(await pg.locator(".mudanca-marcada").first().textContent(), /filiação ao P2, domicílio em EY001/);
    await pg.locator("[data-grupo=carta]").first().click(); await pg.click("[data-acao=confirmar]");
    await pg.waitForFunction(() => document.querySelector("h1.dossier-title").textContent === "O que aconteceu");
    const txt = await pg.textContent("main");
    assert.match(txt, /Nova filiação partidária: P2\./); assert.match(txt, /transferido para EY001, em outro estado/);
    await pg.click("[data-aba=carreira]");
    const marcas = await pg.locator("[data-secao=partido] .pt-item").evaluateAll((els) => els.map((x) => x.querySelector(".pt-sigla").textContent + "|" + x.querySelector(".pt-chip").textContent));
    assert.deepEqual(marcas, ["P2|Mudança de partido", "P1|Filiação"]);
    assert.match(await pg.textContent("[data-secao=partido] .pt-item.is-latest"), /Troca na janela partidária\. Filiação atual\./);
    await shot(pg, "troca-trajetoria", ".dossier-card >> nth=0");
    const salvo = JSON.parse(await pg.evaluate(() => localStorage.getItem("demogracinha.save")));
    assert.equal(salvo.personagem.partidoId, "P2"); assert.equal(salvo.personagem.ufAtual, "EY"); assert.ok(salvo.personagem.tags.includes("paraquedista"));
    assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});

test("vereador no ano calmo: troca de partido bloqueada com o aviso da janela", { timeout: 60000 }, async () => {
  const nav = await chromium.launch();
  try {
    const s = save(2027, "C1", (e) => { e.cargos.mandatos = [{ disputaId: "D", cargo: "VEREADOR", unidadeId: "EX001", inicio: "2025-01-01", fim: "2028-12-31", situacao: "exercicio" }];
      e.eventosRecentes["peso-do-mandato"] = { ano: 2026, janela: "J1" }; });             // mandato em curso: arco da posse já vivido (D91)
    const { pg, erros } = await abrir(nav, s);
    if ((await pg.textContent("h1.dossier-title")) === "Convites de nomeação") { await pg.click("[data-grupo=nom][data-valor=recusar]"); await pg.click("[data-acao=confirmar]"); }
    await pg.click("[data-aba=carreira]");
    assert.equal(await pg.isDisabled("#troca-partido"), true);
    assert.match(await pg.textContent("main"), /Fora da janela partidária, trocar de partido acarretaria perda do mandato/);
    assert.equal(await pg.locator("#troca-domicilio").count(), 0);                       // ano calmo: sem domicílio
    await shot(pg, "troca-bloqueada");
    assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});

test("Carreira mostra origem, afinidade entre origem e estilo e talento nato, sem números (D91)", { timeout: 60000 }, async () => {
  const nav = await chromium.launch();
  try {
    const s = save(2026, "J1", (e) => { e.personagem.origem = "servidor"; e.personagem.tags = ["estilo:tecnico", "sinergia:servidor-tecnico", "talento:nato"]; });
    const { pg, erros } = await abrir(nav, s);
    await pg.click("[data-aba=carreira]");
    const t = await pg.textContent("[data-tracos]");
    assert.match(t, /Origem: Servidor público\./);
    assert.match(t, /Afinidade entre origem e estilo: conhecimento da máquina pública\./);
    assert.match(t, /Talento nato/);
    assert.doesNotMatch(t, /\d/);
    const sem = await abrir(nav, save(2026, "J1", (e) => { e.personagem.origem = "servidor"; e.personagem.tags = ["estilo:tecnico"]; }));
    await sem.pg.click("[data-aba=carreira]");
    assert.doesNotMatch(await sem.pg.textContent("[data-tracos]"), /Talento nato|Afinidade/);
    assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});

test("cláusula: sem mandato a saída do partido fala da próxima eleição; com mandato, da perda do mandato (etapa UX)", { timeout: 60000 }, async () => {
  const nav = await chromium.launch();
  try {
    const fila = (e) => { e.filaEventos = [{ id: "CL", janelaAlvo: { ano: 2027, janela: "C1" }, dados: { eventoId: "partido-abaixo-da-clausula", prob: 1, condicao: null } }]; };
    const sem = await abrir(nav, save(2027, "C1", fila));
    assert.equal(await sem.pg.getAttribute(".fase", "data-tela"), "jornada:eventos");
    const t1 = await sem.pg.textContent("main");
    assert.match(t1, /Sair do partido e buscar nova legenda para a próxima eleição/); assert.doesNotMatch(t1, /sem perda do mandato/);
    const com = await abrir(nav, save(2027, "C1", (e) => { fila(e);
      e.cargos.mandatos = [{ disputaId: "D", cargo: "VEREADOR", unidadeId: "EX001", inicio: "2025-01-01", fim: "2028-12-31", situacao: "exercicio" }];
      e.eventosRecentes["peso-do-mandato"] = { ano: 2026, janela: "J1" }; }));
    assert.match(await com.pg.textContent("main"), /Preparar a saída do partido sem perda do mandato/);
    assert.deepEqual([...sem.erros, ...com.erros], []);
  } finally { await nav.close(); }
});

test("save 7 com campos opcionais vazios abre na Jornada e na Carreira sem erro (etapa UX)", { timeout: 60000 }, async () => {
  const nav = await chromium.launch();
  try {
    const { pg, erros } = await abrir(nav, save(2026, "J1", (e) => { delete e.personagem.nome; e.personagem.ambicao = []; e.personagem.tags = []; e.historico = []; e.relacoesPessoais = {}; }));
    assert.match(await pg.textContent(".hud-nome"), /Sem nome/);
    assert.ok((await pg.locator(".marco").count()) >= 1);
    await pg.click("[data-aba=carreira]");
    assert.match(await pg.textContent("[data-biografia]"), /Ainda não disputou eleição/);
    for (const s of ["partido", "numeros"]) await pg.click(`[data-secao=${s}] > summary`);
    assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});

test("domicílio recusado pelo motor ao confirmar: domicílio mantido, seleção limpa, aviso e próximo confirmar livre (Lote 1)", { timeout: 60000 }, async () => {
  const nav = await chromium.launch();
  try {
    const { pg } = await abrir(nav, save(2028, "J1"));
    await pg.click(".painel-mudancas > summary");
    await pg.evaluate(() => { const s = document.getElementById("troca-domicilio"); s.add(new Option("Fora do catálogo", "EZ999")); s.value = "EZ999"; s.dispatchEvent(new Event("change", { bubbles: true })); });
    await pg.click("[data-acao=troca-marcar]");                                               // D92: a prévia já testa a mudança
    await pg.waitForSelector("[data-aviso]");
    assert.match(await pg.textContent("[data-aviso]"), /não vale neste período/);
    assert.equal(await pg.getAttribute(".fase", "data-tela"), "jornada:mao");                  // período não avançou
    assert.equal(await pg.locator(".mudanca-marcada").count(), 0);                             // seleção limpa
    let salvo = JSON.parse(await pg.evaluate(() => localStorage.getItem("demogracinha.save")));
    assert.equal(salvo.personagem.municipioLocal, "EX001");
    await pg.locator("[data-grupo=carta]").first().click(); await pg.click("[data-acao=confirmar]");
    await pg.waitForSelector(".fase[data-tela='jornada:resumo']");
    salvo = JSON.parse(await pg.evaluate(() => localStorage.getItem("demogracinha.save")));
    assert.equal(salvo.personagem.municipioLocal, "EX001"); assert.equal(salvo.tempo.janela, "J2");
  } finally { await nav.close(); }
});

test("Jornada em 390 e 430 px: largura útil, sem rolagem horizontal, confirmar alcançável (Lote 1)", { timeout: 60000 }, async () => {
  const nav = await chromium.launch();
  try {
    for (const w of [390, 430]) {
      const pg = await (await nav.newContext({ viewport: { width: w, height: 800 } })).newPage();
      await pg.goto(URL_); await pg.evaluate((v) => localStorage.setItem("demogracinha.save", v), save(2028, "J1"));
      await pg.reload(); await pg.click("[data-acao=continuar-salvo]");
      assert.equal(await pg.getAttribute(".fase", "data-tela"), "jornada:mao");
      assert.equal(await pg.locator("[data-grupo=carta]").count(), 3);                          // Lote 2: três ações no degrau 1
      assert.equal(await pg.locator("#conteudo [role=radio]").count(), 3);                      // nenhuma ação fora da lista
      await pg.locator("[data-grupo=carta]").first().click();
      const r = await pg.evaluate(() => { const b = document.querySelector("[data-acao=confirmar]").getBoundingClientRect(), n = document.getElementById("abas").getBoundingClientRect();
        return { scroll: document.documentElement.scrollWidth, frame: document.querySelector(".phone-frame").getBoundingClientRect().width,
          desk: document.getElementById("conteudo").getBoundingClientRect().width, topo: b.top, base: b.bottom, nav: n.top, alto: innerHeight }; });
      assert.ok(r.scroll <= w, w + ": rolagem " + r.scroll); assert.equal(Math.round(r.frame), w); assert.ok(r.desk >= w - 1, w + ": largura útil " + r.desk);
      assert.ok(r.topo >= 0 && r.base <= r.nav && r.base <= r.alto, w + ": confirmar fora da vista " + JSON.stringify(r));
      assert.equal(await pg.isEnabled("[data-acao=confirmar]"), true);
    }
  } finally { await nav.close(); }
});

test("D92: nomeação escolhida e troca de partido depois; a oferta é revista com aviso, sem erro do motor", { timeout: 60000 }, async () => {
  const nav = await chromium.launch();
  try {
    const { pg, erros } = await abrir(nav, save(2027, "C1", (e) => { e.relacoes.credibilidade = 0.42; }));
    assert.equal(await pg.getAttribute(".fase", "data-tela"), "jornada:nomeacoes");
    await pg.click("[data-grupo=nom][data-valor=conselheiro-saude-municipal]"); await pg.click("[data-acao=detalhe-escolher]"); await pg.click("[data-acao=confirmar]");
    assert.equal(await pg.getAttribute(".fase", "data-tela"), "jornada:mao");
    await pg.click(".painel-mudancas > summary"); await pg.selectOption("#troca-partido", "P2"); await pg.click("[data-acao=troca-marcar]");
    assert.equal(await pg.getAttribute(".fase", "data-tela"), "jornada:nomeacoes");             // volta para a lista nova
    assert.match(await pg.textContent("[data-aviso]"), /conselheiro municipal de saúde deixou de valer/);
    assert.equal(await pg.locator("[data-grupo=nom][data-valor=conselheiro-saude-municipal]").count(), 0);
    await pg.click("[data-grupo=nom][data-valor=recusar]"); await pg.click("[data-acao=confirmar]");
    await pg.locator("[data-grupo=carta]").first().click(); await pg.click("[data-acao=confirmar]");
    await pg.waitForSelector(".fase[data-tela='jornada:resumo']");
    assert.doesNotMatch(await pg.textContent("main"), /Erro do motor/);
    const salvo = JSON.parse(await pg.evaluate(() => localStorage.getItem("demogracinha.save")));
    assert.equal(salvo.personagem.partidoId, "P2");
    assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});

test("D92: acontecimento do mundo marcado na Jornada; Carreira mostra fase, potencial e rede sem números", { timeout: 60000 }, async () => {
  const CAT = JSON.parse(fs.readFileSync(path.join(RAIZ, "data", "catalogo", "catalogo-jogo.json"), "utf8"));
  const d = { eventos: CAT.eventos, cartas: CAT.cartas, personagens: CAT.personagens, parametrosDegrau: CAT.parametrosDegrau, posicoes: CAT.posicoes, parametrosAutonomos: CAT.parametrosAutonomos };
  const auto = new Set(CAT.eventos.filter((x) => x.tipo === "autonomo" && x.opcoes.length > 1).map((x) => x.id));
  let s = null;
  for (let i = 0; i < 300 && !s; i++) {
    const c = JSON.parse(JSON.stringify(CEN)); delete c.eleicoes; c.ritmo = "normal"; c.semente = "v1-MUNDO-" + i;
    const e = JSON.parse(JSON.stringify(Motor.Carreira.criar({}, c, null).resultado)); e.tempo = { ano: 2028, janela: "J1" };
    const r = Motor.Eventos.resolverJanela(e, d, { manual: true, previa: true, decisoes: {} });
    if (r.pendentes.length === 1 && auto.has(r.pendentes[0].eventoId)) s = Motor.Save.serializar(e);
  }
  assert.ok(s, "sem semente com acontecimento do mundo");
  const nav = await chromium.launch();
  try {
    const { pg, erros } = await abrir(nav, s);
    assert.equal(await pg.getAttribute(".fase", "data-tela"), "jornada:eventos");
    assert.match(await pg.textContent("[data-autonomo]"), /aconteceu sem depender de você/);
    await pg.click("[data-aba=carreira]");
    const t = await pg.textContent("[data-desenvolvimento]");
    assert.match(t, /Fase da carreira: entrada na vida pública/); assert.match(t, /potencial/); assert.doesNotMatch(t, /\d/);
    assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});
