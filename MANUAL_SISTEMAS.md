# 🏛️ MANUAL OPERACIONAL UNIFICADO DOS SISTEMAS DA INTRANET — ITPS

Este manual descreve detalhadamente a arquitetura, telas, permissões de acesso, fluxos de trabalho e particularidades técnicas do **Portal da Intranet do ITPS** e de suas três principais sub-aplicações: **Gestão de Contratos**, **PCA (Plano de Contratações Anual)** e **Folha de Pagamento (RH)**.

---

## 💻 1. Portal e Intranet Central (Mural & Clima)

O portal principal da Intranet do ITPS funciona como a interface de entrada centralizada para todos os servidores públicos do instituto, fornecendo acesso rápido aos principais portais governamentais do estado de Sergipe (como Expresso, i-gesp, SEI Sergipe, e-DOC Sergipe, Licitanet e Compras.gov.br), além dos três sistemas internos do ITPS.

### ⛅ Widget de Clima em Tempo Real (Aracaju)
- **Objetivo**: Fornecer informações climáticas atualizadas de Aracaju/SE diretamente no topo da página.
- **Funcionamento Técnico**:
  - Utiliza uma requisição assíncrona (`fetch`) no script Javascript para a API pública gratuita **Open-Meteo**.
  - **Coordenadas Utilizadas**: Latitude `-10.9111`, Longitude `-37.0717` (exatas para Aracaju/SE).
  - **Mapeamento de Condições Climáticas**: Traduz os códigos meteorológicos (*WMO Weather Interpretation Codes*) recebidos do backend da API em emojis e descrições legíveis em português:
    - `0` ➔ ☀️ Céu Limpo
    - `1, 2, 3` ➔ ⛅ Parcialmente Nublado
    - `45, 48` ➔ 🌫️ Nevoeiro
    - `51, 53, 55, 56, 57` ➔ 🌦️ Chuvisco
    - `61, 63, 65` ➔ 🌧️ Chuva Moderada / Forte
    - `71, 73, 75, 77` ➔ ❄️ Neve / Granizo
    - `80, 81, 82` ➔ 🌧️ Pancadas de Chuva
    - `95, 96, 99` ➔ ⛈️ Tempestade com Raios
  - **Fallback**: Caso a API fique indisponível, o widget exibe amigavelmente `--°C` sem quebrar o layout do Portal.

### 📌 Mural de Avisos Dinâmico
O Mural de Avisos é um painel altamente interativo baseado em *glassmorphism* que permite à equipe de TI e Recursos Humanos publicar comunicados importantes.
- **Estrutura Visual e Níveis de Alerta**:
  - Cada card de aviso possui uma borda e sombra com efeito *glow* neon baseada em sua prioridade:
    1. 🟢 **Geral** (Verde sutil): Comunicados rotineiros, avisos gerais e parabéns.
    2. 🔵 **Informativo** (Azul moderado): Prazos de entrega de documentos, lembretes de recadastramento ou avisos de manutenção programada.
    3. 🔴 **Crítico / Urgente** (Vermelho pulsante): Avisos imediatos (por exemplo, interrupção de energia, instabilidades na rede ou prazos cruciais expirando hoje). Inclui uma animação de pulsação na borda (`pulse-glow-urgent`) para capturar a atenção imediata.
- **Persistência de Dados**:
  - Todos os avisos são persistidos no servidor em um arquivo chamado `avisos.json` (localizado no backend FastAPI). O backend expõe uma API REST:
    - `GET /api/avisos` ➔ Retorna a lista de avisos ativos ordenados por data ou prioridade.
    - `POST /api/avisos` ➔ Adiciona um novo aviso no arquivo.
    - `DELETE /api/avisos/{id}` ➔ Remove um aviso ativo permanentemente do JSON.
- **Painel Administrativo Secreto**:
  - Acessado pelo ícone de engrenagem (⚙️) no cabeçalho do mural.
  - Para abrir a interface de edição, exige-se a inserção do **Master Code** (`itps123`).
  - Uma vez validado, o modal exibe um formulário simplificado para cadastrar novos avisos (Título, Conteúdo, Prioridade) e a lista de avisos ativos acompanhados de um botão de lixeira (🗑️) para remoção instantânea.

---

## 📑 2. Sistema de Gestão de Contratos

Desenvolvido para automatizar o controle e fiscalização de todos os convênios, contratos e parcerias firmadas pelo ITPS.

### Principais Telas e Fluxos Operacionais:
1. **Tela de Autenticação (Login)**:
   - Acesso seguro para fiscais e gestores de contrato.
   - **Correção Histórica de Confiabilidade**: O recurso "Lembrar Login" foi otimizado removendo o armazenamento síncrono local que causava o congelamento da interface no carregamento web de produção do Flutter. Agora utiliza uma estrutura fluida de autenticação baseada em tokens.
2. **Painel Geral (Dashboard BI)**:
   - Exibição de indicadores consolidados de contratos (Total de Contratos Ativos, Contratos a Vencer, Total de Recursos Empenhados vs. Executados).
3. **Ficha Cadastral do Contrato**:
   - Registro de informações cruciais:
     - Empresa Contratada e CNPJ.
     - Processo Administrativo de Licitação e Modalidade (Ex: Pregão Eletrônico, Dispensa de Licitação).
     - Nome completo e matrícula do **Fiscal do Contrato** e do **Gestor do Contrato**.
     - Vigência (Data de Início e Data de Término).
     - Valores (Valor Total Contratado, Saldo Restante, Parcelas Pagas).
