// Testes de tela da carreira a 360 px, no Chromium. Rodar: node --test tests/carreira/*.test.js
const test = require("node:test"), assert = require("node:assert"), path = require("path");
let chromium; try { chromium = require("playwright").chromium; } catch (e) { chromium = null; }
// VISUAL=jornal roda a mesma suíte no visual opcional.
// Grava depois de abrir e recarrega: em file://, gravar por script na abertura pode apagar o resto do armazenamento.
if (chromium && process.env.VISUAL === "jornal") { const abre = chromium.launch.bind(chromium); chromium = { launch: async () => { const n = await abre(), nova = n.newPage.bind(n); n.newPage = async (o) => { const p = await nova(o), vai = p.goto.bind(p); let ja = false; p.goto = async (u) => { const r = await vai(u); if (ja) return r; ja = true; await p.evaluate(() => localStorage.setItem("demogracinha.perfil.v1", JSON.stringify({ som: 1, auto: 1, visual: 1, titulos: {}, recentes: {}, carreiras: [] }))); return p.reload(); }; return p; }; return n; } }; }
const URL_ = "file://" + path.join(__dirname, "..", "..", "public", "index.html");
// Primeira partida: estado, depois cidade, depois partido.
async function criar(pg, ver) { await pg.click("[data-a=criar]"); await pg.waitForSelector(".ufs"); if (ver) await ver(); await pg.click(".ufs button:nth-child(3)"); await pg.waitForSelector("#sug button"); if (ver) await ver(); await pg.click("#sug button"); if (ver) await ver(); await pg.click("[data-a=criar]"); }
for (const [w, h] of [[360, 640], [390, 844]]) test("uma carreira inteira a " + w + "x" + h, { skip: !chromium, timeout: 110000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: w, height: h }, reducedMotion: "reduce" }), erros = [];
  pg.on("pageerror", (e) => erros.push(e.message));
  try {
    await pg.goto(URL_); await pg.addStyleTag({ content: "* { animation: none !important; transition: none !important; }" });
    const olhar = () => pg.evaluate(() => {
      const r = [], a = document.getElementById("app").getBoundingClientRect();
      document.querySelectorAll("button, input").forEach((b) => { const q = b.getBoundingClientRect(); if (q.width && !b.classList.contains("seg") && (q.height < 43.5 || q.width < 43.5)) r.push("toque menor que 44 px: " + b.textContent + " " + q.width + "x" + q.height); if (q.right > a.right + 1 || q.left < a.left - 1) r.push("fora da tela: " + b.textContent); });
      document.querySelectorAll(".op, .pn .tx, .pn h2, .jor, .fato").forEach((e) => { if (e.scrollHeight > e.clientHeight + 3 && !e.querySelector(".fundo")) r.push("texto cortado: " + e.textContent); });
      document.querySelectorAll(".op").forEach((e) => { const x = e.querySelector(".ro"), p = e.querySelector(".pil"); if (x && p && (x.getBoundingClientRect().bottom > p.getBoundingClientRect().top + 2 || p.getBoundingClientRect().bottom > e.getBoundingClientRect().bottom + 1)) r.push("cartão apertado: " + e.textContent); });
      const p = document.getElementById("pn"); return { r, h: p ? p.getBoundingClientRect().height + "@" + p.getBoundingClientRect().top : null, largura: document.documentElement.scrollWidth };
    });
    const alturas = new Set(), falhas = new Set(), ver = async () => { const o = await olhar(); if (o.h) alturas.add(o.h); o.r.forEach((x) => falhas.add(x)); assert.ok(o.largura <= w); };
    await ver(); await pg.click("[data-a=nova]"); await ver(); await criar(pg, ver); await pg.waitForSelector(".urnaT"); await ver();
    await pg.click(".grade button:nth-child(9)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op");
    let fim = false;
    for (let i = 0; i < 400 && !fim; i++) {
      await ver(); const t = await pg.evaluate(() => { const s = __jogo.estado(); return s.tela.t; });
      if (t === "fim") { fim = true; break; }
      await pg.evaluate((k) => { const b = document.querySelector("#pn [data-a=segue]"); if (b) b.click(); else { const o = document.querySelectorAll(".ops .op"); o[k % o.length].click(); } }, i); await pg.waitForTimeout(12);
    }
    assert.ok(fim, "não chegou ao legado"); if (process.env.CAPTURA) await pg.screenshot({ path: process.env.CAPTURA + w + "fim.png", fullPage: true }); const [baixado] = await Promise.all([pg.waitForEvent("download"), pg.click("[data-a=compartilhar]")]); assert.equal(baixado.suggestedFilename(), "demogracinha.png"); if (process.env.CAPTURA) await baixado.saveAs(process.env.CAPTURA + w + "cartao.png"); assert.equal(alturas.size, 1, "o painel mudou de lugar: " + [...alturas]); assert.deepEqual([...falhas], []); assert.deepEqual(erros, []);
    await pg.reload(); assert.ok(await pg.isVisible("[data-a=nova]")); await pg.click("[data-a=estante]"); assert.ok(await pg.isVisible(".hist")); await pg.click("[data-a=capa]"); await pg.click("[data-a=nova]"); await pg.click("[data-a=criar]"); assert.ok(await pg.isVisible(".urnaT"), "nome e cidade deveriam estar guardados");
  } finally { await nav.close(); }
});
test("todas as cartas cabem no painel a 360x640", { skip: !chromium, timeout: 110000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 360, height: 640 }, reducedMotion: "reduce" });
  try {
    await pg.goto(URL_); await pg.addStyleTag({ content: "* { animation: none !important; transition: none !important; }" }); await pg.click("[data-a=nova]"); await criar(pg); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(9)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op");
    const ruins = await pg.evaluate(() => {
      const r = [], base = JSON.stringify(__jogo.estado()), C = __jogo.conteudo; let s = JSON.parse(base); __jogo.por(s);
      C.cartas.forEach((c) => { s = JSON.parse(base); s.tela = { t: "evento", id: c.id, k: "", ops: c.op.map((o, i) => i).slice(0, 3) }; __jogo.por(s);
        const x = document.querySelector(".pn .tx"), h = document.querySelector(".pn h2"); if (x.scrollHeight > x.clientHeight + 2) r.push(c.id + " texto"); if (h.scrollWidth > h.clientWidth + 1) r.push(c.id + " título");
        document.querySelectorAll(".ops .op").forEach((e, i) => { const a = e.querySelector(".ro").getBoundingClientRect(), p = e.querySelector(".pil").getBoundingClientRect(), t = e.querySelector(".ro"); if (a.bottom > p.top + 2 || p.bottom > e.getBoundingClientRect().bottom || t.scrollHeight > t.clientHeight + 2) r.push(c.id + " opção " + i); }); });
      return r;
    });
    assert.deepEqual(ruins, []);
  } finally { await nav.close(); }
});
test("a notícia espera o toque, e o toque atrasado não quebra", { skip: !chromium, timeout: 110000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 390, height: 700 } }), erros = []; pg.on("pageerror", (e) => erros.push(e.message));
  try {
    await pg.clock.install(); await pg.goto(URL_); await pg.click("[data-a=nova]"); await criar(pg); await pg.clock.runFor(500); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(9)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op");
    let autos = 0;
    for (let i = 0; i < 260; i++) {
      const t = await pg.evaluate(() => __jogo.estado().tela.t); if (t === "fim") break;
      if (t === "resultado") { await pg.clock.runFor(30000); autos++; assert.equal(await pg.evaluate(() => __jogo.estado().tela.t + !!document.querySelector(".seg")), "resultadotrue", "a notícia saiu sem toque"); await pg.evaluate(() => document.querySelector(".seg").click()); await pg.clock.runFor(500); continue; }
      else await pg.evaluate((k) => { const b = document.querySelector("#btA"); if (b) { b.disabled = false; b.click(); return; } const o = document.querySelectorAll(".ops .op"); o[k % o.length].click(); }, i);
      await pg.clock.runFor(4500); if (await pg.locator(".dados .seg").count()) { await pg.evaluate(() => document.querySelector(".dados .seg").click()); await pg.clock.runFor(4500); }
      const ok = await pg.evaluate(() => { const t = __jogo.estado().tela.t, seg = !!document.querySelector(".seg"), ap = !!document.querySelector("#btA"), op = document.querySelectorAll(".ops .op").length; return t === "fim" ? !!document.querySelector(".leg") : t === "resultado" ? seg : t === "apuracao" ? ap : t === "barra" || t === "dj" ? !!document.querySelector("#djA, .djb button") : op >= 2; });
      assert.ok(ok, "tela e estado diferentes no passo " + i); assert.deepEqual(erros, []);
    }
    assert.ok(autos > 5);
  } finally { await nav.close(); }
});
test("dados: a conta espera o toque, cabe na tela, e sair no meio não trava a partida", { skip: !chromium, timeout: 60000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 360, height: 640 } }), erros = []; pg.on("pageerror", (e) => erros.push(e.message));
  try {
    await pg.clock.install(); await pg.goto(URL_); await pg.click("[data-a=desafio]"); await pg.clock.runFor(500); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(4)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op"); const base = await pg.evaluate(() => JSON.stringify(__jogo.estado()));
    const rola = async () => { await pg.evaluate((b) => { const s = JSON.parse(b), C = __jogo.conteudo; s.camp = { o: { k: "disputar", id: "GOV" }, id: "GOV", b: 0, pl: [], q: [], n: 0, usou: [], dm: 1, xq: -1, adv: { n: "Epaminondas Barbalho Pinto", p: "MDB" }, u: 0.5 }; s.tela = Motor.telaDuelo(s, C, C.debate[0]); __jogo.por(s); document.querySelector("#pn .op").click(); }, base); await pg.clock.runFor(30000); };
    await rola(); assert.equal(await pg.locator(".dados .seg").count(), 1, "os dados saíram sem toque");
    if (process.env.CAPTURA) await pg.screenshot({ path: process.env.CAPTURA + "dados.png" });
    assert.ok(await pg.evaluate(() => { const v = document.querySelector(".dados"), a = v.getBoundingClientRect(), q = v.querySelector(".seg").getBoundingClientRect(); return v.scrollHeight <= v.clientHeight + 1 && q.bottom <= a.bottom && q.height + 18 >= 44; }));
    await pg.evaluate(() => document.querySelector(".dados .seg").click()); await pg.clock.runFor(5000); assert.equal(await pg.locator(".dados").count(), 0);
    await rola(); await pg.evaluate(() => { document.querySelector("#quem").click(); document.querySelector("[data-v=opcoes]").click(); document.querySelector(".gav [data-a=capa]").click(); }); await pg.clock.runFor(1000); await pg.click("[data-a=continuar]"); await pg.clock.runFor(1000);
    const antes = await pg.evaluate(() => JSON.stringify(__jogo.estado())); await pg.evaluate(() => (document.querySelector("#pn .seg") || document.querySelector("#pn .op")).click()); await pg.clock.runFor(3000); assert.notEqual(await pg.evaluate(() => JSON.stringify(__jogo.estado())), antes, "partida travada"); assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});
