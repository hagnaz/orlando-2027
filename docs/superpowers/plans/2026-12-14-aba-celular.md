# Aba "Celular" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Uma aba pública `#celular` no site Orlando 2027 com a lista de cada pessoa (Aline, Bia, Cris, Daniel, Vinicius) do que fazer no próprio celular, com passos, imagens e marcação salva no aparelho.

**Architecture:** Igual à aba Preparo: dados num arquivo só de conteúdo (`celular.js`), lógica pura testável em `logica.js` (objeto `S`), tela em `app.js`. Marcações e escolhas ficam no `localStorage` via `api.js`. Telefones do grupo só chegam pelo cache da área Restrita (planilha, `contato_celular_*`), nunca no código público.

**Tech Stack:** HTML/CSS/JS sem build, ES5 (`var`, `function`), GitHub Pages, testes em `tests/testes.html` (harness `teste`/`igual`/`verdade`), servidor local `python -m http.server 8765 --bind 127.0.0.1` na raiz do repositório (já rodando nesta sessão).

**Spec:** `docs/superpowers/specs/2026-12-14-aba-celular-design.md` (aprovado em 14/12/2026). As listas de cada pessoa, a base e as regras de texto vêm de lá.

## Global Constraints

- Texto da tela em português do Brasil, segunda pessoa ("Entre com a sua conta"), **sem travessão (caractere U+2014)**, botão diz o que faz.
- Nada de dado pessoal em arquivo público: sem telefone, e-mail, código de reserva, número de ingresso, QR, nome completo em imagem. Telefones só em `*.local.js` (fora do git) e na planilha.
- Todo texto entra por `textContent` (nunca `innerHTML`), como no resto do `app.js`.
- Estilo de código do repositório: ES5, `var`, funções nomeadas, helper `el(tag, props, filhos)`.
- Imagens: WebP em `img/celular/`, até ~150 KB cada, `loading="lazy"`, com `width`, `height` e `alt`.
- **Sem commit e sem push** sem pedido do Vinicius (regra dele). Cada tarefa termina num ponto de conferência, não num commit.
- Itens não confirmados levam "(a confirmar)" no texto.

## Review Focus

1. Menu de baixo com 6 itens num celular de 360 a 390 px: rótulos ("Pendências", "Celular") não podem cortar nem sobrepor. Conferido no Task 3, passo de screenshot.
2. `localStorage` indisponível (aba anônima, cota cheia): a aba abre, marca na tela e só não lembra depois. Teste de `feitosIniciais` com salvo inválido no Task 1 e conferência manual no Task 3.
3. Aparelho sem "Quem é você?" respondido, ou respondido como Valen: mostra a escolha de nome, sem erro. Conferido no Task 3.
4. Contatos ausentes, sem `contato_celular_*` ou com telefone mal formatado: nada de botão quebrado; aparece a dica da Restrita. Nome com acento no `.vcf` (charset UTF-8). Testes no Task 1.
5. Foto de tela com dado pessoal escapando (nome, e-mail, QR, número de ingresso): cada imagem é olhada a olho no Task 5 antes de entrar no `celular.js`.

---

### Task 1: Lógica pura da aba

**Files:**
- Modify: `logica.js` (novas funções dentro do IIFE de `S` e no `return`)
- Test: `tests/testes.js` (testes novos no fim), `tests/testes.html` (carregar `../celular.js` depois de `../logica.js`, já para o Task 2)

**Interfaces:**
- Produces:
  - `S.secoesCelular(celular, pessoaId, sistema, feitos)` → `[{ id, titulo, itens: [{ id, titulo, prazo, passos: string[], imagens: [{src, alt, w, h}], links: [{texto, url}], depois, botao, feito: bool, bloqueado: bool }] }]`. Seções na ordem de `celular.grupos`, só as que têm itens; itens na ordem da lista da pessoa; `passos` já filtrados pelo `sistema` (`"android"` ou `"iphone"`); `links` sem `sistema` ou com o mesmo `sistema`; `feito` = id está em `feitos`; `bloqueado` = a tarefa tem `dependeDe` (id de outra tarefa da mesma pessoa) e esse id não está em `feitos`. Pessoa inexistente → `[]`.
  - `S.feitosIniciais(celular, pessoaId, salvo)` → `string[]`: se `salvo` é array, devolve cópia dele; senão, cópia de `pessoa.feitas` (ou `[]`).
  - `S.contatosGrupo(contatos, eu)` → `[{ nome, tel }]`: só entradas com `nome` que começa por `"celular "` (o Apps Script transforma `contato_celular_Aline` em `"celular Aline"`); `nome` = o resto; `tel` = `"+"` + só os dígitos do `valor`; descarta `tel` com menos de 12 dígitos e o próprio `eu` (comparação sem diferenciar maiúsculas); ordem alfabética por `nome`.
  - `S.vcf(lista)` → texto vCard 3.0, um cartão por pessoa, linhas `BEGIN:VCARD`, `VERSION:3.0`, `FN:<nome>`, `N:;<nome>;;;`, `TEL;TYPE=CELL:<tel>`, `END:VCARD`, separadas por `\r\n`.
