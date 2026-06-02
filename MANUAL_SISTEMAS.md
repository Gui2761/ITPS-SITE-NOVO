# 🏛️ DOCUMENTAÇÃO TÉCNICO-OPERACIONAL TELA POR TELA — PORTAL & SISTEMAS ITPS

Este manual descreve exaustivamente, **tela por tela**, o comportamento visual, campos de entrada, validações, botões de ação e regras de negócios de todas as interfaces da **Intranet do ITPS** e dos sistemas **Contratos**, **PCA** e **Folha (RH)**.

---

## 🏛️ PARTE 1 — PORTAL CENTRAL DA INTRANET

O Portal Central atua como o agregador de serviços e principal canal de comunicação interna do ITPS.

### 📺 Tela 1.1: Home (Página Inicial)
- **Cabeçalho (Header)**:
  - **Logo ITPS**: Alinhado à esquerda. Identidade visual em alta definição.
  - **Widget de Clima (Tempo Real)**: Canto direito. Consulta a API Open-Meteo com a geolocalização de Aracaju/SE. Exibe a temperatura com indicador de tendência e um emoji correspondente ao tempo atual (ex: ☀️ Sol, 🌧️ Chuva).
  - **Menu de Navegação Principal**: Links diretos para `Home` (ativo por padrão) e `Contatos e Ramais`.
- **Seção Carrossel de Notícias (Hero Section)**:
  - Exibe um banner dinâmico e deslizante de notícias com as últimas novidades institucionais.
  - **Interações**: Setas laterais (`❮` e `❯`) para navegação manual e indicadores em formato de pontos (*dots*) na parte inferior que demonstram o slide ativo.
- **Grid de Acesso Rápido**:
  - Coleção de cards em *hover effect* (efeito de profundidade ao passar o mouse) dividida em:
    - *Acessos Externos*: Expresso, i-gesp, SEI Sergipe, e-DOC Sergipe, Licitanet e Compras.gov.br.
    - *Sistemas Internos ITPS*: **Contratos** (borda verde), **Folha (RH)** (borda azul) e **PCA** (borda amarela).
- **Coluna Lateral Direita (Widgets de Utilidade)**:
  - **Radar Diário Oficial (IOSE)**: Robô JavaScript que varre as publicações mais recentes do Diário Oficial de Sergipe contendo termos de interesse do ITPS.
  - **Aniversariantes do Mês**: Lista cronológica de servidores que celebram aniversário no mês vigente.
  - **Mural de Avisos Internos**: Painel em *glassmorphism* que carrega dinamicamente os avisos em três níveis de prioridade com efeitos visuais personalizados (*glow* pulsante vermelho para itens Críticos).
  - **Botão de Engrenagem (⚙️)**: Alinhado no topo direito do Mural. Abre o Modal Administrativo.

### 📺 Tela 1.2: Modal Administrativo do Mural (Avisos)
- **Etapa de Validação (Senha)**:
  - Exibe um campo de texto para o código administrativo.
  - **Validação**: Verifica se o valor inserido corresponde ao Master Code (`itps123`). Em caso de erro, exibe um alerta vermelho animado de senha incorreta.
- **Etapa de Formulário de Cadastro (Após autenticação)**:
  - **Campo "Título do Aviso"**: Caixa de texto com validação de preenchimento obrigatório.
  - **Campo "Conteúdo do Aviso"**: Área de texto rica para digitação da mensagem.
  - **Campo "Prioridade"**: Dropdown com as opções `Geral` (verde), `Informativo` (azul) e `Crítico` (vermelho).
  - **Botão "Salvar Aviso"**: Salva o novo registro na base local do backend (`avisos.json`) e atualiza instantaneamente a tela de avisos pública via AJAX.
  - **Lista de Avisos Ativos**: Tabela de gerenciamento exibindo a lista dos avisos cadastrados, permitindo a exclusão imediata clicando no ícone de lixeira (🗑️).

