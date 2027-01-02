// Testes do motor da carreira (public/index.html). Rodar: node --test tests/carreira/*.test.js
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path"), vm = require("vm");
const html = fs.readFileSync(path.join(__dirname, "..", "..", "public", "index.html"), "utf8");
const bloco = (id) => html.match(new RegExp('<script id="' + id + '"[^>]*>([\\s\\S]*?)</script>'))[1];
const M = vm.runInNewContext(bloco("motor") + ";Motor"), C = JSON.parse(bloco("conteudo"));
const FORCA = Object.fromEntries(C.partidos.map((p, i) => [p.id, [0.04, 0.03, 0.025, 0.025, 0.02][i % 5]]));
function nova(i, extra) {
  return M.criar(Object.assign({ semente: "teste-" + i, nome: "Fulana Teste", genero: i % 2 ? "f" : "m", origem: C.origens[i % C.origens.length].id, uf: "SP", cid: { id: 1, nome: "Teste", eleitorado: [8000, 30000, 120000, 600000, 9000000][i % 5] }, eleUF: 34000000, forca: { m: FORCA, e: FORCA, n: FORCA } }, extra), C);
}
const lances = (i) => { let h = i * 7919 + 13; return (n) => { h = (h * 1103515245 + 12345) >>> 0; return (h >>> 8) % n; }; };
const pri = (S) => Math.max(0, (S.tela.ops || []).findIndex((o) => !o || !o.off)); // primeira opção ainda aberta
function jogar(i, ver, extra) {
  const r = lances(i); let S = M.agir(nova(i, extra), { t: "partido", id: C.partidos[r(29)].id }, C).S, g = 0;
  while (S.tela.t !== "fim") { assert.ok(g++ < 600, "carreira " + i + " não termina"); if (ver) ver(S); const n = S.tela.t === "postura" ? 3 : S.tela.ops ? S.tela.ops.length : 1; S = M.agir(S, { i: r(n) }, C).S; }
  return S;
}
test("240 carreiras: toda carta pertence ao cargo ocupado, com três destinos distintos e linha do tempo em dia", () => {
  for (let i = 0; i < 240; i++) jogar(i, (S) => {
    const t = S.tela, l = S.linha[S.linha.length - 1];
    if (t.t === "evento") { const c = C.cartas.find((x) => x.id === t.id); assert.ok(c.o.includes(M.ctx(S, C)), t.id + " apareceu para " + S.cargo.id); assert.ok(t.ops.length >= 2 && t.ops.length <= 3); }
    if (t.t === "destino") { assert.equal(t.ops.length, 3); assert.equal(new Set(t.ops.map((o) => o.k + (o.id || ""))).size, 3); }
    if (l && !l.fechada) assert.equal(l.cargo, S.cargo.id);
    for (const v of [...Object.values(S.st), ...Object.values(S.nm)]) assert.ok(v >= 0 && v <= 100);
  });
});
test("nenhuma carta comum se repete dentro da mesma carreira", () => {
  for (let i = 0; i < 80; i++) { const vistas = {}; let ant = null; jogar(i, (S) => { const k = S.tela.t === "evento" ? S.tela.id : null; if (k && k !== ant) { assert.ok(!vistas[k], "repetiu " + k); vistas[k] = 1; } ant = k; }); }
});
test("a soma dos feitos da linha do tempo fecha com o total", () => {
  let a = 0, b = 0; for (let i = 0; i < 60; i++) { const S = jogar(i); a += S.obra; b += S.linha.reduce((x, l) => x + l.feitos, 0); } assert.ok(Math.abs(a - b) <= a * 0.03, a + " e " + b);
});
test("mesma semente e mesmas escolhas dão a mesma vida; a ação não altera o estado recebido", () => {
  assert.equal(JSON.stringify(jogar(7)), JSON.stringify(jogar(7)));
  const S = M.agir(nova(3), { t: "partido", id: C.partidos[0].id }, C).S, antes = JSON.stringify(S); M.agir(S, { i: 0 }, C); assert.equal(JSON.stringify(S), antes);
});
test("partida salva e recarregada continua igual", () => {
  let S = M.agir(nova(5), { t: "partido", id: C.partidos[2].id }, C).S, T = JSON.parse(JSON.stringify(S));
  for (let k = 0; k < 40 && S.tela.t !== "fim"; k++) { S = M.agir(S, { i: 0 }, C).S; T = M.agir(JSON.parse(JSON.stringify(T)), { i: 0 }, C).S; } assert.equal(JSON.stringify(S), JSON.stringify(T));
});
test("todo contexto tem baralho próprio e nenhuma carta geral usa palavra de um cargo só", () => {
  for (const x of ["fora", "bas", "lmu", "emu", "nmu", "les", "ees", "nes", "lfe", "sen", "efe", "nfe", "est", "vic"]) assert.ok(C.cartas.filter((c) => c.o.includes(x) && c.o.length <= 3).length >= 6, x);
});
test("carreiras seguidas trocam de cartas", () => {
  const a = jogar(11), b = jogar(11, null, { semente: "outra", recentes: Object.fromEntries(Object.keys(a.vistos).map((k) => [k, 2])) });
  const va = Object.keys(a.vistos), vb = Object.keys(b.vistos); assert.ok(vb.filter((k) => va.includes(k)).length / vb.length < 0.4);
});
test("Distrito Federal não oferece prefeitura nem câmara municipal", () => {
  for (let i = 0; i < 30; i++) jogar(i, (S) => { if (S.tela.t === "destino") S.tela.ops.forEach((o) => assert.ok(!["VER", "PREF", "VPREF"].includes(o.id), o.id)); }, { uf: "DF" });
});
test("textos sem travessão", () => { assert.ok(!/[\u2013\u2014]/.test(html)); });
test("ação sem opção válida não altera a partida nem lança erro", () => {
  jogar(4, (S) => { if (S.tela.ops || S.tela.t === "postura") for (const a of [{}, { i: 9 }, { i: -1 }]) assert.equal(JSON.stringify(M.agir(S, a, C).S), JSON.stringify(S)); });
});
test("Executivo: nunca três mandatos seguidos, nem com renúncia no meio", () => {
  for (let i = 0; i < 240; i++) { const S = jogar(i); for (const id of ["PREF", "GOV", "PRES"]) { const b = id === "PREF" ? 1 : 3, per = new Set(S.linha.filter((l) => l.cargo === id).map((l) => Math.floor((l.ano - b) / 4))); for (const k of per) assert.ok(!(per.has(k + 1) && per.has(k + 2)), "carreira " + i + ": " + id + " três vezes seguidas"); } }
});
test("ninguém recebe oferta de degrau abaixo: prefeito não volta a vereador", () => {
  for (let i = 0; i < 240; i++) jogar(i, (S) => {
    if (S.tela.t !== "destino") return; const topo = M.topoEleito(S), ids = S.tela.ops.filter((o) => o.k === "disputar").map((o) => o.id);
    if (["PREF", "EST", "FED", "SEN", "GOV", "PRES"].includes(topo)) assert.ok(!ids.includes("VER"), topo);
    if (["FED", "SEN", "GOV", "PRES"].includes(topo)) assert.ok(!ids.includes("EST"), topo);
  });
});
test("vereador recebe a Assembleia como próximo degrau em eleição geral", () => {
  let n = 0, com = 0; for (let i = 0; i < 160; i++) jogar(i, (S) => { if (S.tela.t === "destino" && !S.tela.mun && !S.tela.ineleg && S.cargo.id === "VER" && M.topoEleito(S) === "VER") { n++; if (S.tela.ops.some((o) => o.id === "EST")) com++; } });
  assert.ok(n > 40 && com / n > 0.8, com + " de " + n);
});
test("rivais: cada esfera tem o seu e ninguém atravessa a carreira inteira", () => {
  let maj = 0, mesmo = 0; for (let i = 0; i < 160; i++) { const n = {}; let k = 0; jogar(i, (S) => { if (S.tela.t === "apuracao" && !S.tela.prop) { const a = S.tela.cands[1].n; n[a] = (n[a] || 0) + 1; k++; } }); if (k >= 4) { maj++; if (Math.max(...Object.values(n)) > k * 0.6) mesmo++; } }
  assert.ok(maj > 40 && mesmo / maj < 0.15, mesmo + " de " + maj);
});
test("jogada de fama ou profissão nunca é oferecida mais de duas vezes na carreira", () => {
  for (let i = 0; i < 160; i++) { const n = {}; let ant = null; jogar(i, (S) => { const o = S.tela.t === "evento" && S.tela.id !== ant ? S.tela.ops.find((x) => typeof x === "string") : null; ant = S.tela.t === "evento" ? S.tela.id : null; if (o) { n[o] = (n[o] || 0) + 1; assert.ok(n[o] <= 2, o); } }); }
});
test("convite de partido não tira mandato nem base", () => {
  let n = 0; for (let i = 0; i < 160; i++) jogar(i, (S) => { if (S.tela.t !== "convP" || S.tela.ops[0].k !== "partido") return; n++; const D = M.agir(S, { i: 0 }, C).S; assert.equal(D.cargo.id, S.cargo.id); assert.ok(D.st.base >= S.st.base && D.st.pop >= S.st.pop); assert.notEqual(D.partido, S.partido); });
  assert.ok(n > 60, n);
});
test("toda profissão tem duas cartas próprias na carreira e muda o resultado", () => {
  const cx = {}; for (let i = 0; i < 320; i++) { const S = jogar(i), o = S.origem; if (S.linha.length >= 9 && !S.marcas.golpista && !S.marcas.marechal) assert.equal(C.cartas.filter((c) => c.k === "orig" && S.vistos[c.id] !== undefined).length, 2, o); (cx[o] = cx[o] || []).push(S.vit); }
  assert.equal(Object.keys(cx).length, C.origens.length);
});
test("golpe: a tentativa quase sempre dá errado e o regime sempre acaba", () => {
  let ok = 0, n = 0; const fins = {};
  for (let i = 0; i < 400; i++) {
    let S = M.agir(nova(i), { t: "partido", id: C.partidos[i % 29].id }, C).S; const r = lances(i);
    S.cargo = { id: "PRES", ini: 2027, fim: 2030, man: 1 }; S.max = 9; S.linha[0].cargo = "PRES"; S.tela = { t: "evento", id: "g-minuta", k: "golpe", ops: [0, 1, 2] };
    S = M.agir(S, { i: 2 }, C).S; n++; if (S.cargo.id !== "regime") { assert.ok(S.ineleg > 2050 && S.marcas.reu); continue; } ok++; let g = 0;
    while (S.tela.t !== "fim") { assert.ok(g++ < 600); S = M.agir(S, { i: r(S.tela.t === "postura" ? 3 : S.tela.ops ? S.tela.ops.length : 1) }, C).S; if (S.cargo.id === "regime" && S.tela.t === "destino") assert.ok(S.tela.regime); }
    assert.equal(S.tela.grau, "Placa arrancada"); fins[S.tela.motivo] = 1;
  }
  assert.ok(ok > 10 && ok / n < 0.4, ok + " de " + n);
});
test("debate: três blocos com perguntas diferentes, só em disputa majoritária, e o adversário é o da apuração", () => {
  let n = 0; for (let i = 0; i < 200; i++) { let q = [], adv = null; jogar(i, (S) => {
    const t = S.tela; if (t.t === "debate" || (t.t === "cen" && t.k === "debx" && !S.camp.dm && !(t.x === "cadeira" && S.camp.cad))) { if (t.n === 1) q = []; q.push(t.id || t.x); adv = S.camp.adv.n; assert.ok(["PREF", "GOV", "SEN", "PRES"].includes(S.camp.id)); assert.equal(t.pl.length, t.n - 1); }
    if (t.t === "apuracao" && q.length) { n++; if (!(S.marcas.cadeirada && q.includes("cadeira"))) assert.equal(q.length, 3); assert.equal(new Set(q).size, q.length); assert.equal(t.cands[1].n, adv); q = []; }
  }); } assert.ok(n > 100, n);
});
test("vencer os três blocos aumenta a chance e perder os três diminui", () => {
  let S = M.agir(nova(2, { cid: { id: 1, nome: "Teste", eleitorado: 160000 } }), { t: "partido", id: C.partidos[0].id }, C).S, k = 0; S.nm.m = 60; S.st.pop = 60; S.camp = { id: "PREF", b: 0, pl: [], q: [], usou: [] }; const p0 = M.chance(S, C, "PREF"); S.camp.b = 5.1; const p1 = M.chance(S, C, "PREF"); S.camp.b = -5.1; const p2 = M.chance(S, C, "PREF"); assert.ok(p1 > p0 && p0 > p2);
});
test("promessa é cobrada uma vez, no fim do mandato ou na saída, e algumas são cumpridas e outras não", () => {
  let c = 0, q = 0, feitas = 0; for (let i = 0; i < 160; i++) { let tem = null; const S = jogar(i, (S) => {
    if (S.prom && !tem) feitas++; tem = S.prom; if (S.tela.t === "destino" && S.prom && S.prom.cargo === S.cargo.id) assert.ok(S.prom.fim > S.ano + 1, "chegou à eleição sem cobrar"); if (S.prom && S.tela.t === "destino") assert.ok(S.cargo.id === S.prom.cargo || S.lic, "promessa ficou para trás");
  }); c += S.cump || 0; q += S.queb || 0; } assert.ok(c > 40 && q > 40, c + " e " + q); assert.ok(c + q <= feitas);
});
test("mandato no Senado só acaba antes da hora por escolha, queda ou saúde", () => {
  let n = 0; for (let i = 0; i < 640; i++) { let saiu = false; const S = jogar(i, (x) => { if (x.tela.t === "destino") saiu = x.tela.ops.some((o) => o.k === "aposentar"); }, { faixa: ["i24", "i35", "i50"][i % 3] }); let k = 0; S.linha.forEach((l, j) => { if (l.cargo === "SEN") { k++; n++; } else k = 0; if (!S.marcas.togado && j === S.linha.length - 1 && k % 4 && S.tela.motivo === "aposentadoria") { assert.ok(saiu || S.cargo.fim <= S.ano + 1, "mandato cortado na carreira " + i + " aos " + (S.ano - S.nasc)); } }); }
  assert.ok(n > 60, n);
});
test("quem perde a prefeitura ou o governo não é chamado pelo vencedor", () => {
  let n = 0; for (let i = 0; i < 200; i++) { let perdeu = null; jogar(i, (S) => { const t = S.tela; if (t.t === "apuracao" && !t.ok && ["PREF", "GOV"].includes(t.cargo)) perdeu = { es: t.cargo === "PREF" ? "nmu" : "nes", c: S.ciclo }; if (t.t === "recomeco" && perdeu && S.ciclo - perdeu.c <= 1) { n++; t.ops.forEach((o) => assert.notEqual(M.def(S, C, o.id).c, perdeu.es)); } }); } assert.ok(n > 30, n);
});
test("idade de entrada troca fama por saúde", () => {
  const f = (x) => nova(4, { faixa: x }), j = f("i18"), a = f("i35"), v = f("i50"); assert.equal(M.idade(j), 18); assert.equal(M.idade(v), 50); assert.ok(j.st.sau > v.st.sau + 20 && v.nm.m > a.nm.m && a.nm.m > j.nm.m);
});
test("estudante se forma", () => { const S = nova(14, { origem: "estudante", faixa: "i18" }); assert.equal(M.nomeCargo(S, C, "profissao"), "Estudante"); assert.match(M.nomeCargo(S, C, "profissao", 27), /Recém-formad/); assert.match(M.nomeCargo(S, C, "profissao", 40), /Bachare/); });
test("redes: três saídas por vez, situação não se repete na carreira e no máximo quatro telas", () => {
  let n = 0; const sit = {}; for (let i = 0; i < 160; i++) { const ja = {}; let u = -9, q = 0; jogar(i, (S) => { const t = S.tela; if (t.k !== "posta") return; n++; q++; assert.ok(S.ciclo - u >= 3 || u === -9); u = S.ciclo; assert.equal(t.ops.length, 3); if (t.q) { assert.ok(!ja[t.q], t.q); ja[t.q] = sit[t.q] = 1; } for (const o of [0, 1, 2]) { const r = M.agir(S, { i: o }, C); assert.equal(r.S.tela.t, "resultado"); assert.ok(r.res.t && r.res.post && !/[{}]|undefined/.test(r.res.t)); assert.equal(r.S.postou, S.ciclo); } }); assert.ok(q <= 4); } assert.ok(n > 100, n); assert.deepEqual(Object.keys(sit).sort(), Object.keys(M.SIT).sort());
});
test("cláusula: partido pequeno fica sem TV, e a federação soma", () => {
  const S = nova(1, { forca: { m: {}, e: {}, n: { PSOL: 0.02, REDE: 0.01, PCO: 0.01, PL: 0.96 } } }); assert.ok(M.semTV(S, C, "PCO")); assert.ok(!M.semTV(S, C, "PSOL")); assert.ok(!M.semTV(S, C, "REDE")); S.ano = 2031; assert.ok(!M.semTV(S, C, "PSOL"));
});
test("apadrinhar: há quem ajude, há quem rompa e vire rival", () => {
  let ok = 0, rompeu = 0; for (let i = 0; i < 240; i++) { const S = jogar(i); if (!S.afi) continue; if (S.afi.fim) { rompeu++; assert.ok(S.nomesR.includes(S.afi.n)); } else ok++; } assert.ok(ok > 20 && rompeu > 10, ok + " e " + rompeu);
});
test("roleta da saúde: casas somam oito e o resultado segue a casa", () => {
  let n = 0; for (let i = 0; i < 200; i++) jogar(i, (S) => { if (S.tela.t !== "roleta") return; S.tela.ops.forEach((o) => { if (o.f) assert.equal(o.f.length, 8); }); n++; const r = M.agir(S, { i: 0 }, C); assert.equal(r.res.ok, S.tela.ops[0].f[r.res.casa] !== "fim"); assert.equal(!!r.S.fim, !r.res.ok); }); assert.ok(n > 30, n);
});
test("campanha por fora só aparece para quem já tem o pé na lama", () => { let n = 0; for (let i = 0; i < 160; i++) jogar(i, (S) => { if (S.tela.t === "porfora") { n++; assert.ok(M.sujo(S)); } }); assert.ok(n > 15, n); });
test("velocidade expressa encurta a carreira em toques", () => { const f = (r) => { let n = 0; for (let i = 0; i < 40; i++) jogar(i, (S) => { if (S.tela.t === "evento") n++; }, { ritmo: r }); return n; }; const [l, m, e] = [f(0), f(1), f(2)]; assert.ok(l > m && m > e * 1.5, [l, m, e].join()); });
test("carreiras seguidas repetem menos de um quarto das cartas", () => {
  let r = 0, t = 0; for (let j = 0; j < 12; j++) { let rec = {}, ant = []; for (let k = 0; k < 3; k++) { const v = Object.keys(jogar(j * 16 + k, null, { recentes: Object.assign({}, rec) }).vistos); if (k) v.forEach((x) => { t++; if (ant.includes(x)) r++; }); ant = v; Object.keys(rec).forEach((x) => { rec[x] *= 0.75; }); v.forEach((x) => { rec[x] = (rec[x] || 0) + 1; }); } } assert.ok(r / t < 0.25, r / t);
});
test("quem cuida de uma pasta só decide assunto da própria pasta", () => {
  let n = 0; const vistas = new Set(); for (let i = 0; i < 240; i++) jogar(i, (S) => {
    if (S.tela.t !== "evento") return; const d = M.def(S, C, S.cargo.id); if (!["nmu", "nes", "nfe", "est"].includes(d.c)) return; const c = C.cartas.find((x) => x.id === S.tela.id);
    if (c.so) return; const q = (c.se || []).find((s) => s[0] === "pasta"); if (q) { n++; vistas.add(d.pa); assert.ok(q.slice(2).includes(d.pa), c.id + " para " + d.id); } if (d.pa !== "obras") assert.notEqual(c.id, "n-obra-inaugurada");
  }); assert.ok(n > 60 && vistas.size > 12, n + " e " + vistas.size);
});
test("toda pasta tem carta própria", () => { C.postos.filter((p) => ["nmu", "nes", "nfe", "est"].includes(p.c)).forEach((p) => assert.ok(C.cartas.some((c) => !c.so && c.o.includes(p.c) && (c.se || []).some((s) => s[0] === "pasta" && s.slice(2).includes(p.pa))), p.id)); });
const ok = (f) => C.origens.filter((o) => M.faixaOk(o, f)), jf = (i, f, ver, x) => { const l = ok(f); return jogar(i, ver, Object.assign({ faixa: f, origem: l[i % l.length].id }, x)); };
test("militante júnior: só carta de menor, nenhuma disputa nem convite antes dos 18, e concorre depois", () => {
  let n = 0, cand = 0; for (let i = 0; i < 60; i++) { let d = 0; const S = jf(i, "i15", (S) => {
    if (S.tela.t === "destino") S.tela.ops.forEach((o) => { if (o.k === "disputar") { d = 1; assert.ok((o.id === "VER" ? S.tela.ano : S.tela.ano + 1) - S.nasc >= M.EL[o.id].id, o.id + " cedo demais"); } });
    if (M.idade(S) >= 18) return; assert.equal(S.cargo.id, "profissao"); assert.ok(["evento", "resultado", "destino"].includes(S.tela.t), S.tela.t);
    if (S.tela.t === "evento") { n++; assert.ok(C.cartas.find((c) => c.id === S.tela.id).o.includes("jov"), S.tela.id); assert.ok(S.tela.ops.every((o) => typeof o === "number")); }
    if (S.tela.t === "destino") { assert.ok(S.tela.ops.every((o) => o.k === "jov")); assert.equal(S.tela.urna, 2032); }
  }, { ritmo: i % 3 }); cand += d; assert.equal(M.nomeCargo(S, C, "profissao", 15), "Militante júnior"); } assert.ok(n > 150 && cand > 50, n + " " + cand);
});
test("aos 65: cacife alto e só Executivo ou vice, já na primeira eleição", () => {
  for (let i = 0; i < 60; i++) { let pri = 0; jf(i, "i65", (S) => { if (S.linha.length === 1) assert.ok(M.cacife(S, C) >= 50); if (S.tela.t !== "destino") return; const ds = S.tela.ops.filter((o) => o.k === "disputar"); if (!pri++) assert.ok(ds.some((o) => o.id === "PREF")); ds.forEach((o) => assert.ok(M.EL[o.id].exe || M.EL[o.id].vice, o.id)); }); }
});
test("profissão respeita a idade: estudante até 35, e aos 65 só quem pede experiência", () => {
  const t = (f) => ok(f).map((o) => o.id); assert.ok(t("i35").includes("estudante") && !t("i50").includes("estudante")); ["empresario", "atleta", "policial"].forEach((o) => assert.ok(t("i65").includes(o) && !t("i15").includes(o))); Object.keys(M.FAIXA).forEach((f) => assert.ok(t(f).length >= 5, f));
});
test("toda carta usa ícone que existe", () => { const tem = new Set([...html.matchAll(/\bIC\.(\w+) = /g)].map((m) => m[1])), ini = html.indexOf("var IC = {"); [...html.slice(ini, html.indexOf("};", ini)).matchAll(/(\w+): "M/g)].forEach((m) => tem.add(m[1])); assert.deepEqual([...new Set(C.cartas.filter((c) => !tem.has(c.ic)).map((c) => c.id + ":" + c.ic))], []); });
test("momento absurdo: exatamente um por carreira, e os quatro aparecem; a fita é só do Executivo", () => {
  const q = {}; for (let i = 0; i < 120; i++) { let ks = new Set(), blocos = 0, dentro = 0; const S = jogar(i, (S) => { if (S.tela.t === "abs" && S.tela.k === "tesoura") assert.ok(["emu", "ees", "efe"].includes(M.ctx(S, C)), S.cargo.id); if (S.tela.t === "abs" && ["tele", "jingle"].includes(S.tela.k)) assert.ok(S.camp, "palanque fora de campanha"); const a = S.tela.t === "abs" && S.tela.k !== "tesoura"; if (a) { ks.add(S.tela.k); if (!dentro) blocos++; } dentro = a; }); assert.equal(blocos, 1, "carreira " + i); assert.equal(ks.size, 1); q[S.abs.k] = 1; } assert.equal(Object.keys(q).length, 4);
});
test("momento absurdo não repete o da carreira anterior", () => { for (let i = 0; i < 40; i++) { const a = jogar(i).abs.k, b = jogar(i + 500, null, { recentes: { ["a:" + a]: 1 } }).abs.k; assert.notEqual(a, b); } });
test("frentes da oposição: plano e cabo de guerra aparecem no máximo uma vez cada e só pedem mandato quando há mandato", () => {
  let pl = 0, cb = 0, cs = 0, fim = 0; for (let i = 0; i < 160; i++) jogar(i, (S) => {
    if (S.tela.t !== "frente") return; const t = S.tela, leg = ["lmu", "les", "lfe", "sen", "emu", "ees", "efe"].includes(M.ctx(S, C)); assert.equal(t.ops.length, 3);
    if (t.k === "plano") { pl++; assert.ok(t.p >= 1 && t.p <= 2); if (t.pl === "cpi") assert.ok(leg); const r = M.agir(S, { i: 2 }, C).S; if (t.p === 2) { fim++; assert.equal(r.fr, null); assert.ok(r.aperto.ate > S.ciclo); } }
    else { assert.ok(leg); if (t.k === "cabo") { cb++; assert.ok(t.n > 0); } else { cs++; assert.ok(t.n <= 0); const r = M.agir(S, { i: 2 }, C).S; assert.notEqual(r.cargo.id, S.cargo.id); assert.equal(r.ineleg, S.ineleg); } }
  }); assert.ok(pl > 120 && cb > 35 && fim > 20, [pl, cb, cs, fim].join());
  // A votação do mandato é rara (menos de 1% das carreiras), então é provocada aqui em vez de esperar a semente.
  for (const cg of ["PREF", "GOV", "PRES"]) { const S = sem(5, cg); S.fr = { k: "cabo", n: 0, v: 0 }; assert.equal(M.telaFrente(S, C).k, "imp1"); assert.equal(S.fr, null); } // no Executivo, a votação virou impeachment em etapas
  for (const cg of ["FED", "SEN"]) { const S = sem(5, cg); S.fr = { k: "cabo", n: 0, v: 0 }; const t = M.telaFrente(S, C); assert.equal(t.k, "cassa"); assert.ok(t.ops[0].p >= 55); const r = joga(S, t, 2); assert.notEqual(r.cargo.id, cg); assert.equal(r.ineleg, S.ineleg); }
});
test("cabo de guerra: com três ou menos, o feito da carta trava", () => {
  let n = 0; for (let i = 0; i < 60; i++) jogar(i, (S) => { if (S.tela.t !== "evento" || !["lmu", "les", "lfe", "sen", "emu", "ees", "efe"].includes(M.ctx(S, C))) return; const T = JSON.parse(JSON.stringify(S)); T.fr = { k: "cabo", n: 3, v: 1, u: T.ciclo }; for (let k = 0; k < T.tela.ops.length; k++) { const r = M.agir(T, { i: k }, C); assert.ok(!(r.res.e.obra > 0)); if (/travou/.test(r.res.selo || "")) n++; } }); assert.ok(n > 5, n);
});

/* == Décimo segundo pedido == */
const uf = (o, x) => nova(0, Object.assign({ origem: o, faixa: "i35" }, x)), filia = (S, p) => M.agir(S, { t: "partido", id: p }, C).S;
const posto = (S, id, ano, x) => { S.ano = ano; M.assumir(S, C, id, Object.assign({ fim: ano + 3, man: 1 }, x)); return S; };
test("prefeito no meio do mandato só larga a cidade para governador ou presidente", () => {
  let n = 0; for (let i = 0; i < 160; i++) jogar(i, (S) => { if (S.tela.t !== "destino" || S.cargo.id !== "PREF" || S.cargo.fim <= S.ano + 1) return; n++; S.tela.ops.forEach((o) => { if (o.k === "disputar") assert.ok(["GOV", "PRES"].includes(o.id), o.id); assert.notEqual(o.k, "posto"); }); }); assert.ok(n > 60, n);
});
test("PCO e PSTU na Presidência abrem a assembleia do golpe; os outros não", () => {
  for (const p of ["PCO", "PSTU", "PSOL"]) for (let k = 0; k < 8; k++) { const S = posto(filia(uf("clt", { semente: "g" + k }), p), "PRES", 2039); S.ciclo = 6; M.montarRoteiro(S, C); assert.equal(S.roteiro.some((r) => r.id === "g-assembleia"), p !== "PSOL", p); }
});
test("descoberta: uma por carreira, acerto social leva ao espaço e erro derruba a economia", () => {
  let foi = 0, ruim = 0; for (let k = 0; k < 40; k++) { let S = posto(filia(uf("clt", { semente: "t" + k }), "PSD"), "PRES", 2039); S.ciclo = 6; S.tela = M.telaTesouro(S, C); assert.equal(S.tela.ops.length, 3);
    const D0 = M.agir(S, { i: 0 }, C).S, fura = (T, g) => M.agir(T, { i: T.tela.ops.findIndex((o) => o.x === T.tela.m.indexOf(g)) }, C).S;
    const R = fura(D0, -1); assert.ok(R.marcas.crise && R.clima === "recessao" && R.st.pop < D0.st.pop && !R.marcas.tesouro); ruim++;
    let D = fura(fura(D0, 3), 2); assert.equal(D.tela.pote, 5); D = M.agir(D, { i: D.tela.ops.length - 1 }, C).S; assert.equal(D.tela.f, "dest"); D = M.agir(D, { i: 0 }, C).S; assert.ok(D.tela.res.ok && D.marcas.tesouro && D.st.pop > D0.st.pop && D.fila.some((f) => f.id === "u-energia"));
    let g = 0; while (D.tela.t !== "fim" && !D.marcas.utopia && g++ < 80) D = M.agir(D, { i: 0 }, C).S; if (D.marcas.utopia) foi++; }
  assert.ok(foi > 3 && ruim === 40, foi + " " + ruim);
});
test("Supremo: sabatina, salto no tempo, volta com fama nacional e pode disputar", () => {
  let foi = 0; for (let k = 0; k < 30; k++) { let S = posto(filia(uf("advogado", { semente: "s" + k }), "PSD"), "FED", 2037); S.ciclo = 5; S.tela = M.telaToga(S, C, "sabatina"); S = M.agir(S, { i: k % 3 }, C).S; while (S.tela.t === "cen" || S.tela.t === "resultado") { if (S.tela.t === "resultado" && !S.togaP) break; S = M.agir(S, { i: S.tela.k === "chato" ? 0 : 1 }, C).S; } if (S.tela.t !== "toga") { assert.ok(!S.marcas.togado); continue; }
    const j = k % S.tela.ops.length, o = S.tela.ops[j]; assert.ok(o.idd <= 75); S = M.agir(S, { i: j }, C).S; foi++; assert.equal(S.tela.k, "salto"); assert.equal(S.linha.filter((l) => l.cargo === "stf").length, o.n / 2); assert.equal(M.idade ? M.idade(S) : S.ano - S.nasc, o.idd); S = M.agir(S, { i: 0 }, C).S; assert.equal(S.tela.ops[0].id, "min-justica"); assert.ok(M.podeDisputar(S, C, "PRES", 2030 + 4 * 20)); assert.ok(S.nm.n >= 70);
    let g = 0; while (S.tela.t !== "fim") { assert.ok(g++ < 300); S = M.agir(S, { i: S.tela.ops ? Math.max(0, S.tela.ops.findIndex((o) => !o.off)) : 0 }, C).S; } }
  assert.ok(foi > 12, foi);
});
test("Supremo e PGR só para quem é do ramo e tem idade", () => {
  const r = {}; for (let i = 0; i < 90; i++) jogar(i, (S) => { if (S.tela.t === "destino") S.tela.ops.forEach((o) => { if (o.id === "stf") { assert.equal(S.origem, "advogado"); const a = S.ano + 1 - S.nasc; assert.ok(a > 35 && a < 70); r.stf = 1; } if (o.id === "pgr") assert.equal(S.cargo.id, "procurador"); if (["agu", "smu-juridico", "ses-justica", "escritorio"].includes(o.id)) assert.equal(S.origem, "advogado"); }); }, { origem: i % 2 ? "advogado" : "clt", faixa: "i35" });
});
test("cabo de guerra: parlamentar não oferece emenda nem cargo, Executivo não cede relatoria", () => {
  const leg = /relatoria|comissão|acordo|corredor/i, exe = /ministérios|secretarias|sem eles|emendas/i;
  ["VER", "EST", "FED", "SEN", "PREF", "GOV", "PRES"].forEach((id) => { const S = posto(filia(uf("clt"), "PSD"), id, 2039), F = M.FALAS(S, C), l = ["VER", "EST", "FED", "SEN"].includes(id); [F.puxa, F.solta, F.compra].forEach((x) => { assert.ok((l ? leg : exe).test(x), id + ": " + x); assert.ok(!(l ? exe : leg).test(x), id + ": " + x); }); });
});
test("militância: cada piada fica no seu partido", () => {
  let n = 0; for (let i = 0; i < 160; i++) jogar(i, (S) => { if (S.tela.t !== "evento") return; const c = C.cartas.find((x) => x.id === S.tela.id); if (c.k !== "mil") return; n++; assert.ok(c.se.find((q) => q[0] === "partido").slice(2).includes(S.partido), c.id); }); assert.ok(n > 30, n);
});
test("partida salva com profissão aposentada continua abrindo", () => { const S = filia(uf("clt"), "PSD"); S.origem = "administrador"; assert.equal(M.prof(S, C).n.split("|")[0], "Administrador"); assert.ok(!C.origens.some((o) => o.id === "administrador")); });

/* == Décimo terceiro pedido == */
test("carimbo de versão acompanha o conteúdo da página", () => {
  const re = /var VERSAO = "(\w+)"/, v = html.match(re)[1], h = require("crypto").createHash("sha256").update(html.replace(re, 'var VERSAO = "0"')).digest("hex").slice(0, 12); assert.equal(v, h, "rode node tools/carreira.js"); assert.equal(fs.readFileSync(path.join(__dirname, "..", "..", "public", "versao.txt"), "utf8").trim(), v);
});
test("plano do rival: no máximo três cenas, nenhuma repetida, e todas com respostas próprias", () => {
  const rot = [], vi = {}; Object.values(M.PLANO).forEach((P) => { assert.equal(P.c.length, 3); P.c.forEach((c) => rot.push(c[1], c[4], c[5])); }); assert.equal(new Set(rot).size, rot.length);
  Object.keys(M.PLANO).forEach((k) => assert.ok(C.cartas.some((c) => c.id === "op-" + k), k));
  for (let i = 0; i < 80; i++) { let ant = null, seq = []; jogar(i, (S) => { if (S.tela.t !== "frente" || S.tela.k !== "plano") return; const x = S.tela.pl + S.tela.c; vi[S.tela.pl] = 1; if (S.tela.c === 0) seq = []; assert.ok(!seq.includes(x), x); seq.push(x); }); } assert.equal(Object.keys(vi).length, 6);
});
test("convite de partido: de dois a quatro por carreira em legenda pequena, e a cláusula pergunta uma vez só, até na UP", () => {
  let tot = 0, nada = 0; for (let i = 0; i < 90; i++) { let n = 0, cl = 0, ant = null; const r = lances(i); let S = M.agir(nova(i), { t: "partido", id: ["UP", "PSB", "PCO"][i % 3] }, C).S, g = 0; while (S.tela.t !== "fim" && g++ < 600) { if (S.tela.t === "convP") { S.tela.clau ? cl++ : n++; S = M.agir(S, { i: S.tela.ops.length - 1 }, C).S; continue; } S = M.agir(S, { i: r(S.tela.t === "postura" ? 3 : S.tela.ops ? S.tela.ops.length : 1) }, C).S; } assert.ok(n <= 4 && cl <= 1, n + " " + cl); if (i % 3 !== 1 && !n) nada++; tot += i % 3 === 1 ? 0 : n; } assert.ok(tot / 60 >= 1.8, tot / 60); assert.ok(nada <= 9, "sem convite: " + nada); // medido: cerca de 5% das carreiras, as curtas, ficam sem convite
});
test("piada de militância aparece em quase toda carreira de PL e de UP", () => {
  for (const p of ["PL", "UP"]) { let com = 0, tot = 0; for (let i = 0; i < 60; i++) { let v = 0, ant = null; const r = lances(i); let S = M.agir(nova(i, { faixa: "i24" }), { t: "partido", id: p }, C).S, g = 0; while (S.tela.t !== "fim" && g++ < 600) { if (S.tela.t === "evento" && S.tela.id !== ant && /^mil-/.test(S.tela.id)) v++; ant = S.tela.id; S = M.agir(S, { i: S.tela.t === "convP" ? S.tela.ops.length - 1 : r(S.tela.t === "postura" ? 3 : S.tela.ops ? S.tela.ops.length : 1) }, C).S; } if (v) com++; tot += v; } assert.ok(com >= 54 && tot >= 85, p + " " + com + " " + tot); }
});
test("Defesa articula o quartel, e isso muda a minuta", () => {
  const S = posto(filia(uf("policial"), "PL"), "PRES", 2039); const g = (id) => C.cartas.find((c) => c.id === id); assert.ok(g("g-minuta").se.some((q) => q[0] === "sem") && g("g-minuta-quartel").se.some((q) => q[0] === "tem")); assert.ok(C.cartas.filter((c) => (c.se || []).some((q) => q[0] === "pasta" && q[2] === "defesa" && q.length === 3)).length >= 6); assert.ok(S);
});
/* == Décimo quarto pedido == */
const cenas = (n, ver, extra) => { for (let i = 0; i < n; i++) jogar(i, (S) => { if (S.tela.t === "cen") ver(S, S.tela, i); }, extra); };
test("partido grande: ao menos um convite na vida", () => {
  let com = 0, n = 0; for (let i = 0; i < 50; i++) { let v = 0; const r = lances(i), F = Object.assign({}, FORCA, { PL: 0.17 }); let S = M.agir(nova(i, { faixa: "i24", forca: { m: F, e: F, n: F } }), { t: "partido", id: "PL" }, C).S; while (S.tela.t !== "fim") { if (S.tela.t === "convP" && !S.tela.clau) { v++; S = M.agir(S, { i: S.tela.ops.length - 1 }, C).S; continue; } S = M.agir(S, { i: r(S.tela.t === "postura" ? 3 : S.tela.ops ? S.tela.ops.length : 1) }, C).S; } if (S.linha.length >= 12) { n++; if (v) com++; } } assert.ok(com >= n * 0.9, com + " de " + n);
});
test("apelido: nasce do comportamento, uma vez, sem pergunta nem placar, com três saídas", () => {
  let n = 0, tot = 0; for (let i = 0; i < 240; i++) { let v = 0; jogar(i, (S) => { const t = S.tela; if (t.t !== "cen") return; assert.notEqual(t.k, "tri"); if (t.k !== "nasce") return; v++; n++; assert.ok(!S.arq); assert.deepEqual(t.ops.map((o) => o.k), [t.q, "nao", "ign"]); assert.equal(t.vis, undefined);
    const a = M.agir(S, { i: 0 }, C).S, g = M.agir(S, { i: 2 }, C).S; assert.equal(a.arq.k, t.q); assert.ok(!g.arq && g.tri.fim); assert.equal(M.papelPronto(g, C), null); }); assert.ok(v <= 1); tot++; } assert.ok(n / tot > 0.3 && n / tot < 0.7, n + " de " + tot);
  const a = filia(nova(1, { origem: "religioso" }), "PL"), b = filia(nova(1, { origem: "estudante" }), "PSOL"); assert.ok(M.chanceArq(a, C, "fe") > M.chanceArq(b, C, "fe") + 30); const F2 = { UP: 0.002, PL: 0.2 }, f = { forca: { m: F2, e: F2, n: F2 }, origem: "motoboy" }; assert.ok(M.chanceArq(filia(nova(1, f), "UP"), C, "out") > M.chanceArq(filia(nova(1, f), "PL"), C, "out"));
});
test("apelido: desmentir pode falhar, e agir ao contrário faz perder o papel", () => {
  const f = {}; for (let i = 0; i < 40; i++) { const S = filia(nova(i), "PSB"); S.obs = { p: { out: 9, sal: 0, fe: 0, vil: 0 }, r: { out: "Sem gravata" } }; S.tri = null; S.arq = null; S.tela = M.telaTri(S, C, "out"); const r = M.agir(S, { i: 1 }, C).S; f[r.arq ? "gruda" : "some"] = 1; } assert.deepEqual(Object.keys(f).sort(), ["gruda", "some"]);
  const S = nova(1), op = (e) => ({ a: { e } }), c = { t: "Teste", op: [op({ hon: -3, cx: 12 }), op({ hon: 3 })] }; S.ano = S.nasc + 30; S.arq = { k: "vil", ano: 2030, c: 0 }; S.notas = []; for (let i = 0; i < 3; i++) assert.equal(M.observar(S, C, c, c.op[1]), 1); assert.equal(S.arq.c, 3); M.observar(S, C, c, c.op[0]); assert.equal(S.arq.c, 2); M.observar(S, C, c, c.op[1]); assert.equal(M.observar(S, C, c, c.op[1]), 2); assert.equal(S.arq, null); assert.ok(S.marcas.largou && S.notas.length === 1);
});
test("partida salva com a tela antiga de arquétipo continua", () => {
  const S = nova(2); S.tri = { n: 1, p: { out: 1, sal: 0, fe: 0, vil: 0 }, q: [0] }; S.tela = { t: "cen", k: "tri", ic: "bandeira", fx: "x", tit: "Trinta segundos", tx: "y", ops: [{ k: "out", r: "Eu não sou político", d: "z" }], q: 0, vis: { k: "tri", p: S.tri.p } }; const r = M.agir(S, { i: 0 }, C); assert.equal(r.S.tela.t, "resultado"); S.tela = { t: "cen", k: "nasce", tit: "x", tx: "y", ops: [{ k: "out", r: "a", d: "b", p: 50 }, { k: "nao", r: "c", d: "d" }] }; assert.ok(M.agir(S, { i: 1 }, C).S.tri.fim); assert.equal(M.agir(S, { i: 0 }, C).S.arq.k, "out");
});
test("vilão: rastro pesa menos e condenação não derruba na urna", () => {
  const S = filia(nova(3), "PSD"), V = JSON.parse(JSON.stringify(S)); [S, V].forEach((x) => { x.marcas.condenado = { ano: 2030 }; x.st.pop = 70; x.st.cx = 60; x.nm.m = 80; }); V.arq = { k: "vil", ano: 2030 }; assert.ok(M.chance(S, C, "PREF") > 0.02, "a conta não pode estar no piso"); assert.ok(M.chance(V, C, "PREF") > M.chance(S, C, "PREF"));
});
test("caso Miragem: três capítulos e roleta de oito casas, em seis a dez anos, com os três finais", () => {
  const fim = {}; cenas(400, (S, t) => { if (t.k === "caso" && S.caso.f === 1) assert.ok(["FED", "GOV", "PRES"].includes(S.cargo.id) || S.togaP, S.cargo.id); if (t.k !== "casofim") return; t.ops.forEach((o) => assert.equal(o.f.length, 8)); const r = M.agir(S, { i: 0 }, C); assert.equal(t.ops[0].f[r.res.casa], r.S.caso.r); fim[r.S.caso.r] = 1; if (r.S.caso.r === "preso") assert.ok(r.S.ineleg > S.ano); if (r.S.caso.r === "florida") assert.ok(r.S.fim); }, { faixa: "i35" }); assert.equal(Object.keys(fim).length, 3, Object.keys(fim).join());
});
test("coligação: distância pesa pouco na cidade e muito no país; só majoritária", () => {
  const S = filia(nova(4), "PT"); S.camp = { id: "PREF" }; S.st.base = 90; Object.assign(S.nm, { m: 90, e: 90, n: 90 }); const q = (id) => M.chanceColig(S, C, id, "PSB") - M.chanceColig(S, C, id, "PL"); assert.ok(q("PREF") < q("GOV") && q("GOV") < q("PRES")); let n = 0; cenas(80, (S, t) => { if (t.k === "colig") { n++; assert.ok(!M.EL[S.camp.id].prop && !M.EL[S.camp.id].vice); t.ops.forEach((o) => assert.notEqual(o.id, S.partido)); } }); assert.ok(n > 60, n);
});
test("adversário inusitado sai só dos partidos combinados e chega à apuração", () => {
  const v = {}; let ap = 0; for (let i = 0; i < 160; i++) { let adv = null; jogar(i, (S) => { if (S.tela.t === "cen" && S.tela.k === "inu") { assert.ok(M.NANICOS.includes(S.camp.adv.p)); adv = S.camp.adv.n; v[S.camp.inu] = 1; } if (S.tela.t === "apuracao" && adv) { assert.equal(S.tela.cands[1].n, adv); adv = null; ap++; } }); } assert.equal(Object.keys(v).length, 5); assert.ok(ap > 20, ap);
});
test("debate: seis imprevistos e a cobrança da caravana, no máximo um por debate, e sorteado nunca repete em seguida", () => {
  const v = {}; for (let i = 0; i < 160; i++) { let ant = null, camp = null, k0 = null; jogar(i, (S) => { if (S.tela.t !== "cen" || S.tela.k !== "debx") return; const k = S.tela.x, c = S.camp.id + S.ano; v[k] = 1; if (c === camp) assert.equal(k, k0); else if (k === "falta") assert.ok(S.camp.carav); else { assert.notEqual(k, ant); ant = k; } camp = c; k0 = k; }); } assert.equal(Object.keys(v).length, 7);
});
test("jogos: cada um no máximo uma vez, a dupla de pistas aponta uma pessoa só, indeciso atendido não repete", () => {
  const v = {}; for (let i = 0; i < 100; i++) { const q = {}; let ant = null; jogar(i, (S) => { const t = S.tela, k = t.t === "cen" && ["truco", "vaza", "cinco"].includes(t.k) ? t.k : null; assert.notEqual(k, "truco"); if (k && k !== ant) { q[k] = (q[k] || 0) + 1; assert.equal(q[k], 1, k); v[k] = 1; } ant = k; if (k === "vaza" && t.x.v.length === 2) assert.equal(t.x.cod.filter((c) => t.x.v.every((p) => c[p] === t.x.cod[t.x.c][p])).length, 1); if (k === "cinco") t.ops.forEach((o, j) => { if (o.off) assert.equal(JSON.stringify(M.agir(S, { i: j }, C).S), JSON.stringify(S)); }); }); } assert.equal(Object.keys(v).length, 2);
});
test("herança maldita só no Executivo, com partido adversário antes, e no máximo uma por mandato", () => {
  let n = 0; for (let i = 0; i < 120; i++) { let ant = null; jogar(i, (S) => { const id = S.tela.t === "evento" && /^h-(mun|est|fed)/.test(S.tela.id) ? S.tela.id : null; if (id && id !== ant) { n++; assert.ok(["emu", "ees", "efe"].includes(M.ctx(S, C))); assert.notEqual(S.heranca.p, S.partido); } ant = id; }); } assert.ok(n > 40, n);
});
test("quem você formou volta: socorro, palanque ou traição", () => { const v = {}; for (let i = 0; i < 260; i++) jogar(i, (S) => { if (S.tela.t === "evento" && /^z-afi/.test(S.tela.id)) { v[S.tela.id] = 1; assert.ok(S.afi && !S.afi.fim); } }); assert.deepEqual(Object.keys(v).sort(), ["z-afi-cafe", "z-afi-grupo", "z-afi-mao", "z-afi-palanque", "z-afi-porta"]); });
test("piada do estado: 27 textos, uma vez por carreira, só para quem governa", () => {
  const U = Object.keys(M.PIADA_UF); assert.equal(U.length, 27); let n = 0;
  for (let i = 0; i < 108; i++) { let v = 0, ant = false; const uf = U[i % 27]; const S = jogar(i, (S) => { const p = S.tela.t === "resultado" && /^Governo novo/.test(S.tela.res.selo || ""); if (p && !ant) { v++; assert.equal(S.cargo.id, "GOV"); assert.ok([M.PIADA_UF[uf]].concat(M.PIADA_MAIS[uf] || []).includes(S.tela.res.t)); if (S.tela.res.t === M.PIADA_UF.TO) assert.ok(S.nasc < 1988); } ant = p; }, { uf }); assert.ok(v <= 1); n += v; if (uf !== "TO" && !v) assert.ok(!S.linha.slice(0, -1).some((l) => l.cargo === "GOV" && l.fechada), uf); } assert.ok(n > 8, n);
});
/* == Décimo quinto pedido == */
test("operação às seis: véspera do cerco, só com esquema, três decisões, e as caixas decidem o que vem", () => {
  const fim = {}; let n = 0; for (let i = 0; i < 500; i++) { let passos = 0; jogar(i, (S) => { const t = S.tela; if (t.t !== "cen" || t.k !== "op6") return; assert.ok(S.gr && !S.gr.fim && S.gr.fio >= 6); if (!t.x.f) n++; assert.equal(t.x.f, passos++); assert.ok(t.x.n >= 0 && t.x.n <= 6); if (t.x.f === 2) { const r = M.agir(S, { i: 0 }, C), q = parseInt(r.res.selo, 10); fim[q <= 1 ? "limpo" : q <= 3 ? "inquerito" : "reu"] = 1; if (q <= 1) { assert.ok(r.S.gr.fio < 6 && !r.S.gr.on); assert.ok(!r.S.marcas.investigado); } else assert.equal(M.agir(r.S, {}, C).S.tela.k, "cerco"); if (q > 3) assert.ok(r.S.marcas.reu); } }); assert.ok(passos === 0 || passos === 3, passos); } assert.ok(n > 15, n); assert.equal(Object.keys(fim).length, 3);
});
test("duas pesquisas: uma vez, a amostra boa acerta mais, a terceira revela, e gastar certo ajuda na urna", () => {
  let n = 0, boa = 0; const re = /2 mil|40 bairros|Acertou/; for (let i = 0; i < 300; i++) { let v = 0; jogar(i, (S) => { const t = S.tela; if (t.t !== "cen" || t.k !== "duas") return; v++; n++; assert.ok(!M.EL[S.camp.id].prop); if (re.test(t.x.l[t.x.v].a)) boa++; assert.equal(t.x.l.filter((l) => re.test(l.a)).length, 1);
    const g = (a, b) => { const r = M.agir(M.agir(S, { i: a }, C).S, { i: b }, C); return r.S.camp.b; }; assert.ok(g(t.x.v, t.x.v) > g(t.x.v, 2) && g(t.x.v, 2) > g(t.x.v, 1 - t.x.v)); if (t.ops[2]) { const r = M.agir(S, { i: 2 }, C).S; assert.equal(r.tela.vis.l.findIndex((l) => l.ok), t.x.v); assert.ok(r.st.cx < S.st.cx); } }); assert.ok(v <= 1); } assert.ok(n > 100, n); assert.ok(boa / n > 0.68 && boa / n < 0.92, boa / n);
});
/* == Décimo sexto pedido == */
test("aliado, federação e coligação nunca disputam contra você", () => {
  let n = 0, com = 0; for (let i = 0; i < 260; i++) { let fam = null; jogar(i, (S) => { const t = S.tela; if (S.camp && S.camp.adv) { fam = M.familia(S, M.mundo(S, C)); if (S.camp.colig && S.camp.colig.ok.length) com++; if (t.t === "cen" && t.k === "colig") t.ops.forEach((o) => { if (o.k === "par") assert.notEqual(o.id, S.camp.adv.p); }); } else if (t.t !== "apuracao") fam = null; if (t.t === "apuracao" && fam && !t.vice && !t.prop) { n++; t.cands.slice(1).forEach((c) => assert.ok(!fam[c.p], c.p + " contra " + S.partido)); } }); } assert.ok(n > 300 && com > 100, n + " " + com);
});
test("segundo turno: primeiro turno, negociação com derrotado e só então a urna; acordo ajuda", () => {
  let n = 0, sim = 0, nao = 0; for (let i = 0; i < 160; i++) { let esp = null; jogar(i, (S) => { const t = S.tela; if (t.t === "apuracao" && t.parcial) { n++; assert.equal(t.cands.length, 4); assert.ok(t.cands[0].v > t.cands[2].v && t.cands[1].v > t.cands[2].v); assert.equal(new Set(t.cands.map((c) => c.p)).size, 4); assert.equal(M.agir(S, {}, C).S.tela.k, "apoio"); esp = t.cands[1].n; const a = M.agir(S, {}, C).S, r = M.agir(a, { i: 0 }, C); r.res.ok ? sim++ : nao++; assert.equal(r.S.camp.b > a.camp.b, r.res.ok); }
    if (t.t === "apuracao" && t.so2) { assert.equal(t.cands[1].n, esp); assert.equal(t.cands.length, 2); assert.equal(t.cands[0].v > t.cands[1].v, t.ok); esp = null; } }); assert.equal(esp, null); } assert.ok(n > 60 && sim > 10 && nao > 10, [n, sim, nao].join());
});
test("amigos do autor: três pesam mais, Daniel só na disputa federal, sem repetir, e nunca com o primeiro nome do jogador", () => {
  assert.equal(M.AMIGOS.length, 12); const q = {}; let n = 0, tot = 0; for (let i = 0; i < 3000; i++) { const S = nova(i, { nome: "Fulana" }); ["rival", "aliado", "jornalista"].forEach((k) => { tot++; if (M.AMIGOS.includes(S.elenco[k])) { n++; q[S.elenco[k]] = (q[S.elenco[k]] || 0) + 1; } }); const v = Object.values(S.elenco).filter((x) => M.AMIGOS.includes(x)); assert.equal(new Set(v).size, v.length); assert.notEqual(S.elenco.padrinho, "Larissa Eme"); }
  assert.equal(Object.keys(q).length, 11); assert.ok(!q["Daniel Carvalho"]); assert.ok(q["Stevens José"] + q["José Augusto"] + q["Giovanni França"] > 1.8 * (q["Yan Vieira"] + q["Neto"] + q["Gustavo Rocha"]), JSON.stringify(q)); assert.ok(n / tot > 0.24 && n / tot < 0.36, n / tot);
  const fora = (nome) => M.AMIGOS.filter((a) => !M.amigos({ nome }, null).includes(a)); assert.deepEqual(fora("Gustavo Lima"), ["Gustavo Rocha", "Gustavo Ernandes"]); assert.deepEqual(fora("antonio"), ["Antônio Soares"]); assert.deepEqual(fora("Amoedo"), ["Amoedinho Junior"]); assert.deepEqual(fora("Gabriel"), ["Marechal Gabriel Higa"]); assert.deepEqual(fora("JOSÉ"), ["Stevens José", "José Augusto"]); ["Yan", "Larissa", "Stevens", "Neto", "Daniel"].forEach((x) => assert.equal(fora(x).length, 1)); assert.equal(fora("Fulana").length, 0);
});
function candidatoFujao(i, risco) { // perde a Presidência com rastro e sem mandato: a fuga aparece na virada
  const S = M.agir(nova(i, { faixa: "i50" }), { t: "partido", id: "PSB" }, C).S; while (S.ano % 4 !== 1) S.ano++; S.nasc = S.ano - 45; S.st.risco = risco; S.st.sau = 90; S.st.cx = 60; S.ult = { t: "apuracao", ok: false, cargo: "PRES" }; S.tela = S.ult; S.prox = null; M.virar(S, C); return S;
}
test("fuga: só para quem tem rastro e perdeu a Presidência, com roleta de oito casas", () => {
  for (let i = 0; i < 200; i++) { let ant = null; jogar(i, (S) => { if (S.tela.t === "cen" && S.tela.k === "fuga") { const l = S.linha[S.linha.length - 2]; assert.equal(l.alvo, "PRES"); assert.equal(l.res, 0); assert.ok(!M.EL[S.cargo.id]); } ant = S; }, { faixa: "i50" }); }
  const d = {}; let n = 0; for (let i = 0; i < 60; i++) { const S = candidatoFujao(i, 70); if (S.tela.k !== "fuga") continue; n++; S.tela.ops.forEach((o, j) => { const r = M.agir(S, { i: j }, C), p = M.agir(r.S, {}, C).S.tela; if (!o.f) return assert.equal(p.t, "recomeco"); assert.equal(o.f.length, 8); const c = o.f[r.res.casa]; d[c] = 1; assert.ok(!r.S.fim); if (c === "fora") assert.equal(p.k, "exil"); else assert.equal(p.t, "recomeco"); if (c === "preso") assert.ok(r.S.ineleg > S.ano); }); }
  assert.ok(n > 40, n); assert.deepEqual(Object.keys(d).sort(), ["fora", "limpo", "preso", "volta"]); assert.notEqual(candidatoFujao(1, 0).tela.k, "fuga");
});
test("exílio: a base inflada e o aliado mudam a roleta, e cada casa leva aonde a tela diz", () => {
  const d = {}; let mora = 0, voltas = 0; for (let i = 0; i < 400; i++) {
    let S = candidatoFujao(i, 30 + i % 60); if (S.tela.k !== "fuga") continue; S.exil = { k: i % 2 ? "florida" : "paraguai", n: 0, a: 1, p: 1 }; S.fuga = 1; S.tela = M.telaExil(S, C); const r = lances(i); let g = 0;
    while (S.exil && !S.fim) {
      assert.ok(g++ < 4); const t = S.tela, x = M.agir(S, { i: r(t.ops.length) }, C), o = t.ops.find((q) => q.r === x.S.historia[x.S.historia.length - 1].r); assert.equal(t.k, "exil"); assert.equal(t.ops[0].f.length, 8); assert.equal(t.ops[0].d, t.ops[0].f.filter((c) => c === "anistia").length + " em 8 dá anistia");
      if (x.S.exil) { assert.equal(x.S.ano, S.ano + 2); assert.ok(x.S.exil.a > S.exil.a); S = M.agir(x.S, {}, C).S; continue; }
      if (o && o.k === "mora") { mora++; assert.ok(x.S.fim); S = x.S; break; } if (x.S.fim === "marechal" || x.S.dj) { S = x.S; break; }
      const c = o.f[x.res.casa]; d[c] = (d[c] || 0) + 1; if (c === "esquece") assert.equal(x.S.fim, S.exil.k); else { assert.ok(!x.S.fim); const p = M.agir(x.S, {}, C).S; assert.equal(p.tela.t, "recomeco"); if (c === "anistia") { voltas++; assert.equal(p.ineleg, 0); assert.ok(!p.marcas.investigado); } else assert.ok(p.ineleg > p.ano); } S = x.S;
    }
  }
  assert.ok(mora > 5 && voltas > 40, mora + " " + JSON.stringify(d)); assert.deepEqual(Object.keys(d).sort(), ["anistia", "esquece", "preso"]);
  const S = candidatoFujao(3, 70), q = (a, al) => { S.exil = { k: "florida", n: 1, a, p: 1 }; S.gov.f.al = al; return M.casasExil(S).filter((c) => c === "anistia").length; }; assert.deepEqual([q(1, -1), q(3, -1), q(3, 1), q(5, 1)], [1, 3, 5, 5]);
});
test("vazamento em cerca de um quarto das carreiras, truco fora do sorteio e marechal presidente em cerca de 2%", () => {
  let v = 0, h = 0, k = 0; const T = 900; for (let i = 0; i < T; i++) { let a = 0, b = 0, c = 0; const S = jogar(i, (S) => { if (S.tela.t === "cen" && S.tela.k === "vaza") a = 1; if (S.tela.t === "cen" && S.tela.k === "truco") c = 1; if (S.tela.t === "resultado" && S.tela.res.selo === "Continência") b = 1; }); v += a; k += c; h += b || S.marcas.marechal ? 1 : 0; }
  assert.ok(v / T > 0.17 && v / T < 0.33, "vazamento " + v / T); assert.equal(k, 0); assert.ok(h / T > 0.006 && h / T < 0.036, "marechal " + h / T);
});
test("seguidores crescem com a fama e com a praça", () => {
  const f = (m, e, n, rede, cid) => { const S = nova(1); S.nm = { m, e, n }; S.rede = rede; S.cid.eleitorado = cid || 300000; return M.seguidores(S); };
  const ver = f(40, 3, 0, 15), dep = f(60, 40, 8, 25), gov = f(80, 75, 30, 35), pres = f(95, 95, 85, 50);
  assert.ok(ver > 3000 && ver < 50000, ver); assert.ok(dep > 1e5 && dep < 1.5e6, dep); assert.ok(gov > 1e6, gov); assert.ok(pres > 1e7 && pres < 5e7, pres); assert.ok(f(40, 3, 0, 60) > ver); assert.ok(f(40, 0, 0, 6, 5000) < 1500);
});
test("lembrança do fim combina com o nível e com a condição", () => {
  const nomes = new Set(); for (let i = 0; i < 150; i++) { const t = jogar(i).tela; assert.ok(t.lem); nomes.add(t.lem); const x = C.lembra.find((l) => l.t === t.lem); if (x) assert.equal(M.GRAUS[x.g][1], t.grau); else assert.ok(t.lem === t.grau); } assert.ok(nomes.size > 10, nomes.size);
});
/* == Décimo oitavo pedido == */
test("alianças: PCO nunca se coliga, e chapa de estado e país respeita o espectro", () => {
  assert.ok(!M.podeAliar(C, "PCB", "PL", "e")); assert.ok(!M.podeAliar(C, "PCB", "MDB", "e")); assert.ok(M.podeAliar(C, "PT", "MDB", "e")); assert.ok(!M.podeAliar(C, "PCB", "PP", "m")); assert.ok(!M.podeAliar(C, "UP", "PT", "m")); assert.ok(M.podeAliar(C, "PSTU", "UP", "n")); assert.ok(!M.podeAliar(C, "PCO", "PT", "m")); assert.ok(!M.podeAliar(C, "PL", "PCO", "m"));
  const F = Object.fromEntries(C.partidos.map((p) => [p.id, 0.034])); let vices = 0, col = 0; for (const pt of ["PCO", "PCB", "PL", "PT"]) for (let i = 0; i < 50; i++) { const r = lances(i + 40); let S = M.agir(nova(i, { faixa: "i24", forca: { m: F, e: F, n: F } }), { t: "partido", id: pt }, C).S, g = 0; while (S.tela.t !== "fim" && g++ < 900) { const t = S.tela;
    if (t.t === "chapa") { vices++; assert.ok(M.podeAliar(M.mundo(S, C), S.partido, t.tit.p, M.EL[t.id].es), S.partido + " com " + t.tit.p + " " + t.id); if (S.partido === "PCO") assert.equal(t.tit.p, "PCO"); }
    if (t.t === "cen" && t.k === "colig") { col++; assert.notEqual(S.partido, "PCO"); t.ops.forEach((o) => assert.notEqual(o.id, "PCO")); } if (t.t === "cen" && t.k === "apoio") { assert.notEqual(S.partido, "PCO"); S.camp.t1.forEach((x) => assert.notEqual(x.p, "PCO")); }
    S = M.agir(S, { i: r(t.t === "postura" ? 3 : t.ops ? t.ops.length : 1) }, C).S; } } assert.ok(vices > 20 && col > 60, vices + " " + col);
});
test("quem perde o mandato mantém a linha do cargo até o ano da queda, e isso é raro", () => {
  let n = 0, cai = 0; const T = 450; for (let i = 0; i < T; i++) { let ant = null, foi = 0; jogar(i, (S) => { if (ant && ant.ciclo === S.ciclo && M.EL[ant.id] && !M.EL[S.cargo.id] && !["regime"].concat(M.NATOGA).includes(S.cargo.id)) { foi = 1; /* concurso é saída por escolha */ n++; const L = S.linha, a = L[L.length - 2], b = L[L.length - 1]; assert.equal(a.cargo, ant.id); assert.equal(a.ano, S.ano); assert.ok(a.fechada && a.ev.includes("caiu")); assert.equal(b.cargo, S.cargo.id); assert.equal(b.ano, S.ano); } ant = { ciclo: S.ciclo, id: S.cargo.id }; }); cai += foi; } assert.ok(n > 3, n); assert.ok(cai / T < 0.14, cai + " de " + T);
});
/* == Auditoria antes da publicação == */
test("condenado e preso: sem nomeação por dois ciclos, sem volta à cadeira antiga, e Justiça só depois da pena", () => {
  let n = 0; for (let i = 0; i < 400; i++) { let ant = null; jogar(i, (S) => { const p = S.marcas.preso; if (p && ant && ant !== S.cargo.id && S.ano - p.ano < 4 && S.ineleg > S.ano) { n++; const q = C.postos.find((x) => x.id === S.cargo.id); assert.ok(q && q.c === "fora", "preso assumiu " + S.cargo.id); } ant = S.cargo.id; }, { faixa: "i24" }); }
  assert.ok(n > 0); const S = jogar(1); S.ineleg = S.ano + 8; S.marcas.condenado = { ano: S.ano - 6 }; const P = (id) => C.postos.find((x) => x.id === id);
  assert.ok(M.barrado(S, P("min-justica"))); assert.ok(!M.barrado(S, P("min-turismo"))); assert.ok(!M.barrado(S, P("podcast"))); S.marcas.condenado.ano = S.ano; assert.ok(M.barrado(S, P("min-turismo"))); S.ineleg = S.ano - 1; assert.ok(!M.barrado(S, P("min-justica")));
});
test("cartas de família, partido e pena só aparecem quando fazem sentido", () => {
  const S = jogar(2), c = (id) => C.cartas.find((x) => x.id === id), v = (id, o) => M.vale(Object.assign(JSON.parse(JSON.stringify(S)), o), C, c(id).se);
  assert.ok(!v("a-filho-problema", { fam: null })); assert.ok(!v("a-filho-problema", { fam: { nasc: S.ano - 9, ap: 1 } })); assert.ok(!v("a-filho-problema", { fam: { nasc: S.ano - 20 } }), "cita antes de apresentar"); assert.ok(v("a-filho-problema", { fam: { nasc: S.ano - 20, ap: 1 } }));
  assert.ok(!v("b-coligacao-inimigo", { partido: "PCO" })); assert.ok(v("b-coligacao-inimigo", { partido: "PT" }));
  assert.ok(!v("mil-pneu-volta", { partido: "PT" })); assert.ok(v("mil-pneu-volta", { partido: "PL" }));
  const m = Object.assign({}, S.marcas, { condenado: { ano: 2027 } }); assert.ok(!v("a-inelegivel-familia", { marcas: m, ineleg: S.ano - 2, fam: { nasc: S.ano - 30, ap: 1 } })); assert.ok(v("a-inelegivel-familia", { marcas: m, ineleg: S.ano + 2, fam: { nasc: S.ano - 30, ap: 1 } }));
  for (const x of C.cartas) if (x.id !== "a-filho-problema") assert.ok(!/\b20[012]\d\b/.test(x.t + " " + x.d), x.id + " cita ano fixo");
});
test("trocar de partido larga o posto de direção do antigo; partida antiga sem jogadas guardadas segue", () => {
  const S = M.agir(nova(3), { t: "partido", id: "PT" }, C).S; M.assumir(S, C, "diretorio-mun"); M.filiar(S, C, "PSB"); assert.equal(S.cargo.id, "profissao"); M.assumir(S, C, "assessor"); M.filiar(S, C, "PT"); assert.equal(S.cargo.id, "assessor"); M.assumir(S, C, "tesoureiro"); M.filiar(S, C, "PSB", 1); assert.equal(S.cargo.id, "tesoureiro");
  const V = M.agir(nova(4), { t: "partido", id: "PT" }, C).S; delete V.jogs; assert.ok(M.agir(V, { i: 0 }, C).S.jogs);
});
test("majoritária: nenhum partido ou federação tem dois candidatos, nem na chapa do vice, e quem vence fica com o governo", () => {
  let n = 0, vi = 0, dv = 0; const F = Object.fromEntries(C.partidos.map((p) => [p.id, p.id === "PT" || p.id === "PL" ? 0.13 : 0.025]));
  for (let i = 0; i < 240; i++) { const r = lances(i); let S = M.agir(nova(i, { faixa: ["i24", "i35", "i50"][i % 3], forca: { m: F, e: F, n: F } }), { t: "partido", id: ["PT", "PL", "PSB", "PCDOB"][i % 4] }, C).S, g = 0, pend = null; while (S.tela.t !== "fim" && g++ < 700) { const t = S.tela, c = S.camp;
    if (pend && S.ciclo > pend.q) { if (S.cargo.id !== "stf" && S.cargo.id !== "regime") { dv++; assert.equal(S.gov[pend.es].p, pend.p); } pend = null; }
    if (t.t === "apuracao" && !t.prop) { n++; if (t.vice) vi++; t.cands.forEach((a, x) => t.cands.forEach((b, y) => assert.ok(x >= y || !M.parentes(M.mundo(S, C), a.p, b.p), t.cargo + ": " + a.p + " e " + b.p))); if (t.vice && !t.ok) pend = { q: S.ciclo, p: t.cands[1].p, es: { VPREF: "m", VGOV: "e", VPRES: "f" }[t.cargo] }; }
    if (c && !M.EL[c.id].prop) { const W = M.mundo(S, C); assert.ok(!M.parentes(W, S.partido, S.rival.partido)); if (c.adv) { assert.ok(!M.parentes(W, S.partido, c.adv.p)); assert.ok(c.adv.rival || !M.parentes(W, c.adv.p, S.rival.partido)); } }
    S = M.agir(S, { i: r(t.t === "postura" ? 3 : t.ops ? t.ops.length : 1) }, C).S; } } assert.ok(n > 400 && vi > 30 && dv > 5, [n, vi, dv].join());
});
test("convite de partido não tira ninguém do mandato, e quem tem mandato não vira assessor", () => {
  let n = 0; for (let i = 0; i < 200; i++) jogar(i, (S) => { const t = S.tela, d = M.EL[S.cargo.id]; if (t.t !== "destino" || !d) return; t.ops.forEach((o) => { if (o.k !== "posto") return; const p = C.postos.find((x) => x.id === o.id); if (p.c === "bas") { n++; assert.ok(S.cargo.fim <= S.ano + 1, S.cargo.id + " largaria o mandato por " + o.id); assert.ok(p.v >= d.v, S.cargo.id + " desceria para " + o.id); } }); }, { faixa: "i24" });
});
/* == Auditoria externa e golpe do Marechal == */
test("vice disputa a reeleição uma vez, nunca um terceiro mandato seguido", () => {
  let of = 0; for (let i = 0; i < 300; i++) jogar(i, (S) => { const t = S.tela, d = M.EL[S.cargo.id]; if (t.t === "destino" && d && d.vice && S.cargo.fim <= S.ano + 1 && t.ops.some((o) => o.k === "disputar" && o.id === S.cargo.id)) { of++; assert.ok(!S.linha.some((l) => l.cargo === S.cargo.id && l.ano >= S.ano - 6 && l.ano <= S.ano - 3), "terceiro mandato de vice"); } }, { faixa: "i24" });
  assert.ok(of > 5, of);
});
test("cadeira vitalícia, estatal e convite respeitam pena, idade e mandato", () => {
  let vit = 0, est = 0; for (let i = 0; i < 300; i++) jogar(i, (S) => { const t = S.tela, d = M.def(S, C, S.cargo.id), el = M.EL[S.cargo.id]; if (t.t !== "destino") return; t.ops.forEach((o) => {
    if (o.k === "desfecho") { vit++; assert.ok(!S.marcas.condenado && !S.marcas.preso); assert.ok(/^onu|^embaixada|^bird|^ndb/.test(o.id) || M.idade(S) < 69); assert.ok(!(d.exe && S.cargo.fim > S.ano + 1)); }
    if (o.k === "posto") { const p = C.postos.find((x) => x.id === o.id); if (p.c === "est") { assert.ok(!o.lic); if (el && !el.exe && !el.vice && S.cargo.fim > S.ano + 1) { est++; assert.equal(o.ren, 1); } } if (p.c === "bas" && d.c !== "fora") assert.ok(p.v >= d.v, S.cargo.id + " desce para " + p.id); } }); }, { faixa: "i24" });
  assert.ok(vit > 10 && est > 3, vit + " " + est);
});
test("Marechal: 50% de golpe na posse, abre as Diretas Já, e não aparece para quem se chama Gabriel", () => {
  const B = M.agir(nova(5), { t: "partido", id: "PSB" }, C).S; let g = 0; const N = 6000; for (let i = 0; i < N; i++) { const S = Object.assign({}, B, { rng: { mundo: M.semear("mar" + i), urna: 1, cartas: 1 }, notas: [], historia: [], marcas: {}, fim: null, aviso: null }); if (M.posse(S, C, M.HIGA, true)) { g++; assert.equal(S.fim, null); assert.ok(S.dj && S.marcas.marechal); } else { assert.equal(S.fim, null); assert.equal(S.notas.length, 1); } }
  assert.ok(g / N > 0.47 && g / N < 0.53, g / N); const G = nova(6, { nome: "Gabriel Souza" }); G.notas = []; G.hg = 1; for (let i = 0; i < 400; i++) { G.rng.mundo = M.semear("g" + i); assert.ok(!M.posse(G, C, null)); } assert.equal(G.notas.length, 0);
  assert.ok(!M.posse(Object.assign({}, B, { notas: [] }), C, "Fulano de Tal"));
});
test("um dia de trabalho: influencer do PL, Republicanos ou Novo, em metade das carreiras e uma vez só", () => {
  const conta = (origem, partido, T) => { let v = 0; for (let i = 0; i < T; i++) { const r = lances(i); let S = M.agir(nova(i, { semente: "exp" + i, origem, faixa: "i24" }), { t: "partido", id: partido }, C).S, a = 0, g = 0; while (S.tela.t !== "fim" && g++ < 700) { if (S.tela.t === "evento" && S.tela.id === "mil-expediente") { a++; assert.ok(["PL", "REPUBLICANOS", "NOVO"].includes(S.partido)); } S = M.agir(S, { i: r(S.tela.t === "postura" ? 3 : S.tela.ops ? S.tela.ops.length : 1) }, C).S; } assert.ok(a <= 1); v += a; } return v / T; };
  const p = ["PL", "REPUBLICANOS", "NOVO"].map((x) => conta("comunicador", x, 60)).reduce((a, b) => a + b) / 3; assert.ok(p > 0.36 && p < 0.62, p); assert.equal(conta("medico", "PL", 25), 0);
});
test("Diretas Já: cinco atos, a nota abre a zona da queda, vitória segue a carreira e derrota encerra", () => {
  const abre = (i) => { const S = M.agir(nova(i, { faixa: "i24" }), { t: "partido", id: "PSB" }, C).S; S.dj = { p: [] }; S.tela = M.telaDiretas(S); return S; };
  const joga = (notas) => { let S = abre(3), z; for (const v of notas) { z = S.tela.z; S = M.agir(S, { t: "dj", v }, C).S; } return { S, z }; };
  const bom = joga([100, 100, 100, 100, 100]), ruim = joga([0, 0, 0, 0, 0]); assert.deepEqual([bom.z, ruim.z], [14, 8]);
  assert.ok(!bom.S.fim && bom.S.marcas.diretas && !bom.S.dj); assert.notEqual(M.agir(bom.S, {}, C).S.tela.t, "fim"); assert.equal(ruim.S.fim, "marechal"); assert.equal(M.agir(ruim.S, {}, C).S.tela.t, "fim"); assert.equal(joga([100, 100, 100, 100, 99]).S.fim, "marechal");
  let g = 0; for (let i = 0; i < 200; i++) { let S = abre(i), k = 0; while (S.tela.t === "dj") { assert.ok(k++ < 5); S = M.agir(S, { i: 0 }, C).S; } if (!S.fim) g++; } assert.ok(g > 60 && g < 120, g); assert.equal(M.agir(abre(1), { i: 1 }, C).S.fim, "marechal");
  const fora = M.agir(nova(4), { t: "partido", id: "PSB" }, C).S; assert.equal(JSON.stringify(M.agir(fora, { t: "dj", v: 100 }, C).S), JSON.stringify(fora));
});
test("jornal: mesmo peso para todos, fixo na carreira, e no Rio Grande do Sul sempre O SemMinuto", () => {
  const q = {}; for (let i = 0; i < 1200; i++) { const n = M.jornal(nova(i)); assert.equal(n, M.jornal(nova(i))); q[n] = (q[n] || 0) + 1; } assert.equal(Object.keys(q).length, M.JORNAIS.length); for (const n in q) assert.ok(q[n] > 150 && q[n] < 250, n + " " + q[n]);
  for (let i = 0; i < 30; i++) assert.equal(M.jornal(nova(i, { uf: "RS" })), "O SemMinuto");
});
test("dinheiro: cargo paga, campanha grande custa mais, fundo segue o tamanho do partido e o caixa não vive no vermelho", () => {
  const S = M.agir(nova(2), { t: "partido", id: C.partidos[0].id }, C).S, c = (id) => M.campanhaCusta(S, C, id); assert.ok(c("VER") < c("PREF") && c("EST") < c("FED") && c("FED") < c("SEN") && c("SEN") < c("GOV") && c("GOV") < c("PRES"));
  const antes = c("PRES"); S.forca.n = Object.assign({}, S.forca.n, { [S.partido]: 0.2 }); assert.ok(c("PRES") < antes); assert.ok(M.fundo(S, C) <= 0.75);
  S.cargo = { id: "FED", ini: 2027, fim: 2031, man: 1 }; assert.ok(M.renda(S, C) > 0); S.cargo = { id: "profissao", ini: 2027, fim: 0, man: 0 }; assert.equal(M.renda(S, C), 0);
  const l = []; for (let i = 0; i < 200; i++) jogar(i, (S) => { if (S.tela.t === "destino" && M.EL[S.cargo.id]) l.push(S.st.cx); }); l.sort((a, b) => a - b); const med = l[l.length >> 1]; assert.ok(med > 24 && med < 50, med);
});
/* == Pedido dos dados, da fusão e do regime == */
const base2 = (i, o, pt) => M.agir(nova(i, o), { t: "partido", id: pt || "PSB" }, C).S;
test("piadas dos amigos: em oito de dez disputas, sempre em José, e uma vez por carreira", () => {
  const roda = (n, id, o) => { let k = 0, S; const vs = new Set(); for (let i = 0; i < 400; i++) { S = base2(3, o); S.rng.cartas = M.semear("ovo" + n + i); S.camp = { id, adv: { n, p: "MDB" }, b: 0 }; if (M.ovo(S, C)) { k++; assert.equal(S.tela.t, "resultado"); assert.ok(S.camp.meio); const de = JSON.parse(JSON.stringify(S)); assert.ok(!M.ovo(de, C) || S.camp.adv.n !== n); assert.ok(S.tela.res.t.length <= 100, S.tela.res.t); assert.ok(!/[{}]/.test(S.tela.res.t)); const sai = M.OVOS[n][1].find((q) => S.tela.res.t.startsWith(q[0].split("{")[0])); assert.ok(sai, S.tela.res.t); vs.add(sai[0]); assert.equal(S.camp.adv.n !== n, ["sai", "nome", "herdeiro"].includes(sai[1])); if (/ajuda/i.test(S.tela.res.selo)) assert.ok(S.camp.b > 0); if (sai[1] === "nome") { assert.equal(S.camp.adv.p, "MDB"); assert.notEqual(S.camp.adv.n, "Neto"); assert.ok(S.tela.res.t.includes(S.camp.adv.n)); assert.equal(S.camp.b, 0); assert.ok(!M.AMIGOS.includes(S.camp.adv.n)); } } } if (k) assert.equal(vs.size, M.OVOS[n][1].length, n + " tem piada que nunca sai"); return k / 400; };
  for (const n of ["Gustavo Rocha", "Yan Vieira", "Amoedinho Junior", "Antônio Soares", "Larissa Eme", "Neto", "Giovanni França"]) { const p = roda(n, "PREF"); assert.ok(p > 0.73 && p < 0.87, n + " " + p); }
  const st = roda("Stevens José", "PREF"); assert.ok(st > 0.62 && st < 0.78, st); assert.equal(roda("Daniel Carvalho", "SEN", { uf: "GO" }), 1); assert.equal(roda("Daniel Carvalho", "SEN", { uf: "RJ" }), 0); assert.equal(roda("José Augusto", "GOV"), 1); assert.equal(roda("Gustavo Ernandes", "GOV", { uf: "PE" }), 1); assert.equal(roda("Gustavo Ernandes", "GOV", { uf: "SP" }), 0); assert.equal(roda("Gustavo Ernandes", "PREF", { uf: "PE" }), 0);
});
test("herdeiro, empresário e agricultor em cidade pequena: vereança certa e prefeitura perto de 80%", () => {
  for (const o of ["herdeiro", "empresario", "agricultor"]) { const S = base2(1, { origem: o, faixa: "i24", cid: { id: 1, nome: "T", eleitorado: 60000 } }); assert.equal(M.chance(S, C, "VER"), 1); assert.ok(M.chance(S, C, "PREF") >= 0.78); S.cid.eleitorado = 400000; assert.ok(M.chance(S, C, "VER") < 1); }
  const S = base2(1, { origem: "professor", faixa: "i24", cid: { id: 1, nome: "T", eleitorado: 60000 } }); assert.ok(M.chance(S, C, "VER") < 1);
});
test("fusão: as duas siglas somem, a nova assume, sigla repetida é recusada e a partida segue até o fim", () => {
  for (let i = 0; i < 12; i++) {
    let S = base2(i, { faixa: "i35" }, "PSB"); S.funde = "PDT"; S.tela = M.telaSigla(S, C); assert.equal(S.tela.ops.length, 3);
    for (const x of ["PT", "", "A", "SIGLACOMPRIDADEMAIS", "<B>"]) assert.equal(M.agir(S, { t: "sigla", sigla: x }, C).res, null);
    const antes = JSON.stringify(C.partidos); S = M.agir(S, { t: "sigla", sigla: "pudim", nome: "Partido <b>do Pudim" }, C).S; const W = M.mundo(S, C); assert.equal(S.partido, "PUDIM"); assert.equal(W.partidos.length, C.partidos.length - 1); assert.ok(!W.partidos.some((p) => p.id === "PSB" || p.id === "PDT")); assert.ok(!/[<>]/.test(JSON.stringify(S.mapa))); assert.equal(JSON.stringify(C.partidos), antes); assert.equal(M.mundo(S, W), W);
    const r = lances(i); let g = 0; S = JSON.parse(JSON.stringify(S)); while (S.tela.t !== "fim") { assert.ok(g++ < 900); const n = S.tela.t === "postura" ? 3 : S.tela.ops ? S.tela.ops.length : 1; let b = r(n); if (S.tela.ops && S.tela.ops[b] && S.tela.ops[b].off) b = S.tela.ops.findIndex((o) => !o.off); S = M.agir(S, { i: b }, C).S; assert.ok(M.mundo(S, C).partidos.some((p) => p.id === S.partido)); if (S.camp && S.camp.adv) assert.ok(M.mundo(S, C).partidos.some((p) => p.id === S.camp.adv.p), S.camp.adv.p); }
  }
});
test("mesa do partido: pequeno é mais fácil que grande, PCO fica fora, e a chance mostrada é a dos dados", () => {
  const F = Object.fromEntries(C.partidos.map((p, i) => [p.id, i % 3 ? 0.004 : 0.09])); let n = 0; for (let i = 0; i < 80; i++) { const S = base2(i, { faixa: "i50", forca: { m: F, e: F, n: { ...F, MDB: 0.04 } } }, "MDB"); S.mesaN = 1; const t = M.telaMesa(S, C); if (Math.abs(1) && t.ops[0].k === "fus") { n++; assert.ok(t.ops[0].a <= t.ops[2].a + 3); } t.ops.forEach((o) => assert.notEqual(o.id, "PCO")); } assert.equal(n, 80); assert.equal(M.telaMesa(base2(1, { faixa: "i50" }, "PCO"), C), null);
});
test("dados: a sorte vai do desastre ao ótimo, e cacife alto do rival derruba a chance no debate", () => {
  const v = {}; for (let i = 0; i < 300; i++) { const S = base2(i, { faixa: "i24" }); S.st.cx = 50; S.tela = M.telaSorte(S, C); assert.notEqual(S.tela.q, 3, "mercado sem cargo que mexa com ele"); const r = M.agir(S, { i: 0 }, C).res; assert.ok(r.dados.a.every((x) => x >= 1 && x <= 6)); v[r.selo.split(": ")[1]] = 1; } assert.equal(Object.keys(v).length, 4);
  const S = base2(2, { faixa: "i24" }), q = C.debate[0], p = (d) => { S.camp = { id: "GOV", n: 0, pl: [], usou: [], dif: d, adv: { n: "X Y", p: "MDB" } }; return M.telaDuelo(S, C, q).ops[0].p; }; assert.ok(p(40) > p(0) && p(0) > p(-40), [p(40), p(0), p(-40)].join());
});
test("regime do Marechal: dois decretos antes de cada ato, vinte anos ao todo, sem repetir", () => {
  for (let i = 0; i < 25; i++) { let S = base2(i, { faixa: "i24" }), a0 = S.ano, k = 0, dj = 0; S.dj = { p: [], d: [], q: 0, b: 0 }; S.tela = M.telaDiretas(S, C); while (S.dj) { assert.ok(k++ < 60); if (S.tela.t === "dj") { assert.equal(S.dj.q, 2); dj++; S = M.agir(S, { t: "dj", v: 100 }, C).S; } else S = M.agir(S, { i: 0 }, C).S; } assert.equal(dj, 5); assert.equal(S.ano - a0, 20); assert.ok(S.marcas.diretas); assert.notEqual(M.agir(S, {}, C).S.tela.t, "fim"); }
  assert.equal(C.decretos.length, 20);
});
test("outra cidade: só depois de duas derrotas, sempre menor e no mesmo estado, e abre a prefeitura de lá", () => {
  let n = 0; for (let i = 0; i < 120; i++) jogar(i, (S) => { if (S.tela.t !== "cen" || S.tela.k !== "muda") return; n++; S.tela.ops.slice(0, -1).forEach((o) => assert.ok(o.c[2] < S.cid.eleitorado)); const r = M.agir(S, { i: 0 }, C).S; assert.equal(r.cid.id, S.tela.ops[0].c[0]); const d = M.agir(r, {}, C).S.tela; assert.ok(d.t !== "destino" || d.ops.some((o) => o.id === "PREF")); }, { perto: [[2, "Vila", 5000], [3, "Serra", 7000]] }); assert.ok(n > 15, n);
});
test("auditoria 2: troca de partido no Executivo mantém o próprio governo aliado", () => {
  const S = base2(4, { faixa: "i24" }); S.cargo = { id: "PREF", ini: 2027, fim: S.ano + 3, man: 1 }; S.gov.m = { p: "PSB", al: 1, novo: 0 }; S.tela = { t: "resultado", res: { ok: 1, t: "", e: {}, cmd: [] } }; const r = M.agir(S, { t: "trocar", id: "MDB" }, C).S; if (r.partido === "MDB") { assert.equal(r.gov.m.p, "MDB"); assert.equal(r.gov.m.al, 1); }
});
const sem = (i, cargo, x) => { const S = base2(i, { faixa: "i35", ufs: [{ u: "GO", c: ["cGO", "Goiânia", 1030274], e: 4870354, f: FORCA }, { u: "AM", c: ["cAM", "Manaus", 1446122], e: 2647748, f: FORCA }] }, "PSB"); S.cargo = { id: cargo, ini: S.ano - 2, fim: S.ano + 1, man: 1 }; return Object.assign(S, x); };
const joga = (S, t, i) => { S.tela = t; return M.agir(S, { i }, C).S; };
test("frente parlamentar: ajuda na urna, briga com o partido e expulsa quem trai", () => {
  let S = sem(1, "FED"); const firme = () => ({ ...sem(1, "FED").st, pop: 60, base: 60, cx: 60 }); S.st = firme(); S.nm.e = 60; const p0 = M.chance(S, C, "FED"); S = joga(S, M.telaBct(S, C), 3); assert.equal(S.bct.k, "mun"); S.st = firme(); S.nm = { ...sem(1, "FED").nm, e: 60 }; assert.ok(M.chance(S, C, "FED") > p0);
  const a = S.st.part; S = joga(S, M.telaQuestao(S, C), 0); assert.ok(S.st.part < a && S.bct.f === 2); for (let k = 0; k < 3 && S.bct; k++) { S.bct.v = []; S = joga(S, M.telaQuestao(S, C), 1); } assert.equal(S.bct, null); assert.equal(M.telaNv(S, C, "questao"), null);
});
test("orçamento, reforma e indicações: efeito certo, sem caixa ainda há saída, e o indicado rende depois", () => {
  let S = sem(2, "PRES"); S.st.cx = 0; let t = M.telaOrca(S, C); assert.deepEqual([...t.ops].map((o) => o.off), [0, 1, 1]);
  const ref = (i) => { let s = sem(3, "GOV"); s.st.base = 40; s.st.opo = 50; s.tela = M.telaReforma(s, C); for (let k = 0; k < 3; k++) s = M.agir(s, { i }, C).S; assert.equal(s.tela.t, "resultado"); return s.st; }, a = ref(0), b = ref(1); assert.ok(a.base > b.base && a.risco > b.risco && a.opo < b.opo);
  for (let i = 0, n = 0; i < 40 && !n; i++) { S = sem(i, "PRES"); S = joga(S, M.telaLista(S, C), 2); if (S.ind) { n = 1; assert.equal(S.ind[0].ate, S.ciclo + 2); } assert.ok(i < 39); }
});
test("incorporação pela cláusula: mandato fica, sigla muda e a disputa interna vem depois", () => {
  let n = 0; for (let i = 0; i < 30; i++) { const F = Object.fromEntries(C.partidos.map((p) => [p.id, p.id === "PSB" ? 0.001 : 0.04])); let S = sem(i, "FED", { ano: 2033 }); S.cargo.fim = 2034; S.forca.n = F; const t = M.telaNv(S, C, "inc"); if (!t) continue; n++; S = joga(S, t, i % 3); const W = M.mundo(S, C); assert.equal(S.cargo.id, "FED"); assert.equal(S.partido, t.nv[0]); assert.ok(!W.partidos.some((p) => p.id === "PSB")); assert.equal(W.partidos.filter((p) => p.id === S.partido).length, 1); assert.ok(S.forca.n[S.partido] >= 0.04 * 0.55 && S.tela.res.fus.pct > 0, "dissidentes levam parte dos votos"); assert.ok(S.inter); } assert.ok(n > 20);
  const S = sem(1, "FED"); S.partido = "PCO"; S.forca.n.PCO = 0; assert.equal(M.telaNv(S, C, "inc"), null);
});
test("paraquedista: só com nome nacional; muda o estado e abre Senado ou governo lá", () => {
  let n = 0; for (let i = 0; i < 30; i++) { let S = sem(i, "FED", { ano: 2033 }); S.cargo.fim = 2034; S.max = 6; S.st.pop = 80; S.st.base = 80; S.st.cx = 70; S.nm.n = 40; assert.equal(M.telaPara(S, C), null); S.nm.n = 80; const t = M.telaPara(S, C); if (!t) continue; n++; const o = t.ops[0]; S = joga(S, t, 0); assert.equal(S.uf, o.u.u); assert.equal(S.cid.nome, o.u.c[1]); assert.equal(S.eleUF, o.u.e); assert.ok(S.marcas.paraquedista); let g = 0; while (S.tela.t !== "destino" && g++ < 6) S = M.agir(S, { i: 0 }, C).S; assert.ok(S.tela.ops.some((q) => q.k === "disputar" && q.id === o.id), JSON.stringify(S.tela.ops)); } assert.ok(n > 8);
});
const cacado = (i, cargo, x) => { const S = sem(i, cargo); S.gr = Object.assign({ n: "Gustavo Rocha", t: "delegado", q: 0, e: "edital", on: 1, fio: 3, luc: 10, ini: S.ciclo, js: [], v: 1 }, x); S.amg = ["Gustavo Rocha"]; return S; };
test("esquema: entrar paga e chama um amigo do autor que ainda não apareceu; recusar duas vezes encerra as ofertas", () => {
  for (let i = 0; i < 40; i++) { let S = sem(i, "PREF"); const antes = (S.amg || []).slice(), cx = S.st.cx, t = M.telaEsq(S, C); assert.equal(t.ops.length, 3); const R = joga(S, t, 0); assert.ok(M.AMIGOS.includes(R.gr.n), R.gr.n); assert.ok(!antes.includes(R.gr.n)); assert.ok(R.amg.includes(R.gr.n)); assert.ok(R.st.cx > cx && R.ax.hon < S.ax.hon); }
  let S = sem(3, "PREF"); S = joga(S, M.telaEsq(S, C), 1); S = joga(S, M.telaEsq(S, C), 1); assert.equal(S.esqNao, 2);
});
test("esquema de estatal: toda pasta nova tem esquema próprio e carta própria", () => {
  for (const p of C.postos.filter((q) => q.c === "est" && q.id !== "pgr" && q.id !== "ibge" && q.id !== "embrapa")) assert.ok(C.esquemas.some((e) => e.o.includes("est") && (!e.pa.length || e.pa.includes(p.pa))), p.id);
  for (const pa of ["petroleo", "combustivel", "telecom", "luz", "vigilancia", "previdencia", "merenda", "itaipu", "estradas", "planos", "comunicacao", "pesquisa"]) assert.ok(C.cartas.some((c) => c.o.includes("est") && (c.se || []).some((s) => s[0] === "pasta" && s.includes(pa))), pa);
});
test("caçada: os quatro jogos se alternam, e a prova fica entre zero e seis", () => {
  for (let i = 0; i < 60; i++) { let S = cacado(i, "GOV", { q: i % 5 }); const r = lances(i), v = new Set(); for (let k = 0; k < 4; k++) { S.tela = M.telaCaca(S, C); v.add(S.tela.t === "barra" ? "barra" : S.tela.k); let g = 0; while (S.tela.t !== "resultado") { assert.ok(g++ < 9); S = M.agir(S, { i: r(S.tela.ops.length) }, C).S; } assert.ok(S.gr.fio >= 0 && S.gr.fio <= 6); S.gr.fio = 3; } assert.equal(v.size, 4); }
});
test("caçada: triturador aceita só nota de zero a três, e só na tela dele", () => {
  let S = cacado(1, "GOV"); S.tela = M.telaBarra(S, C); assert.equal(M.agir(S, { t: "barra", v: 99 }, C).S.gr.fio, 1); assert.equal(M.agir(S, { t: "barra", v: 0 }, C).S.gr.fio, 5); S.tela = M.telaGato(S, C); assert.equal(M.agir(S, { t: "barra", v: 3 }, C).res, null);
});
test("cerco: cadeia derruba e deixa inelegível, delação evita a cadeia, e esquema parado prescreve", () => {
  let pres = 0, livre = 0; for (let i = 0; i < 60; i++) { let S = cacado(i, "GOV", { fio: 6 }); S.st.cx = 50; S = joga(S, M.telaCerco(S, C), i % 3); assert.ok(S.gr.fim); if (S.marcas.preso) { pres++; assert.notEqual(S.cargo.id, "GOV"); assert.ok(S.ineleg > S.ano); } else { livre++; assert.ok(S.marcas.escapou); } } assert.ok(pres > 8 && livre > 8, pres + " " + livre);
  let S = cacado(2, "GOV", { fio: 6 }); S = joga(S, M.telaCerco(S, C), M.telaCerco(S, C).ops.length - 1); assert.ok(!S.marcas.preso && S.marcas.delator && S.cargo.id !== "GOV");
  S = cacado(4, "GOV", { on: 0, off: 1 }); S.ciclo = 4; S.marcas.reu = { ano: 1 }; S.notas = []; M.passaGato(S, C); assert.ok(S.marcas.prescrito && S.gr.fim && !S.marcas.reu);
});
test("esquema: nenhuma frase volta enquanto houver nova, e virar obra só vale uma vez", () => {
  for (let i = 0; i < 40; i++) { const S = cacado(i, "GOV", { fio: 2 }), v = []; S.st.cx = 50; for (let k = 0; k < 4; k++) v.push(M.telaGato(S, C).tx || JSON.stringify(M.FALA_G[2][S.falou.g2[S.falou.g2.length - 1]])); assert.equal(new Set(S.falou.g2.slice(0, 4)).size, 4); }
  let S = cacado(1, "GOV", { fio: 2 }); S.st.cx = 80; let t = M.telaGato(S, C), o = t.ops.findIndex((x) => x.k === "obra"); assert.ok(o >= 0); S = joga(S, t, o); assert.ok(!M.telaGato(S, C).ops.some((x) => x.k === "obra"));
});
test("esquema: a perseguição direta paga o esquema, nunca vem duas vezes seguidas e nunca com quatro provas", () => {
  let d = 0; for (let i = 0; i < 80; i++) { const S = cacado(i, "GOV", { fio: 2 }); let ant = ""; for (let k = 0; k < 6; k++) { const id = M.gato(S, C, () => true).id; assert.ok(!(ant === "direto" && id === "direto")); if (id === "direto") d++; ant = id; } S.gr.fio = 4; S.gr.du = 0; assert.equal(M.gato(S, C, () => true).id, "gato"); } assert.ok(d > 80);
  for (let i = 0; i < 20; i++) { let S = cacado(i, "GOV", { fio: 1 }); const luc = S.gr.luc; S.tela = M.telaGr(S, C, "direto"); let g = 0; while (S.tela.t !== "resultado") { assert.ok(g++ < 9); S = M.agir(S, { i: S.tela.ops.length - 1 }, C).S; } assert.ok(S.gr.luc > luc); assert.ok(!S.gr.dir); }
});
test("auditoria 3: informante não se contradiz, juiz de reserva tem o gênero certo, PGR sem esquema de estatal", () => {
  for (let i = 0; i < 400; i++) { const S = cacado(i, "GOV", { q: i % 5 }), t = JSON.stringify(M.telaBusca(S, C)), m = t.match(/jura: \\"(.+?) com certeza, (.+?) não/); assert.ok(m, t.slice(0, 300)); assert.notEqual(m[1], m[2]); }
  const S = cacado(3, "GOV"); S.amg = M.AMIGOS.slice(); for (let i = 0; i < 60; i++) assert.ok(!/^(Odete|Jandira|Cleonice|Tarcila)/.test(M.cacador(S)));
  const P = sem(2, "pgr"); P.gr = null; assert.equal(M.gato(P, C, () => true), null);
});
test("auditoria 3: esquema para durante o regime, e o partido que incorpora mantém a federação", () => {
  const S = cacado(2, "GOV", { fio: 3 }); S.dj = { p: [], d: [], q: 0, b: 0 }; M.passaGato(S, C); assert.equal(S.gr.on, 0); assert.ok(S.gr.fio <= 3);
  const T = sem(2, "GOV"), a = C.partidos.find((p) => p.fed), b = C.partidos.find((p) => !p.fed); T.mapa = [{ t: "fus", de: [b.id, a.id], id: a.id, nome: a.nome, n: a.n, es: a.es, cor: a.cor }]; assert.equal(M.mundo(T, C).partidos.find((p) => p.id === a.id).fed, a.fed);
});
test("afilhado: a manchete diz o lugar conquistado, nunca a cadeira que já é sua", () => {
  let v = 0; for (let i = 0; i < 200; i++) jogar(i, (S) => { const m = JSON.stringify([S.tela, S.notas || []]); assert.ok(!/ao cargo \(/.test(m)); if (/Quem você apadrinhou/.test(m) && /(vence|conquista|ganha) (a Prefeitura|o Governo) d/.test(m)) { v++; if (S.cargo.id === "GOV") assert.ok(!/(vence|conquista|ganha) o Governo do estado/.test(m)); if (/(vence|conquista|ganha) a Prefeitura d/.test(m)) assert.equal(S.ano % 4, 1, "prefeitura fora do ano municipal: " + S.ano); } }); assert.ok(v > 5, v);
});
test("regime do jogador: o golpe pede um título entre seis, e ele muda o cargo, as cartas e as chances", () => {
  const ks = Object.keys(M.REG); assert.equal(ks.length, 6); let vis = {}, viu = {};
  for (let i = 0; i < 700; i++) {
    let S = M.agir(nova(i), { t: "partido", id: C.partidos[i % 29].id }, C).S; const r = lances(i); S.cargo = { id: "PRES", ini: 2027, fim: 2030, man: 1 }; S.max = 9; S.linha[0].cargo = "PRES"; S.tela = { t: "evento", id: "g-minuta", k: "golpe", ops: [0, 1, 2] }; S.vistos["g-minuta"] = 0;
    S = M.agir(S, { i: 2 }, C).S; if (S.cargo.id !== "regime") continue; let g = 0, k = null;
    while (S.tela.t !== "fim") { assert.ok(g++ < 600); if (S.cargo.id !== "regime") k = null; /* saiu do regime: um segundo golpe pede outro título */ if (S.tela.k === "reg") { assert.equal(k, null); k = ks[i % 6]; S = M.agir(S, { i: i % 6 }, C).S; assert.equal(S.reg, k); assert.equal(M.nomeCargo(S, C, "regime"), M.REG[k].n.split("|")[S.genero === "f" ? 1 : 0]); viu[k] = 1; continue; }
      if (S.tela.t === "evento") { const m = S.tela.id.match(/^g-(ben|ent|mon|pro|sup|mar)-/); if (m) { assert.equal(m[1], S.reg); vis[m[1]] = 1; } } if (S.tela.regime) assert.ok(k, "destino antes do título");
      S = M.agir(S, { i: r(S.tela.t === "postura" ? 3 : S.tela.ops ? S.tela.ops.length : 1) }, C).S; }
  } assert.equal(Object.keys(viu).length, 6); assert.equal(Object.keys(vis).length, 6, Object.keys(vis).join());
});
test("caravana: só na disputa presidencial, três regiões para uma parada, a ausência vira pergunta no debate e o mapa fecha com o resultado", () => {
  let fal = 0; assert.equal(M.REGS.reduce((a, r) => a + r[2], 0), 100); assert.equal(Object.keys(M.UFREG).length, 27); assert.ok(M.temCarav({}, "PRES") && !M.temCarav({}, "GOV"));
  for (let i = 0; i < 200; i++) {
    const r = lances(i); let S = filia(nova(i), "PSD"); S.debs = {}; S.camp = { id: "PRES", o: { k: "disputar", id: "PRES" }, b: 0, n: 0, pl: [], q: [], usou: [], co: 1, pf: 1, nx: "carav", cf: i % 2 ? "deb" : "", deb: i % 2, adv: { n: "Rita Prado", p: "MDB" } }; S.tela = M.telaCarav(S, C);
    assert.equal(S.tela.ops.length, 3); assert.equal(new Set(S.tela.ops.map((o) => o.r)).size, 3); const k = r(3); S = M.agir(S, { i: k }, C).S; assert.equal(S.tela.k, "carav2"); S = M.agir(S, { i: r(3) }, C).S;
    assert.equal(S.tela.t, "resultado"); assert.notEqual(S.camp.carav.falta.n, S.camp.carav.l[k].n); assert.ok(S.camp.b > -5 && S.camp.b < 8, S.camp.b); if (S.camp.deb) { assert.equal(S.camp.x, "falta"); let D = S, g = 0; while (D.camp && g++ < 12) { if (D.tela.k === "debx" && /^Cadê você/.test(D.tela.tit)) { assert.ok(!/\{/.test(D.tela.tit + D.tela.tx)); fal++; } D = M.agir(D, { i: r(D.tela.ops ? D.tela.ops.length : 1) }, C).S; } }
    const m = M.mapaPres(S, 0.3 + (i % 41) / 100); assert.match(m, /^(Venceu nas cinco|Perdeu nas cinco|Só venceu n|Só perdeu n)/); assert.ok(m.length <= 42, m);
  }
  assert.ok(fal > 50); const S = filia(nova(1), "PSD"); assert.equal(M.mapaPres(S, 0.9), "Venceu nas cinco regiões"); assert.equal(M.mapaPres(S, 0.1), "Perdeu nas cinco regiões");
  const forte = (p) => { const S = filia(nova(1, { forca: { m: {}, e: {}, n: { PL: 0.2, PCO: 0.001 } } }), p); S.clima = "recessao"; S.camp = { id: "PRES", b: 0, usou: [], q: [], pl: [] }; S.tela = M.telaCarav(S, C); S.encJa = M.ENC.map((_, q) => q).filter((q) => q !== 1); return M.agir(S, { i: 0 }, C).S.tela.ops.map((o) => o.p); }; assert.ok(forte("PL")[1] > forte("PCO")[1]);
});
test("crises em dois atos: cada saída planta um segundo ato diferente", () => {
  ["apagao", "greve", "saude", "obra"].forEach((k) => { const c = C.cartas.find((x) => x.id === "x2-" + k); assert.deepEqual(c.o, ["emu", "ees", "efe"]); const s = c.op.map((o) => o.a.s[0]); assert.equal(new Set(s.map((x) => x[0])).size, 3); s.forEach((x) => { assert.deepEqual(x.slice(1), [1, 85]); assert.ok(C.cartas.find((y) => y.id === x[0]).so); }); });
});
test("imprensa: amiga segura a capa, hostil aumenta o tombo, e o selo avisa", () => {
  const t = (im) => { const v = {}; for (let i = 0; i < 40; i++) { const S = nova(i), r = { e: { pop: -10 } }; S.rel.im = im; S.st.pop = 50; M.imprensa(S, 1, r); v[r.selo + "|" + r.e.pop + "|" + S.st.pop] = 1; } return Object.keys(v).sort(); };
  assert.deepEqual(t(0), ["undefined|-10|50"]); assert.deepEqual(t(4), ["Jornal segurou a capa|-5|55", "undefined|-10|50"]); assert.deepEqual(t(-4), ["Manchete de capa dura|-14|46", "undefined|-10|50"].sort());
  const S = nova(1), r = { e: { pop: 5 } }; S.rel.im = 5; M.imprensa(S, 1, r); M.imprensa(S, 0, r); assert.equal(r.selo, undefined);
});
test("retrato de estilo: os seis aparecem, nenhum domina e o jogo não muda", () => {
  const n = {}; for (let i = 0; i < 240; i++) { const S = jogar(i); assert.ok(S.tela.est); n[S.tela.est.replace("Loba solitária", "Lobo solitário").replace("Veterana", "Veterano").replace("técnica", "técnico").replace("pragmática", "pragmático")] = (n[S.tela.est.replace("Loba solitária", "Lobo solitário").replace("Veterana", "Veterano").replace("técnica", "técnico").replace("pragmática", "pragmático")] || 0) + 1; }
  assert.equal(Object.keys(n).length, 6, JSON.stringify(n)); assert.ok(Math.max(...Object.values(n)) < 120, JSON.stringify(n)); console.log(JSON.stringify(n));
});
test("plano B: quem é preso ou fica inelegível antes da campanha não disputa", () => {
  const S = forte(base2(1, { faixa: "i35" }, "PSD"), "FED", 2034); S.roteiro = [{ k: "camp", o: { k: "disputar", id: "PRES" } }]; S.ineleg = S.ano + 9; S.tela = { t: "resultado", res: {} }; const R = M.agir(S, { i: 0 }, C).S; assert.equal(R.camp, null); assert.equal(R.tela.t, "destino"); assert.ok(!R.tela.ops.some((o) => o.k === "disputar"));
  S.ineleg = 0; assert.equal(M.agir(S, { i: 0 }, C).S.camp.id, "PRES");
});
test("crise em turnos: acaba em até quatro dias, e ler o golpe vale mais que bater sem olhar", () => {
  const joga = (pol) => { let v = 0; for (let i = 0; i < 400; i++) { let S = filia(nova(i), "PSD"); S.cargo = { id: "FED", ini: S.ano, fim: S.ano + 4, man: 1 }; S.ciclo = 6; S.roteiro = [{ k: "destino" }]; S.tela = M.telaCrise(S, C); let g = 0; const r = lances(i); while (S.tela.k === "crise") { assert.ok(g++ < 4); assert.equal(S.tela.ops.length, 4); S = M.agir(S, { i: pol(S, r) }, C).S; } assert.equal(S.tela.t, "resultado"); assert.equal(S.crise, null); if (/encerrada/.test(S.tela.res.selo)) v++; } return v / 400; };
  const cego = joga((S, r) => { const l = S.tela.ops.map((o, k) => o.off ? -1 : k).filter((k) => k >= 0); return l[r(l.length)]; }), le = joga((S) => S.crise.ela <= 2 && !S.crise.as ? 3 : S.crise.g === 2 && S.crise.eu <= 3 ? 2 : S.tela.ops[3].off ? 0 : S.crise.g === 2 ? 3 : 0);
  console.log("# crise", cego, le); assert.ok(le > cego + 0.1, cego + " " + le); assert.ok(le < 0.92 && cego > 0.1, cego + " " + le);
  const n = []; for (let i = 0; i < 160; i++) { let q = 0, a = null; jogar(i, (S) => { if (S.tela.k === "crise" && a !== "crise") q++; a = S.tela.k; }); assert.ok(q <= 2); n.push(q); } assert.ok(n.some((q) => q));
});
test("calibragem: honesto fica de fora do impeachment, caixa blinda, partido e cidade pesam, base cheia cresce devagar", () => {
  const b = (o) => { const S = filia(nova(3), "PSD"); S.cargo = { id: "PREF", ini: S.ano - 2, fim: S.ano + 2, man: 1 }; S.ciclo = 8; Object.assign(S.st, { pop: 40, base: 40, risco: 5, cx: 40 }, o.st); Object.assign(S.ax, { hon: 4 }, o.ax); return S; }, sim = () => true;
  assert.equal(M.impPede(b({}), C, sim), null); assert.ok(M.impPede(b({ st: { risco: 30 } }), C, sim)); assert.ok(M.impPede(b({ ax: { hon: -3 } }), C, sim)); assert.ok(M.impPede(b({ st: { pop: 20 } }), C, sim));
  assert.ok(M.blinda({ st: { cx: 90, base: 70 } }) >= 20); assert.equal(M.blinda({ st: { cx: 30, base: 30 } }), 0);
  const cid = (e, p) => { const S = filia(nova(3), p); S.cid = { id: 1, nome: "T", eleitorado: e }; S.nm.m = 50; S.st.pop = 60; S.st.base = 50; S.forca = { m: { PL: 0.15, PCO: 0.001 }, e: {}, n: { PL: 0.15, PCO: 0.001 } }; return M.chance(S, C, "PREF"); };
  assert.ok(cid(3e4, "PL") > cid(9e6, "PL") + 0.2); assert.ok(cid(3e4, "PL") > cid(3e4, "PCO") + 0.2, cid(3e4, "PL") + " " + cid(3e4, "PCO"));
  const g = (n) => { const S = b({ st: { base: n } }); M.aplicarNumeros(S, C, { base: 5 }); return S.st.base - n; }; assert.equal(g(50), 5); assert.ok(Math.abs(g(90) - 2) < 0.01);
});
test("titular só larga o cargo para disputar outro antes de eleição geral, e presidente nunca", () => {
  const c = C.cartas.find((x) => x.id === "x-carta-renuncia"), p = C.cartas.find((x) => x.id === "x-pres-cansou"), v = (id, ano, fim) => { const S = filia(nova(3), "PSD"); S.ano = ano; S.cargo = { id, ini: fim - 4, fim, man: 1 }; return S; };
  [2083, 2085, 2087].forEach((a) => assert.equal(M.cabe(v("VPRES", a, a + 1), C, c), false)); assert.ok(M.cabe(v("VGOV", 2029, 2030), C, c)); assert.equal(M.cabe(v("VGOV", 2027, 2030), C, c), false); assert.ok(M.cabe(v("VPREF", 2029, 2032), C, c)); assert.equal(M.cabe(v("VPREF", 2031, 2032), C, c), false);
  assert.ok(M.vale(v("VPRES", 2083, 2086), C, p.se)); assert.ok(!M.vale(v("VGOV", 2029, 2030), C, p.se));
});
test("ficar no partido não repete a manchete antes de gastar a lista", () => {
  let S = filia(nova(2), "PSD"); const v = []; for (let i = 0; i < M.FICA.length; i++) { S.tela = { t: "convP", ops: [{ k: "partido", id: "MDB", x: "vaga" }, { k: "ficar" }] }; const r = M.agir(S, { i: 1 }, C); S = r.S; v.push(r.res.t); assert.ok(!/[{}]/.test(r.res.t) && r.res.t.length <= 105, r.res.t); } assert.equal(new Set(v).size, M.FICA.length);
});
test("Missão: número 14, votos de 2026, sem TV, piadas próprias e partida antiga intacta", () => {
  const p = C.partidos.find((q) => q.id === "MISSAO"); assert.equal(C.partidos.length, 30); assert.equal(p.n, 14); assert.equal(M.sgl("MISSAO"), "MISSÃO"); assert.ok(p.v.SP > p.v.BR && p.v.BR > 0.01 && p.v.BR < 0.012); assert.equal(Object.keys(p.v).length, 28);
  const semM = Object.assign({}, FORCA); delete semM.MISSAO; const S = filia(nova(0, { origem: "clt", faixa: "i35", uf: "SP", forca: { m: semM, e: semM, n: semM } }), "MISSAO"); assert.equal(semM.MISSAO, undefined); assert.equal(S.forca.e.MISSAO, p.v[S.uf]); assert.equal(S.forca.n.MISSAO, p.v.BR); assert.ok(M.semTV(S, C, "MISSAO")); assert.ok(C.cartas.filter((c) => (c.se || []).some((q) => q[0] === "partido" && q.includes("MISSAO"))).length >= 3);
  const V = filia(nova(4), "MDB"); delete V.forca.n.MISSAO; delete V.forca.e.MISSAO; delete V.forca.m.MISSAO; V.fil = { MDB: 2e6 }; assert.equal(M.filiados(V, C, "MISSAO"), p.fil); assert.ok(M.semTV(V, C, "MISSAO"));
  for (let i = 0; i < 12; i++) { const r = lances(i); let T = M.agir(nova(i), { t: "partido", id: "MISSAO" }, C).S, g = 0; while (T.tela.t !== "fim" && g++ < 700) { const t = JSON.stringify(T.tela); assert.ok(!/NaN|undefined/.test(t), t.slice(0, 200)); T = M.agir(T, { i: r(T.tela.ops ? T.tela.ops.length : 1) }, C).S; } assert.equal(T.tela.t, "fim"); }
});
test("base de 2026: 27 estados, federações novas e rival fora do mesmo lado em partida antiga", () => {
  const v = JSON.parse(fs.readFileSync(path.join(__dirname, "../../public/data/votos-2026.json"), "utf8")).uf, ids = C.partidos.map((p) => p.id).sort(); assert.equal(Object.keys(v).length, 27); Object.values(v).forEach((u) => assert.deepEqual(Object.keys(u).sort(), ids));
  const fed = (id) => C.partidos.find((p) => p.id === id).fed; assert.ok(fed("PP") && fed("PP") === fed("UNIAO")); assert.ok(fed("PRD") && fed("PRD") === fed("SOLIDARIEDADE")); assert.equal(nova(1).ano, 2027);
  const S = filia(nova(5), "PP"); S.rival.partido = "UNIAO"; M.rivaisFora(S, C); assert.ok(!M.parentes(C, "PP", S.rival.partido));
});
/* == Auditoria 4: ritmo, arcos e memória == */
test("campanha: no máximo três cenas antes da urna, contando a conversa do segundo turno", () => {
  const nome = (t) => t.t === "promessa" || t.t === "porfora" ? "neg" : t.k === "colig" || t.k === "carav" || t.k === "carav2" ? "neg" : t.t === "debate" || t.k === "duelo" || t.k === "debx" ? "deb" : t.k === "duas" || t.k === "duas2" ? "duas" : t.k === "pesq" ? "pesq" : t.k === "inu" ? "inu" : t.t === "abs" ? "abs" : t.k === "sorte" ? "merc" : t.k === "apoio" ? "apoio" : null;
  const tipos = {}; let max = 0; for (let i = 0; i < 200; i++) { let v = {}; jogar(i, (S) => { if (!S.camp) { v = {}; return; } const k = nome(S.tela); if (!k) return; v[k] = 1; tipos[k] = 1; max = Math.max(max, Object.keys(v).length); assert.ok(Object.keys(v).length <= 3, Object.keys(v).join()); }); } assert.equal(max, 3); assert.equal(Object.keys(tipos).filter((k) => k !== "merc").length, 7, Object.keys(tipos).join());
});
test("dado da sorte: no máximo um por carreira, em cerca de um terço delas", () => { let n = 0; const T = 520; for (let i = 0; i < T; i++) { let v = 0; jogar(i, (S) => { if (S.tela.k === "sorte") v++; }); assert.ok(v <= 1); n += v; } assert.ok(n / T > 0.18 && n / T < 0.5, n / T); });
test("opinião gravada: a base aplaude conforme o espectro do partido", () => {
  const lado = (p, k) => { const S = base2(3); S.partido = p; return M.ladoBase(S, C, k); };
  assert.deepEqual(["PT", "PDT", "MDB", "PP", "NOVO"].map((p) => lado(p, "venda")), [0, 0, null, 1, 1]); assert.deepEqual(["PT", "MDB", "PL"].map((p) => lado(p, "imposto")), [1, null, 0]); assert.equal(lado("PT", "salario"), null);
  for (const p of ["PT", "PSB", "MDB", "PL"]) for (const k of Object.keys(M.BAND)) { const S = base2(3); S.partido = p; S.band = Object.keys(M.BAND).filter((x) => x !== k).map((x) => ({ k: x, v: 2, f: 1 })); S.tela = M.telaBand(S, C); const l = M.ladoBase(S, C, k); [0, 1].forEach((i) => { const r = M.agir(S, { i }, C), d = r.S.st.base - S.st.base; if (l !== null) assert.ok(i === l ? d > 0 : d < 0, [p, k, i, d].join()); assert.equal(/Base aplaude/.test(S.tela.ops[i].d), l === null ? i === 1 : i === l); }); }
});
test("vídeo antigo: volta doze anos depois, em outro cargo, e mudar de lado tem preço", () => {
  const f = {}; for (let i = 0; i < 300; i++) jogar(i, (S) => { const t = S.tela; if (t.k === "volta") { const b = S.band.find((x) => x.k === t.q); assert.ok(S.ano - b.ano >= 12 && b.cargo !== S.cargo.id && b.v < 2); f[M.agir(S, { i: 0 }, C).S.marcas.coerente ? "fica" : "x"] = 1; const m = M.agir(S, { i: 1 }, C).S; assert.equal(m.tela.k, "print"); [0, 1, 2].forEach((o) => { const r = M.agir(m, { i: o }, C); f[m.tela.ops[o].k + (r.res.ok ? "+" : "-")] = 1; assert.equal(!!r.S.marcas.contradicao, !!m.marcas.contradicao || !r.res.ok); }); } });
  assert.deepEqual(Object.keys(f).sort(), ["assume+", "evolui+", "evolui-", "falso+", "falso-", "fica"]);
});
test("projeto do mandato: três decisões, uma vez por mandato, e pronto vale voto", () => {
  let ok = 0, nao = 0; for (let i = 0; i < 220; i++) { const v = {}; jogar(i, (S) => { const t = S.tela; if (t.k === "bd1") { const k = S.cargo.id + S.cargo.fim; assert.ok(!v[k]); v[k] = 1; assert.ok(M.PROJ[S.cargo.id]); assert.equal(M.agir(S, { i: 0 }, C).S.tela.k, "bd2"); } if (t.k === "bd3") { assert.equal(S.bd.fim, S.cargo.fim); assert.ok(S.cargo.fim - S.ano < 3); const r = M.agir(S, { i: 0 }, C); if (r.res.ok) { ok++; assert.ok(r.S.impulso.f >= 6 && r.S.marcas.bandeira); } else { nao++; assert.ok(r.S.marcas.inacabada && r.S.apel); } } }); } assert.ok(ok > 20 && nao > 5, ok + " " + nao);
});
test("lua de mel dói metade, fadiga dói o dobro, e fora do Executivo nada muda", () => {
  const cai = (o) => { const S = filia(nova(3), "PSD"); Object.assign(S, { max: 5 }, o); S.st.pop = 50; S.tela = { t: "evento", id: C.cartas.find((c) => c.o.includes("emu") && !c.k && !c.so && c.op[0].a && !c.op[0].d && c.op[0].a.e.pop < 0 && !(c.op[0].a.c || []).length).id, ops: [0, 1], k: "" }; return 50 - M.agir(S, { i: 0 }, C).S.st.pop; };
  const pref = (ini, man) => ({ id: "PREF", ini, fim: 2032, man }), a = cai({ ano: 2031, cargo: pref(2029, 1), poder: {} }), l = cai({ ano: 2029, cargo: pref(2029, 1), poder: {} }), f = cai({ ano: 2031, cargo: pref(2029, 1), poder: { m: { p: "PSD", n: 3 } } });
  assert.ok(Math.abs(l - a / 2) < 0.6 && Math.abs(f - a * 2) < 0.6, [a, l, f].join()); assert.equal(M.fase(Object.assign(nova(1), { poder: { m: { p: null, n: 5 } } }), C), "");
});
test("gente da geração: sobe com você, volta em cargo mais alto e nunca é o rival da vez", () => {
  const p = {}; for (let i = 0; i < 260; i++) { let v = 0; jogar(i, (S) => { if (S.tela.k !== "turma") return; v++; const t = S.turma.find((x) => x.n === S.tela.n); assert.ok(t.nv >= 2 && S.ano - t.ano >= 6); assert.notEqual(t.n, S.elenco.rival); assert.ok(S.tela.tx.includes(M.ondeT(t))); p[t.p] = 1; }); assert.ok(v <= 4); } assert.deepEqual(Object.keys(p).sort(), ["c", "d", "j"]);
});
test("CPI: uma por carreira, três rodadas, relator só no Legislativo, e todos os desfechos existem", () => {
  const f = {}; for (let i = 0; i < 420; i++) { let v = 0; jogar(i, (S) => { if (S.tela.k !== "cpi") return; assert.equal(S.cpi.n, v++); if (S.cpi.p === "rel" && !v) assert.ok(["lmu", "les", "lfe", "sen"].includes(M.def(S, C, S.cargo.id).c)); if (S.cpi.n === 2) [0, 1, 2].forEach((i) => { const r = M.agir(S, { i }, C); f[S.cpi.p + r.res.selo.replace(/^Holofote.*/, "Holofote")] = 1; if (r.res.selo === "Vem inquérito") assert.ok(r.S.marcas.investigado); }); }); assert.ok(v === 0 || v === 3, v); } assert.equal(Object.keys(f).length, 6, Object.keys(f).join());
});
test("quem só terminou o mandato não recebe carta de derrota", () => {
  const D = ["z-afi-mao", "f-oposicao-chama", "f-depois-da-derrota", "l7-fora-desabafo-derrota"], v = {}; for (let i = 0; i < 700; i++) { let u = null; jogar(i, (S) => { const t = S.tela; if (t.t === "apuracao" && !t.parcial && S.ult) u = { ok: S.ult.ok, c: S.ciclo + 1 }; if (t.t !== "evento") return; if (D.includes(t.id)) { v.perdeu = 1; assert.ok(u && !u.ok && u.c === S.ciclo, t.id + " " + JSON.stringify(u) + S.ciclo); } if (t.id === "z-afi-porta") { v.saiu = 1; assert.ok(!u || u.c !== S.ciclo, "saiu"); } }); } assert.deepEqual(Object.keys(v).sort(), ["perdeu", "saiu"]);
});
test("rival que venceu ocupa o cargo até o fim do mandato, e a tela não diz que ele mira a própria cadeira", () => {
  const v = {}; for (let i = 0; i < 260; i++) { let g = null; jogar(i, (S) => { const r = S.rival, f = r ? M.rivalFaz(S) : ""; if (r && r.ate > S.ano + 1) { assert.ok(!/mira/.test(f), f); if (f) { v.ocupa = 1; if (g && g.n === r.n && g.ate === r.ate && g.v === r.ganhou) assert.equal(g.c, r.cargo); g = { v: r.ganhou, n: r.n, ate: r.ate, c: r.cargo }; } } else if (/mira/.test(f)) v.mira = 1; else if (/ficar/.test(f)) v.fica = 1; }); } assert.deepEqual(Object.keys(v).sort(), ["fica", "mira", "ocupa"]);
});

test("auditoria 4: uma cadeira por pessoa, rival dentro da lei e do Distrito Federal, CPI com motivo", () => {
  let con = 0;
  for (let i = 0; i < 260; i++) jogar(i + 9000, (S) => {
    const v = S.rival, x = M.def(S, C, S.cargo.id).c;
    if (v) {
      if (S.uf === "DF") assert.ok(!["VER", "PREF", "VPREF"].includes(v.cargo), "rival municipal no DF");
      if (["PREF", "GOV", "PRES"].includes(S.cargo.id) && v.ate && S.tela.k !== "noite" && !["apuracao", "resultado"].includes(S.tela.t)) assert.notEqual(v.cargo, S.cargo.id, "duas pessoas na mesma cadeira");
      if (v.cargo && M.EL[v.cargo].exe) assert.ok((v.man || 1) <= 2, "terceiro mandato do rival");
    }
    if (S.tela.k === "cpi" && S.cpi.p === "con") { con++; if (!S.cpi.n) assert.ok(S.culpa && /Querem saber de \d{4}/.test(JSON.stringify(S.tela)), "CPI sem motivo"); if (!["lmu", "les", "lfe", "sen"].includes(x)) assert.doesNotMatch(JSON.stringify(S.tela.ops), x === "est" ? /ex-secretário/ : /ex-assessor/); }
    if (S.tela.id === "c-jov-caderno") assert.ok(S.ano - S.nasc >= 35);
  }, i % 5 ? undefined : { uf: "DF" });
  assert.ok(con > 0);
});

/* == Família, idade dos postos, ONU e início de carreira == */
test("Stevens José: perde e abre jornal, vence e nomeia quatro primeiros-damos, uma vez por carreira", () => {
  let j = 0, d = 0; for (let i = 0; i < 300; i++) { const S = base2(3); S.rng.cartas = M.semear("st" + i); S.camp = { id: "PREF", adv: { n: "Stevens José", p: "MDB", rival: 1 }, b: 0 }; S.elenco.rival = S.rival.n = "Stevens José"; const ok = i % 2 === 0; S.perdiPara = ok ? null : { es: "m", p: "MDB", n: "Stevens José" }; S.notas = [];
    M.stevens(S, C, { ok }, "PREF"); const n = S.notas.length; M.stevens(S, C, { ok }, "PREF"); if (n) { assert.equal(S.notas.length, 1); assert.ok(S.notas[0].t.length <= 110); if (ok) { j++; assert.equal(M.jornal(S), "Camarote da República"); assert.notEqual(S.rival.n, "Stevens José"); S.uf = "RS"; assert.equal(M.jornal(S), "O SemMinuto"); } else { d++; assert.match(S.notas[0].t, /quatro primeiros-damos/); assert.ok(!S.marcas.camarote); } } }
  assert.ok(j > 85 && j < 125 && d > 85 && d < 125, j + " " + d);
});
test("família: ninguém é citado antes de ser apresentado, a idade bate com a carta e a relação pesa", () => {
  let ap = 0, sem = 0; const n = 480, viu = {};
  for (let i = 0; i < n; i++) { let ja = false; const S = jogar(i, (S) => { const t = S.tela; if (t.t !== "evento") return; const c = C.cartas.find((x) => x.id === t.id); if (/^fam-/.test(c.id)) viu[c.id] = (viu[c.id] || 0) + 1; if (/^fam-(chegou|casa)/.test(c.id)) { assert.ok(!ja, "duas apresentações"); ja = true; } if (/\{(anos)?filho\}/.test(JSON.stringify(c))) { assert.ok(S.fam, c.id + " sem filho"); assert.ok(ja, c.id + " antes da apresentação"); } }, { faixa: ["i15", "i18", "i24", "i35", "i50", "i65"][i % 6] }); if (S.fam && S.fam.ap) ap++; else sem++; }
  assert.ok(ap > n * 0.05 && ap < n * 0.3, ap + " " + sem);
  // Toda carta de família cabe em alguma situação (várias são raras demais para depender do sorteio).
  for (const c of C.cartas.filter((x) => /^fam-/.test(x.id) && x.se)) { let ok = false; for (let i = 5; i < 45 && !ok; i++) for (const fa of [-3, 3]) { const S = base2(3); S.nasc = S.ano - 62; S.fam = { nasc: S.ano - i, ap: 1 }; S.rel.fa = fa; if (M.cabe(S, C, c)) ok = true; S.cargo = { id: "FED", ini: S.ano, fim: S.ano + 3, man: 1 }; if (M.cabe(S, C, c)) ok = true; } assert.ok(ok, c.id + " nunca cabe"); }
  const S = base2(3); S.fam = { nasc: S.ano - 20, ap: 1 }; S.rel.fa = 3; assert.equal(M.famSaude(S), 2); assert.equal(M.famVoto(S), 1.5); S.rel.fa = -2; assert.equal(M.famSaude(S), -2); assert.equal(M.famVoto(S), -1.5); S.fam = null; assert.equal(M.famSaude(S) + M.famVoto(S), 0);
});
test("filho é raro, vai a um quinto no esquema e quase sempre dá trabalho", () => {
  const n = 3000, c = { limpo: 0, sujo: 0, trab: 0 };
  for (let i = 0; i < n; i++) for (const k of ["limpo", "sujo"]) { const S = { semente: "f" + i, ano: 2040, nasc: 1990, marcas: {}, ax: { hon: k === "sujo" ? -5 : 0 }, st: { risco: 0 }, origem: "medico" }; M.familia0(S); if (S.fam) { c[k]++; if (k === "sujo" && M.trabalhoso(S)) c.trab++; if (k === "limpo") assert.ok(!M.trabalhoso(S)); } }
  assert.ok(Math.abs(c.limpo / n - 0.05) < 0.02, "limpo " + c.limpo / n); assert.ok(Math.abs(c.sujo / n - 0.2) < 0.03, "sujo " + c.sujo / n); assert.ok(Math.abs(c.trab / c.sujo - 0.8) < 0.07, "trabalho " + c.trab / c.sujo);
});
test("idade mínima dos postos, e jovem tem trabalho no partido", () => {
  let bas = 0; for (let i = 0; i < 300; i++) jogar(i, (S) => { const t = S.tela; if (t.t !== "destino" && t.t !== "recomeco") return; t.ops.forEach((o) => { if (o.k !== "posto" || ["movimento", "sabatico", "profissao", "stf"].includes(o.id)) return; const p = C.postos.find((x) => x.id === o.id); assert.ok(M.idade(S) + 1 >= M.idadePosto(p), p.id + " aos " + M.idade(S)); if (p.c === "bas" && M.idade(S) < 28) bas++; }); }, { faixa: i % 2 ? "i18" : "i15" });
  assert.ok(bas > 150, bas); for (const p of C.postos) assert.ok(M.idadePosto(p) >= 18 && M.idadePosto(p) <= 40, p.id);
});
test("ONU: só depois de uma Presidência boa e limpa, com cargo ligado à origem", () => {
  const S = base2(3, { origem: "medico", faixa: "i50" }); Object.assign(S.st, { pop: 80, base: 80, cx: 60, part: 80, risco: 5, opo: 10, sau: 80 }); S.nm = { m: 90, e: 90, n: 90 }; S.max = 9; S.ax.hon = 2; S.cargo = { id: "PRES", ini: S.ano - 3, fim: S.ano + 1, man: 2 }; S.obra = 8;
  assert.equal(M.onu(S, C, true).id, "onu-oms"); S.obra = 20; assert.match(M.onu(S, C, true).id, /^onu-(geral|oms)$/); assert.equal(M.onu(S, C, false), null); S.st.pop = 40; assert.equal(M.onu(S, C, true), null); S.st.pop = 80; S.st.risco = 60; assert.equal(M.onu(S, C, true), null); S.st.risco = 5; S.marcas.condenado = { ano: 2030 }; assert.equal(M.onu(S, C, true), null); delete S.marcas.condenado;
  S.tela = { t: "destino", ops: [M.onu(S, C, true)] }; const f = M.agir(S, { i: 0 }, C).S; assert.equal(f.tela.t, "fim"); assert.equal(f.tela.motivo, "onu"); assert.ok(f.titulos.includes("onu") && !f.titulos.includes("vitalicio"));
});
test("antes dos 18: muitos caminhos, sem repetir na mesma carreira", () => {
  const n = {}; for (let i = 0; i < 200; i++) { const ja = {}; let q = 0; jogar(i, (S) => { const t = S.tela; if (t.t !== "destino" || !t.jov || q === S.ciclo + 1) return; q = S.ciclo + 1; assert.equal(new Set(t.ops.map((o) => o.id)).size, 3); t.ops.forEach((o) => { ja[o.id] = (ja[o.id] || 0) + 1; n[o.id] = (n[o.id] || 0) + 1; }); }, { faixa: "i15" }); assert.ok(Object.values(ja).every((x) => x === 1), JSON.stringify(ja)); }
  assert.equal(Object.keys(n).length, 18);
});

/* == Mercado e trajetória == */
test("mercado só reage a ministro, banco público, Presidência e quem disputa o Planalto", () => {
  const S = base2(3), sai = (id, camp) => { S.cargo = { id, ini: S.ano, fim: S.ano + 3, man: 1 }; S.camp = camp ? { id: camp } : null; S.sorJa = []; return !!M.telaSorte(S, C, "mercado"); };
  for (const id of ["PRES", "VPRES", "min-fazenda", "min-agro", "bndes", "caixa", "banco-brasil", "bnb"]) assert.ok(sai(id), id);
  for (const id of ["profissao", "VER", "PREF", "GOV", "SEN", "agu", "sec-executivo", "pres-partido"]) assert.ok(!sai(id), id);
  assert.ok(sai("GOV", "PRES") && sai("SEN", "VPRES") && !sai("SEN", "GOV"));
  // candidato: a cena passa, mexe na urna e a campanha termina
  const v = {}; for (let i = 0; i < 80; i++) { const Q = base2(3, { faixa: "i50" }); Q.semente = "mc" + i; Q.rng.cartas = M.semear("mc" + i); Q.rng.urna = M.semear("mu" + i); Q.ciclo = 3; Q.sorJa = []; Q.nm = { m: 80, e: 80, n: 80 }; Q.tela = { t: "destino", ops: [{ k: "disputar", id: i % 2 ? "PRES" : "VPRES" }], ano: Q.ano + 1 }; let q = M.agir(Q, { i: 0 }, C).S, g = 0, c0 = q.ciclo, viu = 0; while (q.tela.t !== "fim" && (q.camp || !g) && g++ < 45) { if (q.tela.k === "sorte") { viu = 1; assert.equal(q.tela.q, 3); } q = M.agir(q, { i: pri(q) }, C).S; } assert.ok(!q.camp, "campanha presa"); if (viu) v[i % 2 ? "PRES" : "VPRES"] = 1; }
  assert.deepEqual(Object.keys(v).sort(), ["PRES", "VPRES"]);
});
test("trajetória: troca de partido e de cidade fica registrada com o ano, e partida antiga recupera o que der", () => {
  const S = base2(3, null, "PT"), a = S.linha[0].ano; assert.equal(JSON.stringify(M.partidosVida(S)), JSON.stringify([[a, "PT"]])); assert.equal(M.cidadesVida(S).length, 1);
  M.filiar(S, C, "PSB"); S.ano += 4; M.filiar(S, C, "PT"); assert.equal(JSON.stringify(M.partidosVida(S)), JSON.stringify([[a, "PT"], [a, "PSB"], [a + 4, "PT"]]));
  delete S.pts; S.linha = [{ ano: 2027, partido: "PT" }, { ano: 2029, partido: "PT" }, { ano: 2031, partido: "PSB" }]; assert.equal(JSON.stringify(M.partidosVida(S)), JSON.stringify([[2027, "PT"], [2031, "PSB"]]));
  S.marcas.mudou = { ano: 2033, r: "Bauru" }; assert.equal(JSON.stringify(M.cidadesVida(S)), JSON.stringify([[2027, "Bauru", "SP"], [2033, "Teste", "SP"]]));
  let mud = 0; for (let i = 0; i < 200; i++) { const f = jogar(i, null, { perto: [[2, "Vizinha", 5000]] }); const p = M.partidosVida(f), c = M.cidadesVida(f); assert.equal(p[p.length - 1][1], f.partido); assert.equal(c[c.length - 1][1], f.cid.nome); p.concat(c).forEach((q) => assert.ok(q[0] >= f.linha[0].ano && q[0] <= f.ano + 2)); if (f.marcas.mudou || f.marcas.paraquedista) { mud++; assert.ok(c.length > 1); } } assert.ok(mud > 0);
});

test("condenação anulada: volta à urna, no máximo dois recursos, e não vale para golpista", () => {
  let ok = 0, nao = 0; for (let i = 0; i < 60; i++) {
    let S = base2(i, { faixa: "i35" }, "PSB"); S.ano = 2035; S.ciclo = 5; S.ineleg = 2043; S.st.cx = 60; S.marcas.preso = S.marcas.condenado = { ano: 2033, r: "x", t: "y" }; assert.ok(M.podeAnular(S));
    S.marcas.golpista = 1; assert.ok(!M.podeAnular(S)); assert.equal(M.telaAnula(S, C), null); delete S.marcas.golpista; S.anuN = 2; assert.ok(!M.podeAnular(S)); S.anuN = 0;
    S.tela = M.telaAnula(S, C); const z = M.agir(S, { i: i % 2 }, C).S; if (z.marcas.anulada) { ok++; assert.equal(z.ineleg, 0); assert.ok(!z.marcas.condenado && z.marcas.preso); } else { nao++; assert.equal(z.ineleg, 2043); assert.equal(z.anuN, 1); }
    const p = M.agir(S, { i: 2 }, C).S; assert.ok(!M.podeAnular(p)); assert.equal(p.ineleg, 2043);
  }
  assert.ok(ok > 5 && nao > 5, ok + " " + nao);
});
test("depois dos 70: ainda disputa até os 80, com menos chance; quem entra aos 65 para aos 70", () => {
  const S = base2(1, { faixa: "i35" }, "PSB"); assert.equal(M.limite(S), 80); S.cargo = { id: "FED", ini: 2063, fim: 2066, man: 1 }; S.linha[0].cargo = "FED"; S.max = 5; S.ano = 2065; S.nasc = 1997; const a = M.chance(S, C, "SEN"); S.nasc = 1989; const b = M.chance(S, C, "SEN"); assert.ok(b < a || a <= 0.02 || b >= 0.9); assert.ok(M.destino(S, C).ops.some((o) => o.k === "disputar"));
  S.bag = 26; assert.equal(M.limite(S), 70);
});
test("vice: assume a cadeira pelo resto do mandato, e a pasta acumulada some quando o cargo muda", () => {
  for (const id of ["VPREF", "VGOV", "VPRES"]) for (let i = 0; i < 6; i++) {
    let S = base2(i, { faixa: "i35" }, "PSB"); S.ano = 2033; S.titular = "Odete Teste"; S.cargo = { id, ini: 2033, fim: 2036, man: 1 }; S.linha[S.linha.length - 1].cargo = id;
    S.tela = M.telaPasta(S, C); assert.equal(S.tela.ops.length, 3); const casa = { VPREF: "nmu", VGOV: "nes", VPRES: "nfe" }[id]; S.tela.ops.slice(0, 2).forEach((o) => assert.equal(M.def(S, C, o.id).c, casa));
    S = M.agir(S, { i: 0 }, C).S; assert.ok(S.acum); assert.match(S.func, /^Vice e /); assert.equal(S.cargo.id, id);
    S.tela = M.telaHerda(S, C); S = M.agir(S, { i: i % 3 }, C).S; assert.equal(S.cargo.id, { VPREF: "PREF", VGOV: "GOV", VPRES: "PRES" }[id]); assert.equal(S.cargo.fim, 2036); assert.equal(S.acum, null); assert.ok(!S.func); assert.ok(S.marcas.assumiu);
  }
});
test("fundar partido: sigla nova convive com as outras, sem perder o mandato, e a partida segue até o fim", () => {
  let fez = 0; for (let i = 0; i < 24; i++) {
    let S = base2(i, { faixa: "i35" }, "PSB"); S.ciclo = 5; S.st.base = S.st.part = S.st.pop = 80; S.nm = { m: 90, e: 80, n: 60 }; S.max = 5; assert.ok(M.podeFundar(S, C)); if (i % 2) { S.cargo = { id: "FED", ini: 2027, fim: 2030, man: 1 }; S.linha[S.linha.length - 1].cargo = "FED"; }
    S.tela = M.telaFunda(S, C); S = M.agir(S, { i: 1 }, C).S; if (S.tela.k !== "vem") { assert.equal(S.partido, "PSB"); continue; }
    S = M.agir(S, { i: i % 3 }, C).S; assert.equal(S.tela.k, "sigla"); assert.equal(M.agir(S, { t: "sigla", sigla: "PT" }, C).res, null); S = M.agir(S, { t: "sigla", sigla: "pudim", nome: "Partido do Pudim" }, C).S;
    const W = M.mundo(S, C); assert.equal(S.partido, "PUDIM"); assert.equal(W.partidos.length, C.partidos.length + 1); assert.equal(new Set(W.partidos.map((p) => p.n)).size, W.partidos.length); assert.ok(W.partidos.some((p) => p.id === "PSB")); assert.equal(S.cargo.id, i % 2 ? "FED" : "pres-partido"); fez++;
    const r = lances(i); let g = 0; while (S.tela.t !== "fim") { assert.ok(g++ < 900); const n = S.tela.t === "postura" ? 3 : S.tela.ops ? S.tela.ops.length : 1; let b = r(n); if (S.tela.ops && S.tela.ops[b] && S.tela.ops[b].off) b = S.tela.ops.findIndex((o) => !o.off); S = M.agir(S, { i: b }, C).S; assert.ok(M.mundo(S, C).partidos.some((p) => p.id === S.partido)); }
  }
  assert.ok(fez > 5, String(fez));
});
test("descer para voltar: ex-governador disputa prefeitura, e deputado pode ser vice-prefeito", () => {
  const S = base2(1, { faixa: "i35" }, "PSB"); S.ano = 2039; S.max = 7; S.linha[0].cargo = "GOV"; S.cargo = { id: "profissao", ini: 2039, fim: 0, man: 0 }; assert.ok(M.podeDisputar(S, C, "PREF", 2040)); assert.ok(!M.podeDisputar(S, C, "VER", 2040));
  S.max = 5; S.linha[0].cargo = "FED"; assert.ok(M.podeDisputar(S, C, "VPREF", 2040));
});
test("conquistas: nenhum código nem nome repetido", () => { for (const k of [0, 1]) assert.equal(new Set(M.TIT.map((x) => x[k])).size, M.TIT.length); });

test("clã: herdeiro escolhe o tamanho do sobrenome, e parente só entra na urna de quem está inelegível e fora do Executivo", () => {
  let v = 0, p = 0; for (let i = 0; i < 40; i++) {
    let S = base2(i, { faixa: "i35", origem: "herdeiro" }, "PSB"); S.tela = M.telaNomeF(S, C); S = M.agir(S, { i: i % 3 }, C).S; assert.equal(S.cla.k, ["usa", "meio", "nega"][i % 3]); assert.equal(M.telaNomeF(S, C), null); S.roteiro = [{ k: "destino" }];
    S.ano = 2033; S.ciclo = 4; S.eleitoEm = { GOV: 1 }; assert.ok(!M.podeParente(S, C)); S.ineleg = 2043; S.st.pop = S.st.base = 70; S.nm = { m: 70, e: 70, n: 40 }; S.cargo = { id: "GOV", ini: 2033, fim: 2034, man: 1 }; assert.ok(!M.podeParente(S, C)); S.cargo = { id: "profissao", ini: 2033, fim: 0, man: 0 }; assert.ok(M.podeParente(S, C));
    S.tela = M.telaParente(S, C); assert.equal(S.tela.id, "GOV"); S = M.agir(S, { i: 0 }, C).S; assert.equal(S.paren.ano, 2034); assert.ok(!M.podeParente(S, C)); let g = 0; while (S.ano === 2033 && g++ < 60) S = M.agir(S, { i: S.tela.t === "destino" ? Math.max(0, S.tela.ops.findIndex((o) => o.k === "ficar" || o.k === "sair" || o.k === "posto")) : 0 }, C).S;
    if (S.paren) { v++; assert.equal(S.paren.on, 1); assert.equal(S.paren.fim, 2038); assert.equal(S.gov.e.p, S.partido); assert.ok(S.marcas.dinastia); } else p++;
  }
  assert.ok(v > 3 && p > 3, v + " " + p);
});
test("dono do partido: comanda com o mandato, e perde o comando ao trocar de sigla ou ficar sem cargo", () => {
  let fez = 0; for (let i = 0; i < 20; i++) {
    let S = base2(i, { faixa: "i35" }, "PSB"); S.ano = 2033; S.ciclo = 4; S.max = 5; S.st.part = S.st.base = S.st.pop = 80; S.nm = { m: 90, e: 80, n: 60 }; S.cargo = { id: "FED", ini: 2031, fim: 2034, man: 1 }; S.linha[S.linha.length - 1].cargo = "FED"; assert.ok(M.podeDono(S, C));
    S.tela = M.telaDono(S, C); S = M.agir(S, { i: 1 }, C).S; assert.equal(S.cargo.id, "FED"); if (!S.dono) continue; fez++;
    for (const k of [0, 1, 2]) { const z = JSON.parse(JSON.stringify(S)); z.tela = M.telaBalcao(z, C); const w = M.agir(z, { i: k }, C).S; assert.equal(w.tela.t, "resultado"); }
    M.cicloCla(S, C); assert.ok(S.dono); const a = JSON.parse(JSON.stringify(S)); a.partido = "PDT"; M.cicloCla(a, C); assert.equal(a.dono, null); S.cargo = { id: "profissao", ini: 2033, fim: 0, man: 0 }; M.cicloCla(S, C); assert.equal(S.dono, null);
  }
  assert.ok(fez > 5, String(fez));
});
test("protesto: só em eleição geral, para quem não tem degrau, com chance de até 12%, e a derrota dá nome", () => {
  let of = 0, per = 0; for (let i = 0; i < 160; i++) {
    let S = base2(i, { faixa: "i35" }, "PSB"); S.ano = 2033; S.ciclo = 4; S.cargo = { id: "profissao", ini: 2033, fim: 0, man: 0 }; assert.equal(M.protesto(S, C, 2036, "fora"), null); assert.equal(M.protesto(S, C, 2034, "ees"), null); const z = JSON.parse(JSON.stringify(S)); z.ineleg = 2040; assert.equal(M.protesto(z, C, 2034, "fora"), null);
    S.tela = M.destino(S, C); const k = S.tela.ops.findIndex((o) => o.prot); if (k < 0) continue; of++; assert.ok(S.tela.ops[k].p <= 12); assert.equal(S.tela.ops.length, 3); const n = S.nm.e + S.nm.n, d = S.der; S = M.agir(S, { i: k }, C).S; let g = 0; while (S.tela.t !== "apuracao" && g++ < 40) S = M.agir(S, { i: pri(S) }, C).S; if (S.der > d) { per++; assert.ok(S.nm.e + S.nm.n > n); assert.ok(S.marcas.protesto); }
  }
  assert.ok(of > 15 && per > of * 0.6, of + " " + per);
});

const cl3 = (S) => JSON.parse(JSON.stringify(S)), forte = (S, cargo, fim) => { S.ano = 2033; S.ciclo = 4; S.max = 5; Object.assign(S.st, { part: 80, base: 80, pop: 80, cx: 60 }); S.nm = { m: 90, e: 85, n: 70 }; S.cargo = { id: cargo, ini: 2031, fim: fim || 0, man: fim ? 1 : 0 }; S.linha[S.linha.length - 1].cargo = cargo; S.linha[S.linha.length - 1].ano = 2033; return S; };
test("prévias: quem vence vai à urna, quem perde ou desiste volta à escolha sem aquela disputa", () => {
  let v = 0, p = 0; for (let i = 0; i < 24; i++) {
    const B = forte(base2(i, { faixa: "i35" }, "MDB"), "FED", 2034); B.roteiro = []; const o = M.disputar(B, C, "GOV");
    for (const k of [0, 1, 2]) { let S = cl3(B); S.tela = M.telaPrevias(S, C, o); S = M.agir(S, { i: k }, C).S; assert.equal(S.tela.t, "resultado"); const ganhou = !!S.marcas.previas; assert.ok(!(k === 2 && ganhou)); let g = 0; do S = M.agir(S, { i: 0 }, C).S; while (S.tela.t === "resultado" && g++ < 9);
      if (ganhou) { v++; assert.equal(S.camp && S.camp.id, "GOV"); } else { p++; assert.equal(S.tela.t, "destino"); assert.ok(!S.tela.ops.some((x) => x.id === "GOV")); assert.equal(M.podeDisputar(S, C, "GOV", 2034), false); } }
  }
  assert.ok(v > 10 && p > 24, v + " " + p);
});
test("plano B: uma vez, em eleição geral, para quem não ocupa Executivo nem ministério, e leva direto à campanha", () => {
  for (let i = 0; i < 12; i++) {
    const B = forte(base2(i, { faixa: "i35" }, "PT"), "FED", 2034); B.forca = { m: { PT: 0.1 }, e: { PT: 0.1 }, n: { PT: 0.1 } }; assert.ok(M.podePlanoB(B, C)); for (const c of ["PREF", "GOV", "min-saude"]) { const z = cl3(B); z.cargo.id = c; assert.ok(!M.podePlanoB(z, C), c); } const m = cl3(B); m.ano = 2035; assert.ok(!M.podePlanoB(m, C)); const n = cl3(B); n.ineleg = 2040; assert.ok(!M.podePlanoB(n, C));
    let S = cl3(B); S.roteiro = [{ k: "destino" }]; S.tela = M.telaPlanoB(S, C); const id = S.tela.id; assert.ok(["PRES", "GOV"].includes(id)); assert.ok(!M.podePlanoB(S, C)); S = M.agir(S, { i: i % 2 }, C).S; const t0 = S.vit + S.der; let g = 0; while (S.vit + S.der === t0 && g++ < 50) { assert.notEqual(S.tela.t, "destino"); S = M.agir(S, { i: pri(S) }, C).S; } assert.equal(S.tela.t, "apuracao"); assert.equal(S.tela.cargo, id);
  }
});
test("suplente: só em eleição geral, e a cadeira herdada vale até o fim do mandato do titular", () => {
  let n = 0; for (let i = 0; i < 90; i++) {
    let S = forte(base2(i, { faixa: "i35" }, "MDB"), "profissao"); assert.equal(M.vagaSuplente(cl3(S), C, 2036, "fora"), null); assert.equal(M.vagaSuplente(cl3(S), C, 2034, "emu"), null); const o = M.vagaSuplente(S, C, 2034, "fora"); if (!o) continue;
    S.tela = { t: "destino", ops: [o] }; S.roteiro = []; S = M.agir(S, { i: 0 }, C).S; assert.equal(S.ano, 2035); assert.equal(S.cargo.id, "profissao"); if (!S.sup) continue; n++; assert.equal(S.sup.fim, 2042); assert.ok(M.podeSubir(S, C)); const p = cl3(S); p.cargo.id = "PREF"; assert.ok(!M.podeSubir(p, C));
    S.tela = M.telaChama(S, C); S = M.agir(S, { i: 0 }, C).S; assert.equal(S.cargo.id, "SEN"); assert.equal(S.cargo.fim, 2042); assert.equal(S.sup, null); assert.ok(S.marcas.suplente);
  }
  assert.ok(n > 5, String(n));
});
test("cargos novos: Banco Central recebe só carta da própria pasta ou geral, e veterano aceita sala menor", () => {
  const S = forte(base2(2, { faixa: "i50" }, "MDB"), "banco-central"); const cb = C.cartas.filter((c) => M.cabe(S, C, c) && c.o.length < 14); assert.ok(cb.length >= 5); cb.forEach((c) => assert.ok(c.se.some((q) => q[0] === "pasta" && q.includes("moeda")), c.id));
  S.cargo.id = "profissao"; S.max = 6; S.ano = 2040; const smu = C.postos.find((p) => p.id === "smu-saude"); assert.ok(M.veterano(S, C, smu)); S.cargo.id = "SEN"; assert.ok(!M.veterano(S, C, smu)); S.cargo.id = "profissao"; S.max = 4; assert.ok(!M.veterano(S, C, smu));
});

test("plano econômico: um por carreira, resultado só no ciclo seguinte, e o acerto abre a Presidência", () => {
  let bom = 0, ruim = 0; for (let i = 0; i < 60; i++) {
    const B = forte(base2(i, { faixa: "i35" }, "MDB"), "min-fazenda"); B.forca = { m: { MDB: 0.1 }, e: { MDB: 0.1 }, n: { MDB: 0.1 } }; B.roteiro = []; B.tela = M.telaEcon(B, C); assert.equal(B.tela.ops.length, 3);
    let S = M.agir(B, { i: i % 3 }, C).S; assert.ok(S.econ); assert.equal(M.telaEcon(S, C), null); assert.equal(M.telaMeta(S, C), null); assert.equal(M.podeDisputar(S, C, "PRES", 2034), false);
    S.ciclo++; S.ano += 2; if (i % 2) S.cargo = { id: "profissao", ini: S.ano, fim: 0, man: 0 }; S.tela = M.telaMeta(S, C); S.roteiro = []; S = M.agir(S, { i: (i >> 1) % 3 }, C).S; assert.equal(S.econ, null); assert.equal(S.tela.t, "resultado");
    if (S.trampo) { bom++; assert.equal(S.clima, "bonanca"); S.ano = 2037; S.ciclo = 6; S.cargo = { id: "profissao", ini: 2037, fim: 0, man: 0 }; assert.ok(M.podeDisputar(S, C, "PRES", 2038)); assert.ok(M.destino(cl3(S), C).ops.some((o) => o.id === "PRES")); Object.assign(S.st, { pop: 65, base: 55, part: 55, cx: 45 }); S.nm = { m: 60, e: 60, n: 60 }; const z = cl3(S); z.trampo = null; assert.ok(M.chance(S, C, "PRES") > M.chance(z, C, "PRES")); S.ciclo = 9; assert.equal(M.podeDisputar(S, C, "PRES", 2038), false); }
    else { ruim++; assert.equal(S.clima, "recessao"); assert.ok(S.aperto); }
  }
  assert.ok(bom > 10 && ruim > 10, bom + " " + ruim);
});
test("racha: só com dois anos de comando, e quem perde fica com o mandato e escolhe para onde vai", () => {
  let g = 0, p = 0, saiu = 0; for (let i = 0; i < 60; i++) {
    const B = forte(base2(i, { faixa: "i35" }, "MDB"), i % 2 ? "FED" : "pres-partido", i % 2 ? 2034 : 0); B.st.part = 40; B.roteiro = []; if (i % 2) B.dono = { p: "MDB", ano: 2033 }; else B.cargo.ini = 2033; assert.ok(!M.podeRacha(B)); if (i % 2) B.dono.ano = 2031; else B.cargo.ini = 2031; assert.ok(M.podeRacha(B));
    B.tela = M.telaRacha(B, C); assert.ok(!M.podeRacha(B)); let S = M.agir(B, { i: i % 3 }, C).S; if (S.marcas.segurou || i % 3 === 2) { g++; assert.ok(S.dono || S.cargo.id === "pres-partido"); continue; }
    p++; assert.equal(S.dono || null, null); assert.equal(S.cargo.id, i % 2 ? "FED" : "profissao"); S = M.agir(S, { i: 0 }, C).S; assert.equal(S.tela.k, "depois"); assert.equal(S.tela.ops.length, 3);
    S.tela.ops.forEach((o, k) => { const z = M.agir(cl3(S), { i: k }, C).S; assert.ok(["resultado", "cena"].includes(z.tela.t) || z.tela.k, z.tela.t); if (i % 2) assert.equal(z.cargo.id, "FED"); if (o.k === "sai") { saiu++; assert.equal(z.partido, o.id); } });
  }
  assert.ok(g > 10 && p > 10 && saiu > 8, [g, p, saiu].join(" "));
});

const REAL = { PL: 0.166, PT: 0.121, UNIAO: 0.093, PP: 0.079, PSD: 0.076, MDB: 0.073, REPUBLICANOS: 0.07, PODE: 0.051, PSB: 0.038, PSOL: 0.035, PDT: 0.035, PSDB: 0.03, PRD: 0.027, SOLIDARIEDADE: 0.023, AVANTE: 0.02, CIDADANIA: 0.015, NOVO: 0.012, PCDOB: 0.011, PV: 0.009, REDE: 0.007, AGIR: 0.001, DC: 0.001, PSTU: 0.0003, UP: 0.0005, PCB: 0.0008 };
test("coligação: tamanho pesa na urna, na chance e no caixa, e a segunda resposta aparece", () => {
  let fim = 0, sim = 0; for (let i = 0; i < 40; i++) {
    let S = forte(base2(i, { faixa: "i35" }, "MDB"), "profissao"); S.forca = { m: { ...REAL }, e: { ...REAL }, n: { ...REAL } }; Object.assign(S.st, { pop: 55, base: 50, part: 50, cx: 40 }); S.nm = { m: 55, e: 55, n: 45 }; assert.ok(M.chanceColig(S, C, "GOV", "PSD") < M.chanceColig(S, C, "GOV", "MOBILIZA")); assert.ok(M.pesoCol(0.12) > 3 * M.pesoCol(0.01));
    S.camp = { id: "GOV", b: 0, u: 0.5, usou: [], q: [], pl: [], n: 0, adv: { n: "X", p: "PL" }, o: { k: "disputar", id: "GOV" } }; S.tela = M.telaColig(S, C); for (let v = 0; v < 2; v++) { const ps = S.tela.ops.filter((o) => o.k === "par"); assert.equal(ps.length, 2); assert.ok((ps[0].f >= 0.05) !== (ps[1].f >= 0.05)); ps.forEach((o) => assert.ok(!["PCO", "PSTU", "UP", "PCB", "PV", "REDE", "CIDADANIA"].includes(o.id), o.id)); const cx = S.st.cx, o = S.tela.ops[0], n = S.camp.colig.ok.length; S = M.agir(S, { i: 0 }, C).S; if (S.camp.colig.ok.length > n) { sim++; assert.ok(!o.cu || S.st.cx < cx); } }
    assert.equal(S.tela.t, "resultado"); assert.match(S.tela.res.selo, /na urna|sem aliados/); fim++; const t = M.agir(S, { i: 0 }, C).S; assert.ok(t.camp || ["apuracao", "resultado"].includes(t.tela.t), t.tela.t + " " + t.tela.k);
  }
  assert.ok(fim === 40 && sim > 15, String(sim));
});
test("cláusula: abaixo do piso a fusão passa na frente, e siglas alheias também se juntam", () => {
  let inc = 0, dan = 0; for (let i = 0; i < 60; i++) {
    const S = forte(base2(i, { faixa: "i35" }, "NOVO"), "FED", 2034); S.forca = { m: { ...REAL }, e: { ...REAL }, n: { ...REAL } }; const c = M.clausulaPede(S, C, () => true); assert.equal(c.id, "inc"); const g = cl3(S); g.partido = "PL"; assert.equal(M.clausulaPede(g, C, () => true), null); const a = cl3(S); a.ano = 2029; assert.equal(M.clausulaPede(a, C, () => true), null); inc++;
    S.tela = M.telaDanca(S, C); if (!S.tela) continue; dan++; const de = S.tela.de, nv = S.tela.nv[0]; S.rival.partido = de[0]; S.gov.e.p = de[1]; const so = (z) => Object.values(z.forca.n).reduce((x, y) => x + y, 0); const tot = so(S), f0 = S.forca.n.NOVO;
    for (const k of [0, 1, 2]) { const z = M.agir(cl3(S), { i: k }, C).S, W = M.mundo(z, C); assert.equal(z.partido, "NOVO"); assert.equal(z.rival.partido, nv); assert.equal(z.gov.e.p, nv); assert.ok(W.partidos.some((p) => p.id === nv)); de.filter((d) => d !== nv).forEach((d) => assert.ok(!W.partidos.some((p) => p.id === d))); assert.ok(Math.abs(so(z) - tot) < 0.03); if (k === 0) assert.ok(z.forca.n.NOVO > f0); }
  }
  assert.ok(inc === 60 && dan > 50, inc + " " + dan);
});
test("coligação: a tela sempre tem alguém para convidar, mesmo em sigla fechada", () => {
  let n = 0; const F = Object.fromEntries(C.partidos.map((p) => [p.id, 0.034])); for (const pt of ["PCB", "PSTU", "UP", "PL"]) for (let i = 0; i < 40; i++) { const r = lances(i + 9); let S = M.agir(nova(i, { faixa: "i24", forca: { m: F, e: F, n: F } }), { t: "partido", id: pt }, C).S, g = 0; while (S.tela.t !== "fim" && g++ < 900) { const t = S.tela; if (t.k === "colig") { n++; assert.ok(t.ops.filter((o) => o.k === "par").length >= 1, S.partido + " sem convidado"); }
    if (S.camp && S.camp.adv) assert.ok(M.mundo(S, C).partidos.some((p) => p.id === S.camp.adv.p), "sigla extinta: " + S.camp.adv.p); let b = r(t.t === "postura" ? 3 : t.ops ? t.ops.length : 1); if (t.ops && t.ops[b] && t.ops[b].off) b = t.ops.findIndex((o) => !o.off); S = M.agir(S, { i: b }, C).S; } } assert.ok(n > 60, n);
});
test("fusão: quem não pesa no partido recebe a notícia, e quem pesa decide", () => {
  const F = Object.fromEntries(C.partidos.map((p, i) => [p.id, i % 3 ? 0.012 : 0.08])); let raso = 0, cheio = 0, nota = 0, dan = 0;
  for (let i = 0; i < 120; i++) { const r = lances(i + 5); let S = M.agir(nova(i, { origem: i % 2 ? "estudante" : "advogado", faixa: "i18", forca: { m: F, e: F, n: F } }), { t: "partido", id: C.partidos[i % 29].id }, C).S, g = 0;
    while (S.tela.t !== "fim" && g++ < 900) { const t = S.tela, W = M.mundo(S, C), pesa = M.pesaNoPartido(S, W); if (t.k === "danca") { dan++; assert.ok(pesa, "danca para " + S.cargo.id); } if (t.k === "inc") { assert.equal(!!t.raso, !pesa); t.raso ? raso++ : cheio++; } if (t.k === "inter") assert.ok(S.inter); if (t.t === "resultado" && t.res.selo === "Cláusula de desempenho") nota++;
      let b = r(t.t === "postura" ? 3 : t.ops ? t.ops.length : 1); if (t.ops && t.ops[b] && t.ops[b].off) b = t.ops.findIndex((o) => !o.off); S = M.agir(S, { i: b }, C).S; const V = M.mundo(S, C); assert.ok(V.partidos.some((p) => p.id === S.partido)); } }
  assert.ok(raso > 3 && cheio > 3 && nota > 10 && dan > 10, [raso, cheio, nota, dan].join());
});
test("pós-cargo: quem já foi grande não recebe carta de iniciante e recebe as suas", () => {
  const ini = new Set(C.cartas.filter((c) => (c.se || []).some((q) => q[0] === "auge" && q[1] === "<")).map((c) => c.id)); assert.ok(ini.size > 50); let px = 0, tot = 0;
  for (let i = 0; i < 40; i++) for (const id of ["PRES", "GOV", "PREF"]) { const S = forte(base2(i, { faixa: "i35" }, "PSD"), "profissao", 2039); S.max = M.EL[id].v; S.linha.unshift({ ...S.linha[0], cargo: id, ano: 2031, fechada: 1 }); S.vistos = {}; const c = M.sortearCarta(S, C, "cargo"); assert.ok(c); assert.ok(!ini.has(c.id), c.id); tot++; if (/^(px|p10)-/.test(c.id)) px++; }
  assert.ok(px / tot > 0.6, px + " de " + tot); const n = forte(base2(3, { faixa: "i18" }, "PSD"), "profissao", 2029); n.max = 0; for (let k = 0; k < 40; k++) { const c = M.sortearCarta(n, C, "cargo"); assert.ok(!/^(px|p10)-/.test(c.id), c.id); }
});
test("fusão em números: filiados do TSE somam, dissidentes saem e ninguém some da conta", () => {
  const F = Object.fromEntries(C.partidos.map((p, i) => [p.id, i % 3 ? 0.012 : 0.08])), so = (o) => Object.values(o).reduce((a, b) => a + b, 0); assert.ok(C.partidos.every((p) => p.fil > 5000)); let inc = 0, dan = 0;
  for (let i = 0; i < 60; i++) {
    const S = forte(base2(i, { faixa: "i35" }, "NOVO"), "FED", 2034); S.forca = { m: { ...F }, e: { ...F }, n: { ...F, NOVO: 0.012 } }; S.impulso = null; const antes = {}; C.partidos.forEach((p) => { antes[p.id] = M.filiados(S, C, p.id); }); assert.equal(antes.NOVO, 93101);
    for (const tela of ["telaInc", "telaDanca"]) { const T = cl3(S); T.tela = M[tela](T, C); if (!T.tela) continue; for (let k = 0; k < 3; k++) {
      const z = M.agir(cl3(T), { i: k }, C).S, r = z.tela.res && z.tela.res.fus; assert.ok(r, tela + k); assert.ok(r.pct > 0 && r.pct < 45); assert.equal(r.f, r.fa + r.fb - r.saem); assert.ok(Math.abs(so(z.fil) + r.sem - so(antes)) < 40, "conta fecha"); assert.ok(!z.fusR); assert.ok(Math.abs(so(z.forca.n) - so(T.forca.n)) < 1e-6);
      assert.ok(z.fil[r.id] >= r.f); if (tela === "telaInc") { inc++; assert.ok(r.meu && r.f1 >= 0 && z.impulso); } else { dan++; if (k === 0) assert.ok(z.fil.NOVO > antes.NOVO); }
    } }
  }
  assert.ok(inc > 100 && dan > 100, inc + " " + dan);
});
test("Esplanada: presidente escolhe quantos ministérios, e a porta fechada não convida ninguém", () => {
  let menos = 0, mais = 0; for (let i = 0; i < 40; i++) {
    const S = forte(base2(i, { faixa: "i35" }, "PSD"), "PRES", 2039); S.cargo.fim = 2042; assert.ok(M.esplPede(S)); S.tela = M.telaEsp(S, C); assert.equal(S.tela.ops.length, 4); const k = i % 4;
    let z = M.agir(cl3(S), { i: k }, C).S; assert.equal(z.tela.k, "esp2"); assert.equal(z.tela.ops.length, 3); z.tela.ops.forEach((o) => assert.ok(o.d)); const id = z.tela.ops[i % 3].k; z = M.agir(z, { i: i % 3 }, C).S; assert.equal(z.tela.t, "resultado"); assert.equal(z.esp.n, [15, 23, 31, 39][k]); assert.ok(!M.esplPede(z) && M.esplDe(z));
    if (k < 2) { menos++; assert.deepEqual([...z.esp.fora], [id]); assert.ok(C.postos.some((p) => p.id === id)); const f = cl3(z); f.cargo = { id: "profissao", ini: 2040, fim: 0, man: 0 }; f.gov.f.al = 1; f.ano = 2040; for (let q = 0; q < 12; q++) assert.ok(!M.convites(f, C, 6, false).some((o) => o.id === id)); } else { mais++; assert.ok(z.esp.nova); }
    z.cargo = { ...z.cargo, fim: 2046 }; assert.ok(!M.esplDe(z)); z.cargo.id = "GOV"; assert.ok(!M.esplPede(z));
  }
  assert.ok(menos && mais);
});
test("comando da Casa: só quem preside decide a pauta, até três telas sem repetir", () => {
  for (const [id, f] of [["VER", "Presidente da Câmara"], ["EST", "Presidente da Assembleia"], ["FED", "Presidente da Câmara dos Deputados"], ["SEN", "Presidente do Senado"]]) for (let i = 0; i < 12; i++) {
    let S = forte(base2(i, { faixa: "i35" }, "PSD"), id, 2035); S.func = "Líder da bancada"; assert.equal(M.telaCasa(S, C), null); S.func = f; const v = []; for (let k = 0; k < 4; k++) { S.ciclo += 1; const t = M.telaCasa(S, C); if (!t) break; v.push(t.q); S.tela = t; assert.ok(!/undefined|\{/.test(t.tx + t.tit)); S = M.agir(S, { i: (i + k) % 3 }, C).S; assert.equal(S.tela.t, "resultado"); S.func = f; }
    assert.equal(v.length, id === "SEN" ? 2 : 3); assert.equal(new Set(v).size, v.length);
  }
});
test("ministério e secretaria chamam de novo só oito anos depois", () => {
  let v = 0; for (let i = 0; i < 25; i++) { const S = forte(base2(i, { faixa: "i35" }, "PSD"), "profissao", 2045); S.max = 6; S.gov.f.al = 1; S.postos = ["min-saude", "bndes"]; const l0 = S.linha[S.linha.length - 1]; S.linha.unshift({ ...l0, cargo: "min-saude", ano: 2022 }, { ...l0, cargo: "bndes", ano: 2022 });
    const tem = (z, id) => { for (let q = 0; q < 10; q++) { z.ofertas = {}; if (M.convites(z, C, 6, false).some((o) => o.id === id)) return true; } return false; }; if (tem(cl3(S), "min-saude")) v++; assert.ok(!tem(cl3(S), "bndes")); S.linha[0].ano = 2028; assert.ok(!tem(cl3(S), "min-saude")); }
  assert.ok(v > 5, String(v));
});
test("impeachment: três telas com placar, dois terços de verdade e pena de oito anos", () => {
  assert.deepEqual([513, 81, 10, 94, 24, 9].map(M.terco), [172, 28, 4, 32, 9, 4]); const v = {};
  for (const cg of ["PREF", "GOV", "PRES"]) for (let i = 0; i < 90; i++) {
    let S = forte(base2(i, { faixa: "i35" }, "PSD"), cg, 2036); S.st.pop = 20 + i % 20; S.st.base = 20 + i % 25; S.st.opo = 50; S.tela = M.telaImp(S, C); assert.equal(S.tela.k, "imp1"); let n = 0;
    while (S.tela.t === "cen") { assert.ok(n++ < 3); assert.ok(!/undefined|NaN|\{/.test(JSON.stringify([S.tela.tx, S.tela.fx, S.tela.ops.map((o) => o.r + o.d)]))); const vis = S.tela.vis; if (vis) assert.ok(vis.tem >= 1 && vis.tem <= vis.n && vis.meta < vis.n); S = M.agir(S, { i: (i + n) % 3 }, C).S; }
    if (S.cargo.id === cg) { v[cg + "fica" + n] = 1; assert.ok(S.marcas.escapou); } else { assert.equal(n, 3); v[(S.ineleg || 0) > S.ano ? "pena" : "livre"] = 1; assert.ok(S.marcas.impedido); if (S.ineleg) assert.equal(S.ineleg, 2042); }
  }
  assert.deepEqual(Object.keys(v).sort(), ["GOVfica1", "GOVfica2", "PRESfica1", "PRESfica2", "PREFfica1", "PREFfica2", "livre", "pena"].sort());
});
test("toga: na ativa ninguém disputa; largar abre a urna, e processo aberto pode derrubar o registro", () => {
  let cai = 0, fica = 0; for (const cg of ["juiz", "procurador", "promotor", "desembargador"]) for (let i = 0; i < 40; i++) {
    let S = forte(base2(i, { faixa: "i35", origem: "advogado" }, "PSD"), cg); S.max = 4; for (const id of Object.keys(M.EL)) assert.ok(!M.podeDisputar(S, C, id, 2034));
    for (let k = 0; k < 8 && (S.tela = M.telaVara(S, C)); k++) { S = M.agir(S, { i: 1 }, C).S; assert.equal(S.tela.t, "resultado"); } assert.equal(M.telaVara(S, C), null); S.vara.pad = i % 2 ? 2 : 0;
    S.tela = M.telaLarga(S, C); S = M.agir(S, { i: 0 }, C).S; assert.equal(S.cargo.id, "profissao"); assert.ok(S.linha.some((l) => l.cargo === cg)); assert.ok(M.podeDisputar(S, C, "FED", 2034));
    if (i % 2) { S.cargo = { id: "FED", ini: 2035, fim: 2038, man: 1 }; S.ano = 2035; S.tela = M.telaRegis(S, C); S = M.agir(S, { i: 0 }, C).S; if (S.cargo.id === "FED") fica++; else { cai++; assert.ok(S.ineleg > 2040); } assert.equal(M.telaRegis(S, C), null); } else assert.ok(!S.vara.reg);
  } assert.ok(cai && fica);
});

test("caminhos: cidade maior só depois de dois mandatos, e a conta recomeça lá", () => {
  let n = 0, dest = 0; for (let i = 0; i < 60; i++) { const S = base2(i, { faixa: "i35" }); S.ano = 2039; S.ciclo = 6; S.st.pop = 85; S.st.base = 75; S.st.cx = 70; S.nm.m = 80; S.max = 4; S.cid.eleitorado = 20000; S.longe = [[2, "Média", 45000], [3, "Grande", 90000], [4, "Menor", 9000], [5, "Capital", 9e6]]; S.linha[0].cargo = "PREF"; S.linha[0].ano = 2029; S.cargo = { id: "profissao", ini: 2037 };
    S.eleitoEm.PREF = 1; assert.equal(M.telaCresce(S, C), null); S.eleitoEm.PREF = 2; const t = M.telaCresce(S, C); if (!t) continue; n++; t.ops.slice(0, -1).forEach((o) => assert.ok(o.c[2] > 20000 && o.c[2] <= 300000)); S.tela = t; const r = M.agir(S, { i: 0 }, C).S; assert.equal(r.cid.id, t.ops[0].c[0]); assert.equal(M.prefAqui(r), 0); const d = M.agir(r, {}, C).S.tela; if (d.t === "destino") { dest++; assert.ok(d.ops.some((o) => o.id === "PREF"), JSON.stringify(d.ops)); } }
  assert.ok(n > 10 && dest > 5, n + " " + dest);
});
test("caminhos: suplente de deputado assume, e quem troca de partido perde a fila", () => {
  for (let i = 0; i < 20; i++) { const S = base2(i, { faixa: "i35" }); S.ciclo = 5; S.cargo = { id: "profissao", ini: S.ano }; S.supD = { id: i % 2 ? "FED" : "EST", fim: S.ano + 4, q: 3, p: S.partido, n: "Fulano Reis" }; assert.ok(M.podeSupD(S, C)); S.tela = M.telaFila(S, C); const r = M.agir(S, { i: 0 }, C).S; assert.equal(r.cargo.id, S.supD.id); assert.equal(r.cargo.fim, S.supD.fim); S.supD.p = "OUTRO"; assert.ok(!M.podeSupD(S, C)); }
});
test("caminhos: expulsão tira a sigla, nunca o mandato", () => {
  for (let i = 0; i < 40; i++) { let S = base2(i, { faixa: "i35" }); S.ciclo = 6; S.max = 5; S.st.part = 12; S.cargo = { id: "FED", ini: S.ano, fim: S.ano + 3, man: 1 }; S.tela = M.telaConselho(S, C); assert.equal(S.tela.k, "conselho"); const de = S.partido; S = M.agir(S, { i: 2 }, C).S; S = M.agir(S, {}, C).S; assert.equal(S.tela.k, "semsigla"); assert.ok(S.tela.ops.length >= 2); S = M.agir(S, { i: 0 }, C).S; assert.notEqual(S.partido, de); assert.equal(S.cargo.id, "FED"); }
});
test("caminhos: ex-governador puxa votos e Banco Mundial encerra a carreira", () => {
  const S = base2(3, { faixa: "i35" }); S.linha[0].cargo = "GOV"; let n = 0; for (let i = 0; i < 40; i++) { S.pxN = 0; if (M.puxaVotos(S, C, [{ k: "disputar", id: "FED", p: 60 }], 2034)) n++; } assert.ok(n > 8); assert.equal(M.puxaVotos(S, C, [{ id: "FED", p: 60 }], 2032), null);
  Object.assign(S.st, { pop: 90, base: 90, cx: 90, part: 90, risco: 0 }); S.nm = { m: 90, e: 90, n: 90 }; S.max = 6; S.ano = 2051; S.ax.hon = 3; S.cargo = { id: "profissao", ini: 2049 }; assert.equal(M.bancoMundial(S, C), null); S.marcas.planoeco = { ano: 2040, r: "", t: "" }; let o = null; for (let i = 0; i < 20 && !o; i++) { S.bmN = 0; o = M.bancoMundial(S, C); } assert.equal(o.id, "bird"); S.tela = { t: "destino", ops: [o] }; const f = M.agir(S, { i: 0 }, C).S; assert.equal(f.fim, "banco"); assert.equal(f.tela.t, "fim"); assert.ok(f.tela.titulos.includes("banco"));
});
test("auditoria de cargo: no DF não sai carta de prefeito do interior, e consequência não depende de caneta perdida", () => {
  const fora = C.cartas.filter((c) => (c.se || []).some((q) => q[0] === "nuf")); assert.ok(fora.length >= 13); const ids = new Set(fora.map((c) => c.id));
  for (let i = 0; i < 40; i++) jogar(i, (S) => { if (S.tela.t === "evento") assert.ok(!ids.has(S.tela.id), S.tela.id); }, { uf: "DF" });
  for (const id of ["i-pedido", "hospital-vazio", "lei-funciona", "creche-rachadura", "agua-publica", "am-bio-volta", "doador-cobra"]) assert.ok(C.cartas.find((c) => c.id === id).o.includes("fora"), id);
});
test("cena combina com o cargo: microfone, exoneração e ocupação", () => {
  let ex = 0; for (let i = 0; i < 240; i++) { let an = null; jogar(i, (S) => {
    const t = S.tela, x = M.ctx(S, C);
    if (t.k === "band") { assert.ok(M.temaCabe(S, C, t.q), S.cargo.id + " " + t.q); if (t.q === "salario") assert.equal(/câmera quer/.test(t.tx), ["lmu", "les", "lfe", "sen"].includes(x)); }
    if (t.k === "volta") assert.ok(M.temaCabe(S, C, t.q), S.cargo.id + " " + t.q);
    if (t.k === "conselho" && !["lmu", "les", "lfe", "sen"].includes(x)) assert.ok(!/votou contra/.test(t.tx));
    if (t.t === "recomeco" && t.motivo === "exonerado") { ex++; assert.ok(t.de && t.de !== M.nomeCargo(S, C, S.cargo.id), t.de); }
    if (t.t === "recomeco" || t.t === "destino") t.ops.forEach((o) => { if (o.k === "posto") assert.ok(!M.pequeno(S, { id: o.id }), S.max + " " + o.id); }); an = S;
  }); } assert.ok(ex > 5, ex);
  const S = base2(3, { origem: "empresario" }); S.max = 0; assert.ok(M.pequeno(S, { id: "feira" })); S.origem = "clt"; assert.ok(!M.pequeno(S, { id: "feira" })); S.max = 9; assert.ok(M.pequeno(S, { id: "sindico" }) && !M.pequeno(S, { id: "palestras" }));
});
test("troca de partido: abre na maior parte das telas, sempre funciona quando abre e explica quando não", () => {
  let n = 0, p = 0; for (let i = 0; i < 60; i++) jogar(i, (S) => {
    const t = S.tela; if (!S.partido || ["resultado", "fim", "apuracao", "partidos"].includes(t.t)) return; const q = M.podeTrocar(S, C); n++; assert.equal(q.pode, !q.porque); if (!q.pode) return; p++;
    if (n % 3) return; const W = M.mundo(S, C), id = W.partidos.find((x) => x.id !== S.partido).id, r = M.agir(S, { t: "partido", id }, C).S; assert.equal(r.partido, id); assert.equal(r.trocou, 1); assert.ok(r.tela); if (r.tela.ops && r.tela.ops.length && r.tela.t === t.t) M.agir(r, { i: 0 }, C);
  }); assert.ok(p / n > 0.55, p + " de " + n);
});
test("José ou Augusto em qualquer parte do nome: o José Augusto não aparece na carreira", () => {
  for (const nome of ["José", "Augusto", "João Augusto", "Antônio José", "Maria Jose", "Zé da Feira", "AUGUSTO LIMA"]) assert.ok(!M.amigos({ nome }, null).includes("José Augusto"), nome);
  for (const nome of ["Augusta", "Joseane", "Fulana"]) assert.ok(M.amigos({ nome }, null).includes("José Augusto"), nome);
  let v = 0; for (let i = 0; i < 60; i++) jogar(i, (S) => { v++; const t = JSON.stringify([S.rival, S.elenco, S.banco, S.turma, S.gr, S.afi, S.camp, S.tela]); assert.ok(!t.includes("José Augusto")); }, { nome: i % 2 ? "João Augusto" : "Antônio José" }); assert.ok(v > 1000);
});
test("votação: só carta que vai a voto tem placar, com as cadeiras da casa e o resultado certo", () => {
  const casas = { VER: "Câmara Municipal", PREF: "Câmara Municipal", EST: "Assembleia Legislativa", GOV: "Assembleia Legislativa", FED: "Câmara dos Deputados", PRES: "Câmara dos Deputados", SEN: "Senado" }, tam = { FED: 513, PRES: 513, SEN: 81 };
  for (const id of Object.keys(casas)) for (let i = 0; i < 40; i++) {
    const S = sem(i, id); S.ciclo = i;
    for (const rg of ["sim", "q35", "cai", "fica"]) for (const ok of [true, false]) {
      const v = M.votar(S, C, rg, ok, "Texto " + i), r = [id, rg, ok, JSON.stringify(v)].join(" "); assert.equal(v.q, casas[id]); if (tam[id]) assert.equal(v.n, tam[id]); assert.ok(v.n >= 9 && v.n <= 513);
      assert.equal(v.s + v.c + v.a, v.n, r); assert.ok(v.s >= 0 && v.c >= 0 && v.a >= 0, r); assert.equal(rg === "sim" ? v.s > v.c : v.s >= v.p, ok, r);
    }
    for (const [t, g] of [["cai por um voto", 1], ["cai por três votos", 3], ["passa por dois votos", 2]]) for (const ok of [true, false]) { const v = M.votar(S, C, "sim", ok, t); assert.equal(Math.abs(v.s - v.c), g, id + t + JSON.stringify(v)); assert.equal(v.s > v.c, ok); }
    assert.equal(M.votar(S, C, "sim", true, "passa por unanimidade").c, 0);
  }
  const com = C.cartas.filter((c) => c.vt).map((c) => c.id); assert.ok(com.includes("z-reforma-grande") && com.length >= 16); for (const x of ["z-afi-cafe", "b-intervencao", "w-refugiados", "o-cpi"]) assert.ok(!com.includes(x), x);
  let n = 0; for (let i = 0; i < 80; i++) jogar(i, (S) => { const v = S.tela.t === "resultado" && S.tela.res && S.tela.res.vt; if (v) { n++; assert.equal(v.s + v.c + v.a, v.n); } }); assert.ok(n > 5, n);
});
test("depois da fuga: a tela conta o final, governo só chama com anistia, e ex-presidente não vira secretário", () => {
  const vistos = {}; for (let i = 0; i < 160; i++) {
    const S = candidatoFujao(i, 70); if (S.tela.k !== "fuga") continue; S.max = 9; S.nasc -= 8; S.st.base = S.st.part = 90; S.nm = { m: 80, e: 80, n: 80 }; S.gov = { m: { p: "PSB", al: 1 }, e: { p: "PSB", al: 1 }, f: { p: "PSB", al: 1 } };
    S.tela.ops.forEach((o, j) => { const r = M.agir(S, { i: j }, C), c = o.f ? o.f[r.res.casa] : "fica"; if (c === "fora") return; const t = M.agir(r.S, {}, C).S.tela; vistos[c] = 1; assert.equal(t.t, "recomeco"); assert.equal(t.motivo, c); assert.equal(new Set(t.ops.map((x) => x.id)).size, 3); t.ops.forEach((x) => assert.equal(C.postos.find((p) => p.id === x.id).c, "fora", c + " " + x.id)); });
    const a = M.recomeco(S, C, "anistia"); a.ops.forEach((x) => { const p = C.postos.find((q) => q.id === x.id); if (["nmu", "nes", "nfe", "est"].includes(p.c)) { vistos.gov = 1; assert.equal(p.es, "f", x.id); } });
  }
  assert.deepEqual(Object.keys(vistos).sort(), ["fica", "gov", "limpo", "preso", "volta"]);
});
test("notícia dos amigos: até duas por carreira, todos aparecem, quem deixou a disputa não volta e xará do jogador fica de fora", () => {
  const q = {}; let com = 0; const N = 300; for (let i = 0; i < N; i++) { let n = 0, ant = null, saiu = null; jogar(i, (S) => {
    const r = S.tela.t === "resultado" ? S.tela.res : null; if (r && r.pia && r.t !== ant) { ant = r.t; n++; assert.ok(!/[{}]/.test(r.t) && r.t.length <= 110, r.t); const a = Object.keys(M.OVON).find((x) => r.t.includes(x)); assert.ok(a, r.t); q[a] = (q[a] || 0) + 1; }
    if (saiu) assert.ok(![S.elenco.rival, S.elenco.aliado, S.camp && S.camp.adv && S.camp.adv.n].includes(saiu), saiu + " voltou"); if (S.tela.t !== "resultado" && S.amgF && S.amgF.length) saiu = S.amgF[0];
  }, { faixa: ["i18", "i24", "i35"][i % 3] }); assert.ok(n <= 2, n); if (n) com++; }
  assert.ok(com / N > 0.7, com / N); Object.keys(M.OVON).forEach((x) => assert.ok(q[x] / N > 0.08, x + " " + q[x]));
  for (let i = 0; i < 80; i++) jogar(i, (S) => { if (S.tela.t === "resultado" && S.tela.res && S.tela.res.pia) assert.ok(!S.tela.res.t.includes(i % 2 ? "Larissa Eme" : "Gustavo")); }, { nome: i % 2 ? "Larissa Souza" : "Gustavo Lima" });
});
test("herança maldita só no primeiro mandato, e nunca de um governo do próprio jogador", () => {
  const S = base2(1); S.cargo = { id: "PRES", ini: S.ano, fim: S.ano + 3, man: 1 }; S.heranca = { p: "PL", c: "PRES" }; assert.ok(M.temHeranca(S)); S.cargo.man = 2; assert.ok(!M.temHeranca(S)); S.cargo.man = 1; S.ano += 4; assert.ok(!M.temHeranca(S));
  for (let i = 0; i < 250; i++) jogar(i, (S) => { if (S.tela.t === "evento" && /^h-(mun|est|fed)/.test(S.tela.id)) assert.ok(!(S.cargo.man > 1), S.tela.id); });
});
test("descoberta: furar é sorte, parar guarda, vazar perde tudo e o fundo sempre agrada ao povo", () => {
  const novo = (i) => { const S = base2(3); S.rng.cartas = M.semear("tes" + i); S.cargo = { id: "PRES", ini: S.ano, fim: S.ano + 3, man: 1 }; S.linha[0].cargo = "PRES"; S.st.pop = 40; S.tela = M.telaTesouro(S, C); return S; };
  let vaza = 0, seco = 0, dest = 0; for (let i = 0; i < 600; i++) { let S = M.agir(novo(i), { i: i % 3 }, C).S; const t = S.tela, r = lances(i); assert.equal(t.m.length, 9); assert.equal(t.m.filter((g) => g < 0).length, i % 3 === 1 ? 1 : 2); assert.ok(!t.ops.some((o) => o.k === "parar"));
    let g = 0; while (S.tela.f === "furo") { assert.ok(g++ < 5); const pt = S.tela.pote; if (pt >= 3) S = M.agir(S, { i: S.tela.ops.length - 1 }, C).S; else S = M.agir(S, { i: r(S.tela.ops.length - (pt ? 1 : 0)) }, C).S; }
    if (S.tela.t === "resultado") { if (S.marcas.crise) vaza++; else seco++; continue; } dest++; const pop = S.st.pop; S = M.agir(S, { i: dest % 3 }, C).S; assert.equal(S.tela.t, "resultado"); assert.ok(!/[{}]|undefined/.test(S.tela.res.t)); if (dest % 3 === 0) assert.ok(S.st.pop > pop); }
  assert.ok(vaza > 90 && vaza < 330, vaza); assert.ok(dest > 250, dest);
  const V = novo(1); V.tela = { t: "tes", k: "terras", ops: [{ k: "eua", p: 40 }, { k: "social", p: 40 }] }; assert.equal(M.agir(V, { i: 1 }, C).S.tela.f, "socio"); // partida salva na tela antiga
});
test("cargo com mandato fixo: governo novo não tira a opção de seguir, e a tela diz quando o tempo acabou", () => {
  const bc = C.postos.find((p) => p.pa === "moeda"); let S = base2(1, { faixa: "i50" }); S.max = 7; S.cargo = { id: bc.id, ini: S.ano - 2, fim: 0, man: 0 }; S.linha[0].cargo = bc.id; S.gov.f.al = -1;
  S.tela = M.destino(S, C); assert.equal(S.tela.ops[0].k, "ficar"); assert.equal(S.tela.fimN, 0); const de = S.cargo.id; let T = M.agir(S, { i: 0 }, C).S; assert.equal(T.cargo.id, de);
  S.cargo.ini = S.ano - 4; S.tela = M.destino(S, C); assert.ok(!S.tela.ops.some((o) => o.k === "ficar")); assert.equal(S.tela.fimN, 2);
});
test("filho leva o sobrenome de quem joga só na primeira menção", () => {
  const S = base2(3); S.elenco.filho = "Bia"; S.nome = "Ana Souza Neto"; assert.equal(M.texto(S, C, "{filho} e {filho}"), "Bia Souza e Bia"); S.nome = "Ana"; assert.equal(M.filhoNome(S), "Bia"); S.nome = "Ana Neto"; assert.equal(M.filhoNome(S), "Bia Neto");
});
test("piadas dos estados: cinco opções nos estados-chave, e a recente espera a vez", () => {
  assert.equal(Object.keys(M.PIADA_MAIS).length, 13); for (const uf of Object.keys(M.PIADA_MAIS)) { const v = new Set(); let rep = 0; for (let i = 0; i < 200; i++) { const S = base2(3); S.uf = uf; S.nasc = 1980; S.rng.cartas = M.semear(uf + i); S.recentes = { ["uf:" + uf + 0]: 1 }; const t = M.piadaUF(S); v.add(t); if (t === M.PIADA_UF[uf]) rep++; } assert.equal(v.size, 5, uf); assert.ok(rep < 24, uf + " " + rep); }
  const S = base2(3); S.uf = "TO"; S.nasc = 2000; for (let i = 0; i < 60; i++) assert.notEqual(M.piadaUF(S), M.PIADA_UF.TO);
});

test("sem partido: trabalha e é nomeado, não disputa, e nenhum texto fala de partido que ele não tem", () => {
  for (const uf of ["SP", "DF"]) for (let i = 0; i < 45; i++) {
    const r = lances(i); let S = M.agir(nova(i, { uf, faixa: ["i15", "i18", "i24", "i35", "i50", "i65"][i % 6] }), { t: "partido", id: M.SEM }, C).S, g = 0; assert.ok(M.sem(S)); assert.equal(S.partidos.length, 0);
    while (S.tela.t !== "fim") {
      assert.ok(g++ < 900, "não termina"); const t = S.tela, o = t.ops || []; let k = r(t.t === "postura" ? 3 : o.length || 1);
      assert.ok(!M.EL[S.cargo.id] && S.cargo.id !== "pres-partido", "mandato sem partido: " + S.cargo.id); assert.ok(!o.some((q) => q && (q.k === "disputar" || q.k === "suplente")), "disputa sem filiação");
      if (t.t === "evento") { const c = C.cartas.find((q) => q.id === t.id); assert.ok(c.k !== "mil" && !M.falaPartido(c), t.id); }
      if (t.t === "cen" && t.k !== "funda") assert.ok(!M.falaPartido([t.tit, t.tx, t.ops]), t.k + " " + t.tx);
      if (t.t === "convP" || t.k === "funda") k = o.length - 1; else if (o[k] && o[k].k === "filiar" && g % 2) k = (k + 1) % o.length;
      S = M.agir(S, { i: k }, C).S;
    }
    assert.ok(M.sem(S)); assert.equal(S.st.part, 0);
  }
});
test("filiação: abre a urna na mesma hora, sem castigo de troca, e a toga vem antes", () => {
  let n = 0; for (let i = 0; i < 60 && n < 12; i++) {
    let S = M.agir(nova(i, { faixa: "i24" }), { t: "partido", id: M.SEM }, C).S, g = 0; const r = lances(i);
    while (S.tela.t !== "fim" && M.sem(S) && g++ < 300) { const o = S.tela.ops || [], f = o.findIndex((q) => q && q.k === "filiar"); if (f >= 0) { const pop = S.st.pop, T = M.agir(S, { i: f }, C).S; assert.equal(T.tela.t, "convP"); assert.equal(T.tela.ops.length, 3); const U = M.agir(T, { i: 0 }, C).S; assert.ok(!M.sem(U)); assert.ok(U.st.pop >= pop); assert.ok(U.st.part >= 30); assert.equal(U.trocou, 0); assert.equal(U.partidos.length, 1); n++; break; } S = M.agir(S, { i: r(S.tela.t === "postura" ? 3 : o.length || 1) }, C).S; }
  } assert.ok(n >= 12);
  const J = base2(1); J.partido = M.SEM; J.cargo = { id: "juiz", ini: J.ano, fim: 0, man: 0 }; J.tela = { t: "evento", ops: [0, 1] }; assert.equal(M.podeTrocar(J, C).pode, false);
  const N = M.agir(nova(3), { t: "partido", id: C.partidos[0].id }, C).S; assert.throws(() => M.agir(N, { t: "partido", id: M.SEM }, C));
});
test("ex-ministro disputa a Presidência, e ex-juiz pode ser ministro da Justiça", () => {
  const S = base2(2); S.nasc = S.ano - 50; S.max = 6; S.linha.push(Object.assign({}, S.linha[0], { cargo: "PREF", res: 1 })); S.eleitoEm = { PREF: 1 }; S.cargo = { id: "profissao", ini: S.ano, fim: 0, man: 0 }; S.lic = null;
  let ano = 2030; assert.equal(M.topoEleito(S), "PREF"); assert.equal(M.podeDisputar(S, C, "PRES", ano), true); S.max = 4; assert.equal(M.podeDisputar(S, C, "PRES", ano), false);
  const T = base2(2); T.nasc = T.ano - 50; T.eleitoEm = {}; T.linha = T.linha.slice(0, 1); T.cargo = { id: "profissao", ini: T.ano, fim: 0, man: 0 }; T.max = 7; assert.equal(M.podeDisputar(T, C, "PRES", ano), true); T.max = 6; assert.equal(M.podeDisputar(T, C, "PRES", ano), false);
  let viu = 0; for (let i = 0; i < 80; i++) { const J = base2(2); J.nasc = J.ano - 45; J.max = 4; J.marcas = { extoga: { ano: J.ano } }; J.cargo = { id: "profissao", ini: J.ano, fim: 0, man: 0 }; J.postos = []; J.ofertas = {}; J.st.pop = J.st.base = 60; J.nm = { m: 60, e: 60, n: 60 }; J.gov.f.al = 1; J.rng.cartas = M.semear("j" + i); if (M.convites(J, C, 3).some((o) => o.id === "min-justica")) viu++; } assert.ok(viu > 5, "convites " + viu);
});
test("Democrata: nome novo na tela, id antigo no save", () => { const p = C.partidos.find((q) => q.id === "PMB"); assert.equal(p.n, 35); assert.match(p.nome, /^Democrata/); assert.equal(M.sgl("PMB"), "DEMOCRATA"); assert.equal(M.siglaOk(C, "DEMOCRATA"), false); });

test("tribunal: promotor, procurador e juiz só chegam com tempo de carreira, e a vaga dá a cadeira", () => {
  let ok = 0; for (const cg of ["promotor", "procurador", "juiz"]) { const S = base2(2); S.nasc = S.ano - 45; S.marcas = {}; S.cargo = { id: cg, ini: S.ano - 6, fim: 0, man: 0 }; assert.equal(M.podeQuinto(S, C), false); S.cargo.ini = S.ano - 10; assert.equal(M.podeQuinto(S, C), true);
    for (let i = 0; i < 30; i++) for (const k of [0, 1, 2]) { const T = JSON.parse(JSON.stringify(S)); T.rng.cartas = M.semear(cg + i); T.tela = M.telaQuinto(T, C); assert.equal(T.tela.ops.length, 3); const U = M.agir(T, { i: k }, C).S; if (U.cargo.id === "desembargador") { ok++; assert.ok(U.marcas.quinto); assert.equal(M.podeQuinto(U, C), false); assert.equal(M.podeDisputar(U, C, "FED", 2030), false); } else assert.equal(U.cargo.id, cg); } }
  assert.ok(ok > 30, "vagas " + ok); for (const k in M.VARA) for (const o of M.VARA[k][2]) assert.ok(o[3].length <= 92 && M.VARA[k][1].length <= 135, k);
});
test("Banco dos BRICS: depois de 2030, para ex-presidente limpo, e encerra a carreira", () => {
  const S = base2(3, { faixa: "i35" }); Object.assign(S.st, { pop: 80, base: 80, cx: 80, part: 80, risco: 0 }); S.nm = { m: 90, e: 90, n: 90 }; S.max = 9; S.marcas = {}; S.nasc = 1980; S.gov.f.al = 1; S.cargo = { id: "profissao", ini: 2041, fim: 0, man: 0 }; S.linha[0].cargo = "PRES";
  const acha = () => { let o = null; for (let i = 0; i < 20 && !o; i++) { S.ndN = 0; o = M.bancoBrics(S, C); } return o; }; S.ano = 2029; assert.equal(acha(), null); S.ano = 2043; const o = acha(); assert.equal(o.id, "ndb"); S.marcas.reu = { ano: 2042 }; assert.equal(acha(), null); delete S.marcas.reu; S.linha[0].cargo = "VER"; assert.equal(acha(), null); S.linha[0].cargo = "PRES";
  S.tela = { t: "destino", ops: [o] }; const f = M.agir(S, { i: 0 }, C).S; assert.equal(f.fim, "brics"); assert.ok(f.tela.titulos.includes("brics"));
});
test("blocos: cada carta fica com quem decide, e as consequências existem", () => {
  const l = C.cartas.filter((c) => /^bl-/.test(c.id)); assert.ok(l.length >= 30); const de = (id) => l.find((c) => c.id === id);
  for (const c of l) if (!c.so) assert.ok(c.o.every((x) => ["efe", "nfe", "ees", "emu", "lfe", "sen", "est", "fora"].includes(x)), c.id); for (const c of l.filter((q) => !q.so && q.o.includes("nfe"))) assert.ok(c.se.some((q) => q[0] === "pasta"), c.id);
  let pres = 0, ext = 0; for (let i = 0; i < 60; i++) { let S = base2(i, { faixa: "i50" }), e = 0, g = 0; S.max = 9; S.cargo = { id: "PRES", ini: S.ano, fim: S.ano + 4, man: 1 }; S.linha[S.linha.length - 1].cargo = "PRES"; S.roteiro = []; S.tela = M.destino(S, C); const r = lances(i);
    while (S.tela.t !== "fim" && M.ctx(S, C) === "efe" && g++ < 200) { if (S.tela.t === "evento" && C.cartas.find((c) => c.id === S.tela.id).k === "ext") e = 1; const o = S.tela.ops || [], f = S.tela.t === "destino" ? o.findIndex((q) => q.k === "ficar" || q.id === "PRES") : -1; S = M.agir(S, { i: f >= 0 ? f : r(S.tela.t === "postura" ? 3 : o.length || 1) }, C).S; } pres++; ext += e; } assert.ok(ext >= pres * 0.3, "presidente vê o mundo: " + ext + " de " + pres);
  assert.deepEqual([...de("bl-bri-senado").o], ["sen"]); assert.deepEqual([...de("bl-mer-parlasul").o].sort(), ["lfe", "sen"]);
});

test("toga na ativa: baralho e próximo passo próprios, sem convite, protesto ou carta de quem está sem cargo", () => {
  const deck = new Set(), fora = C.cartas.filter((c) => (c.se || []).some((q) => q[0] === "toga" || (q[0] === "cargo" && M.NATOGA.includes(q[2])))).map((c) => c.id); assert.ok(fora.length >= 20); let telas = 0, fim75 = 0, extoga = 0;
  for (const cg of M.NATOGA) for (let i = 0; i < 30; i++) { let S = base2(i, { faixa: "i35", origem: "advogado", uf: ["SP", "DF"][i % 2] }); S.marcas = {}; S.fila = []; S.cargo = { id: cg, ini: S.ano, fim: 0, man: 0 }; S.linha[S.linha.length - 1].cargo = cg; S.roteiro = []; S.tela = M.destino(S, C); const r = lances(i + 7); let g = 0;
    while (S.tela.t !== "fim" && M.naToga(S) && g++ < 400) { const T = S.tela; telas++; assert.doesNotMatch(JSON.stringify(Object.assign({}, T, { id: 0 })), /NaN|undefined/);
      if (T.t === "evento") { const c = C.cartas.find((x) => x.id === T.id); assert.ok(c.so || c.k === "jus" || fora.includes(c.id) || M.VIDA_TOGA.includes(c.id), cg + " recebeu " + c.id); if (fora.includes(c.id)) deck.add(c.id); }
      if (T.t === "destino") { assert.equal(T.ops.length, 3); assert.equal(new Set(T.ops.map((o) => o.k + (o.id || ""))).size, 3); if (M.idade(S) >= 74) fim75++; else for (const o of T.ops) assert.ok(["ficar", "sair", "aposentar"].includes(o.k) || ["stf", "pgr"].includes(o.id), JSON.stringify(o)); assert.deepEqual([...M.convites(S, C, 3)], []); assert.equal(M.protesto(S, C, 2034, "fora"), null); }
      let k = r(T.t === "postura" ? 3 : T.ops ? T.ops.length : 1); if (T.k === "larga") k = 2; if (T.t === "destino" && T.toga === 1 && i % 5) k = T.ops.findIndex((o) => o.k === "ficar"); S = M.agir(S, { i: k }, C).S; } if (S.marcas.extoga) extoga++; }
  assert.ok(telas > 2000 && deck.size >= 18 && fim75 && extoga, [telas, deck.size, fim75, extoga].join());
  const f = base2(1, { origem: "advogado" }); f.cargo = { id: "profissao", ini: f.ano, fim: 0, man: 0 }; for (const id of fora) assert.equal(M.cabe(f, C, C.cartas.find((c) => c.id === id)), false, id);
  const p = base2(1); p.marcas = {}; p.nasc = p.ano - 45; p.cargo = { id: "promotor", ini: p.ano - 12, fim: 0, man: 0 }; p.vara = { v: [], pad: 0, d: 0 }; assert.equal(M.podeQuinto(p, C), true); p.vara.pad = 2; assert.equal(M.podeQuinto(p, C), false);
});

test("auxílio inventado: lista por cargo e tamanho de cidade, rende no cargo e some ao sair", () => {
  const casos = [["VER", 9000, "lmuP"], ["VER", 90000, "lmuM"], ["VER", 900000, "lmuG"], ["PREF", 9000, "emuP"], ["PREF", 90000, "emuM"], ["PREF", 900000, "emuG"], ["EST", 9000, "les"], ["GOV", 9000, "ees"], ["FED", 9000, "lfe"], ["SEN", 9000, "sen"], ["PRES", 9000, "efe"], ["VGOV", 9000, "vic"], ["min-saude", 9000, "nom"], ["bndes", 9000, "est"], ["juiz", 9000, "toga"]]; let on = 0, nao = 0;
  assert.equal(new Set(Object.values(M.AUX).flat().map((a) => a[0])).size, Object.keys(M.AUX).length * 3);
  for (const [cg, el, g] of casos) for (let i = 0; i < 12; i++) { let S = base2(i); S.marcas = {}; S.aux = null; S.cid.eleitorado = el; S.cargo = { id: cg, ini: S.ano - 2, fim: S.ano + 3, man: 1 }; S.linha[S.linha.length - 1].cargo = cg; assert.equal(M.auxGrupo(S, C), g); S.rng.cartas = M.semear(cg + i);
    S.tela = M.telaAux1(S, C); assert.equal(S.tela.ops.length, 4); { const R = M.agir(S, { i: 3 }, C), N = R.S; assert.equal(N.tela.t, "resultado"); assert.ok(!N.aux && N.marcas.semaux && !N.marcas.penduricalho && N.ax.hon > S.ax.hon); assert.equal(M.auxPede(N, C, () => true), null); N.cargo = { id: cg === "SEN" ? "FED" : "SEN", ini: N.ano - 4, fim: N.ano + 4, man: 1 }; assert.equal(M.auxPede(N, C, () => true), null); } assert.equal(M.telaAux1(S, C), null); S = M.agir(S, { i: i % 3 }, C).S; assert.equal(S.tela.k, "aux2"); S = M.agir(S, { i: (i >> 1) % 3 }, C).S; assert.equal(S.tela.t, "resultado"); assert.ok(S.marcas.penduricalho); if (!S.aux) { nao++; continue; } on++;
    const T = JSON.parse(JSON.stringify(S)); T.ciclo = T.aux.q; assert.equal(M.auxPede(T, C, () => false).id, "aux3"); T.tela = M.telaAux3(T, C); const U = M.agir(T, { i: i % 3 }, C).S; assert.equal(U.tela.t, "resultado"); if (i % 3 === 0) assert.equal(U.aux.on, 0); T.cargo.id = "profissao"; assert.equal(M.telaAux3(T, C), null); }
  assert.ok(on > 60 && nao > 20, on + " " + nao); const S = base2(1); S.cargo = { id: "profissao", ini: S.ano - 4 }; assert.equal(M.auxPede(S, C, () => true), null);
});

test("Supremo jogável: quatro avisos, fases em ordem, julgamentos com placar e saída até os 75", () => {
  const deck = new Set(), jul = new Set(), fase = new Set(); let queda = 0, caiu = 0, fim = 0, telas = 0, vista = 0, volta = 0, velho = 0;
  for (const k of Object.keys(M.JUL)) for (const o of M.JUL[k][3]) assert.equal(o.length, 7, k); for (const T of [M.FASE, M.DOIS]) for (const k of Object.keys(T)) { assert.equal(T[k][3].length, 3, k); for (const o of T[k][3]) assert.equal(o.length, 5, k); }
  for (let i = 0; i < 100; i++) { let S = posto(filia(uf("advogado", { semente: "sj" + i, genero: "mf"[i % 2] }), "PSD"), "FED", 2037); S.ciclo = 5; S.nasc = S.ano - [40, 50, 62][i % 3]; S.gr = null; S.tela = M.telaChato(S, C, 0); const r = lances(i + 3);
    for (let n = 0; n < 4; n++) { assert.equal(S.tela.k, "chato"); assert.equal(S.tela.n, n); if (n < 3) { const P = M.agir(S, { i: 0 }, C).S; assert.equal(P.tela.k, "tempo"); } S = M.agir(S, { i: 1 + (n + i) % 2 }, C).S; }
    assert.equal(S.cargo.id, "stf"); let g = 0, seq = [];
    while (M.noSup(S) && S.tela.t !== "fim" && g++ < 500) { const T = S.tela; telas++; assert.doesNotMatch(JSON.stringify(Object.assign({}, T, { id: 0 })), /NaN|undefined|\{\w+\}/); assert.ok(M.idade(S) <= 73, "idade " + M.idade(S)); assert.deepEqual([...M.convites(S, C, 3)], []);
      if (T.t === "evento") { const c = C.cartas.find((x) => x.id === T.id); assert.ok(c.so || M.VIDA_TOGA.includes(c.id) || c.se.some((q) => q[0] === "cargo" && q[2] === "stf"), c.id); deck.add(c.id); }
      if (T.k === "stfase" && !T.dois) { seq.push(T.f); fase.add(T.f); } if (T.dois) fase.add(T.f); if (T.k === "jul") { jul.add(T.q); if (/^De volta/.test(T.fx)) volta++; }
      let k = r(T.ops ? T.ops.length : 1); if (T.t === "destino") { if (T.toga === 4) { velho++; k = 0; } else k = r(25) ? r(2) : 2; if (i % 4 === 0) S.st.risco = 80; if (i % 4 === 1) S.st.opo = 80; } const R = M.agir(S, { i: k }, C); S = R.S; if (T.k === "jul" && T.ops[k].k === "vista") vista++;
      if (R.res && R.res.vt) { const v = R.res.vt; assert.equal(v.s + v.c + v.a, v.n); assert.equal(v.s >= v.p, R.res.ok, JSON.stringify(v)); } if (T.k === "stqueda") { queda++; if (S.marcas.caiustf) { caiu++; assert.ok(S.ineleg > S.ano + 6); assert.equal(S.linha.filter((l) => l.cargo === "stf").pop().ev.includes("caiu"), true); } } }
    assert.ok(g < 500); assert.deepEqual(seq, M.ORDEM.filter(Boolean).slice(0, seq.length)); if (S.tela.t === "toga") { fim++; assert.equal(S.tela.k, "salto"); assert.ok(S.tela.idd <= 75 && S.tela.man.length >= 1); assert.ok(S.marcas.togado); S = M.agir(S, { i: 0 }, C).S; assert.equal(S.tela.motivo, "toga"); }
    g = 0; while (S.tela.t !== "fim") { assert.ok(g++ < 400); S = M.agir(S, { i: r(S.tela.t === "postura" ? 3 : S.tela.ops ? S.tela.ops.length : 1) }, C).S; } }
  assert.ok(jul.size >= 20 && fase.size === 12 && deck.size >= 50 && queda > 8 && caiu && fim > 50 && vista && volta && velho, [jul.size, fase.size, deck.size, queda, caiu, fim, vista, volta, velho, telas].join());
});

test("perfil do ministro: tabela completa, apelido coerente com as decisões e efeito no voto", () => {
  const T = { jul: M.JUL, fase: M.FASE, dois: M.DOIS }, K = Object.keys(M.PERF);
  for (const c of C.cartas.filter((x) => (x.se || []).some((q) => q[0] === "cargo" && q[2] === "stf") || /^(s2|sp)-/.test(x.id))) assert.equal((M.PF[c.id] || []).length, c.op.length, c.id);
  for (const g of Object.keys(T)) for (const k of Object.keys(T[g])) assert.equal((M.PF[g + ":" + k] || []).length, T[g][k][3].length, k);
  for (const k of Object.keys(M.PF)) for (const v of M.PF[k]) assert.match(v, /^([LGDECI][12]|--)$/, k);
  const conta = {}; let ao = 0, com = 0, bat = 0, max = 0;
  for (let i = 0; i < 84; i++) { const alvo = i < 60 ? K[i % 6] : null; let S = posto(filia(uf("advogado", { semente: "pf" + i, genero: "mf"[i % 2] }), "PSD"), "FED", 2037); S.ciclo = 5; S.nasc = S.ano - 42; S.gr = null; S.tela = M.telaChato(S, C, 0); const r = lances(i + 9); let g = 0;
    for (let n = 0; n < 4; n++) S = M.agir(S, { i: 1 }, C).S; if (!alvo) ao++;
    while (M.noSup(S) && S.tela.t !== "fim" && g++ < 220) { const t = S.tela, id = t.t === "evento" ? t.id : t.k === "jul" ? "jul:" + t.q : t.k === "stfase" ? (t.dois ? "dois:" : "fase:") + t.f : ""; let k = r(t.ops ? t.ops.length : 1);
      if (alvo && M.PF[id] && t.ops) { const l = t.ops.map((o, j) => M.PF[id][t.t === "evento" ? o : j]), q = l.findIndex((v) => v && v[0] === alvo); if (q >= 0) k = q; }
      if (t.t === "destino") k = 0; const antes = S.stf && S.stf.per, R = M.agir(S, { i: k }, C); S = R.S; assert.ok(!S.stf || (S.stf.bat || 0) <= 3);
      if (S.stf && S.stf.per && S.stf.per !== antes) { const p = S.stf.pf, v = p[S.stf.per]; bat++; assert.ok(v >= (antes ? 11 : 5) && Object.keys(p).every((x) => x === S.stf.per || v >= p[x] + (antes ? 3 : 2))); assert.ok(M.PERF[S.stf.per].ap.some((a) => a[i % 2] === S.stf.ap)); assert.doesNotMatch(JSON.stringify(S.notas), /\{\w+\}|undefined/); } }
    const per = S.stf && S.stf.per; if (alvo && per === alvo) conta[alvo] = (conta[alvo] || 0) + 1; if (!alvo && per) com++; max = Math.max(max, (S.stf && S.stf.bat) || 0); }
  for (const k of K) assert.ok(conta[k] >= 7, k + " " + JSON.stringify(conta)); assert.ok(com >= 6, [com, ao].join()); console.log("perfil", JSON.stringify(conta), com + "/" + ao, bat, max);
  let S = posto(filia(uf("advogado", { semente: "pv" }), "PSD"), "FED", 2037); S.tela = M.telaChato(S, C, 0); for (let n = 0; n < 4; n++) S = M.agir(S, { i: 1 }, C).S; S.stf.n = 5; S.stf.v = Object.keys(M.JUL).filter((k) => k !== "hc"); S.stf.vi = null;
  const p = (per) => { const Q = JSON.parse(JSON.stringify(S)); Q.stf.per = per; return M.telaJul(Q, C).ops.map((o) => o.p); }, a = p(null), b = p("G"); assert.equal(b[0], a[0] + 8); assert.equal(b[1], a[1]);
  S.stf.imp = 0; S.st.risco = 0; S.st.opo = 50; S.stf.per = "D"; assert.equal(M.podeQueda(S), false); S.stf.per = "L"; assert.equal(M.podeQueda(S), true);
  S = filia(uf("advogado", { semente: "ch" }), "PSD"); assert.equal(M.telaChato(S, C, 0).ops[2].k, "vai"); S.recentes = { chato: 1 }; assert.equal(M.telaChato(S, C, 0).ops[2].k, "fim");
});

test("Miragem no Supremo: quatro capítulos, uma vez, com e sem festa, e fim dentro da toga", () => {
  const abre = (i, caso) => { let S = posto(filia(uf("advogado", { semente: "mi" + i, genero: "mf"[i % 2] }), "PSD"), "FED", 2037); S.ciclo = 5; S.nasc = S.ano - 45; S.gr = null; S.caso = caso && Object.assign({ n: "Fulano Teste", x: 2, q: 6 }, caso); S.tela = M.telaChato(S, C, 0); for (let n = 0; n < 4; n++) S = M.agir(S, { i: 1 }, C).S; return S; };
  const v = {}, fins = {}; let tri = 0, queda = 0;
  for (let i = 0; i < 90; i++) { const tipo = i % 3, r = lances(i + 21); let S = abre(i, [{ f: 3 }, { f: 5, nao: 7 }, null][tipo]), g = 0, caps = [], cic = [], saiu = 0;
    while (S.tela.t !== "fim" && g++ < 260) { const t = S.tela; let k = r(t.ops ? t.ops.length : 1); assert.doesNotMatch(JSON.stringify(Object.assign({}, t, { id: 0 })), /NaN|undefined|\{\w+\}/);
      if (M.noSup(S) && t.t === "destino") k = i % 5 === 4 && caps.length === 1 ? t.ops.findIndex((o) => o.k === "pendura") : 0; if (t.k === "casofim") { tri++; assert.ok(tipo === 0 && saiu && S.caso.f === 4, "Tridente só para quem saiu no meio"); break; }
      if (t.k === "stmi") { caps.push(S.stf.mi.f); cic.push(S.ciclo); v[S.stf.mi.f + S.stf.mi.lig + k] = 1; assert.equal(S.stf.mi.foi, tipo === 0 ? 1 : 0); } if (t.k === "stqueda" && S.stf.mv) queda++;
      const antes = M.noSup(S), R = M.agir(S, { i: k }, C); S = R.S; if (R.res) assert.doesNotMatch(R.res.t || "", /undefined|\{\w+\}/); if (antes && !M.noSup(S)) saiu = 1; if (saiu && !(tipo === 0 && S.caso && S.caso.f === 4)) break; }
    assert.ok(g < 260, JSON.stringify([i, S.ano, M.idade(S), S.cargo.id, S.tela.t, S.tela.k, saiu, caps, S.caso, S.stf && S.stf.mi]).slice(0, 500)); assert.deepEqual(caps, [...caps].sort()); assert.equal(new Set(caps).size, caps.length); if (tipo < 2 && i % 5 !== 4) assert.ok(caps.length >= 1, "festa ou feira sempre voltam"); if (S.stf && S.stf.mi && S.stf.mi.f === 5 && !(tipo === 0 && saiu && S.caso.f === 4)) { fins[caps.length] = (fins[caps.length] || 0) + 1; assert.equal(S.caso.f, 5); assert.equal(S.caso.r, "toga"); } }
  console.log("miragem", Object.keys(v).length, JSON.stringify(fins), tri, queda); assert.ok(Object.keys(v).length >= 20 && fins[4] > 5 && tri && queda);
});

/* == Pacote 1 do Planalto: noite da derrota e lei que volta == */
const emPres = (i, x) => { const S = filia(nova(i, { faixa: "i50" }), "MDB"); S.cargo = { id: "PRES", ini: S.ano - 2, fim: S.ano + 1, man: 1 }; S.linha[S.linha.length - 1].cargo = "PRES"; S.max = 9; S.roteiro = []; S.camp = null; S.notas = []; S.st.risco = 10; S.st.sau = 90; return Object.assign(S, x || {}); };
const perdeuPres = (i, x) => { const S = emPres(i, x), r = { t: "apuracao", cargo: "PRES", ok: false, ano: S.ano + 1, cands: [{ n: S.nome, p: S.partido, eu: 1, v: 1 }, { n: "Rita Prado", p: "PSD", v: 2 }] }; S.linha[S.linha.length - 1].fechada = 1; S.ult = r; S.prox = null; S.perdiPara = { es: "f", p: "PSD", n: "Rita Prado" }; S.tela = r; return S; };
const passo = (S, i) => M.agir(S, { i: i || 0 }, C).S;
test("noite da derrota: aparece uma vez para o presidente que perde, e cada porta leva a um lugar", () => {
  let S = passo(perdeuPres(1)); assert.equal(S.tela.k, "noite"); assert.match(S.tela.tx, /^Rita Prado venceu/); assert.deepEqual([...S.tela.ops.map((o) => o.k)], ["faixa", "sumiu", "quartel"]); const ano = S.ano;
  const a = passo(S, 0); assert.ok(a.marcas.faixa); assert.equal(a.tela.t, "resultado"); assert.equal(a.ano, ano, "virou antes do toque"); const a2 = passo(a); assert.equal(a2.ano, ano + 2); assert.equal(a2.tela.t, "recomeco"); assert.ok(a2.fila.some((f) => /^noite-faixa-/.test(f.id)));
  Object.assign(a2.st, { pop: 75, base: 70, cx: 60, opo: 10 }); a2.nm.n = 80; const com = M.chance(a2, C, "PRES"), sem = JSON.parse(JSON.stringify(a2)); delete sem.marcas.faixa; assert.ok(com > M.chance(sem, C, "PRES")); assert.equal(M.chance(a2, C, "PREF"), M.chance(sem, C, "PREF"));
  const b = passo(S, 1); assert.ok(b.marcas.sumiu); let f = M.agir(passo(b), { t: "encerrar" }, C).S; assert.ok(C.lembra.some((x) => x.t === f.tela.lem && x.se.some((q) => q[2] === "sumiu")), f.tela.lem); assert.ok(f.titulos.includes("sumiu"));
  const r = perdeuPres(2, { noite: 3 }); assert.notEqual(passo(r).tela.k, "noite"); // só uma vez
  for (const id of ["GOV", "PREF"]) { const g = perdeuPres(3); g.cargo.id = id; g.ult.cargo = id; assert.ok(!M.noitePede(g)); }
});
test("noite da derrota: o quartel dá regime, ou processo e fuga, ou cadeia; quem já tentou golpe só pede recontagem", () => {
  const fins = new Set();
  for (let i = 0; i < 40; i++) {
    const S = passo(perdeuPres(i)); S.tela.ops[2].p = i % 2 ? 100 : 0; if (i % 4 === 2) S.fuga = 1; let T = passo(S, 2); assert.ok(T.marcas.golpista); T = passo(T);
    if (i % 2) { assert.equal(T.cargo.id, "regime"); assert.equal(T.linha[T.linha.length - 1].cargo, "regime"); let g = 0; while (T.tela.k !== "reg" && g++ < 6) T = passo(T); assert.equal(T.tela.k, "reg"); fins.add("regime"); }
    else { assert.notEqual(T.cargo.id, "PRES"); assert.ok(T.ineleg > T.ano && T.marcas.reu); if (i % 4 === 2) { assert.ok(T.marcas.preso); assert.notEqual(T.tela.k, "fuga"); fins.add("preso"); } else { assert.equal(T.tela.k, "fuga"); fins.add("fuga"); } }
  }
  assert.equal(fins.size, 3);
  const S = perdeuPres(4); S.marcas.golpista = { ano: 2030, r: "x", t: "y" }; const T = passo(S); assert.equal(T.tela.ops[2].k, "conta"); assert.equal(passo(passo(T, 2)).cargo.id === "regime", false);
  const s = emPres(5); s.sucessor = { es: "f", ok: false }; s.tela = M.telaNoite(s, C); assert.match(s.tela.tx, /^Quem você indicou perdeu/); s.prox = { id: "instituto", fim: 0 }; const u = passo(passo(s, 0)); assert.equal(u.cargo.id, "instituto"); assert.equal(u.sucessor, null);
});
test("lei que volta: nasce no Legislativo ou por decreto, e volta uma vez, de 2 a 5 ciclos depois, na vaga de uma carta comum", () => {
  let voltou = 0, decreto = 0;
  for (let i = 0; i < 70; i++) { let n = 0, tela = null; jogar(i, (S) => { const t = S.tela; if (t === tela) return; tela = t; if (t.t !== "evento" || (t.k !== "lei" && t.k !== "retorno")) return; const c = C.cartas.find((x) => x.id === t.id); assert.ok(c.o.includes(M.ctx(S, C))); if (t.k === "lei" && /^(emu|ees|efe)$/.test(M.ctx(S, C))) decreto++; if (t.k === "retorno") { n++; const d = S.ciclo - S.lei.q; assert.ok(d >= 2 && d <= 5, "voltou em " + d); assert.ok(t.id.startsWith(S.lei.id + "-")); } assert.ok(!/\{/.test(M.texto(S, C, c.t + c.d + c.op.map((o) => o.r).join()))); }); assert.ok(n <= 1); voltou += n; }
  assert.ok(voltou >= 8 && decreto >= 1, voltou + " " + decreto);
  const sim = () => true, S = emPres(9, { lei: { id: "lei-placa", q: 0, ano: 2027, x: "lmu", uf: "ZZ", cid: "Outra", pop: 6 }, ciclo: 3 }); S.cargo.id = "PRES"; const r = [{ k: "mem" }, { k: "cargo" }, { k: "jus" }];
  assert.deepEqual(JSON.parse(JSON.stringify(M.leiNoCiclo(S, C, r, sim))), [{ k: "mem" }, { k: "lei", id: "lei-placa-bumerangue" }, { k: "jus" }]); // lei de outra cidade não vira conta
  S.lei.x = "lfe"; assert.equal(M.voltaDe(S, C), "lei-placa-conta"); assert.equal(M.leiNoCiclo(S, C, [{ k: "mem" }], sim).length, 1); S.ciclo = 6; M.leiNoCiclo(S, C, r, sim); assert.equal(S.lei.f, 1);
  S.lei = { id: "lei-silencio", q: 0, ano: 2027, x: "lmu", uf: "ZZ", cid: "Outra", pop: 4 }; for (let k = 0; k < 12; k++) assert.equal(M.voltaDe(S, C), "lei-silencio-bumerangue"); // sem dor na época, não há acerto tardio
});
test("conquistas no feminino de quem jogou", () => {
  const ids = M.TIT.map((t) => t[0]); Object.keys(M.TITF).forEach((k) => assert.ok(ids.includes(k), k)); assert.equal(M.titulo({ genero: "f" }, "andarilho"), "A Andarilha"); assert.equal(M.titulo({ genero: "m" }, "andarilho"), "O Andarilho");
  ids.forEach((k) => assert.ok(["governador", "dinastia", "segundo-nome"].includes(k) || !/^O |^Dono /.test(M.titulo({ genero: "f" }, k)), k));
});

/* == Auditoria 6 == */
test("auditoria 6: queda e renúncia no Supremo, auxílio rebatizado e textos sem gênero fixo", () => {
  const base = () => { let S = posto(filia(uf("advogado", { semente: "a6", genero: "f" }), "PSD"), "FED", 2037); S.nasc = S.ano - 50; S.gr = null; S.tela = M.telaChato(S, C, 0); for (let n = 0; n < 4; n++) S = M.agir(S, { i: 1 }, C).S; S.stf.n = 5; S.stf.imp = 0; S.stf.mi = { f: 2, q: 99, foi: 0, rel: 1, lig: "parente" }; S.stf.caso = null; Object.assign(S.st, { risco: 80, opo: 80, pop: 30, base: 20 }); S.tela = M.telaQueda(S, C); return S; };
  const r = M.agir(base(), { i: 2 }, C).S; assert.ok(r.marcas.togado && !r.marcas.caiustf); assert.ok(r.st.pop < 40 && r.st.opo > 30, r.st.pop + " " + r.st.opo); assert.equal(r.stf.mi.f, 5);
  let S = base(); S.tela.ops[0].p = 0; S = M.agir(S, { i: 0 }, C).S; assert.ok(S.marcas.caiustf && S.ineleg > S.ano + 6); assert.equal(S.stf.mi.f, 5); Object.assign(S.st, { risco: 0, opo: 0, pop: 90, base: 90 }); S.marcas.planoeco = { ano: 2030 }; S.cargo.id = "profissao"; S.onu = 1;
  for (let i = 0; i < 30; i++) { S.semente = "q" + i; assert.equal(M.bancoMundial(S, C), null); assert.equal(M.bancoBrics(S, C), null); assert.equal(M.onu(S, C), null); }
  const T = filia(nova(4), "PSD"); T.cargo = { id: "VER", ini: T.ano, fim: T.ano + 4, man: 1 }; T.aux = { n: "Auxílio-plenário", m: "x", g: "lmuP", cg: "VER", on: 1, q: 0, ano: 2030 }; const nomes = [];
  for (let n = 0; n < 3; n++) { T.tela = M.telaAux3(T, C); assert.match(T.tela.tx, n ? /Descobriram a (verba|gratificação) de plenário/ : /Descobriram o auxílio-plenário/); T.tela.ops[2].p = 100; const U = M.agir(T, { i: 2 }, C).S; T.aux = U.aux; nomes.push(U.aux.n); } assert.deepEqual(nomes, ["Verba de plenário", "Gratificação de plenário", "Verba de plenário"]);
  assert.doesNotMatch(JSON.stringify([M.FASE, M.AUX, M.PERF.D]), /o relator do maior|Prefeito também|coitado|surpresa do vice|vira o “/);
});