- Formato do `celular` (o Task 2 cria o real): `{ nota, grupos: [[id, titulo], ...], pessoas: [{ id, nome, sistema: "android"|"iphone"|null, tarefas: [ids], feitas: [ids] }], tarefas: { id: { titulo, grupo, prazo, passos: string[] | { android: string[], iphone: string[] }, imagens?, links?, depois?, dependeDe?, botao? } } }`. `depois` é o texto mostrado ("Depois que o Vinicius mandar o convite"); `dependeDe` só existe quando a tarefa anterior é da mesma pessoa.

- [ ] **Step 1: Escrever os testes que falham** em `tests/testes.js`, com um fixture `celularFixture()` próprio (2 grupos, 1 pessoa Android com 3 tarefas, 1 pessoa sem sistema):
  - `teste("secoesCelular: ordem dos grupos e só os que têm itens")`: pessoa com tarefas nos grupos `ate0901` e `agora` (nessa ordem na lista) → `igual(r.map(s => s.id), ["agora", "ate0901"])`.
  - `teste("secoesCelular: passos do sistema")`: tarefa com `passos: { android: ["A"], iphone: ["I"] }` → com `"iphone"` dá `["I"]`; tarefa com `passos: ["X"]` dá `["X"]` nos dois.
  - `teste("secoesCelular: links filtrados por sistema")`: links `[{texto:"g", url:"u1"}, {texto:"a", url:"u2", sistema:"iphone"}]` → com `"android"` só `u1`.
  - `teste("secoesCelular: feito vem da lista de feitos")` e `teste("secoesCelular: pessoa inexistente")` → `[]`.
  - `teste("secoesCelular: bloqueado até a tarefa anterior ser feita")`: tarefa `b` com `dependeDe: "a"` → `bloqueado: true` com `feitos = []` e `false` com `feitos = ["a"]`; tarefa sem `dependeDe` → `false`.
  - `teste("feitosIniciais: usa o salvo ou as feitas da pessoa")`: salvo `["x"]` → `["x"]`; salvo `null`, `"lixo"` ou `{}` → `pessoa.feitas`; devolve cópia (alterar o resultado não muda o fixture).
  - `teste("contatosGrupo: filtra, normaliza e tira a própria pessoa")`: entrada `[{nome:"celular Aline", valor:"+55 11 90000-0001"}, {nome:"expedia", valor:"11 4700"}, {nome:"celular Bia", valor:"123"}, {nome:"celular Vinícius", valor:"+55 (11) 90000-0002"}]`, `eu = "aline"` → `[{nome:"Vinícius", tel:"+5511900000002"}]`. Lista vazia ou `undefined` → `[]`.
  - `teste("vcf: um cartão por pessoa, CRLF e acento")`: `S.vcf([{nome:"Vinícius", tel:"+5511900000002"}])` igual a `"BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Vinícius\r\nN:;Vinícius;;;\r\nTEL;TYPE=CELL:+5511900000002\r\nEND:VCARD\r\n"`.

- [ ] **Step 2: Rodar e ver falhar.** Abrir `http://127.0.0.1:8765/tests/testes.html`. Esperado: os testes novos em FALHA com "S.secoesCelular is not a function" (e parecidos); os 42 antigos continuam OK.

- [ ] **Step 3: Implementar** as quatro funções em `logica.js` com as assinaturas acima e acrescentar ao `return` de `S`.

- [ ] **Step 4: Rodar de novo.** Esperado: `N passaram, 0 falharam`.

- [ ] **Step 5: Conferência.** `git diff --stat` mostra só `logica.js`, `tests/testes.js` e `tests/testes.html`. Sem commit.

---

### Task 2: Conteúdo (`celular.js`)