### 📺 Tela 1.3: Contatos e Ramais (`contatos.html`)
- **Barra de Pesquisa Dinâmica**:
  - Localizada no topo. Campo de texto com busca *live* (filtra os cards em tempo real conforme o usuário digita nome, setor, ramal ou cargo).
- **Grid de Contatos**:
  - Exibe cards individuais estruturados para cada funcionário/setor:
    - **Nome Completo** (Destaque em negrito).
    - **Cargo / Função**.
    - **Setor / Lotação**.
    - **E-mail Institucional** (Link com `mailto:` funcional).
    - **Número do Ramal** (Fácil leitura).

---

## 📑 PARTE 2 — SISTEMA DE GESTÃO DE CONTRATOS

Aplicativo web modular desenvolvido para gestão, fiscalização e acompanhamento de instrumentos jurídicos do ITPS.

### 📺 Tela 2.1: Login (Autenticação)
- **Campos**:
  - `Usuário / Matrícula` (Foco automático).
  - `Senha` (Campo ocultado por bolinhas com ícone de olho para revelar).
  - Checkbox `Lembrar Login`: Armazena o token de sessão local de forma segura e assíncrona, evitando travamentos na inicialização da aplicação web em navegadores modernos.
- **Ações**:
  - **Botão "Entrar"**: Executa a autenticação. Possui indicador de carregamento circular animado (*circular loader*) durante a validação da requisição.

### 📺 Tela 2.2: Dashboard Geral (Painel de BI)
- **Cartões de Resumo (KPI Cards)**:
  - **Card Verde**: Total de Contratos Ativos (Exibe a soma numérica).
  - **Card Azul**: Valor Global sob Gestão (Exibe o montante consolidado em Reais, ex: `R$ 4.520.150,00`).
  - **Card Amarelo**: Contratos com Alerta de Vigência (Exibe o número de contratos prestes a expirar nos próximos 90 dias).
- **Gráficos de Acompanhamento**:
  - Gráfico de pizza que ilustra a distribuição de gastos por tipo de contrato (Ex: Prestação de Serviços, Aquisição de Equipamentos, Locação).
  - Gráfico de barras horizontais demonstrando o percentual de valor executado (pago) versus o saldo empenhado por contrato.

### 📺 Tela 2.3: Listagem Geral de Contratos
- **Filtros Avançados**:
  - Caixa de busca livre para pesquisar por Empresa Contratada ou Objeto.
  - Dropdown para selecionar a Vigência (`Ativos`, `Expirados`, `Em Alerta`).
  - Dropdown para filtro por `Ano do Processo`.
- **Tabela de Dados Interativa**:
  - Colunas: `Contrato Nº`, `Processo SEI`, `Contratado`, `Objeto Resumido`, `Valor Total`, `Vigência`, `Status`.
  - **Interações**: Clicar em qualquer linha da tabela abre a Tela de Ficha do Contrato detalhada.
  - **Botão "+ Novo Contrato"**: Canto superior direito (visível apenas para perfil Administrador ou Gestor do setor de compras). Abre o formulário de cadastro.

### 📺 Tela 2.4: Ficha do Contrato (Detalhes Completos)
- **Seção 1: Dados Jurídicos**:
  - Número do instrumento contratual, número do processo administrativo original e link direto para o processo correspondente no **SEI Sergipe**.
- **Seção 2: Atores do Contrato**:
  - Nome completo e matrícula do **Fiscal Titular**, **Fiscal Substituto** e **Gestor do Contrato** responsáveis pela validação da prestação de contas.
- **Seção 3: Histórico de Vigência e Aditivos**:
  - Cronograma visual demonstrando a data de assinatura, início da vigência e término projetado.
  - Histórico detalhado de **Termos Aditivos** aplicados (aditivo de prazo ou aditivo de valor com percentual de reajuste).
- **Seção 4: Repositório de Documentos**:
  - Lista de arquivos originais digitalizados em PDF (Edital, Contrato Assinado, Termos Aditivos, Publicação no Diário Oficial). Clicar no arquivo inicia o download.