test("voltar à capa no meio de uma animação não gera erro", { skip: !chromium, timeout: 60000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 390, height: 844 } }), erros = []; pg.on("pageerror", (e) => erros.push(e.message));
  try {
    await pg.clock.install(); await pg.goto(URL_); await pg.click("[data-a=nova]"); await criar(pg); await pg.clock.runFor(500); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(3)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op");
    for (let i = 0; i < 14; i++) {
      await pg.evaluate((k) => { const b = document.querySelector("#pn [data-a=segue]"), o = document.querySelectorAll(".ops .op"); if (b && !b.disabled) b.click(); else if (o.length) o[k % o.length].click(); document.querySelector("#quem").click(); document.querySelector("[data-v=opcoes]").click(); document.querySelector(".gav [data-a=capa]").click(); }, i);
      await pg.clock.runFor(9000); assert.deepEqual(erros, []); await pg.click("[data-a=continuar]"); await pg.clock.runFor(9000); assert.deepEqual(erros, []);
    }
  } finally { await nav.close(); }
});
test("na Netlify, o rodapé fica livre para o selo e nenhum botão fica embaixo dele", { skip: !chromium, timeout: 60000 }, async () => {
  const nav = await chromium.launch(), html = require("fs").readFileSync(path.join(__dirname, "..", "..", "public", "index.html"), "utf8");
  try {
    for (const [w, h] of [[360, 640], [393, 703], [411, 731]]) {
      const pg = await nav.newPage({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
      await pg.route("**/*", (r) => r.request().url().endsWith(".app/") ? r.fulfill({ contentType: "text/html", body: html }) : r.abort());
      await pg.goto("https://demogracinha.netlify.app/"); const base = () => pg.evaluate(() => Math.max(...[...document.querySelectorAll("button:not(.dock button)")].map((b) => b.getBoundingClientRect()).filter((q) => q.width && q.top < innerHeight).map((q) => Math.min(q.bottom, document.getElementById("app").getBoundingClientRect().bottom))));
      const ver = async () => { assert.ok(await base() <= h - 56, "botão sob o selo"); assert.deepEqual(await pg.evaluate(() => [...document.querySelectorAll(".dock button")].map((b) => b.getBoundingClientRect()).filter((q) => q.right > innerWidth - 190 || q.width < 43.5 || q.height < 43.5 || q.bottom > innerHeight).length), 0, "atalho sob o selo"); };
      await ver(); await pg.click("[data-a=nova]"); await ver(); await criar(pg, ver); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(2)"); await ver(); if (process.env.CAPTURA) await pg.screenshot({ path: process.env.CAPTURA + w + "a.png" });
      await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op"); await ver(); if (process.env.CAPTURA) await pg.screenshot({ path: process.env.CAPTURA + w + "b.png" }); await pg.close();
    }
  } finally { await nav.close(); }
});
test("toda pergunta de debate e toda promessa cabem no painel a 360x640", { skip: !chromium, timeout: 60000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 360, height: 640 }, reducedMotion: "reduce" });
  try {
    await pg.goto(URL_); await pg.click("[data-a=nova]"); await criar(pg); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(9)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op");
    assert.deepEqual(await pg.evaluate(() => {
      const r = [], base = JSON.stringify(__jogo.estado()), C = __jogo.conteudo, adv = { n: "Epaminondas Trindade Lobo", p: "PT" };
      const ver = (id) => { const x = document.querySelector(".pn .tx"); if (x.scrollHeight > x.clientHeight + 2) r.push(id + " texto"); document.querySelectorAll(".ops .op").forEach((e, i) => { const t = e.querySelector(".ro"), p = e.querySelector(".pil").getBoundingClientRect(); if (t.getBoundingClientRect().bottom > p.top + 2 || p.bottom > e.getBoundingClientRect().bottom + 1 || t.scrollHeight > t.clientHeight + 2) r.push(id + " opção " + i); }); };
      C.debate.forEach((q) => { const s = JSON.parse(base); s.camp = { id: "PREF", adv, pl: [], q: [], usou: [], b: 0 }; s.tela = { t: "debate", id: q.id, n: 2, pl: [1], adv, ops: q.r.map((x) => ({ eixo: x[1], p: 55, rep: 1 })) }; __jogo.por(s); ver(q.id); });
      C.promessas.forEach((q) => { const s = JSON.parse(base), o = { k: q.k, n: q.n, ic: q.ic, b: 2, meta: 45, mais: 12 }; s.camp = { id: "GOV", pl: [], q: [], usou: [], b: 0 }; s.tela = { t: "promessa", id: "GOV", ops: [o, o, { k: "nada" }] }; __jogo.por(s); ver(q.n); });
      return r;
    }), []);
  } finally { await nav.close(); }
});
test("carta com o maior nome possível cabe a 360x640", { skip: !chromium, timeout: 60000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 360, height: 640 } });
  try {
    await pg.goto(URL_); await pg.click("[data-a=desafio]"); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(4)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op");
    assert.deepEqual(await pg.evaluate(() => { const r = [], b = JSON.stringify(__jogo.estado()), nm = "Epaminondas Barbalho Pinto"; for (const c of __jogo.conteudo.cartas.filter((x) => /\{/.test(x.t + x.d))) { const s = JSON.parse(b); for (const k in s.elenco) if (k !== "filho") s.elenco[k] = nm; s.titular = nm; s.antigo = { n: nm, g: "Nome de avenida" }; s.tela = { t: "evento", id: c.id, k: "", ops: c.op.map((_, i) => i) }; __jogo.por(s); const h = document.querySelector(".pn h2"), x = document.querySelector(".pn .tx"); if (h.scrollWidth > h.clientWidth + 1) r.push(c.id + " título"); if (x.scrollHeight > x.clientHeight + 2) r.push(c.id + " texto"); } return r; }), []);
  } finally { await nav.close(); }
});
test("telas novas cabem a 360x640: apadrinhar, chapa, por fora, cláusula, roleta e redes", { skip: !chromium, timeout: 60000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, reducedMotion: "reduce" }), erros = []; pg.on("pageerror", (e) => erros.push(e.message));
  const foto = async (n) => { if (process.env.CAPTURA) await pg.screenshot({ path: process.env.CAPTURA + n + ".png" }); };
  try {
    await pg.goto(URL_); await foto("capa"); await pg.click("[data-a=nova]"); await pg.click("[data-a=ritmo][data-v='2']"); await pg.click("[data-a=gen][data-v=f]"); assert.equal(await pg.getAttribute("[data-a=gen][data-v=f]", "aria-pressed"), "true");
    for (const f of ["i50", "i65", "i35", "i24", "i18", "i15"]) { await pg.click(`[data-a=faixa][data-v=${f}]`); await foto("criar-" + f); const x = await pg.evaluate(() => [document.querySelector(".tela").scrollHeight, document.querySelectorAll(".org button").length, [...document.querySelectorAll(".org button")].filter((b) => b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent), document.querySelectorAll(".org .on:not(.nao)").length]); assert.deepEqual([x[0] <= 642, ...x.slice(1)], [true, 20, [], 1], f + " " + x);
      const alta = await pg.evaluate(() => { const r = []; [...document.querySelectorAll(".org button:not(.nao)")].map((b) => b.dataset.v).forEach((v) => { document.querySelector(`[data-a=org][data-v=${v}]`).click(); const h = document.querySelector(".tela").scrollHeight; if (h > 642) r.push(v + " " + h); }); return r; }); assert.deepEqual(alta, [], f); }
    await pg.dispatchEvent("[data-a=org][data-v=medico]", "click"); assert.match(await pg.evaluate(() => document.body.innerText), /Só a partir dos 24 anos/); assert.equal(await pg.getAttribute("[data-a=org][data-v=medico]", "aria-pressed"), "false"); await pg.click("[data-a=faixa][data-v=i24]"); await criar(pg); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(4)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op");
    const n = await pg.evaluate(() => {
      const r = [], base = JSON.stringify(__jogo.estado()), C = __jogo.conteudo, ver = (id) => { const x = document.querySelector(".pn .tx"); if (x.scrollHeight > x.clientHeight + 2) r.push(id + " texto"); const h = document.querySelector(".pn h2"); if (h.scrollWidth > h.clientWidth + 1) r.push(id + " título"); document.querySelectorAll(".ops .op").forEach((e, i) => { if (e.scrollHeight > e.clientHeight + 3) r.push(id + " cartão " + i); const q = e.getBoundingClientRect(), t = e.querySelector(".ro"), p = e.querySelector(".pil"); if (t.scrollHeight > t.clientHeight + 2 || (p && (p.getBoundingClientRect().bottom > q.bottom + 1 || (e.querySelector(".ds").getBoundingClientRect().bottom > p.getBoundingClientRect().top + 2)))) r.push(id + " opção " + i + " " + e.textContent); }); };
      const por = (id, tela, f) => { const s = JSON.parse(base); s.camp = { id: "PREF", b: 0, pl: [], q: [], usou: [] }; s.tela = tela; if (f) f(s); __jogo.por(s); ver(id); };
      por("adota", { t: "adota", ops: [{ k: "af", n: "Epaminondas Trindade Lobo", tr: "ambicioso" }, { k: "af", n: "Wanderley Monteverde", tr: "tecnico" }, { k: "so" }] });
      por("chapa", { t: "chapa", id: "VPREF", tit: { n: "Epaminondas Trindade Lobo", p: "SOLIDARIEDADE", f: 0.5 }, ops: [{ k: "rua", b: 7, e: { sau: -6, cx: -4, nome: 6 } }, { k: "pasta", b: -5, e: { base: 9, part: 5, obra: 1 } }, { k: "calado", b: 0, e: { base: 3, pop: -2 } }] });
      C.porfora.forEach((x, i) => por("porfora " + i, { t: "porfora", id: "PREF", ops: [{ k: "pf", x: i, p: 42, mais: 12 }, { k: "pf", x: i, p: 42, mais: 12 }, { k: "limpa" }] }));
      por("clausula", { t: "convP", clau: 1, ops: [{ k: "partido", id: "REPUBLICANOS", x: "vaga" }, { k: "partido", id: "UNIAO", x: "palanque" }, { k: "ficar" }] }, (s) => { s.partido = "SOLIDARIEDADE"; });
      const f = ["sequela", "fim", "repouso", "milagre", "sequela", "fim", "repouso", "sequela"]; por("roleta", { t: "roleta", ops: [{ k: "gira", f }, { k: "opera", f }, { k: "parar" }] });
      return r;
    }); assert.deepEqual(n, []);
    if (process.env.CAPTURA) for (const [k, tela] of Object.entries({ adota: { t: "adota", ops: [{ k: "af", n: "Jandira Cruz Alta", tr: "fiel" }, { k: "af", n: "Genésio Mourisco", tr: "ambicioso" }, { k: "so" }] }, chapa: { t: "chapa", id: "VPREF", tit: { n: "Zuleica Pontual", p: "PSD", f: 0.5 }, ops: [{ k: "rua", b: 7, e: { sau: -6, cx: -4, nome: 6 } }, { k: "pasta", b: -5, e: { base: 9, part: 5, obra: 1 } }, { k: "calado", b: 0, e: { base: 3, pop: -2 } }] }, porfora: { t: "porfora", id: "PREF", ops: [{ k: "pf", x: 1, p: 34, mais: 9 }, { k: "pf", x: 7, p: 38, mais: 11 }, { k: "limpa" }] }, clau: { t: "convP", clau: 1, ops: [{ k: "partido", id: "PSB", x: "vaga" }, { k: "partido", id: "PDT", x: "palanque" }, { k: "ficar" }] }, roleta: { t: "roleta", ops: [{ k: "gira", f: ["sequela", "fim", "repouso", "milagre", "sequela", "fim", "repouso", "sequela"] }, { k: "opera", f: ["sequela", "fim", "repouso", "milagre", "sequela", "repouso", "milagre", "milagre"] }, { k: "parar" }] }, externa: { t: "evento", id: "w-tarifa", k: "ext", ops: [0, 1, 2] } })) { await pg.evaluate((t) => { const s = __jogo.estado(); s.camp = { id: "PREF", b: 0 }; s.tela = t; if (t.id === "w-tarifa") s.cargo.id = "PRES"; __jogo.por(s); }, tela); await pg.waitForTimeout(80); await foto(k); }
    await pg.evaluate(() => { const s = __jogo.estado(); s.camp = null; s.cargo.id = "profissao"; s.tela = { t: "evento", id: __jogo.conteudo.cartas.find((c) => c.o.length >= 14 && !c.k && !c.so).id, k: "", ops: [0, 1] }; s.postou = null; __jogo.por(s); });
    await pg.click("[data-a=redes]"); await foto("redes"); assert.match(await pg.locator(".gav").innerText(), /seguidores/); assert.equal(await pg.locator(".posts button").count(), 0); await pg.click(".gav .qd"); assert.ok(await pg.isVisible(".op"));
    assert.equal(await pg.locator(".dock [data-a=ritmo]").count(), 0); assert.equal(await pg.evaluate(() => __jogo.estado().ritmo), 2); await pg.click(".dock [data-a=trocar]"); await pg.click(".grade button:nth-child(9)"); await pg.click("[data-a=confirma]"); assert.ok(await pg.isVisible(".dock")); await pg.click(".dock [data-a=trocar]"); assert.equal(await pg.locator(".grade").count(), 0); assert.match(await pg.locator("body").innerText(), /já trocou de partido/); assert.deepEqual(erros, []);
    await pg.evaluate(() => { const s = __jogo.estado(); s.linha.push(s.linha[0]); }); await pg.reload(); await pg.click("[data-a=desafio]"); await pg.waitForSelector(".urnaT"); assert.match(await pg.evaluate(() => __jogo.estado().semente), /^dia-/); assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});
