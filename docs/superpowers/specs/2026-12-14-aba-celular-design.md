# Aba "Celular" no site Orlando 2027: design

Data: 14/12/2026. Pedido do Vinicius: uma aba pública com o que cada pessoa faz no próprio celular antes da viagem, com imagem de como fazer. Substitui o protótipo `prototipos/celular`, rejeitado por andar em círculos: as tarefas eram decididas uma a uma, sem a base fechada. Aqui a base vem primeiro e as listas saem dela.

## Objetivo

Aline, Bia, Cris, Daniel e Vinicius abrem o site e veem só a própria lista, ordenada pelo prazo, com passos curtos e imagem. A Valen não tem celular e não tem lista: o que é dela fica com o Daniel e a Cris. Sucesso: no dia 10/01, cada um entra nos parques pelo próprio celular ou pelo cartão físico, sem ninguém depender do celular de outra pessoa nem de senha mandada no grupo.

**Fora do escopo:** chip e eSIM (decisão do Vinicius), itens que já estão na aba Pendências, mala e compras.

**O que faria isso dar errado mesmo funcionando:** qualquer dado pessoal na parte pública (nome em print, e-mail, código de reserva, QR de ingresso, telefone). Passo que diga algo que a gente não conferiu: o que não estiver confirmado leva "(a confirmar)".

## A base (decidida em conversa, 14/12/2026)

| Pessoa | Celular | Disney | Universal | Plano B |
|---|---|---|---|---|
| Vinicius | Android (S25 Ultra) | Dono da conta. MagicMobile já feito | Conta dele (casal) | Cartão físico |
| Aline | Android (S25 FE) | Conta própria conectada: ingresso no nome dela, ela faz o próprio MagicMobile | Login do Vinicius, depois da senha nova | Cartão físico |
| Daniel | iPhone 17 | Conta própria conectada: ingresso no nome dele, ele faz o próprio MagicMobile (Apple Wallet) | Conta dele, com os 4 da família | Cartão físico |
| Cris | Não informado (as duas versões) | Hoje é perfil gerenciado pelo Vinicius. O Vinicius convida o perfil a ligar uma conta própria, o ingresso vai junto e ela faz o próprio MagicMobile | Ingresso no app do Daniel | Cartão físico |
| Bia | Não informado (as duas versões) | Fica gerenciada na conta do Vinicius. Entra com o cartão físico, que fica com o Daniel ou a Cris | App do Daniel | Cartão físico é o principal |
| Valen | Sem celular | Igual à Bia | App do Daniel | Cartão físico com um adulto, mais pulseira com o telefone do Daniel e da Cris |

Por que a Bia e a Valen ficam na conta do Vinicius: o "Reassign Ticket" só oferece quem está na lista do dono do ingresso, e não há confirmação de que um perfil gerenciado passa para outra pessoa gerenciar. Ficando onde estão, nada quebra: o Space 220 continua com os 6, o Vinicius reserva o Multi Pass dos 6 em 20/01 e as fotos delas entram no Memory Maker dele. A família do Daniel entra sozinha quando quiser, porque o cartão físico fica com eles.

Cartões físicos: retirada em 11/01 (Universal 12h30 no Guest Services; Disney 18h na bilheteria do Ticket and Transportation Center). Já está no roteiro (script `apps-script/Atualiza-dia11-cartoes.local.js`).

Divisão por família (decisão do Vinicius, 14/12; nos textos da aba, sem frase que soe como separação: dizer quem faz e por quê, em tom de combinado): tudo o que o Daniel pode fazer pela família dele fica com ele. Na Universal o Daniel pede os cartões dos 4, que estão na conta dele. Só o que depende da conta Disney do Vinicius continua com o Vinicius: o convite da Cris e os cartões Disney da Bia e da Valen.

Check-in da Arajet (mudança de 14/12, aprovada pelo Vinicius): pelas condições de transporte da Arajet (art. 7.1.2), todos da mesma reserva fazem o check-in juntos, e os 6 estão na mesma reserva. O Vinicius faz o check-in dos 6 de uma vez e manda os cartões de embarque para a Aline e para o Daniel. Se o site não abrir a reserva para ele, o Daniel faz os 6. Vale para a ida e para a volta.

NFC: uma nota no topo da aba, "Se o seu celular não tiver NFC, avise o Vinicius ou o Daniel." Sem tarefa de conferir.

## As listas

Prazo de cada item entre colchetes. Ordem na tela: "Agora (até 20/12)", "Até 09/01", "Na viagem". "Já feito" = vem marcado na primeira vez que a pessoa abre.

