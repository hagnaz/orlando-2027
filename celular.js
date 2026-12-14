/**
 * Aba Celular: o que cada pessoa faz no próprio celular antes e durante a viagem.
 * Conteúdo público: sem telefone, e-mail, localizador, número de ingresso nem QR.
 * Códigos e telefones ficam na área Restrita. Base decidida em 14/12/2026
 * (docs/superpowers/specs/2026-12-14-aba-celular-design.md).
 * A Valen não tem celular: o que é dela está na lista do Daniel e da Cris.
 * Regra do Vinicius (14/12/2026): tudo o que o Daniel pode fazer pela família dele fica com ele.
 */
var CELULAR = {
  nota: "Se o seu celular não tiver NFC, avise o Vinicius ou o Daniel.",
  grupos: [["agora", "Agora (até 20/12)"], ["ate0901", "Até 09/01"], ["viagem", "Na viagem"]],

  pessoas: [
    { id: "aline", nome: "Aline", sistema: "android",
      tarefas: ["disney_aline", "magicmobile_aline", "universal_aline", "febre", "maps", "tradutor", "contatos",
                "emergencia", "documentos", "espaco", "local_grupo"],
      feitas: [] },
    { id: "bia", nome: "Bia", sistema: null,
      tarefas: ["disney_olhar", "universal_olhar", "tradutor_ingles", "contatos", "documentos_bia", "emergencia",
                "espaco", "local_grupo"],
      feitas: [] },
    { id: "cris", nome: "Cris", sistema: null,
      tarefas: ["aceitar_convite_cris", "magicmobile_cris", "universal_olhar", "febre", "civp_meninas", "maps", "tradutor",
                "contatos", "emergencia", "documentos_cris", "espaco", "local_grupo"],
      feitas: [] },
    { id: "daniel", nome: "Daniel", sistema: "iphone",
      tarefas: ["disney_daniel", "magicmobile_daniel", "universal_daniel", "arajet_teste_daniel", "febre", "alamo", "maps", "tradutor",
                "contatos", "emergencia", "documentos_daniel", "espaco", "pulseira_valen", "checkin_arajet_daniel", "local_grupo",
                "cartoes_daniel"],
      feitas: [] },
    { id: "vinicius", nome: "Vinicius", sistema: "android",
      tarefas: ["senha_vinicius", "convite_cris", "magicmobile_vinicius", "civp_vinicius", "uber_vinicius", "arajet_teste",
                "maps", "tradutor", "contatos", "emergencia", "documentos", "espaco", "checkin_arajet", "local_grupo", "cartoes_vinicius", "checkin_volta"],
      feitas: ["magicmobile_vinicius", "maps", "tradutor"] }
  ],

  tarefas: {
    // ---------- Disney ----------
    disney_aline: { titulo: "Disney: entrar com a sua conta e ver os seus ingressos", grupo: "agora", prazo: "até 20/12",
      passos: ["Instale o My Disney Experience pela Play Store.",
               "Entre com a sua própria conta da Disney.",
               "Menu (☰, embaixo à direita), My Tickets & Passes: os seus 2 ingressos (4-Park e After Hours) têm que aparecer no seu nome.",
               "Se não aparecerem, avise o Vinicius."] },
    magicmobile_aline: { titulo: "Disney: criar o seu MagicMobile (o ingresso no celular)", grupo: "agora", prazo: "até 20/12",
      dependeDe: "disney_aline", depois: "Depois de ver os seus ingressos no app",
      passos: ["No app, toque no menu (☰, embaixo à direita), role até Account e toque em Set Up MagicMobile Entry. Depois, em Set Up Your Pass.",
               "Deixe marcado só o seu passe (Your Disney MagicMobile Pass), mude o desenho em Change Pass Style se quiser e toque em Add to Google Wallet.",
               "Confirme na Google Wallet e deixe o NFC ligado. Na entrada, é só encostar o celular no leitor."],
      links: [{ texto: "Guia da Disney sobre o MagicMobile (inglês)", url: "https://disneyworld.disney.go.com/faq/my-disney-experience/magic-mobile-set-up/" }] },
    disney_daniel: { titulo: "Disney: entrar com a sua conta e ver os seus ingressos", grupo: "agora", prazo: "até 20/12",
      passos: ["Abra o My Disney Experience e entre com a sua própria conta.",
               "Menu (☰, embaixo à direita), My Tickets & Passes: os seus 2 ingressos (4-Park e After Hours) têm que aparecer.",
               "Os da Cris vão para a conta dela. Os da Bia e da Valen ficam na conta do Vinicius: elas entram com o cartão físico, que fica com você."] },
    magicmobile_daniel: { titulo: "Disney: criar o seu MagicMobile (o ingresso no iPhone)", grupo: "agora", prazo: "até 20/12",
      dependeDe: "disney_daniel", depois: "Depois de ver os seus ingressos no app",
      passos: ["No app, toque no menu (☰, embaixo à direita), role até Account e toque em Set Up MagicMobile Entry. Depois, em Set Up Your Pass.",
               "Deixe marcado só o seu passe (Your Disney MagicMobile Pass) e toque em Add to Apple Wallet.",
               "Na entrada, encoste o iPhone no leitor, como num pagamento por aproximação."],
      links: [{ texto: "Guia da Disney sobre o MagicMobile (inglês)", url: "https://disneyworld.disney.go.com/faq/my-disney-experience/magic-mobile-set-up/" }] },
    aceitar_convite_cris: { titulo: "Disney: aceitar o convite e criar a sua conta", grupo: "agora", prazo: "até 20/12",
      depois: "Depois que o Vinicius mandar o convite",
      passos: ["O Vinicius vai mandar um convite da Disney para o seu e-mail.",
               "Abra o e-mail e crie a sua conta (ou entre, se você já tiver uma).",
               "Instale o My Disney Experience e entre com essa conta. Menu (☰, embaixo à direita), My Tickets & Passes: os seus 2 ingressos (4-Park e After Hours) têm que aparecer.",
               "Se não aparecerem, avise o Vinicius."] },
    magicmobile_cris: { titulo: "Disney: criar o seu MagicMobile (o ingresso no celular)", grupo: "agora", prazo: "até 20/12",
      dependeDe: "aceitar_convite_cris", depois: "Depois de ver os seus ingressos no app",
      passos: {
        android: ["No app, toque no menu (☰, embaixo à direita), role até Account e toque em Set Up MagicMobile Entry. Depois, em Set Up Your Pass.",
                  "Deixe marcado só o seu passe (Your Disney MagicMobile Pass) e toque em Add to Google Wallet.",
                  "Confirme na Google Wallet e deixe o NFC ligado. Na entrada, é só encostar o celular no leitor."],
        iphone: ["No app, toque no menu (☰, embaixo à direita), role até Account e toque em Set Up MagicMobile Entry. Depois, em Set Up Your Pass.",
                 "Deixe marcado só o seu passe (Your Disney MagicMobile Pass) e toque em Add to Apple Wallet.",
                 "Na entrada, encoste o iPhone no leitor, como num pagamento por aproximação."]
      },
      links: [{ texto: "Guia da Disney sobre o MagicMobile (inglês)", url: "https://disneyworld.disney.go.com/faq/my-disney-experience/magic-mobile-set-up/" }] },
    disney_olhar: { titulo: "Disney: instalar o app para ver filas e mapa", grupo: "agora", prazo: "até 20/12",
      passos: ["Instale o My Disney Experience.",
               "Não precisa entrar com conta: o seu ingresso é o cartão físico, que fica com o Daniel ou a Cris.",
               "Sem conta, o app já mostra o tempo de fila e o mapa."] },
    convite_cris: { titulo: "Disney: convidar a Cris para ter conta própria", grupo: "agora", prazo: "até 16/12",
      passos: ["No My Disney Experience: menu (☰, embaixo à direita), Account, Profile. Na aba Family & Friends List, toque na Cris.",
               "Em Connect with This Guest, toque em Send Email e mande o convite para o e-mail dela.",
               "Quando ela aceitar, confira em My Tickets & Passes que os 2 ingressos dela (4-Park e After Hours) aparecem como dela.",
               "Confira também em My Plans que o Space 220 continua com os 6."] },
    magicmobile_vinicius: { titulo: "Disney: criar o seu MagicMobile", grupo: "agora", prazo: "até 20/12",
      passos: ["No app, toque no menu (☰, embaixo à direita), role até Account e toque em Set Up MagicMobile Entry. Depois, em Set Up Your Pass.",
               "Deixe marcado o seu passe e toque em Add to Google Wallet. A Cris cria o dela no celular dela, e a Bia e a Valen entram com o cartão físico."] },
    senha_vinicius: { titulo: "Trocar a senha da Disney e da Universal", grupo: "agora", prazo: "até 16/12",
      passos: ["A senha atual foi mandada no grupo do WhatsApp: troque nos dois sites.",
               "Mande a senha nova da Universal para a Aline em mensagem privada, porque ela entra com a sua conta.",
               "Avise o Daniel que, na Disney, ele entra pela conta dele, onde os ingressos dele já aparecem.",
               "Entre de novo nos dois apps com a senha nova."] },

    // ---------- Universal ----------
    universal_aline: { titulo: "Universal: instalar o app e ver o seu ingresso", grupo: "agora", prazo: "até 20/12",
      depois: "Depois que o Vinicius mandar a senha nova",
      passos: ["Instale o app Universal Orlando Resort.",
               "Entre com o login do Vinicius (o e-mail dele e a senha nova que ele mandar).",
               "Toque em Perfil, embaixo à direita, e em Tickets and Payments: o seu QR tem que aparecer."] },
    universal_daniel: { titulo: "Universal: conferir os 4 ingressos da família", grupo: "agora", prazo: "até 20/12",
      passos: ["No app Universal Orlando Resort, toque em Perfil, embaixo à direita, e em Tickets and Payments.",
               "Têm que aparecer 4 ingressos Three Park (você, Cris, Bia e Valen), válidos de 12 a 25/01.",
               "Cada ingresso tem um QR. Até a retirada dos cartões físicos, no dia 11, é por ele que a família entra."] },
    universal_olhar: { titulo: "Universal: instalar o app para ver filas e mapa", grupo: "agora", prazo: "até 20/12",
      passos: ["Instale o app Universal Orlando Resort.",
               "Não precisa entrar com conta: o seu ingresso está no app do Daniel e, a partir do dia 11, no cartão físico."] },

    // ---------- Saúde ----------
    febre: { titulo: "Conferir a vacina de febre amarela no Meu SUS Digital", grupo: "agora", prazo: "até 20/12",
      passos: ["Abra o Meu SUS Digital e entre com a sua conta gov.br.",
               "Na tela Início, aba Minha Saúde, toque em Vacinas e veja se aparece a dose de febre amarela.",
               "Se aparecer, toque em Certificado internacional de vacinação e profilaxia (CIVP) e depois em Exportar documento em PDF. Guarde o PDF no celular.",
               "Se você tomou a vacina mas ela não aparece no app (acontece com dose antiga), peça o certificado no gov.br, em Tirar o Certificado Internacional de Vacinação. Precisa da foto da carteirinha com a data, o lote, a assinatura e o carimbo do posto. A resposta chega em Minhas solicitações, no gov.br.",
               "Se você nunca tomou, tome a vacina no posto até 30/12. É de graça, e o certificado vale a partir de 10 dias depois da dose."] },
    civp_vinicius: { titulo: "Baixar o certificado de febre amarela (CIVP)", grupo: "agora", prazo: "até 20/12",
      passos: ["No Meu SUS Digital: tela Início, aba Minha Saúde, Vacinas. A sua dose de febre amarela já está registrada.",
               "Toque em Certificado internacional de vacinação e profilaxia (CIVP), depois em Exportar documento em PDF, e salve o PDF no celular."] },
    civp_meninas: { titulo: "Guardar o certificado de vacina da Bia e da Valen", grupo: "agora", prazo: "até 20/12",
      passos: ["Confira na carteirinha das duas se a vacina de febre amarela foi tomada.",
               "Se a vacina aparecer no Meu SUS Digital delas (tela Início, aba Minha Saúde, Vacinas), toque em Certificado internacional de vacinação e profilaxia (CIVP) e em Exportar documento em PDF.",
               "Se não der pelo app, peça no gov.br, em Tirar o Certificado Internacional de Vacinação, com a foto da carteirinha de cada uma. Um adulto com conta gov.br pode fazer o pedido por elas. A resposta chega em Minhas solicitações.",
               "Se faltar a vacina, leve as duas ao posto até 30/12.",
               "Salve o certificado (CIVP) das duas em PDF no seu celular."] },
    emergencia: { titulo: "Colocar informações médicas na tela bloqueada", grupo: "ate0901", prazo: "até 09/01",
      passos: {
        android: ["Configurações, Segurança e emergência, Informações médicas (no Samsung; em outras marcas, procure “Informações de emergência”).",
                  "Preencha alergias, remédios e tipo sanguíneo.",
                  "Em Contatos de emergência, coloque alguém do grupo e alguém no Brasil."],
        iphone: ["Abra o app Saúde, toque na sua foto e em Ficha Médica.",
                 "Toque em Editar e preencha alergias, remédios e contatos de emergência.",
                 "Ligue Mostrar Bloqueado, para aparecer na tela bloqueada."]
      },
      links: [{ texto: "Guia da Apple: Ficha Médica", url: "https://support.apple.com/pt-br/guide/iphone/iph08022b192/ios", sistema: "iphone" }] },

    // ---------- Sem internet ----------
    maps: { titulo: "Baixar o mapa offline de Orlando", grupo: "ate0901", prazo: "até 09/01",
      passos: ["Abra o Google Maps (no iPhone, instale pela App Store) e toque na sua foto, no canto de cima à direita.",
               "Toque em Mapas off-line e depois em Selecione seu mapa.",
               "Ajuste o quadrado para pegar Orlando, Kissimmee e Sanford, onde a gente chega, e toque em Baixar. Use o Wi-Fi: são uns 800 MB."],
      links: [{ texto: "Guia do Google: mapas off-line", url: "https://support.google.com/maps/answer/6291838?hl=pt-BR" }] },
    tradutor: { titulo: "Baixar inglês e espanhol no Google Tradutor", grupo: "ate0901", prazo: "até 09/01",
      passos: ["Abra o Google Tradutor (no iPhone, instale pela App Store).",
               "Toque na sua foto e em Idiomas baixados.",
               "Baixe Inglês e Espanhol. O espanhol ajuda na conexão em Punta Cana."],
      links: [{ texto: "Guia do Google: idiomas off-line", url: "https://support.google.com/translate/answer/6142473?hl=pt-BR" }] },
    tradutor_ingles: { titulo: "Baixar inglês no Google Tradutor", grupo: "ate0901", prazo: "até 09/01",
      passos: ["Abra o Google Tradutor (no iPhone, instale pela App Store).",
               "Toque na sua foto e em Idiomas baixados.",
               "Baixe Inglês. Assim ele traduz mesmo sem internet."],
      links: [{ texto: "Guia do Google: idiomas off-line", url: "https://support.google.com/translate/answer/6142473?hl=pt-BR" }] },

    // ---------- Contatos, documentos e espaço ----------
    contatos: { titulo: "Salvar os telefones do grupo", grupo: "ate0901", prazo: "até 09/01", botao: "contatos",
      passos: {
        android: ["Toque em Baixar contatos, aqui embaixo.",
                  "Abra o arquivo baixado: o celular oferece salvar todos de uma vez. Escolha salvar na sua conta Google.",
                  "Se o botão não aparecer, salve pelo grupo do WhatsApp: toque no nome da pessoa e em Adicionar aos contatos."],
        iphone: ["Toque em Baixar contatos, aqui embaixo.",
                 "Toque no arquivo baixado e em Adicionar todos os contatos.",
                 "Se o botão não aparecer, salve pelo grupo do WhatsApp: toque no nome da pessoa e em Adicionar aos contatos."]
      } },
    documentos: { titulo: "Salvar fotos do passaporte e do visto", grupo: "ate0901", prazo: "até 09/01",
      passos: ["Tire foto da página do passaporte com a sua foto e do visto americano.",
               "Deixe num álbum do celular que abre sem internet, não só na nuvem."] },
    documentos_daniel: { titulo: "Salvar fotos dos documentos da família", grupo: "ate0901", prazo: "até 09/01",
      passos: ["Tire foto do passaporte (página da foto) e do visto de você, da Cris, da Bia e da Valen.",
               "Tire foto também da autorização de viagem da Bia. O original fica com você ou com a Cris.",
               "Deixe num álbum do celular que abre sem internet, não só na nuvem."] },
    documentos_cris: { titulo: "Salvar fotos dos documentos (os seus e os da Valen)", grupo: "ate0901", prazo: "até 09/01",
      passos: ["Tire foto do passaporte (página da foto) e do visto, os seus e os da Valen.",
               "Deixe num álbum do celular que abre sem internet, não só na nuvem."] },
    documentos_bia: { titulo: "Salvar fotos do passaporte, do visto e da autorização de viagem", grupo: "ate0901", prazo: "até 09/01",
      passos: ["Os originais ficam com o Daniel ou a Cris. No seu celular fica a foto.",
               "Deixe num álbum que abre sem internet, não só na nuvem."] },
    espaco: { titulo: "Liberar uns 20 GB de espaço", grupo: "ate0901", prazo: "até 09/01",
      passos: ["As fotos e os vídeos da viagem ocupam bastante.",
               "Apague vídeos antigos ou mande para a nuvem antes de 09/01."] },

    // ---------- Transporte ----------
    uber_vinicius: { titulo: "Uber: conferir o cartão internacional", grupo: "agora", prazo: "até 20/12",
      passos: ["No Uber: Conta, Carteira.",
               "Confira se o cartão da conta global está cadastrado e deixe ele como forma de pagamento principal."] },
    alamo: { titulo: "Alamo: instalar o app e achar a reserva da minivan", grupo: "ate0901", prazo: "até 09/01",
      passos: ["Instale o app da Alamo pela App Store.",
               "Ache a reserva com o número de confirmação que está na área Restrita.",
               "Retirada em Sanford, domingo 10/01 às 14h. Você é o motorista principal; o Vinicius é o adicional."] },
    arajet_teste: { titulo: "Arajet: conferir se o site abre a reserva de ida", grupo: "agora", prazo: "até 20/12",
      passos: ["No site da Arajet, Manage / check-in: entre com o seu sobrenome e o localizador da ida (está na área Restrita).",
               "Em outubro a reserva de ida não abriu. Se não abrir de novo, fale com a Expedia.",
               "Se abrir para o Daniel e não para você, o check-in dos 6 fica com ele."] },
    arajet_teste_daniel: { titulo: "Arajet: conferir se o site abre a sua reserva de ida", grupo: "agora", prazo: "até 20/12",
      passos: ["No site da Arajet, Manage / check-in: entre com o seu sobrenome e o localizador da ida (está na área Restrita).",
               "Veja se aparecem os 6. Se a reserva não abrir para o Vinicius, é por aí que você faz o check-in em janeiro.",
               "Se não abrir, avise o Vinicius: em outubro a reserva de ida não abriu para ele."] },
    checkin_arajet: { titulo: "Fazer o check-in da Arajet dos 6", grupo: "ate0901", prazo: "sáb 09/01, a partir das 04h13",
      passos: ["Não existe app da Arajet: o check-in é pelo site, em Manage / check-in, com o seu sobrenome e o localizador da ida (área Restrita). Se o site der erro, dá para fazer pelo WhatsApp da Arajet (o número está em Contact us, no site).",
               "Abre 24 h antes do voo: a partir das 04h13 de sábado 09/01, já que o voo sai às 04h13 de domingo 10/01. Fecha 1h30 antes do voo.",
               "Marque os 6 de uma vez: pela regra da Arajet, todos da mesma reserva fazem o check-in juntos.",
               "Cada pessoa tem 2 cartões de embarque (Guarulhos para Punta Cana e Punta Cana para Sanford). Salve todos em PDF e mande os da Aline para ela e os do Daniel, da Cris, da Bia e da Valen para o Daniel."] },
    checkin_arajet_daniel: { titulo: "Arajet: guardar os cartões de embarque da sua família", grupo: "ate0901", prazo: "sáb 09/01",
      passos: ["O Vinicius faz o check-in dos 6 de uma vez no sábado 09/01, a partir das 04h13: pela regra da Arajet, todos da mesma reserva fazem o check-in juntos.",
               "Ele manda para você os cartões de embarque seus, da Cris, da Bia e da Valen. São 2 por pessoa: Guarulhos para Punta Cana e Punta Cana para Sanford.",
               "Salve em PDF numa pasta que abre sem internet e mande os delas para a Cris e a Bia.",
               "Se o site não abrir a reserva para o Vinicius, o check-in dos 6 fica com você: site da Arajet, Manage / check-in, com o seu sobrenome e o localizador da área Restrita. Fecha 1h30 antes do voo.",
               "Na volta é igual: o Vinicius faz o check-in dos 6 na segunda 25/01, a partir das 12h55, e manda os cartões."] },
    checkin_volta: { titulo: "Fazer o check-in da volta dos 6", grupo: "viagem", prazo: "seg 25/01, a partir das 12h55",
      passos: ["Abre 24 h antes do voo: a partir das 12h55 de segunda 25/01, já que o voo sai de Sanford às 12h55 de terça 26/01.",
               "Mesmo caminho da ida (site da Arajet, Manage / check-in), com o localizador da volta (área Restrita). Marque os 6 de uma vez.",
               "Salve os cartões em PDF e mande os da Aline para ela e os do Daniel, da Cris, da Bia e da Valen para o Daniel."] },

    // ---------- Na viagem ----------
    local_grupo: { titulo: "Compartilhar a sua localização com o grupo", grupo: "viagem", prazo: "10/01",
      passos: ["No dia 10/01, abra o Google Maps, toque na sua foto e em Compartilhar local.",
               "Toque em Novo compartilhamento, escolha as pessoas do grupo e Até você desativar.",
               "Funciona entre Android e iPhone. Desligue quando voltar para casa."] },
    pulseira_valen: { titulo: "Pela Valen: pulseira com o seu telefone e o da Cris", grupo: "ate0901", prazo: "até 09/01",
      passos: ["A Valen não tem celular. Coloque no pulso ou no bolso dela o seu telefone e o da Cris, com o código do Brasil.",
               "Combine com ela: se se perder, procura um funcionário do parque e mostra a pulseira."] },
    cartoes_vinicius: { titulo: "Retirar os cartões físicos dos ingressos", grupo: "viagem", prazo: "11/01",
      passos: ["Junto com o Daniel. Universal às 12h30, no Guest Services fora das catracas, na volta das compras. Disney às 18h, na bilheteria do Ticket and Transportation Center, antes do After Hours.",
               "Na Universal, peça o seu e o da Aline. Os ingressos da Cris, da Bia e da Valen estão na conta do Daniel, e ele pede esses junto com o dele.",
               "Na Disney, peça o seu, o da Aline e os da Bia e da Valen, que estão na sua conta. Se a Cris ainda não tiver ligado a conta própria, peça o dela também. Os delas ficam com o Daniel ou a Cris.",
               "Leve o passaporte, as confirmações (área Restrita) e o cartão de crédito do titular de cada reserva."] },
    cartoes_daniel: { titulo: "Retirar os cartões físicos dos ingressos", grupo: "viagem", prazo: "11/01",
      passos: ["Junto com o Vinicius. Universal às 12h30, no Guest Services fora das catracas, na volta das compras. Disney às 18h, na bilheteria do Ticket and Transportation Center.",
               "Na Universal, os ingressos da família estão na sua conta: peça os cartões de você, da Cris, da Bia e da Valen.",
               "Na Disney, peça o seu e o da Cris, se ela já tiver ligado a conta própria. Os da Bia e da Valen estão na conta do Vinicius, e ele pede junto com o dele.",
               "Os cartões da Bia e da Valen ficam com você ou com a Cris até o fim da viagem.",
               "Leve o passaporte, as confirmações (área Restrita) e o cartão de crédito do titular da reserva."] }
  }
};