test("frentes da oposição e momentos absurdos cabem a 360x640 e a jogada animada chega ao resultado", { skip: !chromium, timeout: 170000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2 }), erros = []; pg.on("pageerror", (e) => erros.push(e.message));
  try {
    await pg.goto(URL_); await pg.click("[data-a=nova]"); await criar(pg); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(4)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op");
    const base = await pg.evaluate(() => JSON.stringify(__jogo.estado())), por = (k, fr, x, n) => pg.evaluate(([b, k, fr, x, n]) => { const s = JSON.parse(b); s.elenco.rival = "Epaminondas Barbalho Pinto"; s.nome = "Maria das Dores Teste"; s.roteiro = [{ k: "destino" }]; s.cargo = { id: "VER", ini: 2027, fim: 2031, man: 1 }; s.linha[0].cargo = "VER"; if (fr) { s.fr = fr; s.tela = Motor.telaFrente(s, __jogo.conteudo); } else { s.abs = { k, q: 1, f: 1 }; s.tela = Motor.telaAbs(s, __jogo.conteudo, n, x); } __jogo.por(s); document.getAnimations().forEach((a) => { try { a.finish(); } catch (e) { a.cancel(); } }); const r = [], h = document.querySelector(".pn h2"), t = document.querySelector(".pn .tx"), fx = document.querySelector(".pn .fx"), p = document.getElementById("pn").getBoundingClientRect(); if (h.scrollWidth > h.clientWidth + 1) r.push("título"); if (t.scrollHeight > t.clientHeight + 2) r.push("texto"); if (fx.scrollWidth > fx.clientWidth + 1 || fx.clientHeight > 34) r.push("faixa"); const v = document.querySelector(".telep"); if (v && v.scrollHeight > v.clientHeight + 1) r.push("tele"); document.querySelectorAll(".ops .op").forEach((e) => { const q = e.getBoundingClientRect(); if (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1 || q.height < 44 || q.bottom > p.bottom) r.push("botão " + e.textContent + q.height); const ro = e.querySelector(".ro"); if (ro.scrollHeight > ro.clientHeight + 2) r.push("rótulo " + ro.textContent); }); return r; }, [base, k, fr, x, n]);
    const casos = [...["cpi", "base", "reduto", "dossie", "legenda", "video"].flatMap((pl) => [0, 1, 2].map((v) => [pl, { k: "plano", pl, p: 1 + (v ? 1 : 0), neg: 0, v }])), ...[0, 1, 2, 3, 4].flatMap((v) => [0, 1, 2].map((n) => ["tele", null, { v, fr: n ? "Good morning! Eu trago Coca sem corante and também " : "" }, n])), ["cabo", { k: "cabo", n: 6, v: 0 }], ["cassa", { k: "cabo", n: 2, v: 1 }], ["pastel", null, null, 0], ["pastel", null, null, 3], ["tele", null, null, 0], ["tele", null, { fr: "Prometo duas sextas por semana contra o calor de agosto " }, 2], ["jingle", null, null, 0], ["jingle", null, { c: [1] }, 1], ["jingle", null, { c: [1, 1] }, 2], ["jegue", null, null, 0], ["jegue", null, { j: 0 }, 1], ["tesoura", null, null, 0], ["tesoura", null, null, 3]], ruins = [];
    for (const [k, fr, x, n] of casos) {
      (await por(k, fr, x, n)).forEach((r) => ruins.push(k + (n || "") + ": " + r)); if (process.env.CAPTURA) { await pg.waitForTimeout(700); await pg.screenshot({ path: process.env.CAPTURA + "z-" + k + (n || "") + ".png" }); }
      await pg.click(".ops .op"); await pg.waitForFunction(() => ["resultado", "abs"].includes(__jogo.estado().tela.t) && !document.querySelector(".op.sel"), null, { timeout: 8000 });
      if (fr || (k === "jegue" && n) || (k === "tele" && n === 2) || (k === "jingle" && n === 2)) { await pg.waitForSelector(".jor"); const c = await pg.evaluate(() => { const j = document.querySelector(".jor"), p = document.getElementById("pn"); return j.scrollHeight > j.clientHeight + 3 || p.scrollHeight > p.clientHeight + 3; }); if (c) ruins.push(k + " manchete"); if (process.env.CAPTURA && k === "tele") await pg.screenshot({ path: process.env.CAPTURA + "z-tele-fim.png" }); }
    }
    assert.deepEqual(ruins, []); assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});
test("compartilhar antes de a imagem ficar pronta não perde o toque", { skip: !chromium, timeout: 60000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 360, height: 640 }, reducedMotion: "reduce" });
  try {
    await pg.addInitScript(() => { const f = HTMLCanvasElement.prototype.toBlob; HTMLCanvasElement.prototype.toBlob = function (g, t) { setTimeout(() => f.call(this, g, t), 1200); }; });
    await pg.goto(URL_); await pg.click("[data-a=nova]"); await criar(pg); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(9)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op");
    for (let i = 0; i < 400 && (await pg.evaluate(() => __jogo.estado().tela.t)) !== "fim"; i++) await pg.evaluate((k) => { const b = document.querySelector("#pn [data-a=segue]"), o = document.querySelectorAll(".ops .op"); (b || o[k % o.length]).click(); }, i);
    const [d] = await Promise.all([pg.waitForEvent("download", { timeout: 15000 }), pg.click("[data-a=compartilhar]")]); assert.equal(d.suggestedFilename(), "demogracinha.png");
  } finally { await nav.close(); }
});

