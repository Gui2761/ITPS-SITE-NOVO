# 📘 Manual Unificado dos Sistemas ITPS
*Este manual descreve todas as funcionalidades, telas, permissões e fluxos operacionais dos três sistemas integrados da Intranet do ITPS: **Folha (RH)**, **PCA (Plano de Contratações Anual)** e **Contratos**.*

---

## ⛅ 1. Portal e Intranet (Mural de Avisos & Clima)
O Portal da Intranet do ITPS funciona como a porta de entrada para os servidores, centralizando o acesso rápido aos sistemas internos e públicos.

### ⛅ Widget de Clima (Tempo Real)
- **Localização**: Canto superior direito do cabeçalho azul institucional.
- **Funcionamento**: Consulta automaticamente a API pública *Open-Meteo* para obter o clima em Aracaju/SE (`-10.9111, -37.0717`).
- **Exibição**: Apresenta a temperatura em tempo real e um ícone dinâmico baseado na condição do tempo (☀️ Sol, ⛅ Nublado, 🌧️ Chuva, ⛈️ Tempestade).

### 📌 Mural de Avisos Dinâmico
- **Localização**: Coluna lateral direita da página inicial.
- **Características**: Layout moderno em *glassmorphism* com cards que possuem glow colorido dinâmico de acordo com a gravidade do aviso:
  - 🟢 **Geral** (Glow verde sutil)
  - 🔵 **Informativo** (Glow azul de atenção intermediária)
  - 🔴 **Crítico / Urgente** (Glow vermelho pulsante para alertas graves)
- **Painel Administrativo Secreto**:
  - Acessado clicando no ícone de engrenagem (⚙️) no cabeçalho do mural.
  - Exige a inserção do **Master Code do ITPS** (`itps123`).
  - Permite criar novos avisos (Título, Conteúdo, Prioridade) e excluir qualquer aviso ativo através do botão de lixeira (🗑️).

---

## 📑 2. Sistema de Contratos (Gestão de Contratos)
O sistema de Contratos do ITPS gerencia todos os contratos administrativos, termos aditivos, vigências e valores.

### Principais Telas e Funcionalidades:
1. **Tela de Login**:
   - Autenticação de usuários.
   - Funcionalidade de **"Lembrar Login"** totalmente otimizada (sem travamento de cache de tela).
2. **Dashboard de Contratos**:
   - Exibição de cards coloridos com o resumo financeiro dos contratos ativos.
   - Filtros dinâmicos por empresa, ano, modalidade de contratação ou status de vigência.
3. **Listagem e Cadastro de Contratos**:
   - Visualização detalhada dos dados de cada contrato (Valor Total, Valor Executado, Fiscal, Gestor, Prazo).
   - Inclusão e edição de novos contratos com upload de anexos e digitalização.
4. **Alertas de Vigência**:
   - Alertas visuais automáticos em contratos prestes a vencer (30, 60 ou 90 dias) para facilitar renovações ou novos processos licitatórios.

---

## 📊 3. Sistema do PCA (Plano de Contratações Anual)
O PCA planeja as aquisições e contratações do órgão para o ano subsequente, organizando demandas de bens, serviços e insumos.

### Níveis de Acesso e Perfis de Usuário:
1. **Administrador (Admin)**:
   - Controle total do sistema.
   - Pode gerenciar operadores, prazos, realizar o bloqueio global do sistema e conceder liberações individuais.
2. **Operador (Operator)**:
   - Lança, edita e remove itens de planejamento para o seu respectivo setor.
   - Pode finalizar seu planejamento individual quando concluir o lançamento de suas demandas.
3. **Visualizador (Viewer)**:
   - Acesso de leitura.
   - **Restrição**: Não visualiza o botão de **"Finalizar Planejamento"**.
   - **Permissão**: Pode visualizar completamente o **Dashboard Geral BI** do PCA.

### Tela de Gestão de Pessoal e Estados Operacionais (Controle do Administrador):
Na tela de Gestão de Pessoal, o Admin controla o status de cada operador com base nas datas limite do sistema, no status de conclusão do operador e na Liberação Individual:

- **Terminou (Bloqueado)**: O operador finalizou formalmente o seu planejamento. Ele não pode fazer mais alterações, e seu status é exibido claramente.
- **Liberado (Individual)**: Mesmo que o sistema esteja sob **Bloqueio Global** (ou com prazo de vigência expirado), o Admin concedeu uma liberação individual específica para este operador. O operador pode continuar cadastrando ou editando seus itens.
- **Bloqueado (Prazo Expirado)**: O prazo limite global configurado expirou, impedindo o operador de editar, exceto se receber uma Liberação Individual.
- **Em Aberto (Liberado)**: O operador ainda está dentro do prazo vigente e pode lançar suas demandas livremente.

### Ações Administrativas Específicas:
- **Ícone de Chave na Listagem**: O Admin pode clicar diretamente no ícone de chave de um operador na listagem para conceder ou revogar a Liberação Individual instantaneamente.
- **Switch no Diálogo de Edição**: Ao editar um usuário, o Admin pode marcar ou desmarcar a flag de "Liberação Individual" no modal do formulário de usuário.

---

## 💵 4. Sistema de Folha de Pagamento (RH)
O sistema de Folha gerencia os vencimentos, descontos, dados cadastrais e o processamento de pagamentos dos servidores do ITPS.

### Principais Telas e Funcionalidades:
1. **Painel Geral de RH**:
   - Visão estatística de funcionários ativos, terceirizados, inativos e total gasto na folha mensal.
2. **Cadastro e Ficha de Servidores**:
   - Registro de informações funcionais, cargo, lotação, histórico de férias, licenças e progressões na carreira.
3. **Cálculo da Folha de Pagamento**:
   - Processamento automático de proventos e descontos (previdência, imposto de renda, consignações, faltas).
   - Geração automática de relatórios de fechamento mensal.
4. **Emissão de Contracheque Online**:
   - Portal do servidor para consulta e download seguro dos holerites mensais e comprovantes de rendimento anual (Informes de Rendimentos).

---

## 🔒 Regras de Segurança Gerais
- O código administrativo geral para o mural da intranet é **`itps123`**.
- Os acessos aos sistemas **PCA** e **Contratos** dependem das credenciais devidamente registradas nos respectivos bancos de dados gerenciados pelo time de TI do ITPS.
