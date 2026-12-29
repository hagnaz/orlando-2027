// ---------- Fixtures ----------
function abasFixture() {
  return {
    roteiro: [
      ["data", "titulo", "tipo", "horarios", "notas", "restaurante"],
      ["2027-01-12", "Epic Universe", "parque", "08:00 abertura", "", ""],
      ["", "sem data", "livre", "", "", ""],
      ["2027-01-11", "Animal Kingdom", "parque", "", "Safari cedo", ""],
      ["", "", "", "", "", ""]
    ],
    pendencias: [
      ["id", "item", "responsavel", "prazo", "status", "feita_por", "feita_em"],
      ["p1", "Comprar bagagem", "Ambos", "2026-11-01", "aberta", "", ""],
      ["", "sem id", "Daniel", "", "aberta", "", ""],
      ["p2", "", "Daniel", "", "aberta", "", ""],
      ["p3", "Seguro viagem", "Vinicius", "", "feita", "Vinicius", "2026-10-02 10:00"]
    ],
    reservas: [
      ["ordem", "tipo", "titulo", "quando", "codigo", "detalhes", "endereco", "link"],
      ["2", "hospedagem", "Airbnb", "10/01 15:00", "ABC123", "", "Rua X", ""],
      ["1", "voo", "Voo de ida", "10/01 04:13", "XYZ999", "", "", ""],
      ["3", "carro", "", "", "SEMTITULO", "", "", ""]
    ],
    config: [
      ["chave", "valor"],
      ["codigo_grupo", "Orlando2027"],
      ["inicio", "2027-01-10"],
      ["fim", "2027-01-26"],
      ["marcos", "2026-11-23;Abre reserva Cinderella|2026-12-11;Limite cancelamento Airbnb"],
      ["contato_expedia", "11 0000 0000"],
      ["contato_seguro_viagem", "0800 000"]
    ]
  };
}

// ---------- Servidor (L) ----------
teste("L.linhasParaObjetos usa cabeçalho e descarta linha vazia", function () {
  igual(L.linhasParaObjetos([["a", "b"], ["1", "2"], ["", ""], ["3", ""]]),
    [{ a: "1", b: "2" }, { a: "3", b: "" }]);
});

teste("L.linhasParaObjetos com só cabeçalho ou nada", function () {
  igual(L.linhasParaObjetos([["a"]]), []);
  igual(L.linhasParaObjetos([]), []);
});

teste("L.montarPublico filtra e ordena roteiro por data", function () {
  var r = L.montarPublico(abasFixture(), "2026-10-02T10:00:00Z");
  igual(r.ok, true);
  igual(r.roteiro.map(function (d) { return d.data; }), ["2027-01-11", "2027-01-12"]);
});

teste("L.montarPublico ignora pendência sem id ou item", function () {
  var r = L.montarPublico(abasFixture(), "x");
  igual(r.pendencias.map(function (p) { return p.id; }), ["p1", "p3"]);
});

teste("L.montarPublico traz marcos, inicio, fim e atualizadoEm", function () {
  var r = L.montarPublico(abasFixture(), "2026-10-02T10:00:00Z");
  igual(r.marcos, [
    { data: "2026-11-23", texto: "Abre reserva Cinderella" },
    { data: "2026-12-11", texto: "Limite cancelamento Airbnb" }
  ]);
  igual([r.inicio, r.fim, r.atualizadoEm], ["2027-01-10", "2027-01-26", "2026-10-02T10:00:00Z"]);
});

teste("L.montarPublico não vaza nada privado", function () {
  var txt = JSON.stringify(L.montarPublico(abasFixture(), "x"));
  ["Orlando2027", "codigo_grupo", "ABC123", "XYZ999", "4700", "contato", "reservas"].forEach(function (s) {
    verdade(txt.indexOf(s) === -1, "vazou: " + s);
  });
});

teste("L.montarPrivado com código certo (espaços e caixa diferentes)", function () {
  var r = L.montarPrivado(abasFixture(), "  orlando2027 ");
  igual(r.ok, true);
  igual(r.reservas.map(function (x) { return x.titulo; }), ["Voo de ida", "Airbnb"]);
  igual(r.contatos, [
    { nome: "expedia", valor: "11 0000 0000" },
    { nome: "seguro viagem", valor: "0800 000" }
  ]);
});

teste("L.montarPrivado com código errado não devolve dados", function () {
  var r = L.montarPrivado(abasFixture(), "errado");
  igual(r, { ok: false, erro: "codigo" });
});

teste("L.montarPrivado nunca libera se código da config estiver vazio", function () {
  var abas = abasFixture();
  abas.config[1][1] = "";
  igual(L.montarPrivado(abas, ""), { ok: false, erro: "codigo" });
  igual(L.montarPrivado(abas, undefined), { ok: false, erro: "codigo" });
});

teste("L.validarMarcacao aceita caso válido", function () {
  var pend = L.linhasParaObjetos(abasFixture().pendencias);
  igual(L.validarMarcacao(pend, "p3", "aberta", "Aline"), { ok: true, indice: 3 });
});

teste("L.validarMarcacao rejeita id, status e quem inválidos", function () {
  var pend = L.linhasParaObjetos(abasFixture().pendencias);
  igual(L.validarMarcacao(pend, "nao-existe", "feita", "Aline").ok, false);
  igual(L.validarMarcacao(pend, "p1", "talvez", "Aline").ok, false);
  igual(L.validarMarcacao(pend, "p1", "feita", "Hacker").ok, false);
  igual(L.validarMarcacao(pend, "", "feita", "Aline").ok, false);
});