test("descoberta, Supremo, cassação por cargo e faixa presidencial cabem a 360x640", { skip: !chromium, timeout: 60000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, reducedMotion: "reduce" }), erros = []; pg.on("pageerror", (e) => erros.push(e.message));
  const foto = async (n) => { if (process.env.CAPTURA) await pg.screenshot({ path: process.env.CAPTURA + n + ".png" }); };
  try {
    await pg.goto(URL_); await pg.click("[data-a=nova]"); await criar(pg); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(4)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op");
    const base = await pg.evaluate(() => JSON.stringify(__jogo.estado())), ruins = [];
    const por = async (id, tela, cargo, x) => {
      await pg.evaluate(([b, t, c, x]) => { const s = Object.assign(JSON.parse(b), x || {}); s.tela = t; if (c) { s.cargo = { id: c, ini: s.ano, fim: s.ano + 3, man: 1 }; s.linha[s.linha.length - 1].cargo = c; } __jogo.por(s); }, [base, tela, cargo, x]);
      await pg.evaluate(() => document.getAnimations().forEach((a) => a.finish())); await foto(id); ruins.push(...await pg.evaluate((id) => { const r = [], p = document.getElementById("pn"); if (!p) return r; const q = p.getBoundingClientRect(); [".tx", "h2", ".anos"].forEach((k) => { const e = p.querySelector(k); if (e && (e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 1)) r.push(id + " " + k); }); p.querySelectorAll(".op").forEach((e, i) => { const b = e.getBoundingClientRect(); if (e.scrollHeight > e.clientHeight + 2 || b.bottom > q.bottom - 6 || b.height < 43.5) r.push(id + " opção " + i + " " + Math.round(b.height)); const f = [...e.children].map((k) => k.getBoundingClientRect()).filter((k) => k.height); f.forEach((k, j) => { if (k.top < b.top - 1 || k.left < b.left - 1 || (j && k.top < f[j - 1].bottom - 2)) r.push(id + " sobreposto " + i); }); e.querySelectorAll(".ro, .ds").forEach((k) => { if (k.scrollHeight > k.clientHeight + 2) r.push(id + " corta " + i + " " + k.textContent); }); }); return r; }, id));
    };
    for (const k of ["terras", "presal", "margem", "hidro"]) {
      const ts = await pg.evaluate(([b, k]) => { const C = __jogo.conteudo; let s = JSON.parse(b), l = []; s.cargo = { id: "PRES", ini: s.ano, fim: s.ano + 3, man: 1 }; do { s.tela = Motor.telaTesouro(s, C); } while (s.tela.k !== k); const ps = (t) => l.push(JSON.parse(JSON.stringify(t))); ps(s.tela); s = Motor.agir(s, { i: 2 }, C).S; ps(s.tela); for (const g of [3, 0, 2]) { const x = s.tela.m.indexOf(g); s = Motor.agir(s, { i: s.tela.ops.findIndex((o) => o.x === x) }, C).S; ps(s.tela); } s = Motor.agir(s, { i: s.tela.ops.length - 1 }, C).S; ps(s.tela); return l; }, [base, k]);
      assert.deepEqual(ts.map((t) => t.f), ["socio", "furo", "furo", "furo", "furo", "dest"]); for (const [n, t] of ts.entries()) await por("tes-" + k + n, t, "PRES");
    }
    { const tx = () => pg.evaluate(() => document.querySelector("#pn .fx").textContent + " " + document.querySelector("#pn .tx").textContent), f = { k: "ficar", id: "apoios", ic: "relogio" }, sai = { k: "aposentar", ic: "casa" }, d = { t: "destino", ano: 2028, mun: 1, vence: 0, opx: 0, ineleg: 0 };
      await por("passo-meio", Object.assign({ ops: [f, sai, { k: "ficar", id: "projeto", ic: "relogio" }] }, d), "SEN"); assert.match(await tx(), /A cadeira é sua até/); assert.doesNotMatch(await tx(), /Eleição|mira/);
      await por("passo-fora", Object.assign({ ops: [{ k: "posto", id: "memorias", ic: "livro" }, sai, { k: "ficar", ic: "relogio" }] }, d), "profissao"); assert.doesNotMatch(await tx(), /Eleição/);
      await por("passo-nomeado", Object.assign({ ops: [{ k: "ficar", ic: "relogio" }, sai, { k: "sair", ic: "porta" }] }, d), "banco-central"); assert.match(await tx(), /Fica ou muda de vida/);
      await por("passo-urna", Object.assign({ ops: [{ k: "disputar", id: "PREF", p: 40 }, f, sai] }, d), "SEN"); assert.match(await tx(), /Eleição municipal de 2028/); }
    for (const n of [1, 2]) await por("fimcargo-" + n, { t: "destino", ops: [{ k: "sair", ic: "porta" }, { k: "aposentar", ic: "casa" }, { k: "posto", id: "memorias", ic: "livro" }], fimN: n, ano: 2068, ineleg: n === 1 ? 2069 : 0 }, "banco-central");
    await por("toga-1", { t: "toga", k: "sabatina", ops: [{ r: "Citar a lei", p: 60 }, { r: "Elogiar 81 senadores", p: 70 }, { r: "Dizer o que pensa", p: 40 }] }, "FED");
    await por("toga-2", { t: "toga", k: "tempo", ops: [["Renunciar cedo", 4], ["Aposentar no prazo", 22], ["Ficar até o limite", 32]].map(([r, n]) => ({ r, n, ate: 2041 + n, idd: 43 + n })) }, "FED");
    await por("toga-3", { t: "toga", k: "salto", de: 2041, ate: 2073, idd: 75, man: [[2043, "Epaminondas Trindade e colega se chamam de Vossa Excelência durante uma briga feia"], [2047, "Boneco inflável de Epaminondas Trindade fura na Esplanada, e os dois lados comemoram"], [2055, "Taxista de Brasília passa a citar voto de Epaminondas Trindade sem errar o artigo"]], ops: [{ r: "Pendurar a toga" }] }, "FED");
    const longo = await pg.evaluate(() => __jogo.conteudo.postos.filter((p) => ["nmu", "nes", "nfe", "est"].includes(p.c)).map((p) => (p.n + "").split("|")).flat().sort((a, b) => b.length - a.length)[0]); assert.ok(longo.length > 20, longo);
    for (const man of [0, 1]) await por("exonerado-" + man, { t: "recomeco", motivo: "exonerado", de: longo, man, ops: ["palestras", "instituto", "min-ri"].map((id) => ({ k: "posto", id, ic: "livro" })) }, "profissao");
    for (const m of await pg.evaluate(() => Object.keys(Motor.POSF))) await por("posf-" + m, { t: "recomeco", motivo: m, ops: ["professor-uni", "instituto", "min-ri"].map((id) => ({ k: "posto", id, ic: "livro" })) }, "profissao");
    await por("toga-4", { t: "recomeco", motivo: "toga", ops: ["min-justica", "memorias", "movimento"].map((id) => ({ k: "posto", id, ic: "livro" })) }, "profissao");
    for (const c of ["SEN", "GOV"]) { const L = c === "SEN"; await por("cassa-" + c, { t: "frente", k: "cassa", n: 2, ops: [{ k: "voto", r: "Enfrentar a votação", d: "51% de ficar no cargo", p: 51 }, { k: "compra", r: L ? "Trocar votos no corredor" : "Liberar emendas", d: "69%, e deixa rastro", p: 69 }, { k: "sai", r: "Renunciar antes", d: "Perde só o cargo" }] }, c); }
    await por("destino-opo", { t: "destino", mun: 0, ano: 2030, vence: 0, opx: 22, ineleg: 0, ops: [{ k: "disputar", id: "GOV", p: 12, custo: "renuncia", ic: "predio" }, { k: "posto", id: "stf", ic: "balanca" }, { k: "ficar", id: "obras", ic: "relogio" }] }, "PREF");
    const linha = await pg.evaluate((b) => JSON.parse(b).linha, base), L = (cargo, ano, o) => Object.assign({}, linha[0], { cargo, ano, idade: ano - 1992, fechada: 1, feitos: 2, cac: 60, ev: [], res: 1, votos: 90000 }, o);
    await por("fim-pres", { t: "fim", motivo: "aposentadoria", grau: "Cratera na Lua", pts: 160, sonho: 0, titulos: ["utopia", "presidente", "kombi"], topo: "PRES", fama: "iniciante", votos: 9e7, cac: 96 }, "PRES", { linha: [L("VER", 2027), L("GOV", 2031), L("PRES", 2035), L("PRES", 2037)] });
    const [arq] = await Promise.all([pg.waitForEvent("download"), pg.click("[data-a=compartilhar]")]); if (process.env.CAPTURA) await arq.saveAs(process.env.CAPTURA + "cartao-pres.png");
    assert.deepEqual(ruins, []); assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});

test("página aberta há dias avisa que saiu versão nova, e só quando saiu", { skip: !chromium, timeout: 60000 }, async () => {
  const nav = await chromium.launch(), html = require("fs").readFileSync(require("path").join(__dirname, "..", "..", "public", "index.html"), "utf8"), v = html.match(/var VERSAO = "(\w+)"/)[1];
  try {
    for (const [resp, espera] of [["abcdef012345", 1], [v, 0], ["<html>erro", 0]]) {
      const pg = await nav.newPage({ viewport: { width: 360, height: 640 } }); await pg.route("**/*", (r) => r.fulfill(r.request().url().endsWith("versao.txt") ? { contentType: "text/plain", body: resp } : { contentType: "text/html; charset=utf-8", body: html }));
      await pg.goto("http://jogo.teste/"); await pg.waitForTimeout(2200); assert.equal(await pg.locator("#nova-v").count(), espera, resp);
      if (espera) { assert.ok((await pg.locator("#nova-v").boundingBox()).height >= 44); await pg.click("#nova-v"); await pg.waitForLoadState(); assert.equal(await pg.locator("#nova-v").count(), 0); } await pg.close();
    }
  } finally { await nav.close(); }
});

