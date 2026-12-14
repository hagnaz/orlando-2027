/**
 * Rede, cache offline e preferências do aparelho.
 * Nenhum dado da viagem fica no código: tudo vem do Apps Script.
 */
var API = (function () {
  var APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyvf_s24W6gDFzdHkGywYvgH8SpSIqOct3dhxRK3avWWMLz71OKkmCW55K6T9dL065acg/exec";
  var TIMEOUT_MS = 25000;
  var CHAVES = { publico: "o27_publico", privado: "o27_privado", codigo: "o27_codigo", quem: "o27_quem", pessoal: "o27_pessoal", rascunhos: "o27_rascunhos" };

  function ler(chave) {
    try { var v = localStorage.getItem(chave); return v ? JSON.parse(v) : null; } catch (e) { return null; }
  }
  function gravar(chave, valor) {
    try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) { /* sem storage: segue sem cache */ }
  }
  function apagar(chave) {
    try { localStorage.removeItem(chave); } catch (e) { /* idem */ }
  }

  function demo() { return /[?&]demo=1/.test(location.search) && typeof DEMO !== "undefined"; }

  function buscar(url, opcoes) {
    if (APPS_SCRIPT_URL.indexOf("__") === 0) return Promise.reject(new Error("sem-url"));
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, TIMEOUT_MS);
    var o = opcoes || {};
    if (ctrl) o.signal = ctrl.signal;
    return fetch(url, o).then(function (r) {
      clearTimeout(timer);
      if (!r.ok) throw new Error("http-" + r.status);
      return r.json();
    }, function (e) { clearTimeout(timer); throw e; });
  }

  // Tenta a rede; se falhar, devolve o cache marcado como offline.
  function comCache(chave, url) {
    return buscar(url).then(function (dados) {
      if (dados && dados.ok) gravar(chave, { salvoEm: new Date().toISOString(), dados: dados });
      return { dados: dados, offline: false };
    }).catch(function () {
      var c = ler(chave);
      if (c) return { dados: c.dados, offline: true, salvoEm: c.salvoEm };
      throw new Error("sem-cache");
    });
  }

  // Com algo salvo: devolve o salvo na hora e atualiza em segundo plano (aoAtualizar recebe o resultado).
  // Assim o servidor lento na primeira chamada do dia não vira "sem conexão".
  function buscarPublico(aoAtualizar) {
    if (demo()) return Promise.resolve({ dados: DEMO.publico, offline: false });
    var url = APPS_SCRIPT_URL + "?acao=publico";
    var c = ler(CHAVES.publico);
    if (!c || !c.dados || !c.dados.ok) return comCache(CHAVES.publico, url);
    buscar(url).then(function (dados) {
      if (!dados || !dados.ok) return;
      gravar(CHAVES.publico, { salvoEm: new Date().toISOString(), dados: dados });
      if (aoAtualizar) aoAtualizar({ dados: dados, offline: false });
    }).catch(function () {
      if (aoAtualizar) aoAtualizar({ dados: c.dados, offline: true, salvoEm: c.salvoEm });
    });
    return Promise.resolve({ dados: c.dados, offline: false, doCache: true });
  }

  // Servidor travado por excesso de códigos errados: quem já tem a cópia deste mesmo código continua vendo a cópia.
  function copiaSeTravado(dados, chave, codigo) {
    if (!dados || dados.erro !== "bloqueado") return null;
    var c = ler(chave);
    return c && ler(CHAVES.codigo) === codigo ? { dados: c.dados, offline: true, salvoEm: c.salvoEm, travado: dados.minutos || 0 } : null;
  }

  function buscarPrivado(codigo) {
    if (demo()) {
      var ok = codigo && codigo.trim().toLowerCase() === "demo";
      return Promise.resolve({ dados: ok ? DEMO.privado : { ok: false, erro: "codigo" }, offline: false });
    }
    return buscar(APPS_SCRIPT_URL + "?acao=privado&codigo=" + encodeURIComponent(codigo)).then(function (dados) {
      if (dados && dados.ok) gravar(CHAVES.privado, { salvoEm: new Date().toISOString(), dados: dados });
      return copiaSeTravado(dados, CHAVES.privado, codigo) || { dados: dados, offline: false };
    }).catch(function () {
      // offline: só usa o cache se este aparelho já tem o código salvo
      var c = ler(CHAVES.privado);
      if (c && ler(CHAVES.codigo)) return { dados: c.dados, offline: true, salvoEm: c.salvoEm };
      throw new Error("sem-cache");
    });
  }

  function buscarPessoal(codigo) {
    if (demo()) {
      var ok = codigo && codigo.trim().toLowerCase() === "demo";
      return Promise.resolve({ dados: ok ? DEMO.pessoal : { ok: false, erro: "codigo" }, offline: false });
    }
    return buscar(APPS_SCRIPT_URL + "?acao=pessoal&codigo=" + encodeURIComponent(codigo)).then(function (dados) {
      if (dados && dados.ok) gravar(CHAVES.pessoal, { salvoEm: new Date().toISOString(), dados: dados });
      return copiaSeTravado(dados, CHAVES.pessoal, codigo) || { dados: dados, offline: false };
    }).catch(function () {
      var c = ler(CHAVES.pessoal);
      if (c && ler(CHAVES.codigo)) return { dados: c.dados, offline: true, salvoEm: c.salvoEm };
      throw new Error("sem-cache");
    });
  }

  function gravarPessoal(acao, dados) {
    if (demo()) {
      if (acao === "item_novo") return Promise.resolve({ ok: true, item: { id: "d" + Date.now(), categoria: dados.categoria || "Outros", texto: dados.texto, feito: false, ordem: 9999 } });
      if (acao === "nota_salvar") return Promise.resolve({ ok: true, nota: { texto: dados.texto, salvo_em: "" } });
      return Promise.resolve({ ok: true });
    }
    var corpo = { acao: acao, codigo: ler(CHAVES.codigo) };
    Object.keys(dados || {}).forEach(function (k) { corpo[k] = dados[k]; });
    return buscar(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(corpo)
    }).then(function (r) {
      if (!r || !r.ok) { var e = new Error((r && r.erro) || "falhou"); e.codigo = r && r.erro; e.minutos = r && r.minutos; throw e; }
      return r;
    });
  }

  function marcar(id, status, quem) {
    if (demo()) return Promise.resolve({ ok: true });
    // text/plain evita preflight de CORS no Apps Script
    return buscar(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ acao: "marcar", id: id, status: status, quem: quem })
    }).then(function (r) {
      if (!r || !r.ok) throw new Error((r && r.erro) || "falhou");
      return r;
    });
  }

  return {
    buscarPublico: buscarPublico, buscarPrivado: buscarPrivado, marcar: marcar,
    buscarPessoal: buscarPessoal, gravarPessoal: gravarPessoal,
    codigo: function () { return ler(CHAVES.codigo); },
    salvarCodigo: function (c) { gravar(CHAVES.codigo, c); },
    esquecerCodigo: function () { apagar(CHAVES.codigo); apagar(CHAVES.privado); apagar(CHAVES.pessoal); apagar(CHAVES.rascunhos); },
    // Nota digitada e ainda não salva: fica no aparelho até salvar ou sair.
    rascunhos: function () { var r = ler(CHAVES.rascunhos); return r && typeof r === "object" ? r : {}; },
    salvarRascunhos: function (r) { if (Object.keys(r).length) gravar(CHAVES.rascunhos, r); else apagar(CHAVES.rascunhos); },
    quem: function () { return ler(CHAVES.quem); },
    salvarQuem: function (q) { gravar(CHAVES.quem, q); },
    // Aba Celular: marcações e sistema escolhido ficam só neste aparelho (esquecerCodigo não apaga).
    celularFeitos: function (pessoaId) { return ler("o27_celular_" + pessoaId); },
    salvarCelularFeitos: function (pessoaId, ids) { gravar("o27_celular_" + pessoaId, ids); },
    celularSistema: function (pessoaId) { var s = ler("o27_sistema_" + pessoaId); return s === "android" || s === "iphone" ? s : null; },
    salvarCelularSistema: function (pessoaId, s) { gravar("o27_sistema_" + pessoaId, s); },
    // Contatos que vieram da Restrita neste aparelho (área pessoal primeiro, depois o código do grupo).
    contatosEmCache: function () {
      var c = ler(CHAVES.pessoal);
      if (c && c.dados && c.dados.contatos && c.dados.contatos.length) return c.dados.contatos;
      c = ler(CHAVES.privado);
      return c && c.dados && c.dados.contatos ? c.dados.contatos : [];
    },
    atualizarCachePublico: function (dados) {
      gravar(CHAVES.publico, { salvoEm: new Date().toISOString(), dados: dados });
    },
    atualizarCachePessoal: function (dados) {
      gravar(CHAVES.pessoal, { salvoEm: new Date().toISOString(), dados: dados });
    }
  };
})();