// ---------- Site (S) ----------
teste("S.estadoViagem antes, durante e depois", function () {
  igual(S.estadoViagem("2026-10-02", "2027-01-10", "2027-01-26"), "antes");
  igual(S.estadoViagem("2027-01-10", "2027-01-10", "2027-01-26"), "durante");
  igual(S.estadoViagem("2027-01-26", "2027-01-10", "2027-01-26"), "durante");
  igual(S.estadoViagem("2027-01-27", "2027-01-10", "2027-01-26"), "depois");
});

teste("S.diaDaViagem e S.diasAte", function () {
  igual(S.diaDaViagem("2027-01-10", "2027-01-10"), 1);
  igual(S.diaDaViagem("2027-01-11", "2027-01-10"), 2);
  igual(S.diasAte("2026-10-02", "2027-01-10"), 100);
  igual(S.diasAte("2027-01-10", "2027-01-10"), 0);
});

teste("S.ordenarPendencias separa e ordena por prazo, sem prazo no fim", function () {
  var r = S.ordenarPendencias([
    { id: "a", status: "aberta", prazo: "" },
    { id: "b", status: "aberta", prazo: "2026-12-01" },
    { id: "c", status: "feita", prazo: "2026-10-05" },
    { id: "d", status: "aberta", prazo: "2026-10-20" }
  ]);
  igual(r.abertas.map(function (p) { return p.id; }), ["d", "b", "a"]);
  igual(r.feitas.map(function (p) { return p.id; }), ["c"]);
});

teste("S.proximoMarco ignora passados e pega o mais próximo", function () {
  var m = [{ data: "2026-12-11", texto: "B" }, { data: "2026-09-01", texto: "velho" }, { data: "2026-11-23", texto: "A" }];
  igual(S.proximoMarco(m, "2026-10-02"), { data: "2026-11-23", texto: "A" });
  igual(S.proximoMarco(m, "2026-11-23"), { data: "2026-11-23", texto: "A" });
  igual(S.proximoMarco(m, "2027-01-01"), null);
});

teste("S.formatarData em pt-BR", function () {
  igual(S.formatarData("2027-01-11"), "seg, 11/01");
  igual(S.formatarData("2027-01-10"), "dom, 10/01");
  igual(S.formatarData(""), "");
});

teste("S.hojeIso respeita o fuso informado", function () {
  // 2027-01-11 02:00 UTC = 2027-01-10 21:00 em Orlando
  igual(S.hojeIso(new Date("2027-01-11T02:00:00Z"), "America/New_York"), "2027-01-10");
});

// ---------- Seed real ----------
teste("Seed público não contém nenhum valor do seed privado", function () {
  if (typeof SEED_PUBLICO === "undefined") throw new Error("Seed.js não carregado");
  // SeedPrivado.local.js só existe na máquina do Vinicius (fora do git); sem ele o teste não tem o que comparar
  if (typeof SEED_PRIVADO === "undefined") return;
  var txt = JSON.stringify(SEED_PUBLICO);
  var segredos = [];
  SEED_PRIVADO.reservas.slice(1).forEach(function (r) {
    if (r[4]) segredos.push(r[4]);            // codigo
    if (r[6]) segredos.push(r[6]);            // endereco
    (r[5].match(/\d{8,}/g) || []).forEach(function (n) { segredos.push(n); }); // bilhetes, itinerário
  });
  SEED_PRIVADO.config.forEach(function (c) { if (c[0] === "codigo_grupo") segredos.push(c[1]); });
  verdade(segredos.length >= 5, "seed privado sem segredos para comparar");
  segredos.forEach(function (sg) { verdade(txt.indexOf(sg) === -1, "seed público contém um valor privado"); });
  ["@", "+55"].forEach(function (sg) { verdade(txt.indexOf(sg) === -1, "seed público contém " + sg); });
});

teste("Seed público gera 17 dias de roteiro válidos", function () {
  var r = L.montarPublico({
    roteiro: SEED_PUBLICO.roteiro, pendencias: SEED_PUBLICO.pendencias,
    reservas: [["ordem"]], config: SEED_PUBLICO.config
  }, "x");
  igual(r.roteiro.length, 17);
  igual(r.roteiro[0].data, "2027-01-10");
  igual(r.roteiro[16].data, "2027-01-26");
  verdade(r.pendencias.length >= 5, "poucas pendências");
});

teste("L.normalizarData aceita AAAA-MM-DD e DD/MM/AAAA", function () {
  igual(L.normalizarData("2027-01-11"), "2027-01-11");
  igual(L.normalizarData("11/01/2027"), "2027-01-11");
  igual(L.normalizarData("1/2/2027"), "2027-02-01");
  igual(L.normalizarData(" "), "");
  igual(L.normalizarData("lixo"), "");
});

teste("L.montarPublico normaliza datas vindas da planilha em pt-BR", function () {
  var abas = abasFixture();
  abas.roteiro[1][0] = "12/01/2027";
  abas.pendencias[1][3] = "01/11/2026";
  var r = L.montarPublico(abas, "x");
  igual(r.roteiro[1].data, "2027-01-12");
  igual(r.pendencias[0].prazo, "2026-11-01");
});