test("encenações cabem a 360x640 e respondem ao toque", { skip: !chromium, timeout: 60000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, reducedMotion: "reduce" }), erros = []; pg.on("pageerror", (e) => erros.push(e.message));
  try {
    await pg.goto(URL_); await pg.click("[data-a=desafio]"); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(4)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op"); const base = await pg.evaluate(() => JSON.stringify(__jogo.estado())), ruins = [];
    const grs = ["gato0", "gato3", "gato5", "gdado", "gmala0", "gmala4", "gbusca", "cerco", "Ggato", "Ggdado", "Ggmala", "Ggbusca", "Gcerco"].map((v) => ["gr", v]).concat([...Array(32).keys()].map((n) => ["esq", n]));
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) grs.push(["gr", "fala" + f + k]);
    grs.push(["gr", "reg"]);
    for (const v of [0, 1, 2, 3]) grs.push(["arc", "posta" + v]); (await pg.evaluate(() => Object.keys(Motor.SIT))).forEach((q) => grs.push(["arc", "posta:" + q]));
    for (let v = 0; v < 5; v++) grs.push(["arc", "band" + v], ["arc", "volta" + v + "0"], ["arc", "volta" + v + "1"], ["arc", "print" + v + "0"], ["arc", "print" + v + "1"]);
    for (const e of ["PREF", "GOV", "PRES"]) for (let v = 0; v < 4; v++) grs.push(["arc", "proj" + e + v], ["arc", "verba" + e + v], ["arc", "reta" + e + v]);
    for (const p of ["c", "d", "j"]) for (const v of [2, 3, 4]) grs.push(["arc", "turma" + p + v]);
    for (const p of ["rel", "con"]) for (const v of [0, 1, 2]) grs.push(["arc", "cpi" + p + v]);
    const nvs = [["bct", 0], ["orca", 0], ["orca", 1], ["reforma", 0], ["reforma", 1], ["reforma", 2], ["lista", 0], ["lista", 1], ["lista", 2], ["saba", 0], ["inc", 0], ["inter", 0], ["inter", 1], ["inter", 2], ["para", 0]].concat([...Array(15).keys()].map((n) => ["questao", n])).map((v) => ["nv", v]);
    const casos = grs.concat(nvs, [["fuga", 0], ["fuga", 1], ["exil", 0], ["exil", 1], ["exil", 2], ["saude", 0]]).concat([["apoio", 0], ["apoio", 1], ["danca", 0], ["danca", 1], ["danca", 2], ["danca", 3]], [0, 1, 2, 3, 4, 5, 6].map((n) => ["op6", n]), [0, 1, 2, 3, 4].map((n) => ["duas", n]), ["out", "sal", "fe", "vil"].map((k) => ["nasce", k]), [1, 2, 3, 4].map((f) => ["caso", f]), ["carav0", "carav1", "carav2", ..."0123456789".split("").map((x) => "enc" + x), ..."012345".split("").map((x) => "cri" + x), "cri6", "truco", "seis", "vaza", "vaza2", "cinco", "pesq"].map((k) => [k, 0]), ["PREF", "GOV", "PRES"].flatMap((c) => [[c, 0], [c, 1]]).map((x) => ["colig", x]), [0, 1, 2, 3, 4].map((i) => ["inu", i]), ["junina", "mudo", "resposta", "vazio", "apagao"].map((k) => ["debx", k]), [0, 1, 2].map((n) => ["cadeira", n]), [0, 1, 2, 3, 4, 5].map((n) => ["sorte", n]), Array.from({ length: 20 }, (_, n) => ["decreto", n]), Array.from({ length: 12 }, (_, n) => ["duelo", n]), [["mesa", 0], ["mesa", 1], ["sigla", 0], ["muda", 0]]);
    for (const [k, v] of casos) {
      const r = await pg.evaluate(([b, k, v]) => {
        const s = JSON.parse(b), C = __jogo.conteudo, nm = "Epaminondas Barbalho Pinto"; for (const q in s.elenco) if (q !== "filho") s.elenco[q] = nm; s.camp = { id: "GOV", o: { k: "disputar", id: "GOV" }, b: 0, pl: [1], q: [], n: 1, usou: [], adv: { n: nm, p: "MDB" }, xq: 1 }; s.tri = null; s.arq = null; s.st.cx = 60; let t; const r0 = [];
        if (k === "fuga") { s.st.risco = v ? 80 : 20; t = Motor.telaFuga(s, C); }
        if (k === "exil") { s.exil = { k: v % 2 ? "florida" : "paraguai", n: v, a: 1 + v * 2, p: 1 + v }; s.gov.f.al = v === 1 ? 1 : -1; t = Motor.telaExil(s, C); } if (k === "saude") { const f = ["fim", "sequela", "repouso", "milagre", "fim", "sequela", "repouso", "fim"]; t = { t: "roleta", ops: [{ k: "gira", f }, { k: "opera", f }, { k: "parar" }] }; }
        if (k === "apoio") { s.semente = "a" + v; s.camp.u = 0.5; Motor.primeiroTurno(s, C); s.camp.t1.forEach((x, j) => { x.n = "Epaminondas Barbalho Pinto"; if (!j) x.p = "SOLIDARIEDADE"; }); t = Motor.telaApoio(s, C); }
        if (k === "arc") {
          const n = +v.slice(-1), ks = Object.keys(Motor.BAND), nm = "Marechal Gabriel Higa"; s.semente = "arc" + v; for (const f in s.rng) s.rng[f] += n * 7919;
          if (/^posta/.test(v)) { if (n) s.historia.push({ ano: s.ano, t: "x", r: "x", ic: "ok", m: "Prefeitura de Vila Bela da Santíssima Trindade inaugura a ponte antes do rio, e a oposição atravessa a nado" }); t = Motor.telaPosta(s, C, v.split(":")[1] || "noticia"); }
          if (/^band/.test(v)) { s.band = ks.filter((_, i) => i !== n).map((q) => ({ k: q })); t = Motor.telaBand(s, C); }
          if (/^(volta|print)/.test(v)) { const q = +v.slice(-2, -1); s.cargo = { id: ks[q] === "reeleicao" ? "PRES" : "GOV", ini: 2041, fim: 2044, man: 1 }; s.ciclo = 12; s.band = [{ k: ks[q], v: n, q: 1, ano: 2029, cargo: "VER" }]; t = Motor.telaVolta(s, C); if (/^print/.test(v)) { s.tela = t; t = Motor.agir(s, { i: 1 }, C).S.tela; } }
          if (/^(proj|verba|reta)/.test(v)) { const e = v.match(/PREF|GOV|PRES/)[0], K = Motor.PROJ[e][n][0]; s.cargo = { id: e, ini: s.ano, fim: s.ano + 3, man: 1 }; t = Motor.telaProj(s, C); if (/^verba/.test(v)) { t.ops[0].k = K; s.tela = t; t = Motor.agir(s, { i: 0 }, C).S.tela; s.bd = { k: K, id: e, fim: s.cargo.fim, av: 48 }; } if (/^reta/.test(v)) { s.bd = { k: K, id: e, fim: s.cargo.fim, av: 92 }; t = Motor.telaReta(s, C); } }
          if (/^turma/.test(v)) { s.cargo = { id: n === 4 ? "PRES" : "GOV", ini: s.ano, fim: s.ano + 3, man: 1 }; s.turma = [{ n: nm, p: v.slice(-2, -1), nv: n, ano: s.ano - 20 }]; t = Motor.telaTurma(s, C); }
          if (/^cpi/.test(v)) { s.cpi = { p: v.slice(3, 6), n, s: n, t: "da Merenda Invisível" }; t = Motor.telaCpi(s, C); }
        }
        if (k === "op6") { t = Motor.telaOp6(s, C, { f: Math.min(2, v >> 1), n: v % 7, m: ["", "", "A defesa chega antes do café e cobra a corrida.", "O vaso devolveu tudo, em ordem alfabética.", "Acharam 4 mil mensagens de bom-dia. E outras.", "O café acabou, e a paciência também.", ""][v] }); }
        if (k === "duas") { s.semente = "d" + v; for (const f in s.rng || {}) s.rng[f] += v * 991; t = Motor.telaDuas(s, C); if (v > 2) { s.tela = t; t = Motor.agir(s, { i: v === 3 ? 2 : 1 }, C).S.tela; } }
        if (k === "nasce") { s.obs = { p: {}, r: {} }; s.obs.r[v] = C.cartas.reduce((a, c) => c.t.length > a.length && !c.t.includes("{") ? c.t : a, ""); t = Motor.telaTri(s, C, v); }
        if (k === "caso") { s.caso = { n: nm, f: v, x: 3, q: 1 }; t = Motor.telaCaso(s, C); }
        if (/^(carav|enc)/.test(k)) { s.camp.id = "PRES"; s.uf = "SP"; s.clima = k === "carav1" ? "recessao" : k === "carav2" ? "antipolitica" : "calmaria"; t = Motor.telaCarav(s, C); if (/^enc/.test(k)) { s.tela = t; s.encJa = Motor.ENC.map((_, q) => q).filter((q) => q !== +k[3]); const y = Motor.agir(s, { i: 2 }, C).S; s.camp = y.camp; t = y.tela; } }
        if (/^cri/.test(k)) { const q = +k[3]; s.cargo = { id: "FED", ini: s.ano, fim: s.ano + 3, man: 1 }; s.crise = { i: q % 6, n: 1 + q % 4, eu: 3, ela: 2, as: q === 6 ? 1 : 0, g: q % 3, gt: q % 2 ? "Vem documento com a sua assinatura" : "Vem o rival na porta da TV", m: q > 3 ? "O assessor saiu com uma caixa e um vaso. O vaso era seu. O golpe tirou 3 de fôlego." : "" }; t = Motor.telaCrise(s, C); }
        if (k === "truco" || k === "seis") { t = Motor.telaJogo(s, C, "truco"); if (k === "seis") t = Object.assign({}, t, { tit: "“Seis, ladrão!”", tx: nm + " bateu na mesa e subiu a aposta. O garçom sumiu. Você paga para ver?", ops: [{ k: "ve", r: "Pagar para ver", d: "Vale seis" }, { k: "corre", r: "Correr", d: "Perde três" }] }); }
        if (k === "vaza" || k === "vaza2") { t = Motor.telaJogo(s, C, "vaza"); if (k === "vaza2") { s.tela = t; let x = Motor.agir(s, { i: 0 }, C).S; x = Motor.agir(x, { i: 0 }, C).S; t = x.tela; } }
        if (k === "cinco") { t = Motor.telaJogo(s, C, "cinco"); t.ops[1].off = 1; } if (k === "pesq") t = Motor.telaPesq(s, C);
        if (k === "colig") { s.camp.id = v[0]; if (v[1]) s.camp.colig = { v: ["PSOL"], ok: ["PSOL"], t: 1, m: "REPUBLICANOS topou. Quer a vice, a foto e o ar-condicionado. Seu eleitor está confuso." }; t = Motor.telaColig(s, C); }
        if (k === "danca") { const zero = () => Object.fromEntries(C.partidos.map((p) => [p.id, /^(PL|PT|PSD|MDB)$/.test(p.id) ? 0.2 : 0.008])); s.forca = { m: zero(), e: zero(), n: zero() }; s.rng.mundo += v * 99991; t = Motor.telaDanca(s, C); }
        if (k === "inu") { s.camp.inu = v; s.camp.adv = { n: Motor.INU[v].n, p: "MOBILIZA", inu: 1 }; t = Motor.telaInu(s, C); } if (k === "debx") { s.camp.x = v; t = Motor.telaDebx(s, C); } if (k === "cadeira") { s.camp.x = k; s.camp.cad = v; t = Motor.telaDebx(s, C); }
        if (k === "sorte") { s.sorJa = [0, 1, 2, 3, 4, 5].filter((q) => q !== v); if (v === 3) s.camp.id = "PRES"; t = Motor.telaSorte(s, C); } if (k === "decreto") { s.dj = { p: [], d: C.decretos.map((_, q) => q).filter((q) => q !== v), q: 0, b: 0 }; t = Motor.telaDiretas(s, C); }
        if (k === "duelo") { s.camp.n = 0; s.camp.pl = []; s.camp.dm = 1; s.camp.xq = -1; t = Motor.telaDuelo(s, C, C.debate[Math.floor(v * C.debate.length / 12)]); } if (k === "mesa") { s.mesaN = v; t = Motor.telaMesa(s, C); } if (k === "sigla") { s.funde = "SOLIDARIEDADE"; t = Motor.telaSigla(s, C); }
        if (k === "esq") { s.cargo = { id: "PREF", ini: s.ano, fim: s.ano + 3, man: 1 }; const e = C.esquemas[v]; if (!e) return []; const c1 = Object.assign({}, C, { esquemas: [Object.assign({}, e, { o: ["emu"], pa: [] })] }); s.esqJa = []; t = Motor.telaEsq(s, c1); }
        if (k === "gr") { s.cargo = { id: "PRES", ini: s.ano, fim: s.ano + 3, man: 1 }; s.st.cx = 80; s.rede = 60; s.gr = { n: "Marechal Gabriel Higa", j: "Giovanni França", t: "procurador", q: v === "gbusca" ? 4 : 0, e: "merenda", on: 1, fio: /cerco/.test(v) ? 6 : v === "gato0" ? 0 : v === "gato5" ? 5 : 3, luc: 1, ini: 1, js: [], v: 1 };
          if (v[0] === "G") { s.gr.n = "Gustavo Ernandes"; s.gr.j = "Gustavo Rocha"; s.gr.q = /busca/.test(v) ? 4 : 3; v = { Ggato: "gato3", Ggdado: "gdado", Ggmala: "gmala4", Ggbusca: "gbusca", Gcerco: "cerco" }[v]; }
          if (v === "reg") { s.cargo.id = "regime"; s.genero = "f"; }
          if (/^fala/.test(v)) { const f = +v[4], k = +v[5]; s.gr.n = "Marechal Gabriel Higa"; s.gr.fio = f; s.falou = { ["g" + f]: [0, 1, 2, 3].filter((y) => y !== k) }; v = "gato"; }
          t = v === "reg" ? Motor.telaReg(s, C) : /^gato/.test(v) ? Motor.telaGato(s, C) : v === "gdado" ? Motor.telaDado(s, C) : v === "gmala0" ? Motor.telaMala(s, C) : v === "gmala4" ? Motor.telaMala(s, C, { n: 4, v: 23 }) : v === "gbusca" ? Motor.telaBusca(s, C) : v === "cerco" ? Motor.telaCerco(s, C) : Motor.telaBarra(s, C); }
        if (k === "nv") { const cg = { bct: "SEN", questao: "FED", orca: v[1] ? "PRES" : "FED", reforma: ["PREF", "GOV", "PRES"][v[1]], lista: "PRES", saba: "SEN", inc: "FED", inter: "FED", para: "FED" }[v[0]]; s.cargo = { id: cg, ini: s.ano - 2, fim: s.ano + 1, man: 1 }; s.partido = "REPUBLICANOS"; s.forca.n = Object.fromEntries(C.partidos.map((p) => [p.id, p.id === "REPUBLICANOS" ? 0.001 : 0.04])); s.rng.cartas += v[1] * 977;
          if (v[0] === "questao") { const kk = Object.keys(Motor.BCT)[Math.floor(v[1] / 3)]; s.bct = { k: kk, f: v[1] % 2, v: [0, 1, 2].filter((q) => q !== v[1] % 3), u: 1 }; } if (v[0] === "lista") s.indJa = Object.keys(Motor.VAGA).filter((q, j) => j !== v[1]); if (v[0] === "inter") s.inter = { n: nm, q: 1, v: [0, 1, 2].filter((q) => q !== v[1]) };
          if (v[0] === "reforma" && v[1]) t = Motor.telaReforma(s, C, { v: [1, 0].slice(0, v[1]) }); else if (v[0] === "para") { s.ano = 2033; s.cargo.fim = 2034; s.nm.n = 80; s.max = 6; s.nasc = 1985; s.bag = 0; s.para = null; s.st.pop = 90; s.st.base = 90; s.st.cx = 80; s.ufs = [{ u: "RS", c: ["x", "Porto Alegre", 1096620], e: 8682558, f: s.forca.n }, { u: "SC", c: ["y", "Florianópolis", 400000], e: 5500000, f: s.forca.n }]; for (let z = 0; z < 40 && !t; z++) { s.paraN = 0; t = Motor.telaPara(s, C); } } else t = Motor.telaNv(s, C, v[0]); if (!t) return ["sem tela " + v]; }
        if (k === "muda") { s.perdas = 2; s.ano = 2031; s.cid.eleitorado = 9e6; s.perto = [[2, "Vila Bela da Santíssima Trindade", 12000], [3, "São José do Vale do Rio Preto", 17000]]; s.cargo = { id: "profissao", ini: 2027 }; t = Motor.telaMuda(s, C); }
        s.tela = t; __jogo.por(s); const p = document.getElementById("pn"), x = p.querySelector(".tx"), h = p.querySelector("h2"), r = r0, fx = p.querySelector(".fx"); const rl = p.querySelector(".rol"); if (rl) { const lg = rl.querySelector("p"), h2 = h.getBoundingClientRect(), b = lg.getBoundingClientRect(), o = p.querySelector(".op").getBoundingClientRect(); if (b.top < h2.bottom - 1 || b.bottom > o.top) r.push("legenda da roleta encosta em título ou botão"); if ([...lg.children].some((c) => /^0 /.test(c.textContent))) r.push("legenda com zero: " + lg.textContent); if (lg.children.length > 4) r.push("legenda longa"); } if (x && x.scrollHeight > x.clientHeight + 2) r.push("texto " + x.textContent); if (h.scrollWidth > h.clientWidth + 1) r.push("título " + h.textContent); if (fx.scrollWidth > fx.clientWidth + 1) r.push("faixa " + fx.textContent); p.querySelectorAll(".duasp p").forEach((e) => { if (e.scrollWidth > e.clientWidth || e.scrollHeight > e.clientHeight + 1) r.push("pesquisa " + e.textContent); }); const vi = p.querySelector(".vis.marcas"); if (vi && vi.scrollHeight > vi.clientHeight + 1) r.push("marcas " + vi.textContent); const l = p.querySelector(".ops"); if (l.offsetTop + l.offsetHeight > p.clientHeight - 8 || l.scrollHeight > l.clientHeight + 30) r.push("painel " + (l.offsetTop + l.offsetHeight) + " " + l.scrollHeight + "/" + l.clientHeight);
        p.querySelectorAll(".op").forEach((o) => { const ro = o.querySelector(".ro"), sm = o.querySelector("small"); if (ro.offsetTop < 0 || (sm && (ro.offsetTop + ro.offsetHeight > sm.offsetTop + 1 || sm.offsetTop + sm.offsetHeight > o.offsetHeight))) r.push("sobrepõe " + o.textContent); if (o.scrollHeight > o.clientHeight + 1 || o.scrollWidth > o.clientWidth + 1) r.push("opção " + o.textContent); if (o.offsetHeight < 44) r.push("toque " + o.offsetHeight + " " + o.textContent); }); return r;
      }, [base, k, v]);
      if (process.env.CAPTURA) await pg.screenshot({ path: process.env.CAPTURA + "cen-" + k + "-" + String(v).replace(",", "") + ".png" }); if (r.length) ruins.push(k + " " + v + ": " + r.join("; "));
      await pg.click("#pn .op:not([disabled])"); await pg.waitForTimeout(40);
    }
    const cab = await pg.evaluate((b) => { const s = JSON.parse(b), C = __jogo.conteudo, clima = Object.keys(C.climas).find((k) => /seguran/i.test(C.climas[k][0])); s.clima = clima; s.cargo = { id: "PREF", ini: s.ano, fim: s.ano + 1, man: 1 }; const L = s.linha[s.linha.length - 1]; s.linha = [Object.assign({}, L, { cargo: "PREF", partido: "REPUBLICANOS", ev: ["caiu"], fechada: 1 }), Object.assign({}, L)]; const abre = (c) => { s.tela = { t: "evento", id: c.id, k: "", ops: c.op.map((_, i) => i) }; __jogo.por(s); return document.querySelector("#pn .fx").textContent; }, ano = String(s.ano); return [abre(C.cartas.find((c) => c.se && c.se.some((q) => q[0] === "clima" && q[2] === clima))), abre(C.cartas.find((c) => c.id === "h-mun-obra")), (() => { const a = document.querySelector(".ln .cai").getBoundingClientRect(), b = document.querySelector(".ln .cc").getBoundingClientRect(); const w = document.querySelector(".ln .cai").parentNode, ln = w.closest(".ln"); return a.right <= b.left + 1 && w.getBoundingClientRect().right <= b.left + 1 && a.width > 15 && w.offsetHeight < 24 && ln.scrollHeight <= ln.clientHeight + 1 ? "caiu" : "invade o cacife"; })(), ano, C.climas[clima][0]]; }, base); assert.ok(cab[0].includes(cab[4])); assert.equal(cab[1], cab[3] + ". Na cidade"); assert.equal(cab[2], "caiu"); if (process.env.CAPTURA) await pg.screenshot({ path: process.env.CAPTURA + "cen-cab.png" });
    const ap = await pg.evaluate((b) => { const s = JSON.parse(b), C = __jogo.conteudo; s.camp = { o: { k: "disputar", id: "GOV" }, id: "GOV", b: 0, pl: [], q: [], n: 0, usou: [], adv: { n: "Epaminondas Barbalho Pinto", p: "MDB" }, u: 0.5 }; s.tela = Motor.primeiroTurno(s, C); __jogo.por(s); const p = document.getElementById("pn"), a = p.querySelector(".ap"), y = document.getElementById("btA"); return [a.scrollHeight <= a.clientHeight + 1, y.offsetTop + y.offsetHeight <= p.clientHeight, y.textContent, document.querySelectorAll(".cd").length]; }, base); if (process.env.CAPTURA) { await pg.waitForTimeout(500); await pg.screenshot({ path: process.env.CAPTURA + "cen-turno1.png" }); } assert.deepEqual(ap, [true, true, "Buscar apoio", 4]);
    await pg.click("#btA"); await pg.waitForSelector("#pn .op"); assert.match(await pg.textContent("#pn"), /Quem perdeu decide/);
    assert.deepEqual(ruins, []); assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});