**Files:**
- Create: `celular.js` (raiz, ao lado de `preparo.js`)
- Test: `tests/testes.js` (testes de integridade do `CELULAR`)

**Interfaces:**
- Consumes: formato do `celular` do Task 1.
- Produces: `var CELULAR` global com:
  - `nota: "Se o seu celular não tiver NFC, avise o Vinicius ou o Daniel."`
  - `grupos: [["agora", "Agora (até 20/12)"], ["ate0901", "Até 09/01"], ["viagem", "Na viagem"]]`
  - `pessoas` em ordem alfabética: `aline` (android), `bia` (null), `cris` (null), `daniel` (iphone), `vinicius` (android). Sem Valen.
  - `tarefas` com as listas do spec, seção "As listas", em segunda pessoa. Ids compartilhados onde o texto é igual para todos: `maps`, `tradutor`, `contatos` (com `botao: "contatos"`), `emergencia`, `documentos`, `espaco`, `local_grupo`, `febre`. Ids por pessoa onde o texto muda (ex.: `disney_aline`, `magicmobile_daniel`, `convite_cris`, `aceitar_convite_cris`). `vinicius.feitas = ["magicmobile_vinicius", "maps", "tradutor"]`.
  - Tarefas que dependem de outra levam `depois` (texto curto, ex.: `"Depois que o Vinicius mandar o convite"`) e, se a outra é da mesma pessoa, `dependeDe` com o id dela (ex.: `magicmobile_aline` depende de `disney_aline`).
  - `passos` como `{ android, iphone }` quando o caminho muda (Wallet, informações médicas, contatos); senão array.
  - `imagens: []` por enquanto (o Task 5 preenche). `links` com os guias oficiais (Apple Ficha Médica, Google Maps offline, Disney MagicMobile), marcando `sistema` quando for de um só.

- [ ] **Step 1: Escrever os testes de integridade que falham** (`tests/testes.js`):
  - `teste("CELULAR: toda tarefa citada existe")`: para cada pessoa, cada id de `tarefas` e de `feitas` existe em `CELULAR.tarefas`.
  - `teste("CELULAR: grupo válido e passos não vazios")`: todo `grupo` está em `CELULAR.grupos`; `passos` (array ou os dois lados do objeto) com pelo menos 1 item.
  - `teste("CELULAR: sem Valen e com as 5 pessoas")`: ids `["aline","bia","cris","daniel","vinicius"]`.
  - `teste("CELULAR: sem travessão e sem dado pessoal")`: `JSON.stringify(CELULAR)` não contém `"\u2014"`, não casa `/\+?55\s?\(?11/` (telefone), `/@/` (e-mail), `/\b[A-Z0-9]{6}\b/` (localizador de 6 letras e números; os reais ficam só na área Restrita, aba Reservas) nem `/\d{10,}/` (número de ingresso ou confirmação).

- [ ] **Step 2: Rodar e ver falhar** (`CELULAR is not defined`).

- [ ] **Step 3: Conferir a janela do check-in da Arajet** no site oficial da Arajet (FAQ ou página de check-in). Se achar, o texto da tarefa `checkin_arajet` diz o prazo certo; se não, "abre 24 a 48 h antes do voo (a confirmar)".

- [ ] **Step 4: Escrever o `celular.js`** com as listas do spec, item por item, nos grupos e prazos do spec.

- [ ] **Step 5: Rodar.** Esperado: `N passaram, 0 falharam`.

- [ ] **Step 6: Conferência de conteúdo.** Cada item numerado do spec vira uma tarefa, e os itens agrupados do spec ("Contatos, informações médicas, fotos dos documentos, 20 GB") viram uma tarefa cada. Vinicius: 12 itens mais 3 já feitos. Conferir pessoa por pessoa contra o spec. `grep -nP "\x{2014}" celular.js` vazio.

---

### Task 3: A tela (`#celular`)

**Files:**
- Modify: `index.html` (link no menu depois de Preparo: `<a href="#celular" data-rota="celular"><span class="ico" aria-hidden="true">📱</span><span>Celular</span></a>`; `<script src="celular.js"></script>` antes de `api.js`)
- Modify: `app.js` (`telaCelular()`, `rotaAtual()` aceita `"celular"`, `renderizar()` desenha `celular` **antes** do `if (!estado.publico) return;`, porque a aba não depende da planilha)
- Modify: `api.js` (preferências da aba)
- Modify: `style.css` (`.nav` com `repeat(6, 1fr)`; estilos da aba)