// ---------- Área pessoal ----------
function abasPessoais() {
  var a = abasFixture();
  a.pessoas = [
    ["pessoa", "codigo", "ve"],
    ["Vinicius", "v-111", "Aline"],
    ["Aline", "a-222", "Vinicius"],
    ["Daniel", "d-333", "Cris, Bia, Valen"],
    ["Cris", "c-444", "Daniel, Bia, Valen, Cris, Bea"],
    ["Bia", "b-555", ""],
    ["Valen", "", ""]
  ];
  a.itens = [
    ["id", "pessoa", "categoria", "texto", "feito", "ordem"],
    ["s1-02", "Vinicius", "Saúde", "Remédios", "", "2"],
    ["s1-01", "Vinicius", "Documentos", "Passaporte", "SIM", "1"],
    ["s1-03", "Vinicius", "Documentos", "Visto", "x", "3"],
    ["", "", "", "", "", ""],
    ["s2-01", "Aline", "Documentos", "Passaporte", "", "1"],
    ["s5-01", "Bia", "Documentos", "Autorização", "TRUE", "1"]
  ];
  a.notas = [["pessoa", "texto", "salvo_em"], ["Vinicius", "levar casaco", "2026-10-02 21:00"]];
  return a;
}
function linhasItens(a) { return a.itens.slice(1).map(function (l) { return L.linhaParaObjeto(a.itens[0], l); }); }

teste("L.montarPessoal: cada pessoa vê exatamente quem deveria", function () {
  var a = abasPessoais();
  function quem(c) { return L.montarPessoal(a, c).areas.map(function (x) { return x.pessoa; }); }
  igual(quem("v-111"), ["Vinicius", "Aline"]);
  igual(quem("a-222"), ["Aline", "Vinicius"]);
  igual(quem("d-333"), ["Daniel", "Cris", "Bia", "Valen"]);
  igual(quem("c-444"), ["Cris", "Daniel", "Bia", "Valen"], "ignora a própria e nome inexistente");
  igual(quem("b-555"), ["Bia"]);
});

teste("L.montarPessoal: só a própria área é editável", function () {
  var r = L.montarPessoal(abasPessoais(), "d-333");
  igual(r.eu, "Daniel");
  igual(r.areas.map(function (x) { return x.editavel; }), [true, false, false, false]);
});

teste("L.montarPessoal: código com espaço e caixa diferente; vazio e errado recusados", function () {
  var a = abasPessoais();
  igual(L.montarPessoal(a, "  V-111 ").eu, "Vinicius");
  igual(L.montarPessoal(a, "nada"), { ok: false, erro: "codigo" });
  igual(L.montarPessoal(a, ""), { ok: false, erro: "codigo" }, "Valen tem código vazio: não pode liberar");
});

teste("L.montarPessoal: itens ordenados, feito tolerante, nota e grupo", function () {
  var r = L.montarPessoal(abasPessoais(), "v-111");
  var v = r.areas[0];
  igual(v.itens.map(function (i) { return i.id; }), ["s1-01", "s1-02", "s1-03"]);
  igual(v.itens.map(function (i) { return i.feito; }), [true, false, true]);
  igual(v.nota, { texto: "levar casaco", salvo_em: "2026-10-02 21:00" });
  igual(r.areas[1].nota, { texto: "", salvo_em: "" });
  igual(r.reservas.map(function (x) { return x.titulo; }), ["Voo de ida", "Airbnb"]);
  igual(r.contatos.length, 2);
  igual(L.montarPessoal(abasPessoais(), "b-555").areas[0].itens[0].feito, true);
});

teste("L.montarPrivado continua aceitando o código do grupo", function () {
  igual(L.montarPrivado(abasPessoais(), "orlando2027").ok, true);
});

teste("L.validarGravacao: marcar e apagar só item próprio", function () {
  var a = abasPessoais(), pes = L.lerPessoas(a.pessoas), li = linhasItens(a);
  igual(L.validarGravacao(pes, li, { codigo: "v-111", acao: "item_marcar", id: "s1-02", feito: true }),
    { ok: true, pessoa: "Vinicius", indice: 0, feito: true });
  igual(L.validarGravacao(pes, li, { codigo: "a-222", acao: "item_apagar", id: "s1-02" }),
    { ok: false, erro: "permissao" }, "Aline vê o Vinicius mas não edita");
  igual(L.validarGravacao(pes, li, { codigo: "c-444", acao: "item_marcar", id: "s5-01", feito: true }),
    { ok: false, erro: "permissao" }, "Cris vê a Bia mas não edita");
  igual(L.validarGravacao(pes, li, { codigo: "v-111", acao: "item_marcar", id: "sumiu", feito: true }),
    { ok: false, erro: "id" });
  igual(L.validarGravacao(pes, li, { codigo: "v-111", acao: "item_marcar", id: "", feito: true }),
    { ok: false, erro: "id" }, "id vazio não casa com linha vazia");
});