### 📺 Tela 2.5: Cadastro/Edição de Contratos e Aditivos
- **Campos do Formulário**:
  - Seleção de Empresa (Dropdown com auto-complete de fornecedores cadastrados).
  - Objeto Completo (Área de texto de preenchimento livre).
  - Valor Global e Quantidade de Parcelas.
  - Datas de Vigência (Data-picker nativo integrado).
- **Validações de Campo**:
  - Checagem automática para evitar valores negativos nos campos financeiros.
  - Verificação de consistência cronológica (Data de Término obrigatoriamente posterior à Data de Início).

---

## 📊 PARTE 3 — SISTEMA DO PCA (PLANO DE CONTRATAÇÕES ANUAL)

Desenvolvido para consolidar as demandas de aquisições de bens e insumos laboratoriais e administrativos.

### 📺 Tela 3.1: Dashboard Geral (Visão do Planejamento)
- **Métricas Consolidadas**:
  - Número total de itens planejados para o ano subsequente.
  - Valor total estimado do plano unificado.
  - Status de envio dos setores (Painel informando quantos setores já finalizaram e quantos estão pendentes).
- **Gráfico BI**:
  - Gráfico de colunas que exibe o total de recursos solicitados por setor/laboratório, facilitando a análise da equipe de TI e da Diretoria Executiva.
- **Ações**:
  - **Botão "Finalizar Planejamento"**: Canto superior direito.
    - **Regra de Acesso**: Visível apenas para perfis `Admin` e `Operator`.
    - **Restrição**: **Invisível** para o perfil `Viewer` (Visualizador).
    - **Ação**: Trava as edições do operador atual, marcando seu status como "Finalizado".

### 📺 Tela 3.2: Lançamento e Cadastro de Itens (Demandas)
- **Campos de Entrada (Formulário)**:
  - **Tipo de Item**: Dropdown (`Material de Consumo` ou `Serviço / Equipamento`).
  - **Descrição Detalhada**: Campo de texto completo para descrição técnica da especificação do insumo.
  - **Unidade de Medida**: Dropdown contendo padrões utilizados no ITPS (ex: `Unidade`, `Frasco`, `Caixa com 100`, `Litro`, `Serviço`).
  - **Quantidade Requerida**: Campo numérico para a quantidade.
  - **Valor Unitário Estimado**: Campo numérico com máscara em Reais.
  - **Valor Total Estimado**: **Calculado automaticamente** (`Quantidade` * `Valor Unitário`). Campo somente leitura para evitar divergências.
  - **Justificativa da Demanda**: Campo de texto onde o operador detalha a necessidade real do material para o laboratório ou secretaria.
- **Validações**:
  - Bloqueio de submissão caso qualquer campo essencial esteja vazio ou caso a quantidade/valor seja menor ou igual a zero.

### 📺 Tela 3.3: Gestão de Pessoal (Admin Only)
Esta é a tela de controle mestre onde o administrador gerencia os operadores do sistema.
- **Tabela de Operadores**:
  - Colunas: `Operador (Nome)`, `Setor / Departamento`, `Itens Cadastrados (Qtd)`, `Status do Planejamento`, `Ações`.
- **Coluna de Status Combinados (Regras Complexas)**:
  - O sistema avalia dinamicamente e renderiza o badge apropriado:
    - 🟢 **Em Aberto (Liberado)**: Prazo global ativo e permissão de edição aberta.
    - 🔘 **Terminou (Bloqueado)**: Usuário já clicou em finalizar (Edição bloqueada).
    - 🔴 **Bloqueado (Prazo Expirado)**: Cronograma global expirado (Edição bloqueada).
    - 🟡 **Liberado (Individual)**: Habilitado manualmente pelo admin. **Sobrepõe qualquer bloqueio global ou prazo expirado**, garantindo a edição das demandas.