**Interfaces:**
- Consumes: `S.secoesCelular`, `S.feitosIniciais` (Task 1), `CELULAR` (Task 2), `API.quem()`.
- Produces (em `api.js`, no objeto devolvido):
  - `celularFeitos(pessoaId)` → array salvo ou `null` (chave `o27_celular_<pessoaId>`).
  - `salvarCelularFeitos(pessoaId, ids)`.
  - `celularSistema(pessoaId)` → `"android"`, `"iphone"` ou `null` (chave `o27_sistema_<pessoaId>`); `salvarCelularSistema(pessoaId, s)`.
  - `esquecerCodigo()` **não** apaga essas chaves.

- [ ] **Step 1: Implementar a tela** em `app.js`:
  - Pessoa: `estado.celularPessoa`; na primeira vez, o id em minúsculas de `API.quem()` se existir em `CELULAR.pessoas`; senão nenhuma.
  - Topo: cartão com rótulo "Celular", título "O que fazer no seu celular", parágrafo com `CELULAR.nota`.
  - Nomes como botões `.abas` (mesmo padrão `role="tab"`/`aria-selected` da tela de Pendências). Sem pessoa: "Escolha o seu nome para ver a sua lista."
  - Pessoa com `sistema: null`: abas "Android | iPhone", lembrando a escolha; padrão `"android"`.
  - Linha "X de Y feitos".
  - Para cada seção: `h2` com o título; cada item é um `li` com o botão `.pendencia` (caixa, título, `.meta` com o prazo e o `depois`; classe `bloqueado` com opacidade menor quando `bloqueado`, mas ainda clicável) e um `details` "Como fazer" com `ol` dos passos, as imagens, os links (`target="_blank" rel="noopener"`, texto terminado em " (abre em outra aba)" para leitor de tela via `aria-label`) e, se `botao === "contatos"`, o bloco do Task 4.
  - Tocar no botão alterna o feito, salva com `API.salvarCelularFeitos` e redesenha mantendo abertos os `details` que estavam abertos (`estado.celularAbertos`).
- [ ] **Step 2: Rota e menu** (`index.html`, `rotaAtual`, `renderizar`, `.nav` com 6 colunas).
- [ ] **Step 3: Conferir no navegador** em `http://127.0.0.1:8765/#celular`:
  - Desktop e iframe de 390 px (auxiliar em `pasta temporária fora do repositório`): `scrollWidth === clientWidth`; menu de 6 itens sem rótulo cortado (Review Focus 1).
  - Sem `o27_quem`, e com `o27_quem = "Valen"`: aparece a escolha de nome (Review Focus 3).
  - Vinicius abre com 3 itens já marcados; desmarcar, recarregar e continuar desmarcado.
  - Cris: trocar para iPhone muda os passos da Wallet; recarregar mantém iPhone.
  - Com `localStorage` bloqueado (aba anônima ou `Storage.prototype.setItem` jogando erro pelo console): a tela abre e marca, sem erro no console (Review Focus 2).
  - As outras abas (Hoje, Roteiro, Pendências, Preparo, Restrita) continuam abrindo.
- [ ] **Step 4: Rodar `tests/testes.html`.** Esperado: `0 falharam`.

---

### Task 4: Contatos do grupo

**Files:**
- Modify: `api.js` (`contatosEmCache()`)
- Modify: `app.js` (bloco do botão na tarefa `contatos`)
- Create: `apps-script/Atualiza-contatos-grupo.local.js` (fora do git pelo `*.local.js`)

**Interfaces:**
- Consumes: `S.contatosGrupo`, `S.vcf` (Task 1).
- Produces: `API.contatosEmCache()` → o array `contatos` do cache `o27_pessoal` (`.dados.contatos`) ou, se não houver, do `o27_privado`; `[]` se nenhum.