teste("L.validarGravacao: código, ação e tamanhos", function () {
  var a = abasPessoais(), pes = L.lerPessoas(a.pessoas), li = linhasItens(a);
  igual(L.validarGravacao(pes, li, { codigo: "x", acao: "nota_salvar", texto: "oi" }), { ok: false, erro: "codigo" });
  igual(L.validarGravacao(pes, li, { codigo: "v-111", acao: "apagar_tudo" }), { ok: false, erro: "acao" });
  igual(L.validarGravacao(pes, li, { codigo: "v-111", acao: "item_novo", texto: "  ", categoria: "X" }), { ok: false, erro: "tamanho" });
  igual(L.validarGravacao(pes, li, { codigo: "v-111", acao: "item_novo", texto: new Array(202).join("a"), categoria: "X" }), { ok: false, erro: "tamanho" });
  igual(L.validarGravacao(pes, li, { codigo: "v-111", acao: "item_novo", texto: "Boné", categoria: "" }),
    { ok: true, pessoa: "Vinicius", texto: "Boné", categoria: "Outros" });
  igual(L.validarGravacao(pes, li, { codigo: "v-111", acao: "nota_salvar", texto: new Array(5002).join("a") }), { ok: false, erro: "tamanho" });
  igual(L.validarGravacao(pes, li, { codigo: "v-111", acao: "nota_salvar", texto: "=1+1" }),
    { ok: true, pessoa: "Vinicius", texto: "=1+1" });
});

teste("L.proximaOrdem", function () {
  var a = abasPessoais(), li = linhasItens(a);
  igual(L.proximaOrdem(li, "Vinicius"), 4);
  igual(L.proximaOrdem(li, "Valen"), 1);
});

teste("S.agruparItens agrupa por categoria na ordem e conta feitos", function () {
  var g = S.agruparItens([
    { id: "3", categoria: "Docs", texto: "c", feito: true, ordem: 3 },
    { id: "1", categoria: "Docs", texto: "a", feito: false, ordem: 1 },
    { id: "2", categoria: "Saúde", texto: "b", feito: true, ordem: 2 }
  ]);
  igual(g.map(function (x) { return [x.categoria, x.itens.length, x.feitos]; }), [["Docs", 2, 1], ["Saúde", 1, 1]]);
  igual(S.agruparItens([]), []);
});

teste("SP.itensIniciais: todas as pessoas, ids únicos, extras em categorias existentes", function () {
  var m = SP.itensIniciais();
  igual(m[0], ["id", "pessoa", "categoria", "texto", "feito", "ordem"]);
  var linhas = m.slice(1), ids = {};
  SP.PESSOAS.forEach(function (p) {
    verdade(linhas.some(function (l) { return l[1] === p; }), "sem itens: " + p);
  });
  linhas.forEach(function (l) { verdade(!ids[l[0]], "id repetido " + l[0]); ids[l[0]] = 1; });
  verdade(linhas.some(function (l) { return l[1] === "Bia" && /Autorização/.test(l[3]); }));
  verdade(!linhas.some(function (l) { return l[1] !== "Vinicius" && /Mounjaro/.test(l[3]); }));
  linhas.forEach(function (l) { verdade(l[3].length <= 200 && l[2].length <= 40); });
});

teste("SEED_CODIGOS: 6 pessoas, códigos únicos e não vazios, visibilidade da spec", function () {
  var p = L.lerPessoas(SEED_CODIGOS);
  igual(p.map(function (x) { return x.pessoa; }), SP.PESSOAS);
  var cods = p.map(function (x) { return x.codigo.toLowerCase(); });
  cods.forEach(function (c, i) { verdade(c.length >= 8 && cods.indexOf(c) === i, "código fraco ou repetido"); });
  igual(p.map(function (x) { return x.ve.join(","); }), ["Aline", "Vinicius", "Cris,Bia,Valen", "Daniel,Bia,Valen", "", ""]);
});

teste("Códigos pessoais não aparecem em nenhum arquivo público", function () {
  var publico = JSON.stringify(SEED_PUBLICO) + JSON.stringify(SP.itensIniciais());
  L.lerPessoas(SEED_CODIGOS).forEach(function (x) { verdade(publico.indexOf(x.codigo) < 0); });
});

teste("L.protegerTexto: texto que o Sheets leria como fórmula ganha apóstrofo", function () {
  igual(L.protegerTexto("=teste"), "'=teste");
  igual(L.protegerTexto("+55 11"), "'+55 11");
  igual(L.protegerTexto("-5 dólares"), "'-5 dólares");
  igual(L.protegerTexto("@hector"), "'@hector");
  igual(L.protegerTexto("Passaporte"), "Passaporte");
  igual(L.protegerTexto(""), "");
});

teste("L.lerLinks: 'texto | https://...' por linha; ignora linha sem https ou sem texto", function () {
  igual(L.lerLinks("Site oficial | https://a.com/x\n\nBlog|https://b.com\nruim | http://c.com\nsem barra https://d.com\n | https://e.com"),
    [{ texto: "Site oficial", url: "https://a.com/x" }, { texto: "Blog", url: "https://b.com" }]);
  igual(L.lerLinks(""), []);
  igual(L.lerLinks(undefined), []);
});

teste("L.montarPublico leva os links do dia", function () {
  var a = abasFixture();
  a.roteiro[0].push("links");
  a.roteiro[1].push("Mapa | https://maps.google.com/x");
  var r = L.montarPublico(a, "2026-10-03T10:00:00Z");
  var epic = r.roteiro.filter(function (d) { return d.data === "2027-01-12"; })[0];
  igual(epic.links, [{ texto: "Mapa", url: "https://maps.google.com/x" }]);
  igual(r.roteiro.filter(function (d) { return d.data === "2027-01-11"; })[0].links, []);
});

// ---------- Melhorias 03/10 ----------
teste("S.familiaDe: chefe de família de cada pessoa", function () {
  igual(["Vinicius", "Aline", "Daniel", "Cris", "Bia", "Valen", "", null].map(S.familiaDe),
    ["Vinicius", "Vinicius", "Daniel", "Daniel", "Daniel", "Daniel", "", ""]);
});

