(function () {
  'use strict';

  // ---------------------------------------------------------------- Elementos da página
  var el = {
    ano: document.getElementById('f-ano'),
    categoria: document.getElementById('f-categoria'),
    busca: document.getElementById('f-busca'),
    limpar: document.getElementById('f-limpar'),
    resumo: document.getElementById('resumo-filtros'),
    erro: document.getElementById('erro-carga'),
    vazio: document.getElementById('aviso-vazio'),
    avisoGraficos: document.getElementById('aviso-graficos'),
    conteudo: document.getElementById('conteudo'),
    kOcup: document.getElementById('kpi-ocup'),
    kAdr: document.getElementById('kpi-adr'),
    kRevpar: document.getElementById('kpi-revpar'),
    kTotal: document.getElementById('kpi-total'),
    kNota: document.getElementById('kpi-nota'),
    kNotaDica: document.getElementById('kpi-nota-dica'),
    insHoteis: document.getElementById('insight-hoteis'),
    insNotas: document.getElementById('insight-notas'),
    insTempo: document.getElementById('insight-tempo'),
    caixaHoteis: document.getElementById('caixa-hoteis'),
    legenda: document.getElementById('legenda-tiers'),
    corpo: document.getElementById('corpo-tabela'),
    tabela: document.getElementById('tabela-hoteis')
  };

  // Se o arquivo de dados não carregou, avisa e para
  if (typeof DADOS === 'undefined') {
    el.erro.hidden = false;
    el.conteudo.hidden = true;
    return;
  }

  // ---------------------------------------------------------------- Constantes
  var ORDEM_TIER = ['luxury', 'upscale', 'boutique', 'midscale', 'economy'];
  var NOME_TIER = {
    luxury: 'Luxo (luxury)',
    upscale: 'Superior (upscale)',
    boutique: 'Boutique',
    midscale: 'Intermediário (midscale)',
    economy: 'Econômico (economy)'
  };
  var COR_TIER = {
    luxury: '#1f4e79', upscale: '#2e86c1', boutique: '#16a085',
    midscale: '#f39c12', economy: '#c0392b'
  };
  var COR_ESTRELAS = ['#c0392b', '#e67e22', '#f1c40f', '#5dade2', '#2e86c1'];

  var graficos = {};
  var ordenacao = { chave: 'revpar', direcao: -1 };

  // ---------------------------------------------------------------- Utilidades
  function num(n, casas) {
    return n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
  }
  function ou(n, formatar) {
    return (n === null || n === undefined || isNaN(n)) ? '—' : formatar(n);
  }
  function normalizar(texto) {
    return String(texto).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }
  function rotuloMes(m) { // 'AAAA-MM' -> 'MM/AAAA'
    return m.slice(5, 7) + '/' + m.slice(0, 4);
  }
  function passaAno(ano, filtro) {
    return filtro === 'todos' || String(ano) === filtro;
  }

  // ---------------------------------------------------------------- Cálculos
  function hoteisFiltrados() {
    var categoria = el.categoria.value;
    var termo = normalizar(el.busca.value);
    return DADOS.hoteis.filter(function (h) {
      var okCategoria = categoria === 'todas' || h.tier === categoria;
      var okBusca = termo === '' || normalizar(h.nome).indexOf(termo) !== -1;
      return okCategoria && okBusca;
    });
  }

  function conjunto(ids) {
    var c = {};
    ids.forEach(function (id) { c[id] = true; });
    return c;
  }

  // Soma os valores brutos (os indicadores são calculados depois, para ficarem ponderados)
  function somar(ids, ano) {
    var c = conjunto(ids);
    var s = { v: 0, d: 0, r: 0, e: 0, c: [0, 0, 0, 0, 0] };
    DADOS.mensal.forEach(function (x) {
      if (c[x.h] && passaAno(x.m.slice(0, 4), ano)) {
        s.v += x.v; s.d += x.d; s.r += x.r; s.e += x.e;
      }
    });
    DADOS.notas.forEach(function (x) {
      if (c[x.h] && passaAno(x.a, ano)) {
        for (var i = 0; i < 5; i++) { s.c[i] += x.n[i]; }
      }
    });
    return s;
  }

  function indicadores(s) {
    var votos = s.c.reduce(function (a, b) { return a + b; }, 0);
    var soma = s.c.reduce(function (a, n, i) { return a + n * (i + 1); }, 0);
    return {
      ocup: s.d > 0 ? s.v / s.d * 100 : null,
      adr: s.v > 0 ? s.r / s.v : null,
      revpar: s.d > 0 ? s.r / s.d : null,
      total: s.r + s.e,
      votos: votos,
      nota: votos > 0 ? soma / votos : null,
      baixas: votos > 0 ? (s.c[0] + s.c[1]) / votos * 100 : null,
      altas: votos > 0 ? (s.c[3] + s.c[4]) / votos * 100 : null
    };
  }

  function serieMensal(ids, ano) {
    var c = conjunto(ids);
    var por = {};
    DADOS.mensal.forEach(function (x) {
      if (!c[x.h] || !passaAno(x.m.slice(0, 4), ano)) { return; }
      var p = por[x.m] || (por[x.m] = { v: 0, d: 0, r: 0 });
      p.v += x.v; p.d += x.d; p.r += x.r;
    });
    return Object.keys(por).sort().map(function (m) {
      var p = por[m];
      return { m: m, ocup: p.d > 0 ? p.v / p.d * 100 : null, adr: p.v > 0 ? p.r / p.v : null };
    });
  }

  // ---------------------------------------------------------------- Atualização da tela
  function atualizarKpis(ind) {
    el.kOcup.textContent = ou(ind.ocup, function (n) { return num(n, 1) + '%'; });
    el.kAdr.textContent = ou(ind.adr, function (n) { return 'US$ ' + num(n, 0); });
    el.kRevpar.textContent = ou(ind.revpar, function (n) { return 'US$ ' + num(n, 0); });
    el.kTotal.textContent = ou(ind.total, function (n) { return 'US$ ' + num(n / 1e6, 1) + ' mi'; });
    el.kNota.textContent = ou(ind.nota, function (n) { return num(n, 2); });
    el.kNotaDica.textContent = ind.votos > 0
      ? 'média de ' + ind.votos.toLocaleString('pt-BR') + ' avaliações'
      : 'sem avaliações no filtro';
  }

  function linhasPorHotel(hoteis, ano) {
    return hoteis.map(function (h) {
      var ind = indicadores(somar([h.id], ano));
      return {
        id: h.id, nome: h.nome, tier: h.tier, quartos: h.quartos,
        ocup: ind.ocup, adr: ind.adr, revpar: ind.revpar,
        total: ind.total / 1e6, nota: ind.nota, baixas: ind.baixas
      };
    });
  }

  function comparar(a, b) {
    var chave = ordenacao.chave;
    var va = a[chave], vb = b[chave];
    var nulaA = va === null || va === undefined || isNaN(va) && typeof va === 'number';
    var nulaB = vb === null || vb === undefined || isNaN(vb) && typeof vb === 'number';
    if (nulaA && nulaB) { return 0; }
    if (nulaA) { return 1; }
    if (nulaB) { return -1; }
    if (typeof va === 'string') {
      return ordenacao.direcao * va.localeCompare(vb, 'pt-BR');
    }
    return ordenacao.direcao * (va - vb);
  }

  function celula(linha, texto, classe) {
    var td = document.createElement('td');
    td.textContent = texto;
    if (classe) { td.className = classe; }
    linha.appendChild(td);
    return td;
  }

  function atualizarTabela(linhas) {
    var ordenadas = linhas.slice().sort(comparar);
    el.corpo.innerHTML = '';
    ordenadas.forEach(function (l) {
      var tr = document.createElement('tr');
      var tdNome = document.createElement('td');
      var marca = document.createElement('span');
      marca.className = 'etiqueta';
      marca.style.background = COR_TIER[l.tier] || '#999';
      tdNome.appendChild(marca);
      tdNome.appendChild(document.createTextNode(l.nome));
      tr.appendChild(tdNome);
      celula(tr, NOME_TIER[l.tier] || l.tier);
      celula(tr, String(l.quartos), 'num');
      celula(tr, ou(l.ocup, function (n) { return num(n, 1); }), 'num');
      celula(tr, ou(l.adr, function (n) { return num(n, 0); }), 'num');
      celula(tr, ou(l.revpar, function (n) { return num(n, 0); }), 'num');
      celula(tr, ou(l.total, function (n) { return num(n, 2); }), 'num');
      celula(tr, ou(l.nota, function (n) { return num(n, 2); }), 'num');
      celula(tr, ou(l.baixas, function (n) { return num(n, 1); }), 'num');
      el.corpo.appendChild(tr);
    });

    var cabecalhos = el.tabela.querySelectorAll('thead th');
    Array.prototype.forEach.call(cabecalhos, function (th) {
      var botao = th.querySelector('button');
      var ativo = botao && botao.getAttribute('data-chave') === ordenacao.chave;
      th.setAttribute('aria-sort', ativo ? (ordenacao.direcao === 1 ? 'ascending' : 'descending') : 'none');
    });
  }

  function atualizarLegenda(hoteis) {
    var presentes = {};
    hoteis.forEach(function (h) { presentes[h.tier] = true; });
    el.legenda.innerHTML = '';
    ORDEM_TIER.forEach(function (t) {
      if (!presentes[t]) { return; }
      var li = document.createElement('li');
      var cor = document.createElement('span');
      cor.className = 'cor';
      cor.style.background = COR_TIER[t];
      li.appendChild(cor);
      li.appendChild(document.createTextNode(NOME_TIER[t]));
      el.legenda.appendChild(li);
    });
  }

  function atualizarGraficos(linhas, ind, serie) {
    // Texto de apoio de cada gráfico (calculado a partir dos dados filtrados)
    var porRevpar = linhas.filter(function (l) { return l.revpar !== null; })
      .sort(function (a, b) { return b.revpar - a.revpar; });
    if (porRevpar.length >= 2) {
      var topo = porRevpar[0], base = porRevpar[porRevpar.length - 1];
      el.insHoteis.textContent = 'Maior RevPAR: ' + topo.nome + ' (US$ ' + num(topo.revpar, 0) +
        '). Menor: ' + base.nome + ' (US$ ' + num(base.revpar, 0) + ').';
    } else {
      el.insHoteis.textContent = 'Há um único hotel no filtro; amplie a seleção para comparar.';
    }

    if (ind.votos > 0) {
      el.insNotas.textContent = ind.votos.toLocaleString('pt-BR') + ' avaliações: ' +
        num(ind.baixas, 1) + '% com 1 ou 2 estrelas e ' + num(ind.altas, 1) + '% com 4 ou 5.';
    } else {
      el.insNotas.textContent = 'Não há avaliações para o filtro selecionado.';
    }

    var comOcup = serie.filter(function (p) { return p.ocup !== null; });
    if (comOcup.length >= 2) {
      var maior = comOcup.reduce(function (a, b) { return b.ocup > a.ocup ? b : a; });
      var menor = comOcup.reduce(function (a, b) { return b.ocup < a.ocup ? b : a; });
      el.insTempo.textContent = 'Maior ocupação: ' + rotuloMes(maior.m) + ' (' + num(maior.ocup, 1) +
        '%). Menor: ' + rotuloMes(menor.m) + ' (' + num(menor.ocup, 1) + '%).';
    } else {
      el.insTempo.textContent = '';
    }

    atualizarLegenda(linhas.map(function (l) { return { tier: l.tier }; }));

    if (typeof Chart === 'undefined') { return; }

    // 1) RevPAR por hotel
    var altura = Math.max(240, porRevpar.length * 26 + 70);
    el.caixaHoteis.style.height = altura + 'px';
    graficos.hoteis.$extra = porRevpar;
    graficos.hoteis.data.labels = porRevpar.map(function (l) { return l.nome; });
    graficos.hoteis.data.datasets[0].data = porRevpar.map(function (l) { return l.revpar; });
    graficos.hoteis.data.datasets[0].backgroundColor = porRevpar.map(function (l) { return COR_TIER[l.tier]; });
    graficos.hoteis.update();
    graficos.hoteis.resize();

    // 2) Notas
    var totalVotos = ind.votos;
    var contagens = ind.contagens;
    graficos.notas.$contagens = contagens;
    graficos.notas.data.datasets[0].data = contagens.map(function (n) {
      return totalVotos > 0 ? n / totalVotos * 100 : 0;
    });
    graficos.notas.update();
    graficos.notas.resize();

    // 3) Ocupação e diária ao longo do tempo
    graficos.tempo.data.labels = serie.map(function (p) { return rotuloMes(p.m); });
    graficos.tempo.data.datasets[0].data = serie.map(function (p) { return p.ocup; });
    graficos.tempo.data.datasets[1].data = serie.map(function (p) { return p.adr; });
    graficos.tempo.update();
    graficos.tempo.resize();
  }

  function atualizar() {
    var hoteis = hoteisFiltrados();
    var ano = el.ano.value;
    var rotuloAno = ano === 'todos' ? '2027 e 2028' : ano;
    el.resumo.textContent = 'Exibindo ' + hoteis.length + ' de ' + DADOS.hoteis.length +
      ' hotéis · período: ' + rotuloAno;

    var vazio = hoteis.length === 0;
    el.vazio.hidden = !vazio;
    el.conteudo.hidden = vazio;
    if (vazio) { return; }

    var ids = hoteis.map(function (h) { return h.id; });
    var somas = somar(ids, ano);
    var ind = indicadores(somas);
    ind.contagens = somas.c;
    var linhas = linhasPorHotel(hoteis, ano);

    atualizarKpis(ind);
    atualizarTabela(linhas);
    atualizarGraficos(linhas, ind, serieMensal(ids, ano));
  }

  // ---------------------------------------------------------------- Gráficos (Chart.js)
  function criarGraficos() {
    if (typeof Chart === 'undefined') {
      el.avisoGraficos.hidden = false;
      return;
    }

    graficos.hoteis = new Chart(document.getElementById('grafico-hoteis'), {
      type: 'bar',
      data: { labels: [], datasets: [{ label: 'RevPAR (US$)', data: [], backgroundColor: [] }] },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (ctx) { return 'RevPAR: US$ ' + num(ctx.parsed.x, 0); },
              afterLabel: function (ctx) {
                var l = ctx.chart.$extra && ctx.chart.$extra[ctx.dataIndex];
                if (!l) { return ''; }
                return ['Ocupação: ' + ou(l.ocup, function (n) { return num(n, 1); }) + '%',
                        'ADR: US$ ' + ou(l.adr, function (n) { return num(n, 0); })];
              }
            }
          }
        },
        scales: {
          x: { beginAtZero: true, title: { display: true, text: 'RevPAR (US$ por quarto disponível)' } },
          y: { grid: { display: false } }
        }
      }
    });

    graficos.notas = new Chart(document.getElementById('grafico-notas'), {
      type: 'bar',
      data: {
        labels: ['1 estrela', '2 estrelas', '3 estrelas', '4 estrelas', '5 estrelas'],
        datasets: [{ label: '% das avaliações', data: [0, 0, 0, 0, 0], backgroundColor: COR_ESTRELAS }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                var n = ctx.chart.$contagens ? ctx.chart.$contagens[ctx.dataIndex] : 0;
                return num(ctx.parsed.y, 1) + '% (' + n.toLocaleString('pt-BR') + ' avaliações)';
              }
            }
          }
        },
        scales: {
          y: { beginAtZero: true, title: { display: true, text: '% das avaliações' } },
          x: { grid: { display: false } }
        }
      }
    });

    graficos.tempo = new Chart(document.getElementById('grafico-tempo'), {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          { label: 'Ocupação (%)', data: [], yAxisID: 'y', borderColor: '#1f4e79',
            backgroundColor: '#1f4e79', tension: 0.25, pointRadius: 2 },
          { label: 'Diária média, ADR (US$)', data: [], yAxisID: 'y2', borderColor: '#c0392b',
            backgroundColor: '#c0392b', tension: 0.25, pointRadius: 2 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        scales: {
          y: { position: 'left', title: { display: true, text: 'Ocupação (%)' } },
          y2: { position: 'right', grid: { drawOnChartArea: false }, title: { display: true, text: 'Diária (US$)' } }
        }
      }
    });
  }

  // ---------------------------------------------------------------- Filtros e eventos
  function preencherCategorias() {
    var existentes = {};
    DADOS.hoteis.forEach(function (h) { existentes[h.tier] = true; });
    ORDEM_TIER.forEach(function (t) {
      if (!existentes[t]) { return; }
      var op = document.createElement('option');
      op.value = t;
      op.textContent = NOME_TIER[t];
      el.categoria.appendChild(op);
    });
  }

  function limparFiltros() {
    el.ano.value = 'todos';
    el.categoria.value = 'todas';
    el.busca.value = '';
    atualizar();
  }

  function ordenarPor(chave) {
    if (ordenacao.chave === chave) {
      ordenacao.direcao = -ordenacao.direcao;
    } else {
      ordenacao.chave = chave;
      ordenacao.direcao = (chave === 'nome' || chave === 'tier') ? 1 : -1;
    }
    atualizar();
  }

  preencherCategorias();
  criarGraficos();

  el.ano.addEventListener('change', atualizar);
  el.categoria.addEventListener('change', atualizar);
  el.busca.addEventListener('input', atualizar);
  el.limpar.addEventListener('click', limparFiltros);
  Array.prototype.forEach.call(el.tabela.querySelectorAll('thead button'), function (botao) {
    botao.addEventListener('click', function () { ordenarPor(botao.getAttribute('data-chave')); });
  });

  atualizar();
})();
