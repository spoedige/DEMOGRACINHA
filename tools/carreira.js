"use strict";
// Compila data/catalogo/carreira/*.txt e 00-mundo.json, verifica as regras das cartas e embute em public/index.html.
// Uso: node tools/carreira.js (grava) | --verificar (só confere, sai com 1 se houver erro ou diferença).
const fs = require("node:fs"), path = require("node:path");
const RAIZ = path.join(__dirname, ".."), DIR = path.join(RAIZ, "data", "catalogo", "carreira"), HTML = path.join(RAIZ, "public", "index.html");
const GRUPOS = { leg: ["lmu", "les", "lfe", "sen"], exe: ["emu", "ees", "efe"], nom: ["nmu", "nes", "nfe", "est"] };
GRUPOS.man = GRUPOS.leg.concat(GRUPOS.exe, "vic"); GRUPOS.tod = ["fora", "bas"].concat(GRUPOS.man, GRUPOS.nom);
const ALVOS = "pop base cx part opo risco sau hon com tec obra nome al pa fa im do ri le rede".split(" ");
const DIN = ["base", "pop", "tec", "com", "hon"], CMD = ["perde", "ineleg", "preso", "assume", "func", "fim", "golpe", "urna", "trai", "posto", "rompe"], TIPOS = ["opo", "jus", "orig", "rara", "golpe", "imp", "ext", "afi", "her", "mil", "fixa", "lei", "retorno"];
const LIM = { titulo: 40, texto: 135, rotulo: 30, manchete: 92, fato: 130 };