- [ ] **Step 1: Script da planilha** `atualizar_contatos_grupo()`: grava na aba `config` as chaves `contato_celular_Aline`, `contato_celular_Bia`, `contato_celular_Cris`, `contato_celular_Daniel`, `contato_celular_Vinicius` com os telefones de `prototipos/celular/contatos.local.js` (o do Vinicius é `+5511900000002`). Usa um `definirConfig_` próprio (mesmo corpo dos outros scripts: acha a chave e sobrescreve, ou acrescenta no fim, em texto `@`). Rodar duas vezes não duplica. Cabeçalho com "Como rodar", igual aos outros.
- [ ] **Step 2: Bloco na tela.** Na tarefa `contatos`: com `S.contatosGrupo(API.contatosEmCache(), pessoaId)` não vazio, botão "Baixar contatos" que baixa `contatos-orlando.vcf` (`Blob` com `type: "text/vcard;charset=utf-8"`) e lista os nomes que entram. Vazio: "Entre na área Restrita uma vez neste celular para liberar o botão." com link para `#reservas`.
- [ ] **Step 3: Conferir no navegador** com um cache falso no console (`localStorage.setItem("o27_pessoal", JSON.stringify({salvoEm:"", dados:{contatos:[{nome:"celular Aline", valor:"+55 11 90000-0001"}, {nome:"celular Daniel", valor:"+55 11 90000-0003"}]}}))`): como Aline, o botão lista só Daniel e o `.vcf` baixado abre com acento certo; sem cache, aparece a dica (Review Focus 4). Apagar o cache falso depois.

---

### Task 5: Fotos de tela e conferência dos menus

**Files:**
- Create: `img/celular/*.webp`
- Modify: `celular.js` (`imagens` e, se preciso, `passos`)
- Scratch: capturas brutas em `pasta temporária fora do repositório` (nunca no repositório)

**Interfaces:**
- Consumes: ids de tarefa do Task 2. Cada imagem entra como `{ src: "img/celular/<id>-<n>.webp", alt, w, h }`.

- [ ] **Step 1: Convite da Cris (spec, "A conferir" 1).** Com o celular do Vinicius desbloqueado (por ADB), abrir no My Disney Experience a Família e Amigos, perfil da Cris, e ver se existe a opção de convidar a ligar conta própria. **Só olhar, não enviar.** Se não existir: tirar `convite_cris` do Vinicius e as tarefas de conta e MagicMobile da Cris; a Cris recebe a tarefa de app só para filas e mapa, como a Bia; ajustar o spec na seção "A base".
- [ ] **Step 2: Capturar** com `adb exec-out screencap -p` as telas: Disney (My Tickets & Passes; Set Up MagicMobile; Família e Amigos), Universal (ingressos), Google Maps (Mapas off-line; Compartilhar local), Tradutor (Idiomas baixados), Meu SUS (Vacinas), Configurações (Informações médicas). Conferir que o caminho de menu de cada passo no `celular.js` bate com a tela; corrigir o texto se não bater (spec, "A conferir" 3). Não tocar em nada que envie, compartilhe ou altere.
- [ ] **Step 3: Cobrir e reduzir** com Python (Pillow): cortar a barra de status, cobrir com retângulo sólido toda área com nome, e-mail, foto de perfil, QR, código de barras, número de ingresso ou reserva; largura 540 px; WebP qualidade ~75; até ~150 KB.
- [ ] **Step 4: Olhar cada imagem a olho** (Read da imagem) antes de copiar para `img/celular/` (Review Focus 5). Imagem com qualquer dado pessoal visível volta para o Step 3.
- [ ] **Step 5: Ligar no `celular.js`** e conferir na tela que as imagens carregam só ao abrir "Como fazer". Rodar `tests/testes.html`: `0 falharam`.

---

### Task 6: Revisão final e entrega

**Files:**
- Delete: `prototipos/celular/` (não está no git) depois da aprovação do Vinicius na tela
- Modify: memória `project-viagem-orlando-2027.md` e nota da vault `Orlando 2027 - Site da Viagem.md` (uma linha cada sobre a aba)

- [ ] **Step 1: Checklist da skill design-web** (`references/checklist.md`) na aba nova; corrigir o que falhar.
- [ ] **Step 2: Varredura de privacidade** nos arquivos públicos novos ou alterados: `git diff` e `git status` sem `*.local.js`; `grep -rnE "\+?55 ?\(?11|@|[A-Z0-9]{6}|[0-9]{10,}" celular.js` vazio; nenhuma imagem com dado pessoal (já olhadas no Task 5).
- [ ] **Step 3: Screenshots finais** (390 px e desktop) para o Vinicius validar localmente em `http://127.0.0.1:8765/#celular`.
- [ ] **Step 4: Entregar ao Vinicius:** o que foi feito, o que rodar no Apps Script (`Atualiza-contatos-grupo.local.js` e, se ainda não rodou, `Atualiza-dia11-cartoes.local.js`), o que ficou "(a confirmar)" e o pedido de OK para commit e push. Só depois do OK: apagar `prototipos/celular` e publicar.
