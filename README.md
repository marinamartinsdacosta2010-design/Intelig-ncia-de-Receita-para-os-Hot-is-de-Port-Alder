# Trabalho Final de Ciência de Dados: Hotéis de Port Alder

**Autor(a):** Marina Martins da Costa · **Curso:** Ciência de Dados (Dell) · **Tema:** análise de desempenho, preços e avaliações de 14 hotéis, com banco de dados, visualizações e painel web.

## O que este trabalho responde

A associação de hotéis (fictícia) de Port Alder pediu respostas a três perguntas:

1. Como cada hotel se compara com os concorrentes diretos?
2. As decisões semanais de preço estão funcionando?
3. O que os hóspedes dizem e isso tem relação com o resultado financeiro?

As respostas estão no **relatório executivo** (`relatorio_executivo.pdf`), e o **painel** (`painel/`) permite explorar os números.

## Estrutura da entrega

```
trabalho-final/
├── README.md                    este arquivo
├── dados/                       os 7 arquivos originais (.jsonl)
├── notebooks/
│   ├── 01_exploracao.ipynb      exploração e qualidade dos dados
│   ├── 02_estatistica.ipynb     análise estatística
│   ├── 03_banco_de_dados.ipynb  modelagem, banco SQLite e consultas SQL
│   └── 04_visualizacao.ipynb    8 visualizações e geração do dados.js do painel
├── banco/
│   ├── port_alder.db            banco de dados SQLite
│   └── diagrama_er.png          diagrama entidade-relacionamento
├── dashboard/
│   ├── index.html               página do painel
│   ├── style.css                estilo
│   ├── script.js                lógica (filtros, indicadores, gráficos)
│   └── dados.js                 resumo dos dados usado pela página
├── diario_de_campo.md           diário de uso da IA
├── relatorio_executivo.pdf      relatório de 2 páginas para a diretoria
└── apresentacao                 slides (ou roteiro) da apresentação de 3 a 5 minutos
```

## Como abrir cada parte

### Painel (como abrir)

> O painel é uma **página web**. No GitHub, clicar em `index.html` mostra apenas o **código** da página, e não o painel funcionando. Para ver o painel, use uma das duas opções abaixo.

**Opção A: no seu computador (funciona sempre)**
1. No repositório do GitHub, clique no botão verde **Code** e depois em **Download ZIP**. Salve o arquivo.
2. **Extraia** o ZIP (botão direito no arquivo, **Extrair tudo**). Não abra o `index.html` de dentro do ZIP sem extrair.
3. Abra a pasta extraída, entre em `dashboard/` e dê **duplo clique em `index.html`**. O painel abre no navegador (Chrome, Edge, Firefox ou Brave).
4. Os quatro arquivos (`index.html`, `style.css`, `script.js` e `dados.js`) precisam estar **na mesma pasta**, com estes nomes exatos.

**Opção B: link online, pelo GitHub Pages**
1. No repositório, vá em **Settings → Pages**.
2. Em **Build and deployment**, escolha **Deploy from a branch**, selecione a branch **main** e a pasta **/ (root)** e clique em **Save**.
3. Aguarde 1 a 2 minutos e abra o endereço: **https://marinamartinsdacosta2010-design.github.io/Intelig-ncia-de-Receita-para-os-Hot-is-de-Port-Alder/painel/**
   O `index.html` carrega sozinho.

**Observações**
- É preciso ter **internet**: os gráficos usam a biblioteca Chart.js 4.4.1, carregada de um CDN. Sem internet, os indicadores e a tabela continuam funcionando, e os gráficos mostram um aviso.
- Se a página abrir sem cores, ou com os valores em "—", algum dos quatro arquivos está fora da pasta ou com o nome diferente.
- **O que o painel traz:** 5 indicadores (ocupação, ADR, RevPAR, receita total e nota média), 3 gráficos (RevPAR por hotel, distribuição das notas e ocupação e diária por mês), uma tabela de hotéis (ordenável) e 3 filtros que atualizam tudo ao mesmo tempo (ano, categoria e busca por nome).

### Banco de dados
- `banco/port_alder.db` é um banco **SQLite** com 9 tabelas. O diagrama está em `banco/diagrama_er.png`.
- Para abrir: use o **DB Browser for SQLite** (gratuito) ou, em Python, `sqlite3.connect('port_alder.db')`. O Google Drive não consegue visualizar arquivos `.db`; isso é normal.
- Tabelas e linhas: `hotels` (14), `amenities` (33), `hotel_amenities` (57), `room_types` (42), `review_scenarios` (11), `weekly_performance` (1.456), `daily_market` (10.192), `rate_decisions` (1.442) e `reviews` (12.077).
- As consultas SQL (integridade e 7 perguntas de negócio) estão no notebook `03_banco_de_dados`.

