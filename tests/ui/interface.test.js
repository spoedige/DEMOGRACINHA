"use strict";
// Interface (D79, sistema visual "Plano Piloto: Dossiê e Palanque"). Chromium headless a 360 x 800 sobre file://.
// Fora da suíte do motor: node --test tests/ui/*.test.js
// Com CAPTURAS_DIR definido, grava capturas das telas principais nessa pasta (escala 2).
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { chromium } = require("playwright");
const { carregarMotor, mundoQuieto } = require("../motor/carregar");

const RAIZ = path.join(__dirname, "..", "..");
const HTML = path.join(RAIZ, "public", "index.html") + "?classico=1";
const URL_ = "file://" + HTML + "?classico=1";
const CAPTURAS = process.env.CAPTURAS_DIR;
const FONTE = fs.readFileSync(HTML, "utf8");
const ler = (n) => JSON.parse(fs.readFileSync(path.join(RAIZ, "tools", "cenarios", n), "utf8"));
const titulo = (pg) => pg.textContent("h1.dossier-title");
const tela = (pg) => pg.getAttribute(".fase", "data-tela");
// D92-C: acontecimento do mundo na janela; responde com a primeira opção e segue
async function passarEventos(pg) { while ((await tela(pg)) === "jornada:eventos") { await pg.locator("#conteudo [role=radio]").first().click(); await pg.click("[data-acao=confirmar]"); } }
const seguir = (pg) => pg.click("[data-acao=passo-seguinte]");

test("dados embutidos: catálogo do jogo consolidado (D85) e modelos de tools/cenarios; partidos só fictícios e sem logo", () => {
  const d = JSON.parse(FONTE.match(/<script type="application\/json" id="dados-exemplo">([\s\S]*?)<\/script>/)[1]);
  assert.deepEqual(d.inicio, ler("carreira.json").inicio);
  assert.deepEqual(d.catalogo, JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "data", "catalogo", "catalogo-jogo.json"), "utf8")));
  assert.deepEqual(d.candidatura, ler("candidatura-exemplo.json"));
  assert.deepEqual(d.troca, ler("troca-exemplo.json"));
  assert.deepEqual(d.origens, JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "data", "catalogo", "origens.json"), "utf8")));
  assert.deepEqual(d.estilos, JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "data", "catalogo", "estilos.json"), "utf8")));
  const raiz = (f) => JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", f), "utf8"));
  assert.deepEqual(d.reais.partidos, raiz("data/consolidado/partidos.json"));                       // dados reais pequenos (D86)
  assert.deepEqual(d.reais.parametrosModelos, raiz("data/consolidado/parametros-modelos.json"));
  const p = JSON.parse(FONTE.match(/<script type="application\/json" id="parties-data">([\s\S]*?)<\/script>/)[1]);
  for (const [k, v] of Object.entries(p)) if (k !== "_nota") { assert.match(k, /^P\d$/); assert.equal(v.logo, undefined); assert.equal(v.dataUri, undefined); }
  assert.doesNotMatch(FONTE, /data:image|https?:\/\/(?!www\.w3\.org\/2000\/svg)/);   // nada externo nem imagem embutida
  assert.doesNotMatch(FONTE, /Simular cena/);
});

