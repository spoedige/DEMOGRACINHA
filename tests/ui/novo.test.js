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
    const blocos = [...document.querySelectorAll(".nv-cartao, .nv-gaveta, .nv-tempo, .nv-painel, .nv-opcao")].map(caixa);
    return { alvos, blocos, largura: document.documentElement.scrollWidth };
  });
  assert.ok(r.largura <= 360, "rolagem horizontal: " + r.largura);
  r.alvos.forEach((a) => assert.ok(a.h >= 44 && a.w >= 44, "alvo pequeno: " + a.t + " " + a.w + "x" + a.h));
  const cruza = (a, b) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
  const dentro = (a, b) => a.x >= b.x - 0.5 && a.y >= b.y - 0.5 && a.x + a.w <= b.x + b.w + 0.5 && a.y + a.h <= b.y + b.h + 0.5;
  for (let i = 0; i < r.blocos.length; i++) for (let j = i + 1; j < r.blocos.length; j++) {
    const a = r.blocos[i], b = r.blocos[j];
    if (cruza(a, b) && !dentro(a, b) && !dentro(b, a)) assert.fail("blocos sobrepostos: " + JSON.stringify([a, b]));
  }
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
    assert.equal(await pg.locator(".nv-linha-tempo.is-futuro").count(), 3);
    assert.match(await pg.textContent(".nv-linha-tempo.is-atual"), /Decisão de carreira/);
    const n = await pg.locator(".nv-opcao").count();
    assert.ok(n >= 2 && n <= 4, "opções na primeira pausa: " + n);
    await conferirLayout(pg);
    if (CAPTURAS) await pg.screenshot({ path: path.join(CAPTURAS, "novo-inicio.png"), fullPage: true });
    const vistos = new Set();
    for (let i = 0; i < 24; i++) { vistos.add(await passo(pg)); await conferirLayout(pg); }
    assert.ok(vistos.has("fimTurno"), "nenhum turno concluído: " + [...vistos]);
    assert.ok(await pg.locator(".nv-linha-tempo.is-feito").count() >= 1);
    await pg.click("[data-acao=nv-gaveta]");                                          // consultas na gaveta
    assert.equal(await pg.locator(".nv-secao").count(), 4);
    await conferirLayout(pg);
    await pg.click("[data-acao=nv-encerrar]");
    assert.match(await pg.textContent("[data-legado]"), /Vitórias/);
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
