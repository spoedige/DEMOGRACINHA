// Testes de tela da carreira a 360 px, no Chromium. Rodar: node --test tests/carreira/*.test.js
const test = require("node:test"), assert = require("node:assert"), path = require("path");
let chromium; try { chromium = require("playwright").chromium; } catch (e) { chromium = null; }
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
test("avanço automático redesenha a tela e o toque atrasado não quebra", { skip: !chromium, timeout: 110000 }, async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 390, height: 700 } }), erros = []; pg.on("pageerror", (e) => erros.push(e.message));
  try {
    await pg.clock.install(); await pg.goto(URL_); await pg.click("[data-a=nova]"); await criar(pg); await pg.clock.runFor(500); await pg.waitForSelector(".urnaT"); await pg.click(".grade button:nth-child(9)"); await pg.click("[data-a=confirma]"); await pg.waitForSelector(".op");
    let autos = 0;
    for (let i = 0; i < 260; i++) {
      const t = await pg.evaluate(() => __jogo.estado().tela.t); if (t === "fim") break;
      if (t === "resultado") { await pg.clock.runFor(4500); autos++; const v = await pg.evaluate(() => { const t = __jogo.estado().tela.t, seg = !!document.querySelector(".seg"); return t === "resultado" || !seg; }); assert.ok(v, "a tela ficou parada depois do avanço automático"); continue; }
      else await pg.evaluate((k) => { const b = document.querySelector("#btA"); if (b) { b.disabled = false; b.click(); return; } const o = document.querySelectorAll(".ops .op"); o[k % o.length].click(); }, i);
      await pg.clock.runFor(3500);
      const ok = await pg.evaluate(() => { const t = __jogo.estado().tela.t, seg = !!document.querySelector(".seg"), ap = !!document.querySelector("#btA"), op = document.querySelectorAll(".ops .op").length; return t === "fim" ? !!document.querySelector(".leg") : t === "resultado" ? seg : t === "apuracao" ? ap : op >= 2; });
      assert.ok(ok, "tela e estado diferentes no passo " + i); assert.deepEqual(erros, []);
    }
    assert.ok(autos > 5);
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
    for (const [w, h] of [[360, 640], [393, 703]]) {
      const pg = await nav.newPage({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
      await pg.route("**/*", (r) => r.request().url().endsWith(".app/") ? r.fulfill({ contentType: "text/html", body: html }) : r.abort());
      await pg.goto("https://demogracinha.netlify.app/"); const base = () => pg.evaluate(() => Math.max(...[...document.querySelectorAll("button")].map((b) => b.getBoundingClientRect()).filter((q) => q.width && q.top < innerHeight).map((q) => Math.min(q.bottom, document.getElementById("app").getBoundingClientRect().bottom))));
      const ver = async () => assert.ok(await base() <= h - 56, "botão sob o selo");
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