test("piadas dos estados cabem a 360x640", { skip: !chromium, timeout: 60000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 360, height: 640 }, reducedMotion: "reduce" });
  try {
    await pg.goto(URL_); await pg.click("[data-a=desafio]"); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(4)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op");
    const x = await pg.evaluate(() => { const b = JSON.stringify(__jogo.estado()); return Object.entries(Motor.PIADA_UF).concat(...Object.entries(Motor.PIADA_MAIS).map(([u, l]) => l.map((t) => [u, t]))).filter(([uf, t]) => { const s = JSON.parse(b); s.tela = { t: "resultado", res: { ok: true, t, e: {}, cmd: [], selo: "Governo novo, " + uf } }; __jogo.por(s); const m = document.querySelector(".man"); return m.scrollHeight > m.clientHeight + 1 || !m.textContent.includes(t); }).map((q) => q[0]); }); assert.deepEqual(x, []);
    if (process.env.CAPTURA) await pg.screenshot({ path: process.env.CAPTURA + "piada.png" });
  } finally { await nav.close(); }
});

test("Diretas Já: os cinco atos cabem a 360x640, terminam sozinhos e não mexem na partida salva", { skip: !chromium, timeout: 60000 }, async () => {
  const nav = await chromium.launch(), erros = [];
  try {
    await Promise.all([0, 1, 2, 3, 4].map(async (f) => {
      const pg = await nav.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2 }); pg.on("pageerror", (e) => erros.push(e.message)); await pg.goto(URL_ + "#diretas"); await pg.waitForSelector("#pn .op"); assert.equal(await pg.evaluate(() => __jogo.estado().tela.k), "decreto");
      await pg.evaluate((f) => { const s = __jogo.estado(); s.tela = null; s.dj = { p: [80, 60, 90, 70].slice(0, f) }; s.tela = Motor.telaDiretas(s); __jogo.por(s); }, f); await pg.click("#djA"); await pg.waitForTimeout(700); // depois da animação de entrada
      if (process.env.CAPTURA) await pg.screenshot({ path: process.env.CAPTURA + "dj-" + f + ".png" });
      const ruim = await pg.evaluate(() => { const p = document.getElementById("pn"), r = [], c = p.getBoundingClientRect(); if (p.scrollHeight > p.clientHeight + 1) r.push("painel estoura"); p.querySelectorAll("button").forEach((b) => { const q = b.getBoundingClientRect(); if (q.height < 44) r.push("toque " + b.textContent); if (q.left < c.left || q.right > c.right || q.bottom > c.bottom) r.push("fora " + b.className + b.textContent); }); return r; }); assert.deepEqual(ruim, [], "ato " + (f + 1));
      if (f < 4) await pg.waitForFunction((f) => __jogo.estado().tela.f === f + 1, f, { timeout: 20000 });
      else { await pg.evaluate(() => new Promise((ok) => { let n = 0; (function q() { if (__jogo.estado().tela.t !== "dj" || n > 900) return ok(); const i = document.querySelector(".djr i"), b = document.querySelector(".djb button"); if (i && b && Math.abs(parseFloat(i.style.left) - 50) < 4) b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true })); n++; requestAnimationFrame(q); })(); })); assert.equal(await pg.evaluate(() => __jogo.estado().tela.t), "resultado"); }
      assert.equal(await pg.evaluate(() => Object.keys(localStorage).some((k) => /Ensaio/.test(localStorage.getItem(k)))), false); await pg.close();
    })); assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});