### Vinicius
1. [até 16/12] Trocar a senha da Disney e da Universal. A atual foi mandada no grupo. Mandar a nova da Universal para a Aline em mensagem privada, porque ela entra com a conta do Vinicius. Avisar o Daniel que, na Disney, ele entra pela conta dele, onde os ingressos dele já aparecem.
2. [até 16/12] Disney: Família e Amigos, perfil da Cris, convidar para ligar uma conta própria (com o e-mail dela). Depois que ela aceitar, conferir que os 2 ingressos dela (4-Park e After Hours) aparecem como dela e que o Space 220 continua com os 6.
3. [até 20/12] Meu SUS Digital: baixar o certificado de febre amarela (CIVP) em PDF e salvar no celular. A dose já está registrada.
4. [até 20/12] Uber: conferir se o cartão da conta global está cadastrado como forma de pagamento.
5. [até 20/12] Arajet: conferir se o site abre a reserva de ida com o localizador da área Restrita (em 18/10 não abriu). Se não abrir, falar com a Expedia.
6. [até 09/01] Salvar os contatos do grupo (botão "Baixar contatos").
7. [até 09/01] Informações médicas na tela bloqueada.
8. [até 09/01] Fotos do passaporte e do visto num álbum que abre sem internet.
9. [até 09/01] Liberar uns 20 GB.
10. [sáb 09/01, a partir das 04h13] Check-in da Arajet dos 6 no site (abre 24 h antes do voo e fecha 1h30 antes). Salvar os cartões de embarque em PDF e mandar os da Aline para ela e os do Daniel, da Cris, da Bia e da Valen para o Daniel. Na viagem: check-in da volta dos 6, seg 25/01 a partir das 12h55.
11. [10/01] Compartilhar a localização com o grupo pelo Google Maps.
12. [11/01] Retirar os cartões físicos junto com o Daniel (Universal 12h30, Disney 18h). Na Universal, o dele e o da Aline. Na Disney, o dele, o da Aline e os da Bia e da Valen, que estão na conta do Vinicius (e o da Cris, se ela ainda não tiver conta própria); os delas ficam com o Daniel ou a Cris. Levar passaporte, confirmações (área Restrita) e cartão de crédito do titular.
- Já feito (vêm marcados): MagicMobile, mapa offline de Orlando, idiomas offline do Tradutor. Uber e Meu SUS já estão logados, por isso os itens 3 e 4 só pedem o que falta.

### Aline
1. [até 20/12] Disney: instalar o My Disney Experience e entrar com a própria conta. My Tickets & Passes: os 2 ingressos no nome dela. Se não aparecerem, avisar o Vinicius.
2. [até 20/12] Disney: criar o MagicMobile e salvar na Google Wallet. Depende do item 1.
3. [até 20/12] Universal: instalar o app e entrar com o login do Vinicius, depois que ele mandar a senha nova. O QR dela tem que aparecer.
4. [até 20/12] Meu SUS Digital: ver se a dose de febre amarela está registrada. Se estiver, baixar o CIVP. Se não, vacina no posto até 30/12.
5. [até 09/01] Google Maps: baixar o mapa offline com Orlando, Kissimmee e Sanford.
6. [até 09/01] Google Tradutor: baixar inglês e espanhol.
7. [até 09/01] Contatos, informações médicas, fotos dos documentos, 20 GB (iguais aos do Vinicius).
8. [10/01] Compartilhar a localização com o grupo.

### Daniel
1. [até 20/12] Disney: entrar com a própria conta. My Tickets & Passes: os 2 ingressos dele. Os da Cris vão para a conta dela; os da Bia e da Valen ficam na conta do Vinicius e elas entram com o cartão físico, que fica com você.
2. [até 20/12] Disney: criar o MagicMobile dele e salvar na Apple Wallet.
3. [até 20/12] Universal: conferir os 4 ingressos da família (Daniel, Cris, Bia, Valen; Three Park, 12 a 25/01) no app.
4. [até 20/12] Meu SUS Digital: febre amarela e CIVP (igual à Aline).
5. [até 09/01] Alamo: instalar o app e achar a reserva da minivan com o número da área Restrita. Retirada em Sanford, 10/01, 14h.
6. [até 09/01] Google Maps (offline) e Google Tradutor (inglês e espanhol).
7. [até 09/01] Contatos, Ficha Médica (iPhone, app Saúde), fotos dos documentos da família e da autorização de viagem da Bia, 20 GB.
8. [até 09/01] Pela Valen: pulseira ou cartão no bolso dela com o seu telefone e o da Cris.
9. [10/01] Compartilhar a localização com o grupo.
10. [11/01] Retirar os cartões físicos com o Vinicius, pedindo os da família: os 4 da Universal e, na Disney, o dele e o da Cris (se ela já tiver conta própria). Os da Bia e da Valen saem pela conta do Vinicius e ficam com você ou com a Cris até o fim.
11. [até 20/12] Arajet: conferir se o site abre a reserva de ida com o sobrenome dele e o localizador da área Restrita.
12. [sáb 09/01] Guardar os cartões de embarque dele, da Cris, da Bia e da Valen que o Vinicius manda, em PDF, e mandar os delas para a Cris e a Bia. Se o site não abrir a reserva para o Vinicius, o check-in dos 6 fica com ele.