teste("S.filtrarPendencias: família vê as suas e as de Ambos; sem quem vê tudo", function () {
  var l = [{ id: "a", responsavel: "Vinicius" }, { id: "b", responsavel: "Daniel" }, { id: "c", responsavel: "Ambos" }];
  igual(S.filtrarPendencias(l, "Aline").map(function (p) { return p.id; }), ["a", "c"]);
  igual(S.filtrarPendencias(l, "Valen").map(function (p) { return p.id; }), ["b", "c"]);
  igual(S.filtrarPendencias(l, null).length, 3);
});

teste("S.proximaData: o mais cedo entre marcos futuros e prazos de pendências abertas", function () {
  var marcos = [{ data: "2026-10-20", texto: "Ingressos" }, { data: "2026-09-01", texto: "passado" }];
  var pend = [{ id: "p1", item: "Cotação minivan", prazo: "2026-10-09", status: "aberta" },
    { id: "p2", item: "Feita", prazo: "2026-10-05", status: "feita" },
    { id: "p3", item: "Sem prazo", prazo: "", status: "aberta" }];
  igual(S.proximaData(marcos, pend, "2026-10-03"), { data: "2026-10-09", texto: "Cotação minivan", pendencia: true });
  igual(S.proximaData(marcos, pend, "2026-10-10"), { data: "2026-10-20", texto: "Ingressos", pendencia: false });
  igual(S.proximaData([], [], "2026-10-10"), null);
  var comHistorico = [{ id: "p4", item: "Combinar a divisão Atualização 22/12: vai pro Splitwise.", prazo: "2026-12-31", status: "aberta" }];
  igual(S.proximaData([], comHistorico, "2026-12-29").texto, "Combinar a divisão");
});

teste("L.lerBlocos agrupa por data, ordena e limpa campos", function () {
  var r = L.lerBlocos([
    ["data", "ordem", "hora", "fim", "tipo", "titulo", "texto", "link"],
    ["2027-01-13", "2", "10:30", "11:30", "atracao", "Berk", "", "http://inseguro.com"],
    ["2027-01-13", "1", "9h", "", "xyz", "Portão", "", "https://ok.com/a"],
    ["2027-01-13", "3", "", "", "planob", "", "sem título", ""],
    ["13/01/2027", "4", "12:00", "", "refeicao", "Almoço", "Berk", ""]
  ]);
  igual(r["2027-01-13"].map(function (b) { return [b.titulo, b.hora, b.tipo, b.link]; }),
    [["Portão", "", "info", "https://ok.com/a"], ["Berk", "10:30", "atracao", ""], ["Almoço", "12:00", "refeicao", ""]]);
  igual(L.lerBlocos([]), {});
});

teste("L.montarPublico anexa blocos ao dia (vazio sem aba)", function () {
  var a = abasFixture();
  igual(L.montarPublico(a, "x").roteiro[0].blocos, []);
  a.blocos = [["data", "ordem", "hora", "fim", "tipo", "titulo", "texto", "link"], ["2027-01-12", "1", "09:00", "", "atracao", "Mario Kart", "", ""]];
  var dia = L.montarPublico(a, "x").roteiro.filter(function (d) { return d.data === "2027-01-12"; })[0];
  igual(dia.blocos.length, 1);
});

teste("SEED_BLOCOS: dias válidos, sem horário encavalado", function () {
  var r = L.lerBlocos(SEED_BLOCOS);
  igual(Object.keys(r).sort(), ["2027-01-13", "2027-01-14", "2027-01-15", "2027-01-17", "2027-01-18", "2027-01-19", "2027-01-20", "2027-01-22", "2027-01-23", "2027-01-24"]);
  igual(Object.keys(r).reduce(function (n, d) { return n + r[d].length; }, 0), SEED_BLOCOS.length - 1);
  Object.keys(r).forEach(function (d) {
    var h = r[d].filter(function (b) { return b.hora; });
    for (var i = 1; i < h.length; i++) verdade(h[i].hora >= (h[i - 1].fim || h[i - 1].hora), d + " " + h[i].titulo);
  });
  SEED_BLOCOS.slice(1).forEach(function (l) { verdade(["logistica", "atracao", "show", "refeicao", "pausa", "compras", "planob", "info"].indexOf(l[4]) >= 0, "tipo " + l[4]); });
});

// ---------- Aba Celular ----------
function celularFixture() {
  return {
    nota: "n",
    grupos: [["agora", "Agora"], ["ate0901", "Até 09/01"], ["viagem", "Na viagem"]],
    pessoas: [
      { id: "ana", nome: "Ana", sistema: "android", tarefas: ["t_tarde", "t_cedo", "t_wallet"], feitas: ["t_cedo"] },
      { id: "beto", nome: "Beto", sistema: null, tarefas: ["t_cedo"], feitas: [] }
    ],
    tarefas: {
      t_cedo: { titulo: "Cedo", grupo: "agora", prazo: "até 16/12", passos: ["X"] },
      t_tarde: { titulo: "Tarde", grupo: "ate0901", prazo: "até 09/01", passos: ["Y"] },
      t_wallet: { titulo: "Wallet", grupo: "agora", prazo: "até 20/12", passos: { android: ["A"], iphone: ["I"] },
        links: [{ texto: "g", url: "u1" }, { texto: "a", url: "u2", sistema: "iphone" }], dependeDe: "t_cedo", depois: "Depois do Cedo" }
    }
  };
}