- **Botão de Atalho Rápido (Ícone de Chave - 🔑)**:
  - Localizado na coluna de ações da tabela. Um clique ativa ou desativa o status de Liberação Individual (`individual_release`) para o respectivo usuário instantaneamente, atualizando o banco de dados via API.

### 📺 Tela 3.4: Diálogo de Edição de Usuário (Modal - Admin Only)
- **Campos**:
  - Nome completo, E-mail corporativo, Setor correspondente (Dropdown).
  - Perfil de Acesso (Dropdown: `Administrador`, `Operador`, `Visualizador`).
  - **Switch "Liberação Individual"**: Interruptor deslizante visual. Ao ser acionado, atualiza a coluna `individual_release = true` no PostgreSQL, concedendo bypass completo ao operador selecionado.

---

## 💵 PARTE 4 — SISTEMA DE FOLHA DE PAGAMENTO (RH)

Interface administrativa para gerenciamento do Departamento de Recursos Humanos do ITPS.

### 📺 Tela 4.1: Dashboard do RH
- **Painel de Indicadores**:
  - Total de Servidores Efetivos (Concursados).
  - Total de Cargos em Comissão e Contratos Temporários.
  - Custo Bruto Total da Folha no mês vigente.
  - Custo Líquido Total após aplicação de descontos legais.
- **Alertas Pendentes**:
  - Alerta de novas portarias cadastradas a processar na folha.
  - Alerta de férias pendentes de homologação.

### 📺 Tela 4.2: Ficha Cadastral e Financeira do Servidor
- **Aba 1: Dados Pessoais e Funcionais**:
  - Nome Completo, CPF, Matrícula, Data de Admissão, Lotação (Setor/Laboratório) e Tipo de Vínculo.
- **Aba 2: Configuração Salarial**:
  - Salário-Base correspondente à Tabela Salarial de Cargos e Salários vigente no Estado de Sergipe.
  - Gratificações Especiais ativas (Gratificação por Função Executiva, Adicional de Periculosidade ou Insalubridade, Adicional por Tempo de Serviço).
- **Aba 3: Férias e Afastamentos**:
  - Lista de períodos aquisitivos de férias e datas de gozo programadas ou passadas.

### 📺 Tela 4.3: Tela de Processamento Mensal (Cálculo de Folha)
- **Parâmetros**:
  - Dropdown para seleção do Mês e Ano de referência (Ex: `Junho / 2026`).
- **Painel de Processamento**:
  - **Botão "Processar Folha"**: Inicia o processamento dos cálculos matemáticos de proventos e descontos para todos os servidores ativos de uma única vez.
  - **Console de Progresso**: Caixa preta estilizada que exibe logs de execução em tempo real durante a validação da folha (ex: `[PROCESSANDO] Servidor Matrícula 28192... OK`, `[CÁLCULO] INSS... OK`).
  - **Botão "Homologar Fechamento"**: Executado após o processamento, bloqueando o mês contra novas edições salariais e gerando a folha final consolidada.

### 📺 Tela 4.4: Contracheque Online (Portal do Servidor)
Esta tela destina-se à consulta e download seguro dos holerites por parte de cada servidor.
- **Campos de Seleção**:
  - Dropdown para escolha do **Ano** e do **Mês** desejados.
- **Área de Visualização do Contracheque**:
  - Renderização limpa e estilizada do documento contendo:
    - Cabeçalho Institucional (ITPS - Sergipe).
    - Dados do Servidor (Matrícula, Cargo, Setor, Banco).
    - Tabela estruturada contendo: `Código`, `Descrição da Rubrica`, `Referência`, `Vencimentos (R$)` e `Descontos (R$)`.
    - Totalizadores na base do documento (Total de Vencimentos, Total de Descontos e Valor Líquido a Receber).
  - **Botão "Imprimir / Salvar em PDF"**: Gera um arquivo de impressão formatado de acordo com as normas da GEINFORM.
- **Aba "Informe de Rendimentos"**:
  - Seleção do ano fiscal desejado para gerar instantaneamente o extrato de imposto de renda anual.