// Fotos de tela do celular do Vinicius (14/12/2026), com nomes, foto e e-mail cobertos.
// sistema: a imagem só aparece para quem escolheu esse sistema (tela com botão do Google Wallet ou menu da Samsung).
(function () {
  function img(nome, alt, h, sistema) {
    var i = { src: "img/celular/" + nome + ".webp", alt: alt, w: 540, h: h };
    if (sistema) i.sistema = sistema;
    return i;
  }
  var I = {
    ingressos: img("disney-menu-ingressos", "Menu do app da Disney com o quadro My Tickets & Passes no alto", 1106),
    mmMenu: img("disney-menu-magicmobile", "Menu do app da Disney, seção Account, com Set Up MagicMobile Entry no fim", 1106),
    mmInicio: img("disney-magicmobile-inicio", "Tela do Disney MagicMobile com o botão Set Up Your Pass", 990),
    mmQuem: img("disney-magicmobile-quem", "Tela Who's Getting a Pass com o seu passe marcado e o botão Add to Google Wallet", 840, "android"),
    convite: img("disney-convidar-cris", "Perfil da Cris em Family & Friends, com Send Email em Connect with This Guest", 878),
    universal: img("universal-perfil", "Aba Perfil do app da Universal com Tickets and Payments no alto", 1106),
    mapsMenu: img("maps-menu", "Menu da conta no Google Maps com Compartilhar local e Mapas off-line", 788),
    mapsArea: img("maps-area-orlando", "Mapa off-line baixado cobrindo Orlando, Kissimmee e Tampa", 1028),
    tradMenu: img("tradutor-menu", "Menu da conta no Google Tradutor com Idiomas baixados", 788),
    tradIdiomas: img("tradutor-idiomas", "Idiomas baixados com Inglês, Espanhol e Português concluídos", 630),
    samsung: img("samsung-emergencia", "Configurações da Samsung, Segurança e emergência, com Informações médicas no alto", 424, "android")
  };
  var usar = {
    disney_aline: ["ingressos"], disney_daniel: ["ingressos"], aceitar_convite_cris: ["ingressos"],
    magicmobile_aline: ["mmMenu", "mmInicio", "mmQuem"], magicmobile_vinicius: ["mmMenu", "mmInicio", "mmQuem"],
    magicmobile_daniel: ["mmMenu", "mmInicio"], magicmobile_cris: ["mmMenu", "mmInicio", "mmQuem"],
    convite_cris: ["convite"], universal_aline: ["universal"], universal_daniel: ["universal"],
    maps: ["mapsMenu", "mapsArea"], local_grupo: ["mapsMenu"],
    tradutor: ["tradMenu", "tradIdiomas"], tradutor_ingles: ["tradMenu", "tradIdiomas"],
    emergencia: ["samsung"]
  };
  Object.keys(usar).forEach(function (id) {
    CELULAR.tarefas[id].imagens = usar[id].map(function (k) { return I[k]; });
  });
})();