teste("secoesCelular: ordem dos grupos e só os que têm itens", function () {
  var r = S.secoesCelular(celularFixture(), "ana", "android", []);
  igual(r.map(function (s) { return s.id; }), ["agora", "ate0901"]);
  igual(r[0].titulo, "Agora");
  igual(r[0].itens.map(function (i) { return i.id; }), ["t_cedo", "t_wallet"]);
});

teste("secoesCelular: passos do sistema", function () {
  var c = celularFixture();
  function passos(sis, id) {
    var r = S.secoesCelular(c, "ana", sis, []);
    return r[0].itens.filter(function (i) { return i.id === id; })[0].passos;
  }
  igual(passos("iphone", "t_wallet"), ["I"]);
  igual(passos("android", "t_wallet"), ["A"]);
  igual(passos("iphone", "t_cedo"), ["X"]);
  igual(passos("android", "t_cedo"), ["X"]);
});

teste("secoesCelular: links filtrados por sistema", function () {
  var w = S.secoesCelular(celularFixture(), "ana", "android", [])[0].itens[1];
  igual(w.links.map(function (l) { return l.url; }), ["u1"]);
  var wi = S.secoesCelular(celularFixture(), "ana", "iphone", [])[0].itens[1];
  igual(wi.links.map(function (l) { return l.url; }), ["u1", "u2"]);
  igual(S.secoesCelular(celularFixture(), "ana", "android", [])[0].itens[0].links, []);
});

teste("secoesCelular: feito vem da lista de feitos", function () {
  var r = S.secoesCelular(celularFixture(), "ana", "android", ["t_tarde"]);
  igual(r[0].itens.map(function (i) { return i.feito; }), [false, false]);
  igual(r[1].itens[0].feito, true);
});

teste("secoesCelular: pessoa inexistente", function () {
  igual(S.secoesCelular(celularFixture(), "valen", "android", []), []);
});

teste("secoesCelular: bloqueado até a tarefa anterior ser feita", function () {
  var c = celularFixture();
  igual(S.secoesCelular(c, "ana", "android", [])[0].itens[1].bloqueado, true);
  igual(S.secoesCelular(c, "ana", "android", ["t_cedo"])[0].itens[1].bloqueado, false);
  igual(S.secoesCelular(c, "ana", "android", [])[0].itens[0].bloqueado, false);
  igual(S.secoesCelular(c, "ana", "android", [])[0].itens[1].depois, "Depois do Cedo");
});

teste("feitosIniciais: usa o salvo ou as feitas da pessoa", function () {
  var c = celularFixture();
  igual(S.feitosIniciais(c, "ana", ["x"]), ["x"]);
  igual(S.feitosIniciais(c, "ana", null), ["t_cedo"]);
  igual(S.feitosIniciais(c, "ana", "lixo"), ["t_cedo"]);
  igual(S.feitosIniciais(c, "ana", {}), ["t_cedo"]);
  igual(S.feitosIniciais(c, "valen", null), []);
  var r = S.feitosIniciais(c, "ana", null); r.push("y");
  igual(c.pessoas[0].feitas, ["t_cedo"]);
  var salvo = ["z"], r2 = S.feitosIniciais(c, "ana", salvo); r2.push("w");
  igual(salvo, ["z"]);
});

teste("contatosGrupo: filtra, normaliza e tira a própria pessoa", function () {
  var entrada = [{ nome: "celular Aline", valor: "+55 11 90000-0001" }, { nome: "expedia", valor: "11 4700" },
    { nome: "celular Bia", valor: "123" }, { nome: "celular Vinícius", valor: "+55 (11) 90000-0002" }];
  igual(S.contatosGrupo(entrada, "aline"), [{ nome: "Vinícius", tel: "+5511900000002" }]);
  igual(S.contatosGrupo(entrada, "bia").map(function (c) { return c.nome; }), ["Aline", "Vinícius"]);
  igual(S.contatosGrupo([], "aline"), []);
  igual(S.contatosGrupo(undefined, "aline"), []);
});

teste("vcf: um cartão por pessoa, CRLF e acento", function () {
  igual(S.vcf([{ nome: "Vinícius", tel: "+5511900000002" }]),
    "BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Vinícius\r\nN:;Vinícius;;;\r\nTEL;TYPE=CELL:+5511900000002\r\nEND:VCARD\r\n");
  igual(S.vcf([]), "");
  igual(S.vcf([{ nome: "A", tel: "+1" }, { nome: "B", tel: "+2" }]).match(/BEGIN:VCARD/g).length, 2);
});

teste("CELULAR: toda tarefa citada existe", function () {
  CELULAR.pessoas.forEach(function (p) {
    p.tarefas.concat(p.feitas).forEach(function (id) { verdade(CELULAR.tarefas[id], p.id + ": " + id); });
    p.feitas.forEach(function (id) { verdade(p.tarefas.indexOf(id) >= 0, p.id + " feita fora da lista: " + id); });
  });
});

teste("CELULAR: grupo válido, passos não vazios e dependência da mesma pessoa", function () {
  var grupos = CELULAR.grupos.map(function (g) { return g[0]; });
  Object.keys(CELULAR.tarefas).forEach(function (id) {
    var t = CELULAR.tarefas[id];
    verdade(grupos.indexOf(t.grupo) >= 0, id + " grupo " + t.grupo);
    verdade(t.titulo && t.prazo, id + " sem título ou prazo");
    var lados = Array.isArray(t.passos) ? [t.passos] : [t.passos.android, t.passos.iphone];
    lados.forEach(function (l) { verdade(l && l.length, id + " sem passos"); });
  });
  CELULAR.pessoas.forEach(function (p) {
    p.tarefas.forEach(function (id) {
      var d = CELULAR.tarefas[id].dependeDe;
      if (d) verdade(p.tarefas.indexOf(d) >= 0, p.id + ": " + id + " depende de " + d + " fora da lista");
    });
  });
});

