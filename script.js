/* Clínica Diamond Lux — menu, percurso, formulário e Lux */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  var header = document.querySelector('.hd');

  function setMenu(open) {
    if (!burger || !nav) return;
    nav.classList.toggle('is-open', open);
    burger.classList.toggle('is-on', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.classList.toggle('menu-open', open);
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      setMenu(!nav.classList.contains('is-open'));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
  }

  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__a'));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + en.target.id;
          a.classList.toggle('is-on', on);
          if (on) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  var revealables = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealables.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      revealables.forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add('is-in');
          io.unobserve(el);
        }
      });
    }, 900);
  } else {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Percurso horizontal: o scroll vertical da seção vira o deslocamento das fotos. */
  var pin = document.querySelector('.pin');
  var sticky = pin ? pin.querySelector('.pin__sticky') : null;
  var view = pin ? pin.querySelector('[data-pin-view]') : null;
  var track = document.getElementById('pinTrack');
  var bar = pin ? pin.querySelector('[data-pin-bar]') : null;
  var numEl = pin ? pin.querySelector('[data-pin-num]') : null;
  var nameEl = pin ? pin.querySelector('[data-pin-name]') : null;
  var shots = track ? Array.prototype.slice.call(track.querySelectorAll('.shot')) : [];
  var names = shots.map(function (s) { return s.getAttribute('data-name') || ''; });
  var current = -1;

  function wide() { return window.innerWidth >= 861 && !reduce.matches; }

  function setActive(i) {
    if (!shots.length) return;
    i = Math.max(0, Math.min(shots.length - 1, i));
    if (i === current) return;
    current = i;
    if (numEl) numEl.textContent = String(i + 1).padStart(2, '0');
    if (nameEl) nameEl.textContent = names[i];
  }

  function measure() {
    if (!pin || !track || !view) return;
    if (!wide()) {
      pin.classList.remove('is-pin');
      pin.style.height = '';
      if (sticky) sticky.style.height = '';
      track.style.transform = '';
      if (bar) bar.style.transform = '';
      return;
    }
    track.style.transform = 'none';
    var max = Math.max(0, track.scrollWidth - view.clientWidth);
    pin.style.height = (window.innerHeight + max) + 'px';
    pin.classList.toggle('is-pin', max > 8);
    track.style.transform = '';
    paint();
  }

  function paint() {
    if (header) header.classList.toggle('is-solid', window.scrollY > 8);
    if (!pin || !track || !view || !wide()) return;
    var travel = pin.offsetHeight - window.innerHeight;
    var rect = pin.getBoundingClientRect();
    var p = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 0;
    var max = Math.max(0, track.scrollWidth - view.clientWidth);
    track.style.transform = 'translate3d(' + (-max * p).toFixed(2) + 'px,0,0)';
    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    if (shots.length) setActive(Math.min(shots.length - 1, Math.floor(p * shots.length)));
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      paint();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    if (window.innerWidth >= 1240) setMenu(false);
    measure();
  });
  if (reduce.addEventListener) reduce.addEventListener('change', measure);
  if (track && shots.length && 'IntersectionObserver' in window) {
    var shotIO = new IntersectionObserver(function (entries) {
      if (wide()) return;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var i = shots.indexOf(en.target);
        if (i >= 0) setActive(i);
      });
    }, { root: view, threshold: 0.55 });
    shots.forEach(function (s) { shotIO.observe(s); });
  }
  if (track) {
    track.addEventListener('load', measure, true);
    track.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var dir = e.key === 'ArrowRight' ? 1 : -1;
      if (wide() && pin) {
        e.preventDefault();
        var travel = Math.max(1, pin.offsetHeight - window.innerHeight);
        var step = travel / Math.max(1, shots.length);
        window.scrollBy({ top: dir * step, behavior: 'smooth' });
      }
    });
  }
  if (document.readyState === 'complete') measure();
  else window.addEventListener('load', measure);
  measure();
  paint();

  /* Formulário de avaliação */
  var WHATS = '5511999460403';
  var form = document.getElementById('lead');

  function so(v) { return v.replace(/\D/g, ''); }

  function mascaraTelefone(v) {
    var d = so(v).slice(0, 11);
    if (d.length <= 10) return d.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3').replace(/[-\s()]*$/, '');
    return d.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3').replace(/-$/, '');
  }

  function mascaraCPF(v) {
    var d = so(v).slice(0, 11);
    return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }

  function cpfValido(v) {
    var d = so(v);
    if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
    for (var t = 9; t < 11; t++) {
      var soma = 0;
      for (var i = 0; i < t; i++) soma += +d[i] * (t + 1 - i);
      var dig = (soma * 10) % 11 % 10;
      if (dig !== +d[t]) return false;
    }
    return true;
  }

  if (form) {
    var tel = document.getElementById('f-tel');
    var cpf = document.getElementById('f-cpf');
    var nascInput = document.getElementById('f-nasc');
    function mascaraData(v) {
      var d = so(v).slice(0, 8);
      if (d.length <= 2) return d;
      if (d.length <= 4) return d.slice(0, 2) + '/' + d.slice(2);
      return d.slice(0, 2) + '/' + d.slice(2, 4) + '/' + d.slice(4);
    }
    function dataValida(v) {
      var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((v || '').trim());
      if (!m) return false;
      var dia = +m[1], mes = +m[2], ano = +m[3];
      var dt = new Date(ano, mes - 1, dia);
      if (dt.getFullYear() !== ano || dt.getMonth() !== mes - 1 || dt.getDate() !== dia) return false;
      var hoje = new Date();
      hoje.setHours(23, 59, 59, 999);
      return ano >= 1900 && dt <= hoje;
    }
    tel.addEventListener('input', function () { tel.value = mascaraTelefone(tel.value); });
    cpf.addEventListener('input', function () { cpf.value = mascaraCPF(cpf.value); });
    nascInput.addEventListener('input', function () { nascInput.value = mascaraData(nascInput.value); });

    var REGRAS = [
      ['f-nome', function (v) { return v.trim().split(/\s+/).length >= 2; }, 'Escreva seu nome e sobrenome.'],
      ['f-tel', function (v) { return so(v).length >= 10; }, 'Telefone incompleto.'],
      ['f-email', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }, 'E-mail inválido.'],
      ['f-cpf', cpfValido, 'CPF inválido.'],
      ['f-nasc', dataValida, 'Informe a data de nascimento.'],
      ['f-sexo', function (v) { return !!v; }, 'Selecione uma opção.'],
      ['f-end', function (v) { return v.trim().length >= 6; }, 'Informe seu endereço.'],
      ['f-ok', null, 'Precisamos da sua autorização para entrar em contato.']
    ];

    function erro(id, msg) {
      var campo = document.getElementById(id);
      var alvo = document.getElementById('e-' + id);
      if (alvo) alvo.textContent = msg || '';
      var caixa = campo.closest('.fld');
      if (caixa) caixa.classList.toggle('is-bad', !!msg);
      if (msg) {
        campo.setAttribute('aria-invalid', 'true');
        if (alvo) campo.setAttribute('aria-describedby', alvo.id);
      } else {
        campo.removeAttribute('aria-invalid');
        campo.removeAttribute('aria-describedby');
      }
      return !msg;
    }

    function checa(id, teste, msg) {
      var campo = document.getElementById(id);
      if (!teste) return erro(id, campo.checked ? '' : msg);
      return erro(id, teste(campo.value) ? '' : msg);
    }

    REGRAS.forEach(function (r) {
      var campo = document.getElementById(r[0]);
      campo.addEventListener('blur', function () { checa(r[0], r[1], r[2]); });
      campo.addEventListener('input', function () {
        if (campo.closest('.fld') && campo.closest('.fld').classList.contains('is-bad')) checa(r[0], r[1], r[2]);
      });
      campo.addEventListener('change', function () {
        if (campo.closest('.fld') && campo.closest('.fld').classList.contains('is-bad')) checa(r[0], r[1], r[2]);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, primeiro = null;
      REGRAS.forEach(function (r) {
        if (!checa(r[0], r[1], r[2])) { ok = false; primeiro = primeiro || document.getElementById(r[0]); }
      });
      if (!ok) { primeiro.focus(); return; }

      var d = new FormData(form);
      var linhas = [
        'Opa, vim do site! Quero agendar uma avaliação.',
        '',
        'Nome: ' + d.get('nome'),
        'Telefone: ' + d.get('telefone'),
        'E-mail: ' + d.get('email'),
        'CPF: ' + d.get('cpf'),
        'Nascimento: ' + d.get('nascimento'),
        'Sexo: ' + d.get('sexo'),
        'Endereço: ' + d.get('endereco')
      ];
      if ((d.get('mensagem') || '').trim()) linhas.push('', 'Mensagem: ' + d.get('mensagem').trim());

      window.open('https://wa.me/' + WHATS + '?text=' + encodeURIComponent(linhas.join('\n')), '_blank', 'noopener');
      document.getElementById('formOk').hidden = false;
      form.reset();
    });
  }

  /* Lux */
  var botBar = document.getElementById('botBar');
  var botWin = document.getElementById('botWin');

  var RESPOSTAS = {
    procedimentos:
      'A clínica trabalha com harmonização glútea, subcisão de celulite com cânula, PRP e PRF, toxina botulínica, terapia capilar (capacete de LED I9 Profissional e ativos PHD Victa), limpeza de pele, protocolos faciais e rejuvenescimento.\n\nQual deles te interessa?',
    avaliacao:
      'Na primeira consulta a profissional avalia a sua pele e entende o que você quer tratar. O protocolo e o número de sessões saem dessa avaliação.\n\nPara marcar, chame no WhatsApp (11) 99946-0403 ou preencha o formulário no fim da página.',
    capilar:
      'A terapia capilar usa o capacete de LED I9 Profissional, um equipamento de fotobiomodulação, combinado com ativos da linha PHD Victa. O protocolo é montado na avaliação, de acordo com o seu caso.',
    celulite:
      'A subcisão é feita com cânula e libera as traves fibrosas que puxam a pele para dentro e formam os furinhos. Na sequência é aplicado um ativo para preencher a depressão. A indicação e o número de sessões saem da avaliação.',
    toxina:
      'A toxina botulínica é aplicada para suavizar as linhas de expressão. A dosagem e os pontos de aplicação são definidos para o seu rosto.',
    gluteo:
      'A harmonização glútea trabalha o contorno e o volume da região. As técnicas são escolhidas caso a caso, a partir da avaliação.',
    prp:
      'PRP e PRF são preparados a partir do seu próprio sangue: uma pequena coleta é centrifugada para concentrar plaquetas e fibrina, que depois são aplicadas. Por serem do próprio paciente, não há material de terceiros envolvido.',
    limpeza:
      'A limpeza de pele inclui higienização profunda, extração e finalização com ativos escolhidos para o seu tipo de pele.',
    local:
      'A clínica fica na R. do Oratório, 3735, Alto da Mooca, São Paulo/SP, CEP 03195-100.\n\nA estrutura tem recepção, cantinho do café e sala de tratamentos, e dá para ver as fotos aqui mesmo no site.',
    agendar:
      'O agendamento é por WhatsApp, no (11) 99946-0403. Você também pode preencher o formulário no fim da página que a clínica entra em contato com os horários disponíveis.',
    horario:
      'Para saber os horários livres da semana, chame a clínica no WhatsApp (11) 99946-0403.',
    preco:
      'Os valores dependem do protocolo e da quantidade de sessões, e isso é definido na avaliação. Chame no WhatsApp (11) 99946-0403 para falar sobre o seu caso.',
    fallback:
      'Essa pergunta precisa de avaliação profissional, então não vou responder por aqui. Fale com a clínica pelo WhatsApp (11) 99946-0403.'
  };

  var ROTULOS = {
    procedimentos: 'Quais procedimentos vocês fazem?',
    avaliacao: 'Como funciona a primeira avaliação?',
    capilar: 'Como é a terapia capilar?',
    celulite: 'O que é a subcisão de celulite?',
    local: 'Onde fica a clínica?',
    agendar: 'Como faço para agendar?'
  };

  function acha(q) {
    var t = q.toLowerCase();
    if (/agend|marcar|hor[aá]rio de atend|consulta|vaga/.test(t)) return RESPOSTAS.agendar;
    if (/hor[aá]rio|funciona|abre|fecha|atende que dia/.test(t)) return RESPOSTAS.horario;
    if (/pre[cç]o|valor|quanto custa|or[cç]amento|caro|parcel/.test(t)) return RESPOSTAS.preco;
    if (/onde|endere[cç]o|local|chegar|fica|mooca|estacion/.test(t)) return RESPOSTAS.local;
    if (/capil|cabelo|queda|calv|i9|phd|victa|alopec/.test(t)) return RESPOSTAS.capilar;
    if (/celulit|subcis|furinho|traves|c[aâ]nula/.test(t)) return RESPOSTAS.celulite;
    if (/botox|toxina|botul|ruga|linha de expres/.test(t)) return RESPOSTAS.toxina;
    if (/gl[uú]te|bumbum|harmoniza/.test(t)) return RESPOSTAS.gluteo;
    if (/prp|prf|plasma|fibrina|plaqueta/.test(t)) return RESPOSTAS.prp;
    if (/limpeza|pele|acne|cravo|poro/.test(t)) return RESPOSTAS.limpeza;
    if (/avalia|primeira|come[cç]|consulta inicial/.test(t)) return RESPOSTAS.avaliacao;
    if (/procedimento|tratament|servi[cç]o|fazem|oferec/.test(t)) return RESPOSTAS.procedimentos;
    return null;
  }

  function fala(texto, quem) {
    var caixa = document.getElementById('botMsgs');
    var m = document.createElement('p');
    m.className = 'bot__m bot__m--' + quem;
    m.textContent = texto;
    caixa.appendChild(m);
    caixa.scrollTop = caixa.scrollHeight;
  }

  function pergunta(chave, texto) {
    fala(texto || ROTULOS[chave] || chave, 'eu');
    var r = RESPOSTAS[chave] || acha(chave) || RESPOSTAS.fallback;
    setTimeout(function () { fala(r, 'bot'); }, 420);
  }

  /* Enquanto o formulário está na tela, a Lux sai de cima dos campos. */
  var contato = document.getElementById('contato');
  if (contato && botBar && 'IntersectionObserver' in window) {
    var formWatch = new IntersectionObserver(function (entries) {
      var hit = entries.some(function (en) { return en.isIntersecting; });
      document.body.classList.toggle('is-form', hit);
      if (hit && botWin && botWin.classList.contains('is-open')) {
        botWin.classList.remove('is-open');
        botBar.setAttribute('aria-expanded', 'false');
      }
    }, { threshold: 0.01 });
    formWatch.observe(contato);
  }

  if (botBar && botWin) {
    botBar.addEventListener('click', function () {
      var aberto = botWin.classList.toggle('is-open');
      botBar.setAttribute('aria-expanded', String(aberto));
      if (aberto) document.getElementById('botIn').focus();
    });
    document.getElementById('botClose').addEventListener('click', function () {
      botWin.classList.remove('is-open');
      botBar.setAttribute('aria-expanded', 'false');
      botBar.focus();
    });

    document.getElementById('botSug').addEventListener('click', function (e) {
      var b = e.target.closest('.bot__s');
      if (!b) return;
      pergunta(b.dataset.q);
    });

    document.getElementById('botForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var campo = document.getElementById('botIn');
      var v = campo.value.trim();
      if (!v) return;
      campo.value = '';
      pergunta(v, v);
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (botWin && botWin.classList.contains('is-open')) {
      botWin.classList.remove('is-open');
      botBar.setAttribute('aria-expanded', 'false');
      botBar.focus();
      return;
    }
    if (nav && nav.classList.contains('is-open')) setMenu(false);
  });

  var yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());
})();