test("contraste: texto de pelo menos 4,5:1 e bordas de controle de pelo menos 3:1", () => {
  const css = FONTE.match(/:root \{([\s\S]*?)\}/)[1];
  const cor = (n) => (n.startsWith("#") ? n : css.match(new RegExp("--" + n + ":\\s*(#[0-9A-Fa-f]{6})"))[1]);
  const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const razao = (a, b) => { const x = lum(cor(a)), y = lum(cor(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const texto = [["ink-primary", "bg-mesa"], ["ink-primary", "bg-card"], ["ink-primary", "bg-subtle"], ["ink-secondary", "bg-card"], ["ink-secondary", "bg-subtle"],
    ["ink-secondary", "branco"], ["brass-dark", "bg-card"], ["brass-dark", "branco"], ["civic-blue", "bg-card"], ["civic-blue", "civic-tint"], ["civic-navy", "civic-tint"],
    ["#FFFFFF", "civic-blue"], ["good-ink", "good-bg"], ["warn-ink", "warn-bg"], ["bad-ink", "bad-bg"], ["hud-label", "hud-bg"], ["hud-accent", "hud-bg"], ["ink-inverse", "hud-bg"],
    ["#FFFFFF", "#821D1D"], ["#FFFFFF", "#114226"], ["#FFFFFF", "#5B2A86"]];
  for (const [a, b] of texto) assert.ok(razao(a, b) >= 4.5, a + " sobre " + b + ": " + razao(a, b).toFixed(2));
  for (const b of ["bg-mesa", "bg-card", "branco", "bg-subtle"]) assert.ok(razao("border-card", b) >= 3, "borda sobre " + b + ": " + razao("border-card", b).toFixed(2));
});

test("fluxo completo a 360 px: criação, janelas, eventos, candidatura, eleição, abas, ritmo, export e import", { timeout: 180000 }, async () => {
  const navegador = await chromium.launch();
  try {
    const ctx = await navegador.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: CAPTURAS ? 2 : 1 });
    const pg = await ctx.newPage();
    const erros = [];
    pg.on("pageerror", (e) => erros.push(e.message));
    pg.on("console", (m) => { if (m.type() === "error") erros.push(m.text()); });
    const feitas = new Set();
    // espera as animações finitas (entrada de fase, contagem) antes de capturar; as bandeiras em laço não contam
    const capturar = async (nome) => { if (CAPTURAS && !feitas.has(nome)) { feitas.add(nome);
      await pg.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect.getTiming().iterations !== Infinity).map((a) => a.finished)));
      await pg.waitForTimeout(400); await pg.screenshot({ path: path.join(CAPTURAS, nome + ".png") }); } };
    const layout = async () => {
      const r = await pg.evaluate(() => ({ largura: document.documentElement.scrollWidth,
        baixos: Array.from(document.querySelectorAll("button, select, input, textarea, [role=radio], [role=checkbox], [role=tab]"))
          .filter((b) => b.offsetParent !== null && b.getBoundingClientRect().height < 44).map((b) => b.outerHTML.slice(0, 80)) }));
      assert.ok(r.largura <= 360, "rolagem horizontal: " + r.largura);
      assert.deepEqual(r.baixos, [], "alvos menores que 44 px");
    };

    await pg.goto(URL_);
    assert.match(await pg.textContent("main"), /Partidos e lugares são reais\. Pessoas e eventos são fictícios\./);
    await layout(); await capturar("01-inicio");
    await pg.click("[data-ritmo-ini=express]");                                       // ritmo na tela inicial (pílula)
    assert.equal(await pg.getAttribute("[data-ritmo-ini=express]", "aria-checked"), "true");
    await pg.click("[data-acao=criar-tela]");
    assert.equal(await titulo(pg), "Identidade");
    await pg.fill("#nome", "Personagem de Teste"); await pg.selectOption("#nasc-mes", "6"); await pg.selectOption("#nasc-ano", "2008");
    await seguir(pg);
    assert.match(await pg.textContent(".erro"), /entre 18 e 60 anos/);
    assert.equal(await pg.inputValue("#nome"), "Personagem de Teste");                 // o formulário sobrevive ao erro
    await pg.selectOption("#nasc-mes", "5"); await pg.selectOption("#nasc-ano", "1990");
    await layout(); await capturar("02-criacao");
    await seguir(pg); assert.equal(await titulo(pg), "Origem");
    assert.equal(await pg.locator("[data-grupo='f:origem']").count(), 6);              // seis origens com vantagem e contrapartida
    await pg.click("[data-grupo='f:origem'][data-valor=servidor]"); await layout(); await capturar("02b-origem");
    await seguir(pg); assert.equal(await titulo(pg), "Estilo de atuação");
    assert.equal(await pg.locator("[data-afinidade]").count(), 1);                     // técnico tem afinidade com servidor
    await pg.click("[data-grupo='f:estilo'][data-valor=tecnico]"); await pg.click("[data-ambicao=legislativo]");
    await pg.click("[data-acao=passo-anterior]"); await seguir(pg);                     // voltar não perde a escolha
    assert.equal(await pg.getAttribute("[data-grupo='f:estilo'][data-valor=tecnico]", "aria-checked"), "true");
    assert.equal(await pg.getAttribute("[data-ambicao=legislativo]", "aria-checked"), "true");
    await seguir(pg); assert.equal(await titulo(pg), "Território e partido");
    await pg.click(".avancadas > summary");
    assert.equal(await pg.inputValue("#ritmo-novo"), "express");
    await pg.fill("#semente", "v1-UITESTE-01");
    await layout();
    await pg.click("button[type=submit]");
    assert.equal(await titulo(pg), "Guia rápido");                                 // guia na primeira carreira (acabamento)
    await layout(); await capturar("02b-guia");
    await pg.click("[data-acao=fechar-guia]");

    const vistos = new Set(); let viuEleicao = false;
    for (let i = 0; i < 90 && !viuEleicao; i++) {
      const h = await tela(pg);
      await layout();
      assert.equal(await pg.locator(".metric-cell").count(), 4, "quatro números no painel");
      assert.ok((await pg.locator(".marco").count()) >= 1, "faixa de marcos");
      if (h === "jornada:resumo") {
        if (/Eleição:/.test(await pg.textContent("main"))) { viuEleicao = true; assert.equal(await pg.locator("[data-urna]").count(), 1); await capturar("07-resultado"); }
        await pg.click("[data-acao=continuar]");
      } else if (h === "jornada:automatica") await pg.click("[data-acao=avancar]");
      else if (h === "jornada:nomeacoes" || h === "jornada:desincompatibilizacao") {
        vistos.add(h); await capturar(h === "jornada:nomeacoes" ? "05b-nomeacao" : "05c-desincompatibilizacao");
        await pg.locator("[data-grupo]").last().click();                                 // recusar ou permanecer (opção segura)
        await pg.click("[data-acao=confirmar]");
      } else if (h === "jornada:compromissos" || h === "jornada:eventos") {
        vistos.add(h); await capturar(h === "jornada:eventos" ? "04-evento" : "05-compromisso");
        if (h === "jornada:eventos") assert.equal(await pg.locator("[data-radiogroup]").count(), 1);   // um acontecimento por vez
        for (const g of await pg.locator("[data-radiogroup]").evaluateAll((els) => els.map((x) => x.dataset.radiogroup))) {
          await pg.locator(`[data-grupo="${g}"]:not([aria-disabled=true])`).first().click();
        }
        await pg.click("[data-acao=confirmar]");
      } else if (h === "jornada:candidatura") {
        vistos.add(h);
        const listas = pg.locator('[data-grupo=cand][data-valor^="lista:"]');            // vaga garantida na lista (D82)
        const oferta = (await listas.count()) ? listas.first() : pg.locator("[data-grupo=cand][data-valor=naoConcorrer]");
        await oferta.click();
        if (await pg.locator("#detalhe:not([hidden])").count()) {                       // ficha compacta: folha de detalhe (Lote 1)
          assert.match(await pg.textContent("#detalhe"), /Chance de indicação/);
          await pg.keyboard.press("Escape"); assert.equal(await pg.locator("#detalhe:not([hidden])").count(), 0);
          await oferta.click(); await pg.click("[data-acao=detalhe-escolher]");
        }
        await capturar("06-candidatura");
        await pg.click("[data-acao=confirmar]");
      } else if (h === "jornada:mao") {
        vistos.add(h);
        const confirmar = pg.locator("[data-acao=confirmar]");
        assert.equal(await confirmar.isDisabled(), true);                               // nada escolhido ainda
        const ids = await pg.locator("[data-grupo=carta]").evaluateAll((els) => els.map((x) => x.dataset.valor));
        const alvo = ["acordo-lideranca", "favor-emenda", "discurso-mesa", "mutirao"].find((x) => ids.includes(x)) || ids[0];
        const card = pg.locator(`[data-grupo=carta][data-valor="${alvo}"]`);
        await capturar("03-acoes");
        await card.locator("[data-info]").click();                                    // ⓘ abre o detalhe; o toque no cartão seleciona
        assert.match(await pg.textContent("#detalhe"), /Selecionar esta ação/);
        await capturar("03b-detalhe-acao");
        await pg.click("[data-acao=detalhe-escolher]");
        assert.equal(await card.getAttribute("aria-checked"), "true");
        await pg.click("[data-acao=confirmar]");
        await pg.waitForFunction(() => document.querySelector(".fase").dataset.tela !== "jornada:mao");
      } else assert.fail("tela inesperada: " + h);
    }
    assert.ok(vistos.has("jornada:candidatura"), "a oferta de candidatura de 2028 apareceu");
    assert.ok(viuEleicao, "o resultado da eleição apareceu");

    assert.equal(await pg.locator("[data-aba]").count(), 3);                             // Jornada, Carreira, Menu
    for (const aba of ["carreira", "menu"]) { await pg.click(`[data-aba=${aba}]`); await layout(); await capturar("08-" + aba); }
    await pg.click("[data-aba=carreira]");
    const texto = await pg.textContent("main");
    assert.match(await pg.textContent("[data-biografia]"), /Personagem de Teste, \d+ anos\. .*Disputou 1 eleição/);
    assert.match(texto, /Filiação ao P1/); assert.match(texto, /Origem: Servidor público\./);
    assert.match(texto, /2028 - Vereador(Eleito|Não eleito), [\d.]+ votos/);
    assert.match(texto, /Capacidade de entrega/);                                       // números na seção recolhida
    for (const s of ["partido", "numeros"]) { await pg.click(`[data-secao=${s}] > summary`); await layout(); }

    await pg.click("[data-aba=menu]");
    assert.match(await pg.textContent("main"), /Limpar os dados do navegador apaga a partida/);
    await pg.selectOption("#ritmo", "intenso");
    const salvo = JSON.parse(await pg.evaluate(() => localStorage.getItem("demogracinha.save")));
    assert.equal(salvo.ritmo, "intenso"); assert.equal(salvo.saveVersion, 7); assert.equal(salvo.personagem.nome, "Personagem de Teste");
    assert.doesNotThrow(() => carregarMotor().Motor.Save.ler(JSON.stringify(salvo)));
    await pg.click("[data-acao=exportar]");
    await pg.waitForSelector("#codigo-export");
    const codigo = await pg.inputValue("#codigo-export");
    assert.match(codigo, /^DG1:/);

    await pg.evaluate(() => localStorage.removeItem("demogracinha.save")); await pg.reload();
    assert.equal(await pg.locator("[data-acao=continuar-salvo]").count(), 0);
    await pg.click("[data-acao=abrir-import]");
    assert.equal(await pg.evaluate(() => document.activeElement.id), "codigo-import");
    await pg.fill("#codigo-import", "DG1:////"); await pg.click("[data-acao=importar]");
    assert.match(await pg.textContent("#gaveta-import .erro"), /Não foi possível importar/);
    await capturar("09-importar");
    await pg.fill("#codigo-import", codigo); await pg.click("[data-acao=importar]");
    assert.equal(await pg.isHidden("#gaveta-import"), true);
    assert.deepEqual(JSON.parse(await pg.evaluate(() => localStorage.getItem("demogracinha.save"))), salvo);
    await pg.reload(); await pg.click("[data-acao=continuar-salvo]");
    assert.match(await pg.textContent(".hud-turn"), new RegExp("de " + salvo.tempo.ano + " · "));

    assert.deepEqual(erros, []);
  } finally { await navegador.close(); }
});

