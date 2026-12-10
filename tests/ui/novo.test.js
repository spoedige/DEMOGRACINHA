"use strict";
// D93: tela nova atrás de ?novo=1, a 360 px. Cartão, linha do tempo e painel; alvos de 44 px; nada sobreposto;
// sem barra de abas; jogo antigo intacto sem a flag.
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { chromium } = require("playwright");
const { carregarMotor, mundoQuieto } = require("../motor/carregar");

const RAIZ = path.join(__dirname, "..", "..");
const URL_ = "file://" + path.join(RAIZ, "public", "index.html");
const CAPTURAS = process.env.CAPTURAS_DIR;
const { Motor } = carregarMotor();
const CEN = JSON.parse(fs.readFileSync(path.join(RAIZ, "tools", "cenarios", "carreira.json"), "utf8"));

function save() {
  const c = JSON.parse(JSON.stringify(CEN)); delete c.eleicoes; c.ritmo = "normal";
  const e = JSON.parse(JSON.stringify(Motor.Carreira.criar({}, c, null).resultado));
  mundoQuieto(e);
  return Motor.Save.serializar(e);
}
async function abrir(nav, query) {
  const ctx = await nav.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: CAPTURAS ? 2 : 1, reducedMotion: "reduce" });
  const pg = await ctx.newPage();
  const erros = []; pg.on("pageerror", (x) => erros.push(x.message)); pg.on("console", (m) => { if (m.type() === "error") erros.push(m.text()); });
  await pg.goto(URL_ + query); await pg.evaluate((v) => localStorage.setItem("demogracinha.save", v), save());
  await pg.reload(); await pg.click("[data-acao=continuar-salvo]");
  return { pg, erros };
}
// alvos tocáveis de pelo menos 44 px e blocos principais sem sobreposição, sem rolagem horizontal
async function conferirLayout(pg) {
  const r = await pg.evaluate(() => {
    const caixa = (el) => { const b = el.getBoundingClientRect(); return { x: b.x, y: b.y + window.scrollY, w: b.width, h: b.height }; };
    const alvos = [...document.querySelectorAll(".nv button, .nv select, .nv summary")].filter((x) => x.offsetParent).map((x) => ({ t: x.textContent.trim().slice(0, 30), ...caixa(x) }));
    const blocos = [...document.querySelectorAll(".nv-cartao, .nv-gaveta, .nv-tempo, .nv-painel, .nv-opcao")].map((x) => ({ k: x.className.split(" ")[0], ...caixa(x) }));
    return { alvos, blocos, largura: document.documentElement.scrollWidth };
  });
  assert.ok(r.largura <= 360, "rolagem horizontal: " + r.largura);
  r.alvos.forEach((a) => assert.ok(a.h >= 44 && a.w >= 44, "alvo pequeno: " + a.t + " " + a.w + "x" + a.h));
  const cruza = (a, b) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
  const dentro = (a, b) => a.x >= b.x - 0.5 && a.y >= b.y - 0.5 && a.x + a.w <= b.x + b.w + 0.5 && a.y + a.h <= b.y + b.h + 0.5;
  for (let i = 0; i < r.blocos.length; i++) for (let j = i + 1; j < r.blocos.length; j++) {
    const a = r.blocos[i], b = r.blocos[j];
    if (a.k === "nv-tempo" && b.k !== "nv-cartao" && b.k !== "nv-gaveta") continue; // linhas antigas passam por trás do painel (conferirTempo)
    if (cruza(a, b) && !dentro(a, b) && !dentro(b, a)) assert.fail("blocos sobrepostos: " + JSON.stringify([a, b]));
  }
}
// linha do tempo: um ano por linha, decrescente, 5 linhas plenas, rolagem visível, painel legível por cima
async function conferirTempo(pg) {
  const r = await pg.evaluate(() => {
    const ls = [...document.querySelectorAll(".nv-linha-tempo")], t = document.querySelector(".nv-tempo"), pn = document.querySelector(".nv-painel");
    const lh = (el) => parseFloat(getComputedStyle(el).lineHeight);
    return { anos: ls.map((x) => x.querySelector(".nv-anos").textContent), ops: ls.map((x) => Number(getComputedStyle(x).opacity)),
      linhasFrase: ls.map((x) => { const f = x.querySelector(".nv-frase"); return Math.round(f.getBoundingClientRect().height / lh(f)); }),
      corte: ls.some((x) => { const f = x.querySelector(".nv-frase"); return f.scrollWidth > f.clientWidth + 1 || getComputedStyle(f).textOverflow === "ellipsis"; }),
      texto: t.textContent, overflowY: getComputedStyle(t).overflowY, rola: t.scrollHeight > t.clientHeight, topo: t.scrollTop,
      fundo: getComputedStyle(pn).backgroundColor, zP: Number(getComputedStyle(pn).zIndex), zT: Number(getComputedStyle(t).zIndex),
      sobe: pn.getBoundingClientRect().top < t.getBoundingClientRect().bottom };
  });
  assert.ok(r.anos.every((a) => /^\d{4}$/.test(a)), "ano por linha: " + r.anos);
  assert.doesNotMatch(r.texto, /\d{4} a \d{4}/);                                   // sem faixa de anos
  for (let i = 1; i < r.anos.length; i++) assert.ok(Number(r.anos[i]) < Number(r.anos[i - 1]), "ordem decrescente: " + r.anos);
  assert.equal(r.ops.filter((o) => o === 1).length, 5, "5 linhas plenas: " + r.ops);
  assert.ok(r.ops.slice(5).every((o, i, a) => o <= 0.6 && o >= 0.25 && (i === 0 || o <= a[i - 1])), "esmaecimento: " + r.ops);
  assert.ok(r.linhasFrase.every((n) => n <= 2), "frase em até 2 linhas: " + r.linhasFrase);
  assert.equal(r.corte, false);
  assert.equal(r.overflowY, "scroll"); assert.ok(r.rola, "lista rola"); assert.equal(r.topo, 0);
  const a = Number((r.fundo.match(/rgba?\(([^)]+)\)/)[1].split(",")[3] || "1"));
  assert.ok(a >= 0.94, "fundo do painel: " + r.fundo);
  assert.ok(r.zP > r.zT && r.sobe, "painel por cima das linhas antigas");
}
async function passo(pg) { // escolhe a primeira opção da pausa, ou avança
  const tipo = await pg.getAttribute(".nv-painel", "data-pausa");
  if (tipo === "fimTurno") await pg.click("[data-acao=nv-seguir]");
  else if (tipo === "apuracao") await pg.click("[data-acao=nv-apuracao-ok]");
  else if (tipo === "fim") return tipo;
  else await pg.locator(".nv-opcao").first().click();
  await pg.waitForSelector(".nv-painel");
  return tipo;
}