### Notebooks
- Foram feitos no **Google Colab** e entregues já executados, com as saídas visíveis.
- Leem os dados de uma pasta do Google Drive (`/content/drive/MyDrive/trabalho_dell`). Para rodar em outro lugar, é só alterar a variável `pasta` no começo de cada notebook.
- Ordem sugerida: 01, 02, 03 e 04. Cada notebook começa montando o Drive e carregando os dados. O 03 cria o `port_alder.db`, e o 04 gera o `dados.js` do painel.

## Os dados

- **Fonte:** dataset *Nice Rooms: Hotel Revenue, MARS and Reviews* (Kaggle, licença CC BY 4.0).
- **Conteúdo:** 14 hotéis da cidade fictícia de Port Alder, de 04/01/2027 a 31/12/2028 (104 semanas).
- **Arquivos (formato JSONL, um registro por linha):** `hotels`, `room_types`, `daily_market` (desempenho diário), `weekly_performance` (desempenho semanal e resumo das avaliações), `rate_decisions` (decisões de preço e resultado na semana seguinte), `reviews` (avaliações dos hóspedes) e `review_scenarios` (motivos das avaliações).
- Os dados são **sintéticos** (gerados por simulação). As conclusões valem para Port Alder, e não para o mercado hoteleiro real.

## O que cada etapa fez

| Etapa | O que foi feito |
|---|---|
| 1. Exploração | Carga dos 7 arquivos, tipos, valores ausentes (todos explicados), granularidade de cada tabela, conferência de chaves, contagens contra o README e identidades de receita (válidas em 100% das linhas) |
| 2. Estatística | Ocupação típica e variação da diária por categoria, distribuição das notas, sazonalidade (mês, dia da semana, eventos), correlações (com os cuidados de não misturar categorias) e projeção para 2029 |
| 3. Banco de dados | Diagrama ER, normalização (comodidades em tabela própria, remoção de colunas redundantes), criação do SQLite com chaves e restrições, verificação de integridade e 7 consultas SQL interpretadas |
| 4. Visualização | 8 gráficos: categorias em ocupação, diária e RevPAR; evolução com eventos; mapa de posicionamento em quadrantes; distância ao MARS; cenários de avaliação; Sankey; nuvens de palavras; e um mapa interativo em Plotly |
| 5. Painel | Página em HTML, CSS e JavaScript com Chart.js (`dashboard/`), testada sem erros no console, com indicadores conferidos com os do notebook |
| 6. Fechamento | Diário de Campo, relatório executivo e apresentação |

## Principais resultados

- Os 14 hotéis faturaram **US$ 236,0 milhões** em dois anos, com ocupação média de **70,7%**, diária média de **US$ 224**, RevPAR de **US$ 158** e nota média de **3,31**. O mercado ficou estável entre 2027 e 2028.
- A **categoria** do hotel explica a maior parte da diferença de receita (o RevPAR do luxo é cerca de 4,7 vezes o do econômico), e a demanda é sazonal (ocupação de 60,6% em janeiro a 84,3% em agosto).
- As **decisões de preço** não mostram evidência clara de que funcionam: o resultado após manter o preço é quase igual ao de aumentar.
- A relação entre **nota e receita** no mercado inteiro (correlação de cerca de 0,2) é espúria: vem da categoria, e some quando se comparam hotéis da mesma categoria.
- Cerca de 52% das avaliações vêm de cenários com nota média abaixo de 3, sobretudo cobrança, limpeza, condição do quarto e ruído.

## Ferramentas e uso de IA

- **Ferramentas:** Google Colab, Python (pandas, NumPy, matplotlib, Plotly, wordcloud), SQLite, Draw.io, HTML, CSS, JavaScript e Chart.js.
- **IA:** usei o Claude durante todo o trabalho para entender o enunciado e o dataset, escrever e depurar código, interpretar resultados e montar o painel. Conferi os resultados com o README do dataset, com contas independentes e com as saídas dos notebooks. O uso, com prompts, um erro da IA e um aprendizado, está no `diario_de_campo.md`.

## Limitações

Os dados são sintéticos; há apenas dois anos, o que fragiliza qualquer projeção; correlação não prova causa; e as decisões de preço são observacionais (parte das recomendações foi rotulada com ruído de propósito).