teste("CELULAR: sem Valen e com as 5 pessoas", function () {
  igual(CELULAR.pessoas.map(function (p) { return p.id; }), ["aline", "bia", "cris", "daniel", "vinicius"]);
  igual(CELULAR.pessoas.map(function (p) { return p.sistema; }), ["android", null, null, "iphone", "android"]);
});

teste("CELULAR: sem travessão e sem dado pessoal", function () {
  var t = JSON.stringify(CELULAR);
  verdade(t.indexOf("\u2014") < 0, "travessão");
  verdade(!/\+?55\s?\(?11/.test(t), "telefone");
  verdade(!/@/.test(t), "e-mail");
  verdade(!/\b[A-Z0-9]{6}\b/.test(t), "localizador");
  verdade(!/\d{10,}/.test(t), "número longo");
});

teste("pessoaDaRota: lê a pessoa do endereço #celular-<id>", function () {
  var ids = ["aline", "bia", "cris", "daniel", "vinicius"];
  igual(S.pessoaDaRota("#celular-daniel", ids), "daniel");
  igual(S.pessoaDaRota("#celular", ids), null);
  igual(S.pessoaDaRota("#celular-valen", ids), null);
  igual(S.pessoaDaRota("#roteiro", ids), null);
  igual(S.pessoaDaRota("", ids), null);
});

teste("secoesCelular: imagem com sistema só aparece nesse sistema", function () {
  var c = { grupos: [["agora", "Agora"]], pessoas: [{ id: "x", tarefas: ["t"] }],
    tarefas: { t: { titulo: "T", grupo: "agora", prazo: "p", passos: ["a"],
      imagens: [{ src: "comum.webp" }, { src: "so-android.webp", sistema: "android" }, { src: "so-iphone.webp", sistema: "iphone" }] } } };
  var srcs = function (s) { return S.secoesCelular(c, "x", s, [])[0].itens[0].imagens.map(function (i) { return i.src; }); };
  igual(srcs("android"), ["comum.webp", "so-android.webp"]);
  igual(srcs("iphone"), ["comum.webp", "so-iphone.webp"]);
});

teste("CELULAR: toda imagem tem caminho, descrição e tamanho", function () {
  Object.keys(CELULAR.tarefas).forEach(function (id) {
    (CELULAR.tarefas[id].imagens || []).forEach(function (i) {
      verdade(/^img\/celular\/[a-z0-9-]+\.webp$/.test(i.src), id + ": caminho " + i.src);
      verdade(i.alt && i.alt.length > 10, id + ": descrição");
      verdade(i.w === 540 && i.h > 0, id + ": tamanho");
      verdade(!i.sistema || i.sistema === "android" || i.sistema === "iphone", id + ": sistema");
    });
  });
});

// ---------- Site sem internet (sw.js) ----------
teste("sw.js: guarda todo arquivo que a página usa e toda foto da aba Celular", function () {
  function ler(url) { var x = new XMLHttpRequest(); x.open("GET", url + "?t=" + Date.now(), false); x.send(); verdade(x.status === 200, url + ": " + x.status); return x.responseText; }
  var sw = ler("../sw.js"), pagina = ler("../index.html").replace(/<script>[\s\S]*?<\/script>/g, ""), usados = [], m;
  var re = /(?:src|href)="([^"#]+)"/g;
  while ((m = re.exec(pagina))) usados.push(m[1]);
  Object.keys(CELULAR.tarefas).forEach(function (id) { (CELULAR.tarefas[id].imagens || []).forEach(function (i) { usados.push(i.src); }); });
  verdade(usados.length > 10, "não achou os arquivos da página");
  usados.forEach(function (u) { verdade(sw.indexOf('"' + u + '"') >= 0, "falta no sw.js: " + u); });
  (sw.match(/"[a-z0-9\/-]+\.(?:html|css|js|webp|png|webmanifest)"/g) || []).forEach(function (a) { ler("../" + a.slice(1, -1)); });
});

// ---------- Limite de códigos errados (Apps Script) ----------
teste("L: limite de 10 códigos errados a cada 30 minutos", function () {
  igual([L.LIMITE_FALHAS, L.JANELA_FALHAS_MIN], [10, 30]);
});

teste("L.registrarFalha: conta dentro da janela e recomeça quando ela vence", function () {
  var t0 = 1000000, fim = t0 + L.JANELA_FALHAS_MIN * 60000;
  var e1 = L.registrarFalha(null, t0);
  igual(e1, { inicio: t0, falhas: 1 });
  igual(L.registrarFalha(e1, t0 + 60000), { inicio: t0, falhas: 2 });
  igual(L.registrarFalha({ inicio: t0, falhas: 9 }, fim), { inicio: fim, falhas: 1 }, "janela vencida recomeça do 1");
});

teste("L.bloqueado: trava ao chegar no limite e solta quando a janela vence", function () {
  var t0 = 1000000, fim = t0 + L.JANELA_FALHAS_MIN * 60000;
  igual(L.bloqueado(null, t0), false);
  igual(L.bloqueado({ inicio: t0, falhas: L.LIMITE_FALHAS - 1 }, t0 + 1000), false);
  igual(L.bloqueado({ inicio: t0, falhas: L.LIMITE_FALHAS }, t0 + 1000), true);
  igual(L.bloqueado({ inicio: t0, falhas: L.LIMITE_FALHAS }, fim - 1), true);
  igual(L.bloqueado({ inicio: t0, falhas: L.LIMITE_FALHAS }, fim), false);
});

teste("L.minutosParaLiberar arredonda para cima e nunca dá zero", function () {
  var t0 = 1000000, e = { inicio: t0, falhas: 10 };
  igual(L.minutosParaLiberar(e, t0), 30);
  igual(L.minutosParaLiberar(e, t0 + 29 * 60000 + 1), 1);
  igual(L.minutosParaLiberar(e, t0 + 30 * 60000 - 1), 1);
});

teste("L.lerFalhas aceita só o formato gravado", function () {
  igual(L.lerFalhas(null), null);
  igual(L.lerFalhas("lixo"), null);
  igual(L.lerFalhas('{"inicio":"x","falhas":2}'), null);
  igual(L.lerFalhas(JSON.stringify({ inicio: 5, falhas: 2 })), { inicio: 5, falhas: 2 });
});

teste("L.codigoValido: código do grupo e pessoais valem; errado e vazio não", function () {
  var a = abasPessoais();
  igual(L.codigoValido(a, "orlando2027"), true, "código do grupo tentando a área pessoal não conta como erro");
  igual(L.codigoValido(a, " V-111 "), true);
  igual(L.codigoValido(a, "nada"), false);
  igual(L.codigoValido(a, ""), false, "Valen tem código vazio: vazio nunca vale");
});

teste("S.textoTravado diz quanto falta, no singular e no plural", function () {
  var base = "Muitas tentativas com código errado. Por segurança, a área restrita volta a abrir em ";
  igual(S.textoTravado(1), base + "1 minuto.");
  igual(S.textoTravado(12), base + "12 minutos.");
  igual(S.textoTravado(undefined), base + "alguns minutos.");
});

// ---------- Revisão de UX (14/12/2026) ----------
teste("S.quandoFalta: hoje, amanhã e em N dias", function () {
  igual([S.quandoFalta(0), S.quandoFalta(1), S.quandoFalta(2), S.quandoFalta(27)], ["hoje", "amanhã", "em 2 dias", "em 27 dias"]);
});

teste("S.frases: quebra a nota em frases e respeita as linhas da planilha", function () {
  igual(S.frases("Sair cedo (09/01). Em SFB: retirar a minivan. Custa US$ 1,25. Fim!"),
    ["Sair cedo (09/01).", "Em SFB: retirar a minivan.", "Custa US$ 1,25.", "Fim!"]);
  igual(S.frases("Linha um\nLinha dois. Três"), ["Linha um", "Linha dois.", "Três"]);
  igual(S.frases("Feriado do Martin Luther King Jr. Day lota o parque. Dr. Fulano avisou."),
    ["Feriado do Martin Luther King Jr. Day lota o parque.", "Dr. Fulano avisou."], "abreviação não quebra");
  igual(S.frases("Fecha às 18h. 10h abre o outro."), ["Fecha às 18h.", "10h abre o outro."]);
  igual(S.frases(""), []);
  igual(S.frases(undefined), []);
});

teste("S.separarHistorico: tira o andamento do texto da pendência", function () {
  igual(S.separarHistorico("Ver datas do evento e decidir Checado 04/12: nada ainda. Continua aberta até 15/12: olhar de novo."),
    { item: "Ver datas do evento e decidir", historico: ["Checado 04/12: nada ainda. Continua aberta até 15/12: olhar de novo."] });
  igual(S.separarHistorico("Levar o CIVP. Atualização 03/12: a Arajet não confirma. Feito em parte 04/12: metade feita."),
    { item: "Levar o CIVP.", historico: ["Atualização 03/12: a Arajet não confirma.", "Feito em parte 04/12: metade feita."] });
  igual(S.separarHistorico("Comprar a mala (ida 10/01: conferir peso)"), { item: "Comprar a mala (ida 10/01: conferir peso)", historico: [] });
  igual(S.separarHistorico("Atualização 03/12: só andamento"), { item: "Atualização 03/12: só andamento", historico: [] }, "sem item antes: não separa");
});

teste("S.siteDoLink: nome do site sem www, vazio se não for link", function () {
  igual(S.siteDoLink("https://www.universalorlando.com/web/en/us?x=1"), "universalorlando.com");
  igual(S.siteDoLink("http://disneyworld.disney.go.com:443/pt-br/"), "disneyworld.disney.go.com");
  igual(S.siteDoLink("não é link"), "");
});

teste("S.dividirSemanas: esconde só as semanas que já acabaram", function () {
  var sem = [["2026-10-26"], ["2026-11-02"], ["2026-11-09"]];
  igual(S.dividirSemanas(sem, "2026-10-01"), { passadas: [], restantes: [0, 1, 2] }, "antes de começar");
  igual(S.dividirSemanas(sem, "2026-11-08"), { passadas: [0], restantes: [1, 2] }, "domingo ainda é da semana 2");
  igual(S.dividirSemanas(sem, "2026-11-09"), { passadas: [0, 1], restantes: [2] });
  igual(S.dividirSemanas(sem, "2026-12-14"), { passadas: [], restantes: [0, 1, 2] }, "tudo acabou: mostra todas");
});