### Cris
1. [até 20/12] Disney: aceitar o convite que o Vinicius mandar por e-mail e criar a conta. Depois, no app, os 2 ingressos dela. Depende do item 2 do Vinicius.
2. [até 20/12] Disney: criar o MagicMobile (Google Wallet ou Apple Wallet). Depende do item 1.
3. [até 20/12] Universal: instalar o app para ver filas e mapa. O ingresso dela está no app do Daniel e no cartão físico.
4. [até 20/12] Meu SUS Digital: febre amarela e CIVP dela. Pela Bia e pela Valen: conferir a vacina e guardar o CIVP das duas em PDF.
5. [até 09/01] Google Maps (offline) e Google Tradutor.
6. [até 09/01] Contatos, informações médicas, fotos dos documentos (incluindo os da Valen), 20 GB.
7. [10/01] Compartilhar a localização com o grupo.

### Bia
1. [até 20/12] Disney: instalar o My Disney Experience para ver filas e mapa. Não precisa entrar com conta: o seu ingresso é o cartão físico, que fica com o Daniel ou a Cris.
2. [até 20/12] Universal: instalar o app para ver filas e mapa.
3. [até 09/01] Google Tradutor: baixar inglês.
4. [até 09/01] Contatos.
5. [até 09/01] Fotos do passaporte, do visto e da autorização de viagem num álbum que abre sem internet.
6. [até 09/01] Informações médicas na tela bloqueada (com a Cris).
7. [até 09/01] Liberar uns 20 GB.
8. [10/01] Compartilhar a localização com o grupo.

## A aba

```
Celular                              [Aline] [Bia] [Cris] [Daniel] [Vinicius]
Se o seu celular não tiver NFC, avise o Vinicius ou o Daniel.
Bia · 2 de 8 feitos
 Agora (até 20/12)
  [✓] Instalar o My Disney Experience (filas e mapa)            ▸ como fazer
 Até 09/01
  [ ] Salvar os contatos do grupo                               ▸ como fazer
      1. Toque em "Baixar contatos" ...        [Baixar contatos]
      [imagem]   Guia oficial com imagens ↗
```

- Rota `#celular`, item "📱 Celular" no menu, depois de "Preparo".
- Quem abre: se o aparelho já respondeu "Quem é você?", abre na lista dessa pessoa; senão (ou se a resposta foi Valen), mostra os nomes para escolher. Trocar de pessoa não pede código.
- Texto na tela em segunda pessoa ("Entre com a sua conta"), porque cada um lê a própria lista. As listas acima estão em terceira pessoa só para este documento. Português do Brasil, sem travessão, botão diz o que faz.
- Marcar feito: salvo só no aparelho (`localStorage`). Os itens "já feito" vêm marcados na primeira abertura e podem ser desmarcados.
- Android e iPhone: quem tem o celular conhecido vê só os passos do sistema dele. Cris e Bia veem um seletor "Android | iPhone" (lembrado no aparelho).
- Dependência: item que depende de outro mostra "Depois de: ..." e fica sem destaque até o outro ser marcado no mesmo aparelho. Quando depende de outra pessoa (por exemplo, o convite do Vinicius para a Cris), só mostra o texto.
- Baixar contatos: os 5 telefones entram na planilha como `contato_*` privados (script local, fora do git, que o Vinicius roda no Apps Script como os outros; eles também passam a aparecer na lista de contatos da Restrita). O botão aparece se o aparelho já entrou na Restrita (dados em cache) e gera um `.vcf` com os outros 4. Sem cache, o item diz "Entre na área Restrita uma vez neste celular para liberar o botão".

## Imagens

- Fotos de tela do S25 do Vinicius pelo ADB, cortadas e com nome, e-mail, ingresso, QR e telefone cobertos. Cada imagem é conferida a olho antes de entrar no site. Em `img/celular/`, WebP de até ~150 KB, carregadas só quando o item abre.
- Para o iPhone não temos aparelho: link para o guia oficial com imagens (Apple, Google, Disney).
- Imagem baixada de site de terceiros não entra (tem dono e desatualiza).

## Construção

- `celular.js`, só dados, no formato do `preparo.js`: pessoas, tarefas (título, app, prazo, passos por sistema, imagens, links, dependência, já feito).
- `app.js`: `telaCelular()` e a rota. `index.html`: o link no menu e o `<script>`. Estilos do `style.css` existente.
- Teste local em `http://127.0.0.1:8765/#celular`, em 390 px e no desktop, com o checklist da skill design-web. Publicar (commit e push) só com o OK do Vinicius.
- Quando a aba estiver aprovada, apagar `prototipos/celular` (não está no git; o `contatos.local.js` vira o script dos contatos).

## A conferir durante a construção (cada um tem saída)

1. O convite para a Cris ligar conta própria existe no app (olhar no celular do Vinicius, sem enviar). Se não existir: a Cris fica como a Bia (cartão físico) e o item 2 do Vinicius e os itens 1 e 2 da Cris saem.
2. A janela do check-in da Arajet. Conferido em 14/12 nas condições de transporte da Arajet: abre 24 h antes do voo e fecha 1h30 antes. O caminho do Meu SUS Digital também foi conferido (gov.br e guia da Prefeitura do Rio): Início, Minha Saúde, Vacinas, Certificado internacional de vacinação e profilaxia (CIVP), Exportar documento em PDF.
3. O caminho de cada menu nos apps de hoje, conferido nas fotos de tela, não de memória.