test("teclado e movimento reduzido: setas no grupo de ações, sem animação de fase nem carimbo", { timeout: 60000 }, async () => {
  const navegador = await chromium.launch();
  try {
    const pg = await (await navegador.newContext({ viewport: { width: 360, height: 800 }, reducedMotion: "reduce" })).newPage();
    await pg.goto(URL_);
    await pg.click("[data-acao=criar-tela]"); await pg.fill("#nome", "Teclado");
    await pg.keyboard.press("Enter");                                                    // Enter no campo do nome avança o passo
    assert.equal(await titulo(pg), "Origem");
    await seguir(pg); await seguir(pg);
    assert.equal(await titulo(pg), "Território e partido");
    await pg.click(".avancadas > summary"); await pg.fill("#semente", "v1-TECLADO-01");
    await pg.click("button[type=submit]");
    await pg.keyboard.press("Tab"); await pg.keyboard.press("Enter");                // o foco vai ao título; Tab chega ao "Entendi"
    await passarEventos(pg);
    assert.equal(await tela(pg), "jornada:mao");
    assert.equal(await pg.locator(".phase-enter").count(), 0);
    const primeiro = pg.locator("[data-grupo=carta]").first();
    await primeiro.locator("[data-info]").click();                                     // ⓘ abre o detalhe; Esc fecha
    assert.equal(await pg.locator("#detalhe:not([hidden])").count(), 1);
    await pg.keyboard.press("Escape");
    await primeiro.focus(); await pg.keyboard.press("Space");                          // Espaço seleciona no lugar
    await pg.keyboard.press("ArrowDown"); await pg.keyboard.press("ArrowUp");
    assert.equal(await primeiro.getAttribute("aria-checked"), "true");
    await pg.keyboard.press("ArrowDown");
    assert.equal(await primeiro.getAttribute("aria-checked"), "false");
    assert.equal(await pg.evaluate(() => document.activeElement.getAttribute("aria-checked")), "true");
    await pg.click("[data-acao=confirmar]");
    assert.equal(await tela(pg), "jornada:resumo");                                      // sem espera do carimbo
    assert.equal(await pg.evaluate(() => document.getElementById("carimbo").classList.contains("is-visible")), false);
  } finally { await navegador.close(); }
});

test("mobile abaixo de 520 px sem moldura e na largura toda; desktop com moldura (Lote 1)", { timeout: 60000 }, async () => {
  const navegador = await chromium.launch();
  try {
    for (const w of [390, 430, 1024]) {
      const pg = await (await navegador.newContext({ viewport: { width: w, height: 800 } })).newPage();
      await pg.goto(URL_);
      const r = await pg.evaluate(() => { const f = getComputedStyle(document.querySelector(".phone-frame")); return { scroll: document.documentElement.scrollWidth,
        largura: document.querySelector(".phone-frame").getBoundingClientRect().width, raio: f.borderTopLeftRadius, borda: f.borderTopWidth }; });
      assert.ok(r.scroll <= w, w + ": rolagem horizontal " + r.scroll);
      if (w < 520) { assert.equal(Math.round(r.largura), w); assert.equal(r.raio, "0px"); assert.equal(r.borda, "0px"); }
      else { assert.equal(Math.round(r.largura), 360); assert.notEqual(r.raio, "0px"); }
    }
  } finally { await navegador.close(); }
});
