/*
 * Shell do portfólio (Revisão 4): cabeçalho com navegação entre páginas,
 * rodapé, abertura das páginas internas, Sobre e Contato.
 * Carrega antes do script de cada página (projetos.js, documentos.js, home.js).
 * Revisão 5: também liga o Lenis (window.SITE, evento "site:pronto") e os
 * efeitos ligados à rolagem. Sem IntersectionObserver; nada nasce escondido.
 * Todo o conteúdo vem de window.PORTFOLIO (data.js).
 */
(function () {
  "use strict";

  var DADOS = window.PORTFOLIO || {};
  var pessoa = DADOS.pessoa || {};
  var sobre = DADOS.sobre || {};
  var contato = DADOS.contato || {};

  var raiz = document.documentElement;
  raiz.classList.add("js");

  var corpo = document.body;
  var PAGINA = (corpo && corpo.getAttribute("data-pagina")) || "";
  // Prefixo dos links. O 404 pode abrir em qualquer caminho, então usa data-base="/portfolio/".
  var BASE = (corpo && corpo.getAttribute("data-base")) || "";

  var PAGINAS = [
    { id: "inicio", rotulo: "Início", href: "index.html" },
    { id: "sobre", rotulo: "Sobre", href: "sobre.html" },
    { id: "projetos", rotulo: "Projetos", href: "projetos.html" },
    { id: "curriculo", rotulo: "Currículo", href: "curriculo.html" },
    { id: "certificacoes", rotulo: "Certificações", href: "certificacoes.html" },
    { id: "contato", rotulo: "Contato", href: "contato.html" },
  ];

  /* ---------- Utilitários ---------- */
  // Cria elementos sem innerHTML: texto sempre via textContent.
  function el(tag, attrs, filhos) {
    var no = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === "texto") no.textContent = v;
        else if (k === "classe") no.className = v;
        else no.setAttribute(k, v === true ? "" : v);
      });
    }
    (filhos || []).forEach(function (f) {
      if (f === null || f === undefined || f === false) return;
      no.appendChild(typeof f === "string" ? document.createTextNode(f) : f);
    });
    return no;
  }

  function href(p) {
    // O Início com base absoluta vira a própria pasta (/portfolio/), como no GitHub Pages.
    if (BASE && p.id === "inicio") return BASE;
    return BASE + p.href;
  }

  function etiquetaExemplo() {
    return el("span", { classe: "etiqueta-exemplo", texto: "Exemplo" });
  }

  // Etiqueta "A confirmar" + linha pequena com o que falta (campo pendente).
  function pendente(texto) {
    if (!texto) return null;
    return el("div", { classe: "pendente" }, [
      el("span", { classe: "etiqueta-pendente", title: texto, texto: "A confirmar" }),
      el("p", { classe: "nota-pendente", texto: texto }),
    ]);
  }

  function textoDisponivel() {
    return pessoa.disponivelTexto || "Aberto a novos projetos";
  }

  function linkExterno(url, texto, classe) {
    return el("a", { href: url, classe: classe, target: "_blank", rel: "noopener" }, [texto]);
  }

  function nomeCompleto() {
    return [pessoa.nome, pessoa.sobrenome].filter(Boolean).join(" ");
  }

  function px(valor) {
    return parseFloat(valor) || 0;
  }

  function vazio(v) {
    return v === null || v === undefined || v === "";
  }

  function contar(n, um, varios) {
    return n + " " + (n === 1 ? um : varios);
  }

  function juntar(partes) {
    partes = partes.filter(Boolean);
    if (partes.length < 2) return partes.join("");
    return partes.slice(0, -1).join(", ") + " e " + partes[partes.length - 1];
  }

  function linkWhatsapp() {
    if (!contato.whatsapp) return null;
    var num = String(contato.whatsapp).replace(/\D/g, "");
    var msg = contato.mensagemWhatsapp ? "?text=" + encodeURIComponent(contato.mensagemWhatsapp) : "";
    return "https://wa.me/" + num + msg;
  }

  /* ---------- Cabeçalho ---------- */
  // Links comuns entre páginas. A atual vem de body[data-pagina] e ganha aria-current="page".
  // Abaixo de 960px: botão Menu abre uma lista simples logo abaixo do cabeçalho.
  var topo = document.getElementById("topo");
  var mqMenu = window.matchMedia("(max-width: 959px)");
  var botaoMenu = null;
  var nav = null;

  function montarTopo() {
    if (!topo) return;
    var lista = el("ul", { classe: "topo__lista" });
    PAGINAS.forEach(function (p) {
      lista.appendChild(
        el("li", null, [
          el("a", { href: href(p), classe: "topo__link", "aria-current": p.id === PAGINA ? "page" : null }, [p.rotulo]),
        ])
      );
    });
    nav = el("nav", { id: "navegacao", classe: "topo__nav", "aria-label": "Páginas" }, [lista]);
    botaoMenu = el("button", { type: "button", classe: "topo__menu", "aria-expanded": "false", "aria-controls": "navegacao" }, [
      el("span", { classe: "topo__menu-texto", texto: "Menu" }),
      el("span", { classe: "topo__icone", "aria-hidden": "true" }),
    ]);
    var nome = el("a", { href: href(PAGINAS[0]), classe: "topo__nome" }, [nomeCompleto()]);
    topo.replaceChildren(el("div", { classe: "topo__barra" }, [nome, botaoMenu]), nav);

    botaoMenu.addEventListener("click", function () {
      definirMenu(botaoMenu.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menuAberto()) {
        definirMenu(false);
        botaoMenu.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (menuAberto() && !topo.contains(e.target)) definirMenu(false);
    });
    var mudou = function () {
      if (!mqMenu.matches) definirMenu(false);
    };
    if (mqMenu.addEventListener) mqMenu.addEventListener("change", mudou);
  }

  function menuAberto() {
    return !!botaoMenu && botaoMenu.getAttribute("aria-expanded") === "true";
  }

  function definirMenu(abrir) {
    if (!botaoMenu) return;
    botaoMenu.setAttribute("aria-expanded", abrir ? "true" : "false");
    botaoMenu.querySelector(".topo__menu-texto").textContent = abrir ? "Fechar" : "Menu";
    topo.classList.toggle("is-aberto", abrir);
  }

  /* ---------- Abertura das páginas internas ---------- */
  // Título display grande + uma linha de contexto, antes da seção da página.
  // O h1 usa o id que a seção já referencia (aria-labelledby="<pagina>-titulo").
  function contextoProjetos() {
    // Categorias são texto livre no data.js, então não dá para flexionar plural com segurança.
    var lista = DADOS.projetos || [];
    if (!lista.length) return "";
    return contar(lista.length, "projeto", "projetos") + " com o código e a tecnologia de cada um. Filtre por tecnologia.";
  }

  function contextoCertificacoes() {
    var lista = DADOS.certificacoes || [];
    if (!lista.length) return "";
    var andamento = lista.filter(function (c) { return c.status === "andamento"; }).length;
    var concluidas = lista.length - andamento;
    return juntar([
      concluidas ? contar(concluidas, "concluída", "concluídas") : "",
      andamento ? andamento + " em andamento" : "",
    ]) + ".";
  }

  function contextoPagina() {
    switch (PAGINA) {
      case "sobre":
        return [pessoa.cargo, pessoa.local].filter(Boolean).join(", em ") + ".";
      case "projetos":
        return contextoProjetos();
      case "curriculo":
        return "Experiência, formação e o currículo em PDF para ver ou baixar.";
      case "certificacoes":
        return contextoCertificacoes();
      case "contato":
        return pessoa.disponivel ? textoDisponivel() + "." : "";
      default:
        return "";
    }
  }

  function montarAbertura() {
    var pagina = null;
    PAGINAS.forEach(function (p) {
      if (p.id === PAGINA && p.id !== "inicio") pagina = p;
    });
    var secao = pagina && document.getElementById(pagina.id);
    if (!secao) return;
    var contexto = contextoPagina();
    var linha = contexto
      ? el("p", { classe: "abertura__contexto" + (PAGINA === "contato" && pessoa.disponivel ? " status" : ""), texto: contexto })
      : null;
    var titulo = el("h1", { id: pagina.id + "-titulo", classe: "titulo-secao abertura__titulo", texto: pagina.rotulo });
    var abertura = el("header", { classe: "abertura" }, [
      titulo,
      linha ? el("div", { classe: "abertura__mascara" }, [linha]) : null,
    ]);
    secao.parentNode.insertBefore(abertura, secao);
    dividirTitulo(titulo);
  }

  // Título display em letras: o texto real fica num span para leitores de tela
  // e as letras (aria-hidden) sobem de dentro de uma máscara ao carregar (CSS).
  // Sem JS, o h1 continua com o texto puro e visível.
  function dividirTitulo(titulo) {
    if (!titulo || titulo.querySelector(".titulo-linha")) return;
    var texto = titulo.textContent;
    var linhaTitulo = el("span", { classe: "titulo-linha", "aria-hidden": "true" });
    Array.prototype.forEach.call(texto, function (letra, i) {
      var s = el("span", { classe: "titulo-letra", texto: letra === " " ? " " : letra });
      s.style.setProperty("--i", i);
      linhaTitulo.appendChild(s);
    });
    titulo.replaceChildren(el("span", { classe: "visualmente-oculto", texto: texto }), linhaTitulo);
    titulo.classList.add("titulo-display");
  }

  /* ---------- Sobre ---------- */
  function itensAgora() {
    // Só o que os dados já dizem que está em andamento (linha do tempo sem fim
    // e certificações "andamento"), sem repetir o mesmo título.
    var vistos = {};
    var itens = [];
    var cv = DADOS.curriculo || {};
    (cv.linhaDoTempo || []).forEach(function (item) {
      if (!vazio(item.fim) || !item.titulo || vistos[item.titulo]) return;
      vistos[item.titulo] = true;
      var periodo = !vazio(item.periodo) ? item.periodo : !vazio(item.inicio) ? "Desde " + item.inicio : "Em andamento";
      itens.push({ titulo: item.titulo, lugar: item.lugar, periodo: periodo, pendente: item.pendente });
    });
    (DADOS.certificacoes || []).forEach(function (c) {
      if (c.status !== "andamento" || !c.nome || vistos[c.nome]) return;
      vistos[c.nome] = true;
      itens.push({ titulo: c.nome, lugar: c.emissor, periodo: "Em andamento", pendente: c.pendente });
    });
    return itens;
  }

  function montarSobre() {
    var secao = document.getElementById("sobre");
    if (!secao) return;
    var blocos = [];

    var texto = el(
      "div",
      { classe: "sobre__texto" },
      (sobre.texto || []).map(function (p) {
        return el("p", { texto: p });
      })
    );
    if (sobre.exemplo) texto.appendChild(el("p", null, [etiquetaExemplo()]));
    if (sobre.pendente) texto.appendChild(pendente(sobre.pendente));

    var agora = itensAgora();
    var blocoAgora = null;
    if (agora.length) {
      var lista = el("ul", { classe: "agora__lista", "aria-labelledby": "sobre-agora" });
      agora.forEach(function (a) {
        lista.appendChild(
          el("li", { classe: "agora__item" }, [
            el("p", { classe: "agora__titulo", texto: a.titulo }),
            a.lugar ? el("p", { classe: "agora__lugar", texto: a.lugar }) : null,
            el("p", { classe: "agora__periodo", texto: a.periodo }),
            pendente(a.pendente),
          ])
        );
      });
      blocoAgora = el("div", { classe: "agora" }, [
        el("h2", { id: "sobre-agora", classe: "sobre__subtitulo", texto: "O que estou fazendo agora" }),
        lista,
      ]);
    }
    blocos.push(el("div", { classe: "sobre__grade" }, [texto, blocoAgora]));

    if ((sobre.habilidades || []).length) {
      var habilidades = el("ul", { classe: "habilidades", "aria-labelledby": "sobre-habilidades" });
      sobre.habilidades.forEach(function (h) {
        habilidades.appendChild(el("li", { classe: "habilidades__item", texto: h }));
      });
      blocos.push(
        el("div", { classe: "sobre__bloco" }, [
          el("h2", { id: "sobre-habilidades", classe: "sobre__subtitulo", texto: "Com o que trabalho" }),
          habilidades,
        ])
      );
    }

    if ((sobre.idiomas || []).length) {
      var idiomas = el("ul", { classe: "idiomas", "aria-labelledby": "sobre-idiomas" });
      sobre.idiomas.forEach(function (d) {
        idiomas.appendChild(
          el("li", { classe: "idiomas__item" }, [
            el("span", { classe: "idiomas__nome", texto: d.idioma || "" }),
            d.nivel ? el("span", { classe: "idiomas__nivel", texto: d.nivel }) : null,
          ])
        );
      });
      blocos.push(
        el("div", { classe: "sobre__bloco" }, [
          el("h2", { id: "sobre-idiomas", classe: "sobre__subtitulo", texto: "Idiomas" }),
          idiomas,
        ])
      );
    }

    secao.replaceChildren.apply(secao, blocos);
  }

  /* ---------- Contato ---------- */
  function copiarTexto(texto) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(texto);
    return new Promise(function (ok, falha) {
      var area = el("textarea", { readonly: true, style: "position:fixed;top:0;left:-9999px" });
      area.value = texto;
      document.body.appendChild(area);
      area.select();
      var deu = false;
      try {
        deu = document.execCommand("copy");
      } catch (err) {
        deu = false;
      }
      area.remove();
      if (deu) ok();
      else falha(new Error("cópia indisponível"));
    });
  }

  // E-mail gigante que só quebra depois do "@" (e, se ainda não couber, em qualquer ponto).
  function emailQuebravel(email) {
    var i = email.indexOf("@");
    if (i < 0) return [el("span", { classe: "contato__parte", texto: email })];
    // Cada metade num span: entram com máscara e se afastam um pouco ao rolar.
    return [
      el("span", { classe: "contato__parte contato__parte--a", texto: email.slice(0, i + 1) }),
      el("wbr"),
      el("span", { classe: "contato__parte contato__parte--b", texto: email.slice(i + 1) }),
    ];
  }

  function montarContato() {
    var secao = document.getElementById("contato");
    if (!secao) return;
    var filhos = [];

    if (contato.email) {
      filhos.push(
        el("p", { classe: "contato__email-linha" }, [
          el("a", { href: "mailto:" + contato.email, classe: "contato__email" }, emailQuebravel(contato.email)),
        ])
      );

      var aviso = el("p", { classe: "contato__aviso", role: "status", "aria-live": "polite" });
      var botao = el("button", { type: "button", classe: "botao botao--cheio" }, ["Copiar e-mail"]);
      var timer = 0;
      botao.addEventListener("click", function () {
        copiarTexto(contato.email).then(
          function () {
            // O botão já mostra a confirmação; o aviso só repete para leitores de tela.
            botao.textContent = "E-mail copiado";
            aviso.classList.add("visualmente-oculto");
            aviso.textContent = "E-mail copiado";
          },
          function () {
            aviso.classList.remove("visualmente-oculto");
            aviso.textContent = "Não deu para copiar. Selecione o e-mail acima e copie.";
          }
        );
        clearTimeout(timer);
        timer = setTimeout(function () {
          botao.textContent = "Copiar e-mail";
          aviso.textContent = "";
        }, 2600);
      });
      filhos.push(el("div", { classe: "contato__acoes" }, [botao, contato.exemplo ? etiquetaExemplo() : null, aviso]));
    }

    var redes = el("ul", { classe: "contato__redes" });
    function rede(url, rotulo, detalhe) {
      redes.appendChild(
        el("li", { classe: "contato__item" }, [
          linkExterno(url, rotulo, "contato__rede"),
          detalhe ? el("p", { classe: "contato__detalhe", texto: detalhe }) : null,
        ])
      );
    }
    if (contato.github) rede(contato.github, "GitHub", contato.github.replace(/^https?:\/\//, ""));
    var wa = linkWhatsapp();
    if (wa) rede(wa, "WhatsApp", "Abre a conversa com uma mensagem pronta");
    if (contato.linkedin) rede(contato.linkedin, "LinkedIn", contato.linkedin.replace(/^https?:\/\/(www\.)?/, ""));
    if (redes.children.length) filhos.push(redes);
    if (contato.pendente) filhos.push(pendente(contato.pendente));

    secao.replaceChildren.apply(secao, filhos);
  }

  /* ---------- Rodapé ---------- */
  var rodape = document.getElementById("rodape");
  var rodapeGigante = null;

  function montarRodape() {
    if (!rodape) return;
    rodapeGigante = el("p", { classe: "rodape__gigante", "aria-hidden": "true" }, [el("span", { texto: nomeCompleto() })]);

    var paginas = el("ul", { classe: "rodape__lista" });
    PAGINAS.forEach(function (p) {
      paginas.appendChild(
        el("li", null, [el("a", { href: href(p), classe: "rodape__link", "aria-current": p.id === PAGINA ? "page" : null }, [p.rotulo])])
      );
    });
    if (contato.github) paginas.appendChild(el("li", null, [linkExterno(contato.github, "GitHub", "rodape__link")]));

    rodape.replaceChildren(
      rodapeGigante,
      el("div", { classe: "rodape__base" }, [
        el("nav", { classe: "rodape__nav", "aria-label": "Rodapé" }, [paginas]),
        el("p", { classe: "rodape__direitos", texto: "© " + new Date().getFullYear() + " " + nomeCompleto() }),
      ])
    );
  }

  // O nome grande ocupa a largura do rodapé (medido; não depende de rolagem).
  function encaixarRodape() {
    if (!rodapeGigante) return;
    var linha = rodapeGigante.firstChild;
    var estilo = getComputedStyle(rodape);
    var largura = rodape.clientWidth - px(estilo.paddingLeft) - px(estilo.paddingRight);
    rodapeGigante.style.setProperty("--rodape-tam", "100px");
    var medida = linha.getBoundingClientRect().width;
    if (!medida || !largura) return;
    rodapeGigante.style.setProperty("--rodape-tam", Math.floor(((100 * largura) / medida) * 0.99 * 10) / 10 + "px");
  }

  /* ---------- Títulos display: quebra só em espaços ---------- */
  // O navegador quebra linha depois de "-" (FRONT-END). Envolver a palavra
  // em .sem-quebra (white-space: nowrap) deixa só os espaços como quebra.
  var SELETOR_DISPLAY = ".titulo-secao, .projeto__nome, .credencial__nome, h1, h2, h3, h4";

  function protegerHifens(raizBusca) {
    var base = raizBusca || document;
    var alvos = Array.prototype.slice.call(base.querySelectorAll(SELETOR_DISPLAY));
    if (base.matches && base.matches(SELETOR_DISPLAY)) alvos.push(base);
    alvos.forEach(function (t) {
      if (t.closest(".sem-quebra") || getComputedStyle(t).fontFamily.indexOf("Sofia Sans Extra Condensed") === -1) return;
      var andador = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
      var nos = [];
      while (andador.nextNode()) {
        var n = andador.currentNode;
        if (/\S-\S/.test(n.nodeValue) && !(n.parentNode.closest && n.parentNode.closest(".sem-quebra"))) nos.push(n);
      }
      nos.forEach(function (n) {
        var frag = document.createDocumentFragment();
        n.nodeValue.split(/(\S*\S-\S\S*)/).forEach(function (parte, i) {
          if (!parte) return;
          frag.appendChild(i % 2 ? el("span", { classe: "sem-quebra", texto: parte }) : document.createTextNode(parte));
        });
        n.parentNode.replaceChild(frag, n);
      });
    });
  }

  /* ---------- Rolagem: Lenis, window.SITE e efeitos ligados à rolagem ---------- */
  // Contrato com o home.js: window.SITE = { lenis, aoRolar(fn) } e o evento
  // "site:pronto" depois que o Lenis foi resolvido (criado ou descartado).
  // Lenis só com ponteiro fino e sem movimento reduzido; no toque fica a
  // rolagem nativa. Os efeitos só mexem em translate, scale, rotate e
  // clip-path de elementos dentro do <main> e do rodapé; o cabeçalho nunca é
  // tocado. Se este bloco falhar, nada fica escondido: os estilos só são
  // aplicados por ele.
  var mqReduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mqFino = window.matchMedia("(hover: hover) and (pointer: fine)");
  var LENIS_URL = "https://unpkg.com/lenis@1.1.13/dist/lenis.min.js";
  var principal = document.getElementById("conteudo");
  var lenis = null;
  var ouvintes = [];
  var efeitos = [];
  var estado = { y: window.scrollY || 0, velocidade: 0, vh: window.innerHeight || 0, maxY: 0 };

  function movimento() {
    return !mqReduzido.matches;
  }
  raiz.classList.toggle("movimento", movimento());

  function limitar(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  // Desacelera no fim (cúbica).
  function suave(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  // Topo no documento sem contar transforms (offsetTop ignora translate/scale).
  function topoAbsoluto(no) {
    var t = 0;
    while (no) {
      t += no.offsetTop;
      no = no.offsetParent;
    }
    return t;
  }

  function alturaTopo() {
    return topo ? topo.offsetHeight : 0;
  }

  function medirTela() {
    estado.vh = window.innerHeight || raiz.clientHeight;
    estado.maxY = Math.max(0, raiz.scrollHeight - estado.vh);
  }

  // Progresso de revelação (0 a 1) de um bloco cujo topo no documento é `t`.
  // Começa quando o topo entra pela base da tela e chega a 1 antes de 60% da
  // altura. Perto do fim da página tudo chega a 1, então nada fica pela metade.
  function progresso(t, atraso) {
    var vh = estado.vh || 1;
    var p = (vh * 0.96 - (t - estado.y) - (atraso || 0)) / (vh * 0.34);
    var fim = estado.maxY > 0 ? 1 - (estado.maxY - estado.y) / (vh * 0.25) : 1;
    return limitar(Math.max(p, fim), 0, 1);
  }

  // Chama obj[metodo](arg) sem deixar um erro de um efeito parar os outros.
  function chamar(obj, metodo, arg) {
    if (!obj || typeof obj[metodo] !== "function") return;
    try {
      obj[metodo](arg);
    } catch (err) {
      if (window.console) console.error(err);
    }
  }

  function todos(metodo, arg) {
    for (var i = 0; i < efeitos.length; i++) chamar(efeitos[i], metodo, arg);
  }

  function rodar() {
    if (movimento()) todos("quadro", estado);
    var aviso = { y: estado.y, velocidade: estado.velocidade };
    for (var j = 0; j < ouvintes.length; j++) chamar(ouvintes, j, aviso);
  }

  function medirTudo() {
    medirTela();
    if (movimento()) todos("medir");
    medirTela(); // a medição pode ter mudado a altura (títulos reencaixados)
    estado.y = window.scrollY;
    if (movimento()) todos("quadro", estado);
  }

  function limparTudo() {
    todos("limpar");
  }

  function registrar(efeito) {
    efeitos.push(efeito);
    if (!movimento()) return;
    chamar(efeito, "medir");
    chamar(efeito, "quadro", estado);
  }

  // Revelação por progresso para uma lista de nós (cards, itens, credenciais).
  // `lista()` devolve os nós atuais; `aplicar(no, p, indice)` recebe p já
  // suavizado e, com p = 1, deve devolver o nó ao estado natural.
  // Itens lado a lado na mesma fileira entram um pouco depois do anterior.
  function blocos(lista, aplicar) {
    var itens = [];
    function limpar() {
      itens.forEach(function (it) {
        try {
          aplicar(it.no, 1, it.indice);
        } catch (err) {
          if (window.console) console.error(err);
        }
      });
      itens = [];
    }
    registrar({
      medir: function () {
        limpar();
        var nos = lista().filter(function (no) {
          return no.offsetParent !== null;
        });
        var medidos = nos.map(function (no, i) {
          return { no: no, indice: i, topo: topoAbsoluto(no), esquerda: no.offsetLeft, p: -1, atraso: 0 };
        });
        var ordem = medidos.slice().sort(function (a, b) {
          return a.topo - b.topo || a.esquerda - b.esquerda;
        });
        var topoFila = -1e9;
        var naFila = 0;
        ordem.forEach(function (it) {
          if (Math.abs(it.topo - topoFila) > 4) {
            topoFila = it.topo;
            naFila = 0;
          } else naFila++;
          it.atraso = naFila * estado.vh * 0.06;
        });
        itens = medidos;
      },
      quadro: function () {
        for (var i = 0; i < itens.length; i++) {
          var it = itens[i];
          var p = suave(progresso(it.topo, it.atraso));
          if (p > 0.999) p = 1;
          if (p === it.p || (Math.abs(p - it.p) < 0.002 && p !== 1)) continue;
          it.p = p;
          aplicar(it.no, p, it.indice);
        }
      },
      limpar: limpar,
    });
  }

  /* Rolagem nativa: um quadro por evento de scroll e mais um para zerar a velocidade. */
  var pedido = false;
  var yAnterior = estado.y;
  var tAnterior = 0;

  function quadroNativo(t) {
    pedido = false;
    if (lenis) return;
    var y = window.scrollY;
    var mexeu = y !== yAnterior;
    var dt = tAnterior ? Math.max(1, t - tAnterior) : 16.67;
    var v = mexeu ? ((y - yAnterior) / dt) * 16.67 : 0;
    yAnterior = y;
    tAnterior = mexeu ? t : 0;
    if (!mexeu && estado.velocidade === 0) return;
    estado.y = y;
    estado.velocidade = v;
    rodar();
    if (mexeu) pedirQuadro();
  }

  function pedirQuadro() {
    if (pedido) return;
    pedido = true;
    requestAnimationFrame(quadroNativo);
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!lenis) pedirQuadro();
    },
    { passive: true }
  );

  function criarLenis() {
    if (lenis || !movimento() || !mqFino.matches || typeof window.Lenis !== "function") return;
    try {
      lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    } catch (err) {
      lenis = null;
      return;
    }
    window.SITE.lenis = lenis;
    lenis.on("scroll", function (l) {
      estado.y = window.scrollY;
      estado.velocidade = l.velocity || 0;
      rodar();
    });
    var atual = lenis;
    function laco(t) {
      if (lenis !== atual) return;
      atual.raf(t);
      // Quando a rolagem para, um último aviso com velocidade 0.
      if (!atual.isScrolling && estado.velocidade !== 0) {
        estado.velocidade = 0;
        estado.y = window.scrollY;
        rodar();
      }
      requestAnimationFrame(laco);
    }
    requestAnimationFrame(laco);
  }

  function destruirLenis() {
    if (!lenis) return;
    lenis.destroy();
    lenis = null;
    window.SITE.lenis = null;
  }

  // Na página do Início (index.html) o script do Lenis pode não estar na
  // página: o shell injeta o mesmo arquivo. Sem resposta em 2.5s, segue sem ele.
  function carregarLenis(depois) {
    if (typeof window.Lenis === "function" || !movimento() || !mqFino.matches) return depois();
    var feito = false;
    function fim() {
      if (feito) return;
      feito = true;
      depois();
    }
    var s = document.createElement("script");
    s.src = LENIS_URL;
    s.async = true;
    s.onload = fim;
    s.onerror = fim;
    setTimeout(fim, 2500);
    document.head.appendChild(s);
  }

  // Rola até um elemento (abaixo do cabeçalho) ou até uma posição.
  function rolarPara(alvo, imediato) {
    var y = typeof alvo === "number" ? alvo : alvo.getBoundingClientRect().top + window.scrollY - alturaTopo();
    y = Math.max(0, Math.round(y));
    if (lenis) lenis.scrollTo(y, { immediate: !!imediato || !movimento(), duration: 1.1, force: true });
    else window.scrollTo(0, y);
  }

  window.SITE = window.SITE || {};
  window.SITE.lenis = null;
  window.SITE.aoRolar = function (fn) {
    if (typeof fn === "function") ouvintes.push(fn);
  };
  // Extras (não fazem parte do contrato com o home.js): usados por projetos.js e documentos.js.
  window.SITE.registrar = registrar;
  window.SITE.blocos = blocos;
  window.SITE.medir = medirTudo;
  window.SITE.movimento = movimento;
  window.SITE.topoAbsoluto = topoAbsoluto;
  window.SITE.limitar = limitar;
  window.SITE.rolarPara = rolarPara;

  // projetos.js chama isto depois de refiltrar: protege os hífens dos novos
  // títulos e remede as revelações (a grade mudou de altura).
  window.observarRevelacoes = function (raizBusca) {
    protegerHifens(raizBusca);
    requestAnimationFrame(medirTudo);
  };

  /* Âncoras e "Pular para o conteúdo": rolagem pelo Lenis quando ele existe e o foco vai junto. */
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = decodeURIComponent(a.getAttribute("href").slice(1));
    var alvo = id ? document.getElementById(id) : null;
    if (!alvo) return;
    e.preventDefault();
    rolarPara(alvo);
    if (history.replaceState) history.replaceState(null, "", "#" + id);
    if (!alvo.hasAttribute("tabindex") && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(alvo.tagName)) alvo.setAttribute("tabindex", "-1");
    try {
      alvo.focus({ preventScroll: true });
    } catch (err) {
      /* navegadores antigos */
    }
  });

  /* ---------- Efeitos das páginas ---------- */

  // Abertura: o título encaixa na largura (com teto pela altura da tela), as
  // letras sobem da máscara ao carregar (CSS) e, ao rolar, o título encolhe,
  // sobe mais rápido que a página e as letras se escalonam em onda.
  function encaixarTitulo() {
    var titulo = document.querySelector(".abertura__titulo.titulo-display");
    var linhaT = titulo && titulo.querySelector(".titulo-linha");
    if (!linhaT) return;
    var caixa = titulo.parentNode;
    var estilo = getComputedStyle(caixa);
    var largura = caixa.clientWidth - px(estilo.paddingLeft) - px(estilo.paddingRight);
    titulo.style.setProperty("--abertura-tam", "100px");
    var medida = linhaT.offsetWidth;
    if (!medida || !largura) return titulo.style.removeProperty("--abertura-tam");
    var vh = window.innerHeight || 800;
    var tam = Math.min((100 * largura) / medida, vh * 0.46);
    titulo.style.setProperty("--abertura-tam", Math.max(48, Math.floor(tam * 0.985)) + "px");
  }

  function efeitoAbertura() {
    var caixa = document.querySelector(".abertura") || document.querySelector(".erro");
    var linhaT = caixa && caixa.querySelector(".titulo-linha");
    if (!linhaT) return;
    var letras = Array.prototype.slice.call(linhaT.children);
    var seguinte = caixa.querySelector(".abertura__mascara, .erro__texto");
    var alto = 1;
    var ultimo = -1;
    registrar({
      medir: function () {
        alto = caixa.offsetHeight + alturaTopo() || 1;
        ultimo = -1;
      },
      quadro: function (e) {
        var p = limitar(e.y / alto, 0, 1);
        if (p === ultimo) return;
        ultimo = p;
        if (p === 0) return this.limpar();
        linhaT.style.translate = "0 " + (-p * alto * 0.3).toFixed(1) + "px";
        linhaT.style.scale = (1 - p * 0.16).toFixed(4);
        var n = letras.length || 1;
        letras.forEach(function (l, i) {
          l.style.translate = "0 " + (-p * p * (i / n) * 0.35).toFixed(3) + "em";
        });
        if (seguinte) seguinte.style.translate = "0 " + (-p * alto * 0.12).toFixed(1) + "px";
      },
      limpar: function () {
        linhaT.style.translate = "";
        linhaT.style.scale = "";
        letras.forEach(function (l) {
          l.style.translate = "";
        });
        if (seguinte) seguinte.style.translate = "";
      },
    });
  }

  // Rodapé revelado: o <main> sobe e descobre o rodapé (sticky, por baixo).
  // O nome gigante sobe de dentro do rodapé conforme ele aparece.
  function rodapeRevelado() {
    return !!rodape && getComputedStyle(rodape).position === "sticky";
  }

  function efeitoRodape() {
    if (!rodapeGigante || !principal) return;
    var nome = rodapeGigante.firstChild;
    var fundo = 0;
    var alto = 1;
    registrar({
      medir: function () {
        fundo = topoAbsoluto(principal) + principal.offsetHeight;
        alto = rodape.offsetHeight || 1;
      },
      quadro: function (e) {
        if (!rodapeRevelado()) return this.limpar();
        var p = suave(limitar((e.y + e.vh - fundo) / alto, 0, 1));
        nome.style.translate = p >= 0.999 ? "" : "0 " + ((1 - p) * 55).toFixed(2) + "%";
      },
      limpar: function () {
        nome.style.translate = "";
      },
    });
  }

  // Tab até um link do rodapé ainda coberto pelo <main>: rola até o fim.
  if (rodape && principal) {
    rodape.addEventListener("focusin", function () {
      if (rodape.getBoundingClientRect().top < principal.getBoundingClientRect().bottom - 1) {
        medirTela();
        rolarPara(estado.maxY, true);
      }
    });
  }

  // Sobre: as palavras dos parágrafos acendem (cinza para branco) conforme a
  // leitura avança. O cinza já passa 7:1, então nada fica ilegível.
  function efeitoSobre() {
    var paragrafos = Array.prototype.filter.call(document.querySelectorAll(".sobre__texto > p"), function (p) {
      return !p.children.length && p.textContent.trim();
    });
    if (!paragrafos.length) return;
    var blocosTexto = paragrafos.map(function (p) {
      var palavras = [];
      var frag = document.createDocumentFragment();
      p.textContent.split(/(\s+)/).forEach(function (parte) {
        if (!parte) return;
        if (/^\s+$/.test(parte)) frag.appendChild(document.createTextNode(parte));
        else {
          var s = el("span", { classe: "palavra", texto: parte });
          palavras.push(s);
          frag.appendChild(s);
        }
      });
      p.replaceChildren(frag);
      p.classList.add("sobre__acende");
      return { p: p, palavras: palavras, topo: 0, alto: 1, acesas: -1 };
    });
    registrar({
      medir: function () {
        blocosTexto.forEach(function (b) {
          b.topo = topoAbsoluto(b.p);
          b.alto = b.p.offsetHeight || 1;
          b.acesas = -1;
        });
      },
      quadro: function (e) {
        blocosTexto.forEach(function (b) {
          var lido = (e.vh * 0.86 - (b.topo - e.y)) / (b.alto + e.vh * 0.28);
          var fim = e.maxY > 0 ? 1 - (e.maxY - e.y) / (e.vh * 0.2) : 1;
          var n = Math.round(limitar(Math.max(lido, fim), 0, 1) * b.palavras.length);
          if (n === b.acesas) return;
          b.acesas = n;
          b.palavras.forEach(function (s, i) {
            s.classList.toggle("is-acesa", i < n);
          });
        });
      },
      limpar: function () {
        blocosTexto.forEach(function (b) {
          b.acesas = -1;
          b.palavras.forEach(function (s) {
            s.classList.add("is-acesa");
          });
        });
      },
    });
  }

  // Sobre: as habilidades chegam deslizando da direita, presas ao progresso da
  // rolagem. Na mesma fileira cada palavra vem um pouco atrás da anterior, então
  // elas se afastam em vez de se sobrepor, e param no lugar quando o bloco chega.
  function efeitoHabilidades() {
    var lista = document.querySelector(".habilidades");
    if (!lista) return;
    blocos(
      function () {
        return Array.prototype.slice.call(lista.children);
      },
      function (no, p) {
        no.style.translate = p >= 1 ? "" : ((1 - p) * 14).toFixed(2) + "vw 0";
      }
    );
  }

  // Contato: as duas metades do e-mail se afastam um pouco enquanto o rodapé aparece.
  function efeitoContato() {
    var a = document.querySelector(".contato__parte--a");
    var b = document.querySelector(".contato__parte--b");
    if (!a || !b) return;
    registrar({
      quadro: function (e) {
        var p = e.maxY > 0 ? limitar(e.y / e.maxY, 0, 1) : 0;
        a.style.translate = p ? (-p * 2.5).toFixed(3) + "vw 0" : "";
        b.style.translate = p ? (p * 2.5).toFixed(3) + "vw 0" : "";
      },
      limpar: function () {
        a.style.translate = "";
        b.style.translate = "";
      },
    });
  }

  /* ---------- Início ---------- */
  montarTopo();
  montarAbertura();
  montarSobre();
  montarContato();
  montarRodape();
  encaixarRodape();
  if (nav) nav.setAttribute("data-lenis-prevent", "");
  var tituloErro = document.querySelector(".erro__codigo");
  if (tituloErro) dividirTitulo(tituloErro);
  encaixarTitulo();

  // Os eventos de fonte não bastam: a troca da fonte reserva pela display
  // acontece depois do document.fonts.ready e o nome saía cortado ("IGOR ROM").
  // Um ResizeObserver no nome reajusta sempre que a largura dele sair do encaixe.
  function conferirRodape() {
    if (!rodapeGigante) return;
    var estilo = getComputedStyle(rodape);
    var largura = rodape.clientWidth - px(estilo.paddingLeft) - px(estilo.paddingRight);
    var medida = rodapeGigante.firstChild.offsetWidth;
    if (largura && Math.abs(medida - largura * 0.99) > largura * 0.01) encaixarRodape();
  }
  if (rodapeGigante && window.ResizeObserver) {
    var quadro = 0;
    new ResizeObserver(function () {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(conferirRodape);
    }).observe(rodapeGigante.firstChild);
  }
  if (document.fonts) {
    document.fonts.ready.then(function () {
      conferirRodape();
      encaixarTitulo();
      medirTudo();
    });
  }

  var timerTela = 0;
  var larguraAntes = raiz.clientWidth;
  window.addEventListener("resize", function () {
    clearTimeout(timerTela);
    timerTela = setTimeout(function () {
      // No celular a barra de endereço muda só a altura: não reencaixa os textos por isso.
      if (raiz.clientWidth !== larguraAntes) {
        larguraAntes = raiz.clientWidth;
        encaixarRodape();
        encaixarTitulo();
      }
      medirTudo();
    }, 120);
  });

  // Altura do documento mudou (imagens, fontes, filtro): remede os efeitos.
  if (window.ResizeObserver) {
    var alturaDoc = 0;
    var quadroDoc = 0;
    new ResizeObserver(function () {
      var h = document.body.scrollHeight;
      if (h === alturaDoc) return;
      alturaDoc = h;
      cancelAnimationFrame(quadroDoc);
      quadroDoc = requestAnimationFrame(medirTudo);
    }).observe(document.body);
  }

  // Visualizador de PDF aberto: a página para e a roda funciona dentro dele.
  function prepararVisualizador() {
    var dialogo = document.getElementById("visualizador");
    if (!dialogo || !window.MutationObserver) return;
    dialogo.setAttribute("data-lenis-prevent", "");
    new MutationObserver(function () {
      if (!lenis) return;
      if (raiz.classList.contains("visualizador-aberto")) lenis.stop();
      else lenis.start();
    }).observe(raiz, { attributes: true, attributeFilter: ["class"] });
  }

  if (mqReduzido.addEventListener) {
    mqReduzido.addEventListener("change", function () {
      raiz.classList.toggle("movimento", movimento());
      if (movimento()) criarLenis();
      else {
        destruirLenis();
        limparTudo();
      }
      medirTudo();
    });
  }

  // projetos.js e documentos.js rodam depois (defer) e se registram em
  // window.SITE. Os efeitos do shell ligam no DOMContentLoaded, com tudo montado.
  var iniciado = false;
  function finalizar() {
    if (iniciado) return;
    iniciado = true;
    protegerHifens(document);
    efeitoAbertura();
    efeitoSobre();
    efeitoHabilidades();
    efeitoContato();
    efeitoRodape();
    prepararVisualizador();
    medirTudo();
    carregarLenis(function () {
      criarLenis();
      medirTudo();
      document.dispatchEvent(new Event("site:pronto"));
    });
  }
  if (document.readyState === "complete") finalizar();
  else {
    document.addEventListener("DOMContentLoaded", finalizar);
    window.addEventListener("load", finalizar);
  }
})();