test("?novo=1: tela única com cartão, linha do tempo e decisão; joga vários turnos sem erro", { timeout: 120000 }, async () => {
  const nav = await chromium.launch();
  try {
    const { pg, erros } = await abrir(nav, "?novo=1");
    assert.equal(await pg.isHidden("#abas"), true);                                  // sem barra de cinco abas
    assert.equal(await pg.isHidden("#hud"), true);
    assert.match(await pg.textContent("[data-cacife]"), /^\d{1,2}$/);
    assert.match(await pg.textContent("[data-papel]"), /Protagonista|Aliado forte|Coadjuvante|Isolado/);
    assert.match(await pg.textContent("[data-alinhamento]"), /Situação|Oposição|Independente/);
    assert.equal(await pg.locator(".nv-linha-tempo.is-atual").count(), 1);
    assert.match(await pg.textContent(".nv-linha-tempo.is-atual"), /Eleição geral 2026|Decisão de carreira/);
    assert.match(await pg.textContent("[data-proxima-eleicao]"), /^Próxima eleição: 2026, geral$/);
    const n = await pg.locator(".nv-opcao").count();
    assert.ok(n >= 2 && n <= 4, "opções na primeira pausa: " + n);
    await conferirLayout(pg);
    if (CAPTURAS) await pg.screenshot({ path: path.join(CAPTURAS, "novo-inicio.png"), fullPage: true });
    const vistos = new Set();
    for (let i = 0; i < 24; i++) { vistos.add(await passo(pg)); await conferirLayout(pg); }
    assert.ok(vistos.has("fimTurno"), "nenhum turno concluído: " + [...vistos]);
    assert.ok(await pg.locator(".nv-linha-tempo.is-feito").count() >= 1);
    for (let i = 0; i < 40 && (await pg.locator(".nv-linha-tempo").count()) < 8; i++) await passo(pg);
    await conferirTempo(pg);
    await pg.click("[data-acao=nv-gaveta]");                                          // consultas na gaveta
    assert.equal(await pg.locator(".nv-secao").count(), 4);
    await conferirLayout(pg);
    await pg.click("[data-acao=nv-encerrar]");
    const leg = await pg.textContent("[data-legado]"), copia = await pg.inputValue("#nv-legado-txt");   // singular e plural concordam
    const v = Number(leg.match(/Vitórias?(\d+) em/)[1]), ne = Number(leg.match(/em (\d+) elei/)[1]);
    assert.match(leg, new RegExp((v === 1 ? "Vitória" : "Vitórias") + v + " em " + ne + (ne === 1 ? " eleição" : " eleições")));
    assert.match(copia, new RegExp(v + (v === 1 ? " vitória" : " vitórias") + " em " + ne + (ne === 1 ? " eleição" : " eleições") + "\\."));
    if (CAPTURAS) await pg.screenshot({ path: path.join(CAPTURAS, "novo-legado.png"), fullPage: true });
    const salvo = JSON.parse(await pg.evaluate(() => localStorage.getItem("demogracinha.save")));
    assert.ok(salvo.personagem.tags.includes("turno:normal"));
    assert.ok(salvo.historico.some((h) => h.tipo === "turno"));
    assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});

test("sem a flag, o jogo atual abre com as abas e a Jornada", { timeout: 60000 }, async () => {
  const nav = await chromium.launch();
  try {
    const { pg, erros } = await abrir(nav, "");
    assert.equal(await pg.isVisible("#abas"), true);
    assert.equal(await pg.locator(".nv").count(), 0);
    assert.deepEqual(erros, []);
  } finally { await nav.close(); }
});