4. **Sistema Automático de Alertas de Prazo**:
   - Notificações por e-mail e em destaque visual na cor amarela quando o contrato entra em "Período Crítico de Renovação" (menos de 90 dias para expirar), permitindo à TI e Administração planejar os Termos Aditivos sem interrupção de serviços essenciais.

---

## 📊 3. Sistema do PCA (Plano de Contratações Anual)

O PCA é o principal sistema utilizado para consolidar as demandas de aquisições de todos os setores do ITPS para o ano fiscal seguinte, garantindo conformidade com a nova Lei de Licitações (Lei nº 14.133/2021).

### Fluxo de Trabalho Geral:
```mermaid
graph TD
    A[Abertura do Período do PCA] --> B[Operadores cadastram demandas por setor]
    B --> C{Concluído?}
    C -- Sim --> D[Operador clica em Finalizar Planejamento]
    C -- Não (No Prazo) --> B
    C -- Não (Prazo Expirou / Bloqueio Global) --> E[Acesso Bloqueado para o Operador]
    E --> F{Admin concede Liberação Individual?}
    F -- Sim --> G[Operador edita mesmo com bloqueio ativo]
    F -- Não --> E
    D --> H[Admin homologa e exporta o PCA unificado]
```

### Perfis de Acesso e Permissões Detalhadas:

| Perfil | Permissões no Sistema | Restrições |
| :--- | :--- | :--- |
| **Administrador (Admin)** | Acesso total. Gerencia operadores, altera prazos de validade global, realiza bloqueios do sistema, concede liberações individuais e exporta relatórios unificados. | Nenhuma. |
| **Operador (Operator)** | Cadastra, edita e remove itens de planejamento associados ao seu próprio setor (demanda de bens, insumos laboratoriais, etc.). Conclui o planejamento individualmente. | Bloqueado para alterar itens de outros setores ou acessar a tela de gestão de usuários. |
| **Visualizador (Viewer)** | Acesso completo à leitura do sistema, exportações básicas e ao **Dashboard Geral BI**. | **Não visualiza** o botão "Finalizar Planejamento" e não pode criar ou editar registros. |

### Tela de Gestão de Pessoal (Controle Administrativo de Status)
A tela de controle administrativo exibe os operadores e calcula dinamicamente o status com base em múltiplas regras de negócios. 

#### Matriz de Estados de Conclusão e Bloqueio:
- **Terminou (Bloqueado)**:
  - *Condição*: O operador clicou voluntariamente no botão "Finalizar Planejamento".
  - *Visualização*: Exibido com um badge cinza/verde discreto indicando que o processo daquele setor foi concluído. As edições para este operador ficam travadas para segurança.
- **Liberado (Individual)**:
  - *Condição*: O Admin habilitou a flag `individual_release = true` especificamente para este usuário.
  - *Visualização*: Destacado com uma cor diferenciada (Laranja/Amarelo). **Esta regra é absoluta**: mesmo que o prazo global do PCA tenha expirado ou um Bloqueio Global esteja ativo, este operador específico retém poder total de edição.
- **Bloqueado (Prazo Expirado)**:
  - *Condição*: A data limite configurada pelo Admin expirou ou o bloqueio global está ativo, e o operador ainda não havia finalizado.
  - *Visualização*: Badge vermelho de alerta. O operador é impedido de realizar qualquer inserção ou modificação de itens.
- **Em Aberto (Liberado)**:
  - *Condição*: O sistema está dentro do prazo global ativo, o bloqueio global está desligado e o operador ainda não finalizou seu planejamento.
  - *Visualização*: Badge verde indicando fluxo de edição livre.

#### Mecanismos de Liberação do Administrador:
1. **Atalho por Ícone de Chave**: Na listagem de operadores da Tela de Gestão de Pessoal, existe um ícone de chave de segurança ao lado de cada registro. Clicar nele inverte o status de liberação individual instantaneamente.
2. **Switch no Formulário de Edição**: Ao clicar em "Editar Usuário", o modal exibe um interruptor switch com o rótulo **"Liberação Individual"**, permitindo definir o status com precisão.

---

## 💵 4. Sistema de Folha de Pagamento (RH)

O sistema de processamento de folha de pagamento atende as necessidades do setor de Recursos Humanos e Departamento Pessoal do ITPS.

### Principais Funcionalidades:
1. **Módulo de Cadastro Geral de Funcionários**:
   - Ficha digitalizada de servidores concursados, comissionados, requisitados e prestadores de serviços terceirizados.
   - Histórico completo de movimentações de pessoal (férias gozadas e a gozar, licenças médicas, licenças prêmio, progressões horizontais/verticais de carreira).
2. **Cálculo de Proventos e Descontos**:
   - Parametrização dinâmica das tabelas de alíquotas (INSS, Ipesaúde, Imposto de Renda Retido na Fonte - IRRF).
   - Cálculo automatizado de adicionais por tempo de serviço (triênios, anuênios), adicional de insalubridade, horas extras e gratificações de representação.
   - Lançamento automatizado de descontos de empréstimos consignados homologados.
3. **Portal de Autoatendimento do Servidor**:
   - Consulta restrita e segura ao histórico de contracheques mensais (emissão de PDF assinado digitalmente).
   - Emissão anual simplificada do **Comprovante de Rendimentos Pagos e Retidos** (informe de rendimentos para declaração do Imposto de Renda da Pessoa Física - IRPF).
4. **Relatórios Gerenciais e de Auditoria**:
   - Geração de folhas consolidadas para envio e integração com o sistema do Tribunal de Contas do Estado (TCE-SE) e Secretaria da Fazenda (SEFAZ-SE).