test("capa: o desenho nunca encosta no título, nem com todos os botões à mostra", { skip: !chromium, timeout: 60000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 360, height: 640 }, reducedMotion: "reduce" });
  try {
    await pg.goto(URL_); await pg.click("[data-a=desafio]"); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(4)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op"); await pg.evaluate(() => localStorage.setItem("demogracinha.save", "{}")); await pg.reload(); await pg.waitForSelector("[data-a=classico]"); assert.ok(await pg.isVisible("[data-a=continuar]"));
    for (const [width, height] of [[360, 560], [360, 627], [360, 640], [390, 844]]) { await pg.setViewportSize({ width, height }); const r = await pg.evaluate(() => { const c = document.querySelector(".cartaz").getBoundingClientRect(), h = document.querySelector(".capa h1").getBoundingClientRect(), t = document.querySelector(".tela"); return [c.bottom <= h.top, c.height >= 150, t.scrollHeight <= t.clientHeight]; }); assert.deepEqual(r, [true, true, true], width + "x" + height); }
  } finally { await nav.close(); }
});
test("triturador: cabe a 360x640, três toques decidem e a partida segue", { skip: !chromium, timeout: 60000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2 }), erros = []; pg.on("pageerror", (e) => erros.push(e.message));
  try {
    await pg.goto(URL_); await pg.click("[data-a=desafio]"); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(4)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op"); const base = await pg.evaluate(() => JSON.stringify(__jogo.estado()));
    const abre = () => pg.evaluate((b) => { const s = JSON.parse(b); s.cargo = { id: "PRES", ini: s.ano, fim: s.ano + 3, man: 1 }; s.gr = { n: "Gustavo Ernandes", t: "auditor", q: 2, e: "merenda", on: 1, fio: 3, luc: 1, ini: 1, js: [], v: 1 }; s.tela = Motor.telaBarra(s, __jogo.conteudo); __jogo.por(s); const p = document.getElementById("pn"); return [p.scrollHeight - p.clientHeight, p.scrollWidth - p.clientWidth]; }, base);
    await abre(); await pg.waitForTimeout(700); const [y, x] = await pg.evaluate(() => { const p = document.getElementById("pn"); return [p.scrollHeight - p.clientHeight, p.scrollWidth - p.clientWidth]; }); assert.ok(y <= 1 && x <= 1, y + " " + x); await pg.click("#djA"); await pg.waitForSelector(".djr"); if (process.env.CAPTURA) await pg.screenshot({ path: process.env.CAPTURA + "barra.png" });
    const b = await pg.$eval(".djb button", (e) => e.getBoundingClientRect().height); assert.ok(b >= 44, b);
    // acerta o centro: espera o cursor entrar no verde e toca
    for (let k = 0; k < 3; k++) await pg.evaluate(() => new Promise((ok) => { (function q() { const c = document.querySelector(".djr i"); if (c && Math.abs(parseFloat(c.style.left) - 50) < 3) { document.querySelector(".djb button").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true })); return setTimeout(ok, 60); } requestAnimationFrame(q); })(); }));
    await pg.waitForFunction(() => __jogo.estado().tela.t === "resultado", null, { timeout: 5000 }); assert.equal(await pg.evaluate(() => __jogo.estado().gr.fio), 1);
    await abre(); await pg.click("#pn .op"); await pg.waitForFunction(() => __jogo.estado().tela.t === "resultado", null, { timeout: 5000 }); assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});

test("criação: voltar em cada passo, sortear profissão e partido, e a carreira antiga só some ao confirmar", { skip: !chromium, timeout: 60000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 360, height: 640 }, reducedMotion: "reduce" }), erros = []; pg.on("pageerror", (e) => erros.push(e.message));
  try {
    const cabe = () => pg.evaluate(() => { const r = []; document.querySelectorAll(".tela button").forEach((b) => { const q = b.getBoundingClientRect(); if (q.height < 43.5 || q.width < 43.5 || q.right > innerWidth + 1) r.push(b.textContent + b.ariaLabel); }); const t = document.querySelector(".tela"); if (t.scrollHeight > t.clientHeight + 1 && document.querySelector(".org")) r.push("rolagem"); return r; });
    await pg.goto(URL_); await pg.click("[data-a=nova]"); await pg.click("[data-a=capa]"); assert.ok(await pg.isVisible("[data-a=nova]")); await pg.click("[data-a=nova]");
    for (const f of ["i15", "i18", "i35", "i65"]) { await pg.click("[data-v=" + f + "]"); const de = await pg.getAttribute(".org .on", "data-v"); await pg.click("[data-a=orgS]"); assert.notEqual(await pg.getAttribute(".org .on", "data-v"), de); assert.equal(await pg.$eval(".org .on", (e) => e.classList.contains("nao")), false); assert.deepEqual(await cabe(), [], f); }
    await criar(pg); await pg.waitForSelector(".urnaT"); await pg.click("[data-a=partS]"); const p1 = await pg.getAttribute(".grade .on", "data-v"); await pg.click("[data-a=partS]"); assert.notEqual(await pg.getAttribute(".grade .on", "data-v"), p1); assert.deepEqual(await cabe(), []);
    await pg.click("[data-a=voltarP]"); await pg.click("[data-v=i35]"); await pg.click("[data-a=org][data-v=empresario], [data-a=org]:not(.on)"); const o = await pg.getAttribute(".org .on", "data-v"); await pg.click("[data-a=criar]"); await pg.waitForSelector(".urnaT"); await pg.click("[data-a=partS]"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op");
    assert.equal(await pg.evaluate(() => __jogo.estado().origem), o); const s1 = await pg.evaluate(() => __jogo.estado().semente);
    await pg.reload(); await pg.click("[data-a=nova]"); await pg.click("[data-a=criar]"); await pg.waitForSelector(".urnaT"); await pg.click("[data-a=voltarP]"); await pg.click("[data-a=capa]"); await pg.click("[data-a=continuar]"); await pg.waitForSelector("#pn"); assert.equal(await pg.evaluate(() => __jogo.estado().semente), s1, "a carreira aberta sumiu");
    assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});
test("visual Jornal: opcional, guardado no aparelho, legível e sem mudar nada de lugar", { skip: !chromium, timeout: 110000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 360, height: 640 }, reducedMotion: "reduce" }), erros = []; pg.on("pageerror", (e) => erros.push(e.message));
  try {
    await pg.goto(URL_); if (!process.env.VISUAL) assert.equal(await pg.evaluate(() => document.documentElement.classList.contains("impresso")), false);
    await pg.click("[data-a=nova]"); await criar(pg); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(9)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op");
    await pg.addStyleTag({ content: "* { animation: none !important; transition: none !important; }" });
    const caixas = () => pg.evaluate(() => [...document.querySelectorAll(".cac, .quem, .md, .pn, .pn h2, .pn .tx, .op, .dock button")].map((e) => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.width, q.height].map(Math.round).join(); }));
    const antes = await caixas(); await pg.click("#quem"); await pg.click("[data-v=opcoes]"); await pg.click("[data-a=visual]"); await pg.click(".qd[data-a=fecharG]"); assert.deepEqual(await caixas(), antes);
    if (!process.env.VISUAL) { await pg.reload(); assert.ok(await pg.evaluate(() => document.documentElement.classList.contains("impresso"))); await pg.click("[data-a=continuar]"); }
    await pg.evaluate(() => document.documentElement.classList.add("impresso")); await pg.addStyleTag({ content: "* { animation: none !important; transition: none !important; }" });
    const ler = () => pg.evaluate(() => {
      const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return cv.getImageData(0, 0, 1, 1).data; }, lum = (d) => [0, 1, 2].map((i) => { const x = d[i] / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }).reduce((a, x, i) => a + x * [0.2126, 0.7152, 0.0722][i], 0), r = {};
      document.querySelectorAll("#app *").forEach((e) => { if (e.closest("svg") || e.closest("[disabled], .vaga, .apag, .nao, .hq") || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || !e.getClientRects().length) return; let p = e, f = null; while (p) { const s = getComputedStyle(p); if (s.backgroundImage !== "none" && !p.id) return; const d = rgb(s.backgroundColor); if (d[3] > 240) { f = d; break; } p = p.parentElement; } if (!f) return; const a = lum(rgb(getComputedStyle(e).color)), b = lum(f), c = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); if (c < 4.5) r[(e.className || e.tagName) + " em " + (e.closest(".pn") ? e.closest(".pn").className : "") + " " + c.toFixed(1)] = e.textContent.slice(0, 30); }); return r;
    }), ruins = {};
    for (let i = 0; i < 300; i++) { Object.assign(ruins, await ler()); if (await pg.evaluate(() => __jogo.estado().tela.t === "fim")) break; await pg.evaluate((k) => { const b = document.querySelector("#pn [data-a=segue]"); if (b) { b.disabled = false; b.click(); } else { const o = document.querySelectorAll(".ops .op:not([disabled])"); o[k % o.length].click(); } }, i); await pg.waitForTimeout(8); }
    await pg.evaluate(() => { const b = document.querySelector("[data-a=capa]"); if (b) b.click(); }); Object.assign(ruins, await ler()); await pg.click("[data-a=estante]"); Object.assign(ruins, await ler());
    assert.deepEqual(ruins, {}); assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});

