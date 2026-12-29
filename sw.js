/**
 * Deixa o site abrir sem internet: guarda no aparelho a página, o visual e as fotos de tela.
 * Os dados da viagem (planilha) não passam por aqui: o api.js guarda a última cópia no localStorage.
 *
 * Como funciona: abre na hora pela cópia guardada e, com internet, busca a versão nova por trás.
 * Por isso uma publicação nova aparece na segunda vez que a pessoa abre o site.
 * Arquivo novo no site entra em NUCLEO ou FOTOS (tests/testes.html avisa se faltar).
 */
var CACHE = "o27-site-v1";
var NUCLEO = ["index.html", "style.css", "logica.js", "preparo.js", "celular.js", "api.js", "app.js", "manifest.webmanifest",
  "img/icone-180.png", "img/icone-192.png", "img/icone-512.png"];
var FOTOS = ["img/celular/disney-menu-ingressos.webp", "img/celular/disney-menu-magicmobile.webp",
  "img/celular/disney-magicmobile-inicio.webp", "img/celular/disney-magicmobile-quem.webp", "img/celular/universal-perfil.webp",
  "img/celular/maps-menu.webp", "img/celular/maps-area-orlando.webp", "img/celular/tradutor-menu.webp",
  "img/celular/tradutor-idiomas.webp", "img/celular/samsung-emergencia.webp"];

function endereco(arquivo) { return new URL(arquivo, self.registration.scope).href; }

// Busca tudo antes de gravar: ou troca a versão inteira ou não troca nada (sinal ruim não deixa meia versão).
function guardar(arquivos) {
  return Promise.all(arquivos.map(function (a) {
    return fetch(endereco(a), { cache: "no-cache" }).then(function (r) {
      if (!r.ok || r.redirected) throw new Error(a + ": " + r.status);
      return r;
    });
  })).then(function (respostas) {
    return caches.open(CACHE).then(function (c) {
      return Promise.all(respostas.map(function (r, i) { return c.put(endereco(arquivos[i]), r); }));
    });
  });
}

self.addEventListener("install", function (ev) {
  ev.waitUntil(guardar(NUCLEO.concat(FOTOS)).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (ev) {
  // O endereço github.io é dividido com outros sites: só apaga caches deste.
  ev.waitUntil(caches.keys().then(function (nomes) {
    return Promise.all(nomes.filter(function (n) { return n.indexOf("o27-") === 0 && n !== CACHE; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (ev) {
  if (ev.request.method !== "GET") return;
  var url = ev.request.url.split(/[?#]/)[0];
  if (url === self.registration.scope) url = endereco("index.html");
  if (NUCLEO.concat(FOTOS).map(endereco).indexOf(url) < 0) return; // planilha, testes e demo seguem direto pela rede
  ev.respondWith(caches.open(CACHE).then(function (c) { return c.match(url); }).then(function (guardado) {
    return guardado || fetch(ev.request);
  }));
  if (ev.request.mode === "navigate") ev.waitUntil(guardar(NUCLEO).catch(function () { /* sem sinal: fica a versão guardada */ }));
});