function efeitos(txt, err) {
  const o = {}, sem = [], cmd = [], mais = [], menos = []; let p = null, din = null;
  txt.trim().split(/\s+/).filter(Boolean).forEach((t) => {
    let m;
    if ((m = t.match(/^(\d+)%$/))) p = +m[1];
    else if ((m = t.match(/^(\w+)~(\d+)?$/)) && DIN.includes(m[1])) din = [m[1], +(m[2] || 50)];
    else if ((m = t.match(/^>([\w-]+)@(\d):(\d+)$/))) sem.push([m[1], +m[2], +m[3]]);
    else if ((m = t.match(/^!(\w+)(?::(\S+))?$/)) && CMD.includes(m[1])) cmd.push([m[1], (m[2] || "").replace(/_/g, " ")]);
    else if ((m = t.match(/^([a-z]+)([+-]\d+)$/)) && ALVOS.includes(m[1])) o[m[1]] = +m[2];
    else if ((m = t.match(/^\+([a-z][\w-]+)$/))) mais.push(m[1]);
    else if ((m = t.match(/^-([a-z][\w-]+)$/))) menos.push(m[1]);
    else err("efeito desconhecido: " + t);
  });
  const r = { e: o }; if (sem.length) r.s = sem; if (cmd.length) r.c = cmd; if (mais.length) r.m = mais; if (menos.length) r.x = menos;
  return { r, p, din };
}
function condicoes(txt, err) {
  return (txt || "").split(",").filter(Boolean).reduce((a, t) => {
    let m;
    if ((m = t.match(/^(\w+)([<>])(\d+)$/))) a.push([m[1], m[2], +m[3]]);
    else if ((m = t.match(/^(tem|sem|gov|clima|origem|pasta|partido|npartido|uf|nuf|cargo|arq|foi|fim|regime):([\w-]+)$/))) a.push([m[1], ":", m[2]]);
    else if (["toga", "ciclo2", "perdeu", "sujo", "antigo", "inelegivel"].includes(t)) a.push([t]);
    else if (a.length && ["pasta", "partido", "uf", "arq", "cargo"].includes(a[a.length - 1][0])) a[a.length - 1].push(t);
    else err("condição desconhecida: " + t);
    return a;
  }, []);
}
function compilar() {
  const erros = [], cartas = [];
  fs.readdirSync(DIR).filter((f) => f.endsWith(".txt")).sort().forEach((f) => {
    fs.readFileSync(path.join(DIR, f), "utf8").split(/^(?=@)/m).filter((b) => b[0] === "@").forEach((bloco) => {
      const ls = bloco.split("\n").map((x) => x.trim()).filter((x) => x && x[0] !== "#"), cab = ls[0].split(/\s+/), id = cab[0].slice(1);
      const err = (m) => erros.push(f + " @" + id + ": " + m), at = {};
      cab.slice(1).forEach((x) => { const [k, v] = x.split(/=(.*)/); at[k] = v === undefined ? true : v; });
      if (!at.onde) return err("sem onde= (toda carta declara onde pode aparecer)");
      const onde = [...new Set(at.onde.split(",").flatMap((x) => GRUPOS[x] || [x]))];
      onde.forEach((x) => { if (x !== "dit" && x !== "jov" && !GRUPOS.tod.includes(x)) err("contexto desconhecido: " + x); });
      const [t, d] = ls[1].split(" | "); if (!d) return err("título | texto");
      if (t.length > LIM.titulo) err("título longo " + t.length); if (d.length > LIM.texto) err("texto longo " + d.length);
      const fato = ls.filter((l) => l.slice(0, 2) === "* ").map((l) => l.slice(2))[0]; if (fato && fato.length > LIM.fato) err("fato longo " + fato.length);
      if (at.tipo && !TIPOS.includes(at.tipo)) err("tipo desconhecido: " + at.tipo);
      const ops = ls.slice(2).filter((l) => l.slice(0, 2) !== "* ").map((l) => {
        if (l.slice(0, 2) !== "- ") { err("linha inválida: " + l); return null; }
        const [lado1, lado2] = l.slice(2).split(" // "), pt = lado1.split(" :: ");
        if (pt.length !== 3) { err("opção incompleta: " + l); return null; }
        if (pt[0].length > LIM.rotulo) err("rótulo longo " + pt[0].length + ": " + pt[0]);
        const a = efeitos(pt[1], err), o = { r: pt[0], a: Object.assign(a.r, { t: pt[2] }) };
        if (lado2) { const q = lado2.split(" :: "); if (q.length !== 2) err("lado ruim incompleto: " + l); const b = efeitos(q[0], err); o.b = Object.assign(b.r, { t: q[1] }); if (a.p === null && !a.din) err("aposta sem chance: " + pt[0]); }
        else if (a.p !== null || a.din) o.b = { e: {}, t: "Não deu em nada. Desta vez." };
        if (a.p !== null) o.p = a.p; if (a.din) o.d = a.din;
        [o.a, o.b].forEach((x) => { if (x && (x.t || "").length > LIM.manchete) err("manchete longa " + x.t.length + ": " + x.t); });
        return o;
      }).filter(Boolean);
      if (ops.length < 2 || ops.length > 3) err("precisa de 2 ou 3 opções");
      const c = { id, o: onde, ic: at.ic || "estrela", t, d, op: ops };
      if (at.voto) { const [rg, l] = at.voto.split(":"), ix = (l || "").split(",").map(Number); if (!["sim", "q35", "cai", "fica"].includes(rg)) err("regra de voto desconhecida: " + rg); ix.forEach((n) => { if (!ops[n] || !ops[n].b) err("voto em opção sem aposta: " + n); }); c.vt = [rg, ix]; }
      if (at.tipo) c.k = at.tipo; if (fato) c.f = fato; if (at.so || at.tipo === "retorno") c.so = 1; const se = condicoes(at.se, err); if (se.length) c.se = se;
      cartas.push(c);
    });
  });
  const PASTAS = new Set(JSON.parse(fs.readFileSync(path.join(DIR, "00-mundo.json"), "utf8")).postos.map((p) => p[7])); cartas.forEach((c) => (c.se || []).filter((s) => s[0] === "pasta").forEach((s) => s.slice(2).forEach((x) => { if (!PASTAS.has(x)) erros.push("pasta desconhecida " + x + ": " + c.id); })));
  const ids = new Set(), sementes = new Set();
  cartas.forEach((c) => { if (ids.has(c.id)) erros.push("id repetido: " + c.id); ids.add(c.id); c.op.forEach((o) => [o.a, o.b].forEach((x) => x && (x.s || []).forEach((s) => sementes.add(s[0])))); });
  // Lei que volta: a opção que aprova leva a marca com o id da lei, e os retornos saem do nome. Ver docs/BRIEFING-PACOTE-1.md.
  const VOLTA = /^(lei-[a-z]+)-(conta|acerto|bumerangue)(-\d)?$/, leis = cartas.filter((c) => c.k === "lei");
  leis.forEach((c) => {
    if (!/^lei-[a-z]+$/.test(c.id)) erros.push("id de lei é lei-nome: " + c.id);
    const ap = c.op.flatMap((o) => [o.a, o.b]).filter((x) => x && (x.m || []).includes(c.id)), tem = (q) => cartas.some((x) => x.k === "retorno" && (VOLTA.exec(x.id) || [])[1] === c.id && VOLTA.exec(x.id)[2] === q), leg = c.o.some((o) => GRUPOS.leg.includes(o));
    if (!ap.length) erros.push("lei sem opção que aprova (+" + c.id + "): " + c.id); if (leg && c.o.some((o) => GRUPOS.exe.includes(o))) erros.push("lei do Legislativo e decreto do Executivo são cartas separadas: " + c.id);
    if (!tem("bumerangue")) erros.push("lei sem bumerangue: " + c.id); if (!tem("conta") && !tem("acerto")) erros.push("lei precisa de conta ou acerto: " + c.id);
    if (tem("conta") && !leg) erros.push("conta só existe para lei do Legislativo: " + c.id); if (tem("acerto") && !ap.some((x) => x.e.pop < 0 || x.e.base < 0)) erros.push("acerto pede aprovação impopular (pop- ou base-): " + c.id);
  });
  cartas.filter((c) => c.k === "retorno").forEach((c) => { const m = VOLTA.exec(c.id); if (!m || !leis.some((l) => l.id === m[1])) erros.push("retorno sem lei: " + c.id); else if (m[2] === "conta" && c.o.some((o) => !GRUPOS.exe.includes(o))) erros.push("conta é só no Executivo: " + c.id); });
  sementes.forEach((s) => { if (!ids.has(s)) erros.push("semente sem carta: " + s); });
  cartas.filter((c) => c.so && c.k !== "retorno" && !/^noite-(faixa|sumiu)-/.test(c.id) && !sementes.has(c.id) && !/^op-(cpi|base|reduto|dossie|legenda|video)$|^r-(cadeira|parafuso)$|^t-(mensagens|sentenca-antiga)$/.test(c.id)).forEach((c) => erros.push("carta de memória sem quem a plante: " + c.id));
  const cru = JSON.stringify(cartas); if (/[—–]/.test(cru)) erros.push("travessão no texto");
  // Portão de hierarquia: carta que vale para qualquer lugar não pode supor um cargo.
  cartas.filter((c) => !c.so && !/^fam-(chegou|casa)/.test(c.id) && /\{(anos)?filho\}/.test(JSON.stringify(c)) && !(c.se || []).some((s) => s[0] === "filho" && s[1] === ">")).forEach((c) => erros.push("cita {filho} sem se=filho>N: " + c.id));
  const LEX = /\b(plenário|tribuna|minha bancada|seu mandato|seu gabinete|sua secretaria|seu ministério|seu governo|decreto|CPI)\b/i;
  cartas.filter((c) => c.o.length === GRUPOS.tod.length && !c.so).forEach((c) => { const x = [c.t, c.d].concat(c.op.map((o) => o.r)).join(" "); if (LEX.test(x)) erros.push("carta geral supõe cargo (" + x.match(LEX)[0] + "): " + c.id); });
  // Portão de pasta: quem ocupa secretaria, ministério ou estatal só decide o que é da própria pasta.
  const ASSUNTO = /inaugur|ponte|estrada|rodovia|hospital|vacina|dengue|escola|creche|professor|reservatório|adutora|combustível|diesel|presídio|colheita|safra|lavoura|empréstimo|embaixada|fronteira|floresta/i;
  const LIVRES = ["o-rival-hospital", "r-dentadura"]; // hospital onde o rival está internado e ponte dentária
  cartas.filter((c) => !LIVRES.includes(c.id) && !c.so && c.o.length < GRUPOS.tod.length && c.o.some((x) => ["nmu", "nes", "nfe", "est"].includes(x)) && !(c.se || []).some((s) => s[0] === "pasta")).forEach((c) => { const x = [c.t, c.d].concat(c.op.map((o) => o.r)).join(" "); if (ASSUNTO.test(x)) erros.push("carta de pasta sem se=pasta (" + x.match(ASSUNTO)[0] + "): " + c.id); });
  cartas.filter((c) => c.o.length === GRUPOS.tod.length && !c.so && /inaugura/i.test(c.t + c.d)).forEach((c) => erros.push("carta geral com inauguração: " + c.id));
  const mundo = JSON.parse(fs.readFileSync(path.join(DIR, "00-mundo.json"), "utf8")), par = JSON.parse(fs.readFileSync(path.join(RAIZ, "data", "consolidado", "partidos.json"), "utf8")).partidos.concat(JSON.parse(fs.readFileSync(path.join(RAIZ, "data", "consolidado", "partidos-novos.json"), "utf8")).partidos), feds = JSON.parse(fs.readFileSync(path.join(RAIZ, "data", "consolidado", "partidos.json"), "utf8")).federacoes.concat(JSON.parse(fs.readFileSync(path.join(RAIZ, "data", "consolidado", "partidos-novos.json"), "utf8")).federacoes);
  const fil = JSON.parse(fs.readFileSync(path.join(RAIZ, "data", "consolidado", "filiados.json"), "utf8")).partidos;
  const esp = JSON.parse(fs.readFileSync(path.join(RAIZ, "data", "catalogo", "espectro.json"), "utf8")).partidos;
  const fx = (t) => efeitos(t, (m) => erros.push("00-mundo: " + m)).r.e;
  // Jogada de fama ou de profissão: [rótulo, efeitos (com ou sem lado ruim), manchete, manchete ruim]
  const jogada = ([r, ef, t1, t2], de) => {
    const err = (m) => erros.push("00-mundo " + de + ": " + m), [x, y] = ef.split(" :: "), a = efeitos(x, err), j = { r, a: Object.assign(a.r, { t: t1 }) };
    if (r.length > LIM.rotulo) err("rótulo longo: " + r); [t1, t2].forEach((t) => { if (t && t.length > LIM.manchete) err("manchete longa: " + t); });
    if (a.din) { j.d = a.din; j.b = Object.assign(efeitos(y, err).r, { t: t2 }); }
    return j;
  };
  const origem = (o) => ({ id: o[0], n: o[1], ic: o[2], e: o[3], d: o[4], dom: o[5], fx: fx(o[6]), ch: o[7], pa: o[8], ida: o[10], js: o[9].map((j) => jogada(j, o[0])) });
  const conteudo = Object.assign({}, mundo, { cartas, postos: mundo.postos.map((p) => ({ id: p[0], n: p[1], c: p[2], v: p[3], es: p[4], cac: p[5], ic: p[6], pa: p[7], fx: fx(p[8]), rq: p[9] })),
    famas: Object.fromEntries(Object.entries(mundo.famas).map(([k, f]) => [k, { m: f[0], f: f[1], ic: f[2], d: f[3], fx: fx(f[4]), js: (f[5] || []).map((j) => jogada(j, k)) }])),
    origens: mundo.origens.map(origem), antigas: mundo.antigas.map(origem),
    partidos: par.map((p) => ({ id: p.id, n: p.numero, nome: p.nome, cor: p.cor, fil: fil[p.id], v: p.votosBR && Object.fromEntries([["BR", p.votosBR]].concat(Object.entries(p.votosUF)).map(([k, x]) => [k, +(x[0] / x[1]).toFixed(5)])), fed: (feds.find((f) => f.partidos.includes(p.id)) || {}).id, es: esp[p.id] === undefined ? 2 : esp[p.id] })) });
  mundo.origens.forEach((o) => { if (cartas.filter((c) => c.k === "orig" && c.se && c.se[0][2] === o[0]).length < 2) erros.push("profissão sem duas cartas próprias: " + o[0]); });
  const cam = JSON.parse(fs.readFileSync(path.join(DIR, "14-campanha.json"), "utf8")), idsQ = new Set(), lon = (t, m, q) => { if (t.length > m) erros.push("14-campanha " + q + " longo " + t.length + ": " + t); };
  conteudo.debate = cam.debate.map((q) => {
    if (idsQ.has(q[0])) erros.push("pergunta repetida: " + q[0]); idsQ.add(q[0]); lon(q[3], LIM.titulo, "tema"); lon(q[4], LIM.texto, "pergunta");
    if (q[5].length !== 3 || new Set(q[5].map((r) => r[1])).size !== 3) erros.push("pergunta precisa de 3 saídas de eixos diferentes: " + q[0]);
    q[5].forEach((r) => { if (!["tec", "com", "hon", "pop", "base", "paz"].includes(r[1])) erros.push("eixo desconhecido: " + r[1]); lon(r[0], LIM.rotulo, "rótulo"); lon(r[2], LIM.manchete, "reação"); lon(r[3], LIM.manchete, "reação"); });
    return { id: q[0], es: q[1], se: condicoes(q[2], (m) => erros.push("14-campanha " + q[0] + ": " + m)), t: q[3], d: q[4], r: q[5] };
  });
  conteudo.promessas = cam.promessas.map((r) => { lon(r[2], LIM.rotulo, "promessa"); return { k: r[0], c: r[1].split(","), n: r[2], ic: r[3] }; });
  conteudo.porfora = cam.porfora.map((r) => { lon(r[0], LIM.rotulo, "por fora"); [r[4], r[5]].forEach((x) => lon(x, LIM.manchete, "manchete")); return { r: r[0], b: r[1], p: r[2], ic: r[3], ok: r[4], no: r[5] }; });
  conteudo.posts = Object.entries(cam.posts).map(([k, r]) => { lon(r[0], LIM.rotulo, "post"); r[3].concat(r[4]).forEach((x) => lon(x, LIM.manchete, "manchete")); return { k, r: r[0], ic: r[1], ax: r[2], ok: r[3], no: r[4] }; });
  const lem = JSON.parse(fs.readFileSync(path.join(DIR, "33-lembrancas.json"), "utf8")), jaL = new Set();
  conteudo.lembra = lem.lembrancas.map((x) => {
    const q = "33-lembrancas \"" + x[1] + "\": "; if (![0, 1, 2, 3, 4, 5, 6].includes(x[0])) erros.push(q + "nível de 0 a 6"); if (x[1].length > 34) erros.push(q + "passa de 34 caracteres"); if (/[—–{}]/.test(x[1])) erros.push(q + "travessão ou chave");
    if (jaL.has(x[1])) erros.push(q + "repetida"); jaL.add(x[1]); return { g: x[0], t: x[1], se: condicoes(x[2], (m) => erros.push(q + m)) };
  });
  const esqs = JSON.parse(fs.readFileSync(path.join(DIR, "35-esquemas.json"), "utf8")), jaE = new Set();
  conteudo.esquemas = esqs.esquemas.map((x) => {
    const q = "35-esquemas \"" + x[0] + "\": ", mede = (t, n) => { if (typeof t !== "string" || t.length > n) erros.push(q + "passa de " + n + ": " + t); if (/[\u2014\u2013]/.test(t)) erros.push(q + "travessão"); };
    if (x.length !== 11) erros.push(q + "são 11 campos"); if (jaE.has(x[0])) erros.push(q + "repetido"); jaE.add(x[0]); mede(x[4], LIM.titulo); mede(x[5], LIM.texto); mede(x[8], 22); mede(x[9], LIM.manchete); if ((x[10] || []).length !== 3) erros.push(q + "três itens no triturador"); (x[10] || []).forEach((t) => mede(t, 26));
    x[1].forEach((o) => { if (!GRUPOS.tod.includes(o)) erros.push(q + "contexto " + o); }); x[2].forEach((o) => { if (!PASTAS.has(o)) erros.push(q + "pasta " + o); }); if (!(x[6] > 0 && x[6] <= 16 && x[7] > 0 && x[7] <= 10)) erros.push(q + "caixa fora da faixa");
    return { id: x[0], o: x[1], pa: x[2], ic: x[3], t: x[4], d: x[5], cx: x[6], r: x[7], op: x[8], m: x[9], it: x[10] };
  });
  const dec = JSON.parse(fs.readFileSync(path.join(DIR, "34-decretos.json"), "utf8"));
  conteudo.decretos = dec.decretos; dec.decretos.forEach((d) => {
    const q = "34-decretos \"" + d[0] + "\": ", mede = (t, n) => { if (t.length > n) erros.push(q + "passa de " + n + ": " + t); if (/[—–]/.test(t)) erros.push(q + "travessão"); };
    mede(d[0], 40); mede(d[1], 135); if (d.length !== 4) erros.push(q + "são duas opções"); [d[2], d[3]].forEach((o) => { mede(o[0], 30); mede(o[3], 92); if (!(Math.abs(o[1]) <= 12)) erros.push(q + "adesão de -12 a 12"); Object.keys(o[2]).forEach((k) => { if (!ALVOS.includes(k)) erros.push(q + "efeito " + k); }); });
  });
  // Ramificação: maior corrente de cartas ligadas por semente. Corrente circular é erro.
  const por = new Map(cartas.map((c) => [c.id, c])), fundo = (id, pilha) => { if (pilha.includes(id)) { erros.push("ramificação circular: " + pilha.concat(id).join(" > ")); return 0; } const c = por.get(id); return c ? 1 + Math.max(0, ...c.op.flatMap((o) => [o.a, o.b]).flatMap((x) => (x && x.s) || []).map((s) => fundo(s[0], pilha.concat(id)))) : 0; };
  const fundura = cartas.filter((c) => !c.so).map((c) => fundo(c.id, []));
  if (/[—–]/.test(JSON.stringify(cam))) erros.push("travessão em 14-campanha");
  // Ícone sem desenho virava estrela na tela, sem aviso.
  const h0 = fs.readFileSync(HTML, "utf8"), i0 = h0.indexOf("var IC = {"), tem = new Set([...h0.slice(i0, h0.indexOf("};", i0)).matchAll(/(\w+): "M/g)].map((m) => m[1]));
  cartas.concat(conteudo.postos, conteudo.esquemas).forEach((c) => { if (!tem.has(c.ic)) erros.push("ícone sem desenho (" + c.ic + "): " + c.id); });
  delete conteudo._nota;
  return { conteudo, erros, ramos: [2, 3, 4].map((n) => fundura.filter((x) => (n === 4 ? x >= 4 : x === n)).length) };
}
// Carimbo da versão: resumo do próprio HTML. A página compara com public/versao.txt para avisar que saiu versão nova.
const CARIMBO = /var VERSAO = "(\w+)"/;
function carimbar(html) { const base = html.replace(CARIMBO, 'var VERSAO = "0"'); return base.replace(CARIMBO, 'var VERSAO = "' + require("crypto").createHash("sha256").update(base).digest("hex").slice(0, 12) + '"'); }
function embutir(html, conteudo) { return html.replace(/(<script id="conteudo" type="application\/json">)[\s\S]*?(<\/script>)/, (_, a, b) => a + JSON.stringify(conteudo).replace(/</g, "\\u003c") + b); }
if (require.main === module) {
  const { conteudo, erros, ramos } = compilar(), n = conteudo.cartas.length;
  if (erros.length) { console.error(erros.join("\n")); process.exit(1); }
  const html = fs.readFileSync(HTML, "utf8"), novo = carimbar(embutir(html, conteudo));
  if (process.argv.includes("--verificar")) { if (novo !== html) { console.error("public/index.html desatualizado: rode node tools/carreira.js"); process.exit(1); } }
  else { fs.writeFileSync(HTML, novo); fs.writeFileSync(path.join(path.dirname(HTML), "versao.txt"), novo.match(CARIMBO)[1] + "\n"); }
  console.log(n + " cartas, " + conteudo.cartas.reduce((a, c) => a + c.op.length, 0) + " escolhas, " + conteudo.postos.length + " postos. Histórias com 2, 3 e 4+ capítulos: " + ramos.join(", "));
}
module.exports = { compilar, embutir, GRUPOS };