test("interface: ficha no rodapé, medidor explica, rastro alto, ré, quatro colunas e faixas, a 360x640 e 390x844, nos dois visuais", { skip: !chromium, timeout: 60000 }, async () => {
  for (const [w, h] of [[360, 640], [390, 844]]) for (const vis of ["", "impresso"]) {
    const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: w, height: h }, reducedMotion: "reduce" }), erros = []; pg.on("pageerror", (e) => erros.push(e.message)); await pg.goto(URL_); await pg.click("[data-a=nova]"); await criar(pg); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(4)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op"); try { if (vis) await pg.evaluate(() => document.documentElement.classList.add("impresso"));
    const por = (f) => pg.evaluate((f) => { const s = __jogo.estado(); s.marcas = {}; s.genero = "f"; s.st.risco = f.risco; if (f.reu) s.marcas.reu = { ano: s.ano, r: "x", t: "y" }; if (f.id) { const c = JSON.parse(document.querySelector("#conteudo").textContent).cartas.find((x) => x.id === f.id || (f.k && x.k === f.k)); s.tela = { t: "evento", id: c.id, k: f.k || "", ops: c.op.map((_, i) => i) }; } __jogo.por(s); }, f);
    await por({ risco: 60 }); assert.match(await pg.textContent("#quem"), /rastro alto/); await por({ risco: 60, reu: 1 }); const q = await pg.textContent("#quem"); assert.match(q, /ré na Justiça/); assert.ok(!/rastro alto|réu/.test(q)); await por({ risco: 10 }); assert.ok(!/rastro alto/.test(await pg.textContent("#quem")));
    assert.equal(await pg.locator(".dock button").count(), 3); assert.equal(await pg.locator(".lh span").count(), 4);
    for (const k of ["pop", "base", "cx", "sau", "opo"]) { await pg.click("#m-" + k); assert.equal(await pg.locator(".toast.um").count(), 1); assert.match(await pg.textContent(".toast.um"), /^\S+ \d+\/100: \S/); assert.ok(await pg.evaluate(() => { const e = document.querySelector(".toast.um"); return e.scrollWidth <= e.clientWidth; }), k); }
    await pg.click(".dock [data-a=gaveta]"); assert.ok(await pg.isVisible(".gav")); await pg.click(".qd[data-a=fecharG]");
    for (const id of ["pn-terno-gala", "s2-ga-prova"]) { await por({ risco: 10, id }); assert.ok(await pg.evaluate(() => { const a = document.querySelector(".pn .tx"), b = document.querySelector(".pn h2"); return a.scrollHeight <= a.clientHeight + 1 && b.scrollWidth <= b.clientWidth; }), id); }
    const cor = {}; for (const k of ["imp", "ext"]) { await por({ risco: 10, id: "-", k }); await pg.waitForSelector("#pn." + k); await pg.waitForTimeout(350); cor[k] = await pg.evaluate(() => getComputedStyle(document.querySelector("#pn")).backgroundColor); assert.equal(await pg.evaluate(() => document.querySelector("#pn").getBoundingClientRect().bottom <= innerHeight), true); } assert.notEqual(cor.imp, cor.ext);
    assert.deepEqual(erros, []); } finally { await nav.close(); }
  }
});
test("noite da derrota, lei e retorno cabem, e o carimbo da apuração não encosta no título", { skip: !chromium, timeout: 60000 }, async () => {
  const nav = await chromium.launch(); try { for (const [w, h] of [[360, 640], [390, 844]]) {
    const pg = await nav.newPage({ viewport: { width: w, height: h }, reducedMotion: "reduce" }); await pg.goto(URL_); await pg.addStyleTag({ content: "* { animation: none !important; transition: none !important; }" }); await pg.click("[data-a=nova]"); await criar(pg); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(9)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op");
    const ruins = await pg.evaluate(() => {
      const r = [], M = Motor, C = __jogo.conteudo, base = JSON.stringify(__jogo.estado()), mede = (q) => { const p = document.getElementById("pn"); if (p.scrollHeight > p.clientHeight + 1) r.push(q + " painel"); p.querySelectorAll(".tx, h2, .op .ro").forEach((e) => { if (e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 1) r.push(q + " " + e.textContent); }); };
      const pres = () => { const s = JSON.parse(base); s.genero = "f"; s.cargo = { id: "PRES", ini: s.ano, fim: s.ano + 3, man: 1 }; s.linha[s.linha.length - 1].cargo = "PRES"; s.camp = null; return s; };
      for (const g of [0, 1, 2]) { const s = pres(); if (g === 1) s.marcas.golpista = { ano: 2030, r: "x", t: "y" }; if (g < 2) s.ult = { cargo: "PRES", ok: false, cands: [{}, { n: "Epaminondas Barbalho Pinto" }] }; s.tela = M.telaNoite(s, C); __jogo.por(s); mede("noite" + g); }
      C.cartas.filter((c) => c.k === "lei" || c.k === "retorno").forEach((c) => { const s = pres(); s.lei = { id: c.id.split("-").slice(0, 2).join("-"), ano: 2031, q: 0, x: "lfe", pop: -1 }; s.tela = { t: "evento", id: c.id, k: c.k, ops: c.op.map((_, i) => i) }; __jogo.por(s); mede(c.id); });
      return r;
    }); assert.deepEqual(ruins, []);
    for (const [ok, m, vice] of [[true, 1e7], [false, 2999], [false, 1e6], [true, 1e6, 1]]) { await pg.evaluate(([ok, m, vice]) => { const s = __jogo.estado(); s.genero = "f"; s.camp = null; s.tela = { t: "apuracao", cargo: "PRES", vice, ok, ano: 2034, votos: 6e7, margem: m, mapa: "Só venceu no Centro-Oeste e no Nordeste", cands: [{ eu: 1, n: s.nome, p: s.partido, v: 6e7 }, { n: "Rita Prado", p: "MDB", v: 5e7 }, { n: "Davi Luz", p: "PSB", v: 5e6 }], fato: "Fato." }; __jogo.por(s); }, [ok, m, vice]); await pg.waitForSelector(".carimbo");
      const o = await pg.evaluate(() => { const q = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }, c = document.querySelector(".carimbo").getBoundingClientRect(), p = document.getElementById("pn").getBoundingClientRect(), bate = (a) => c.left < a.right && c.right > a.left && c.top < a.bottom - 1 && c.bottom > a.top + 4; return [bate(q(document.querySelector(".pn h2"))), bate(q(document.querySelector(".pn .fx"))), c.right > p.right || c.top < p.top]; });
      assert.deepEqual(o, [false, false, false], w + " " + ok + m); }
    await pg.close();
  } } finally { await nav.close(); }
});
test("urna: os 30 partidos cabem em cinco colunas por seis linhas, sem rolar e sem corte, a 360x640 e 390x844", { skip: !chromium, timeout: 60000 }, async () => {
  const nav = await chromium.launch(); try { for (const [w, h] of [[360, 640], [390, 844]]) {
    const pg = await nav.newPage({ viewport: { width: w, height: h }, reducedMotion: "reduce" }); await pg.goto(URL_); await pg.click("[data-a=nova]"); await criar(pg); await pg.waitForSelector(".urnaT");
    const o = await pg.evaluate(() => { const g = document.querySelector(".grade"), b = [...g.children].map((e) => e.getBoundingClientRect()); return { n: b.length, col: new Set(b.map((q) => q.left)).size, lin: new Set(b.map((q) => q.top)).size, rola: g.scrollHeight - g.clientHeight, min: Math.min(...b.map((q) => Math.min(q.width, q.height))), corta: [...g.querySelectorAll("small")].filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.textContent) }; });
    assert.deepEqual([o.n, o.col, o.lin, o.corta], [30, 5, 6, []]); assert.ok(o.rola <= 0 && o.min >= 44, JSON.stringify(o)); await pg.close();
  } } finally { await nav.close(); }
});
test("cartão final mostra o convite aceito, como a ONU, com uma linha a mais", { skip: !chromium, timeout: 60000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 360, height: 640 }, reducedMotion: "reduce" }), erros = []; pg.on("pageerror", (e) => erros.push(e.message));
  try {
    await pg.goto(URL_); await pg.click("[data-a=nova]"); await criar(pg); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(4)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op"); const base = await pg.evaluate(() => JSON.stringify(__jogo.estado()));
    const ve = async (id) => { await pg.evaluate(({ b, id }) => { const s = JSON.parse(b); s.cargo.id = "PRES"; s.linha[s.linha.length - 1].cargo = "PRES"; s.tela = { t: "destino", ops: [id ? { k: "desfecho", id } : { k: "aposentar" }] }; __jogo.por(Motor.agir(s, { i: 0 }, __jogo.conteudo).S); }, { b: base, id }); await pg.waitForSelector("img.leg"); if (process.env.CAPTURA) require("node:fs").writeFileSync(process.env.CAPTURA + "marco-" + (id || "nada") + ".png", Buffer.from((await pg.getAttribute("img.leg", "src")).split(",")[1], "base64")); return pg.$eval("img.leg", (e) => [e.alt, e.height ? +e.getAttribute("height") : 0]); };
    const nada = await ve(null), onu = await ve("onu-geral"), emb = await ve("embaixada"); assert.doesNotMatch(nada[0], /ONU|Embaix/); assert.match(onu[0], /geral da ONU/); assert.match(emb[0], /Embaixador/); assert.ok(onu[1] > nada[1] + 40, onu + " " + nada); assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});

test("sem partido: tecla da urna, ficha de filiação e troca cabem a 360x640", { skip: !chromium, timeout: 110000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 360, height: 640 }, reducedMotion: "reduce" }), erros = []; pg.on("pageerror", (e) => erros.push(e.message));
  try {
    await pg.goto(URL_); await pg.addStyleTag({ content: "* { animation: none !important; transition: none !important; }" }); await pg.click("[data-a=nova]"); await criar(pg); await pg.waitForSelector(".urnaT"); await pg.click("[data-a=semP]");
    const urna = await pg.evaluate(() => [...document.querySelectorAll(".tec button, .visor div")].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2).map((e) => e.textContent)); assert.deepEqual(urna, []); if (process.env.CAPTURA) await pg.screenshot({ path: process.env.CAPTURA + "sem0.png" });
    await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op"); assert.match(await pg.textContent("#quem"), /Sem partido/); const falas = [];
    let fic = 0; for (let i = 0; i < 160 && !fic; i++) {
      const q = await pg.evaluate((k) => { const s = __jogo.estado(), f = (s.tela.ops || []).findIndex((o) => o && o.k === "filiar"), tx = document.getElementById("pn").innerText; if (s.tela.t === "convP") return { fic: 1 }; const b = document.querySelector("#pn [data-a=segue]"); if (f >= 0) return { f }; if (b) b.click(); else { const o = document.querySelectorAll(".ops .op"); o[k % o.length].click(); } return { tx, k: s.tela.t + (s.tela.k || "") }; }, i);
      if (q.fic) { fic = 1; break; } if (q.f !== undefined) { if (process.env.CAPTURA) await pg.screenshot({ path: process.env.CAPTURA + "sem1.png" }); await pg.click(".ops .op:nth-child(" + (q.f + 1) + ")"); } else if (/do Sem partido|undefined|NaN/.test(q.tx)) falas.push(q.k + ": " + q.tx); await pg.waitForTimeout(12);
    }
    assert.ok(fic, "sem convite de filiação"); assert.deepEqual(falas, []);
    const ruim = await pg.evaluate(() => { const r = [], x = document.querySelector(".pn .tx"); if (x.scrollHeight > x.clientHeight + 2) r.push("texto"); document.querySelectorAll(".ops .op").forEach((e) => { const a = e.querySelector(".ro"), p = e.querySelector(".pil"); if (a.scrollWidth > a.clientWidth + 1 || a.getBoundingClientRect().bottom > p.getBoundingClientRect().top + 2) r.push(e.innerText); }); return r; }); assert.deepEqual(ruim, []);
    if (process.env.CAPTURA) await pg.screenshot({ path: process.env.CAPTURA + "sem2.png" }); await pg.click(".ops .op:nth-child(1)"); await pg.waitForTimeout(40); assert.ok(!/Sem partido/.test(await pg.textContent("#quem"))); if (process.env.CAPTURA) await pg.screenshot({ path: process.env.CAPTURA + "sem3.png" }); assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});
