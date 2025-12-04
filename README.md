📄 Documentação de Implantação: Nova Intranet ITPS (Front-End)

**Visão Geral:**
O sistema é um portal estático (HTML5, CSS3, JavaScript ES6) que roda inteiramente no lado do cliente (navegador). Ele consome dados de APIs públicas e do Google Sheets para exibir conteúdo dinâmico (notícias e aniversariantes) sem necessidade de banco de dados ou *backend* (PHP/Java) no servidor de hospedagem da Intranet.

-----

1\. Requisitos de Hospedagem

  * **Servidor Web:** Qualquer servidor padrão (Apache, Nginx, IIS).

  * **Localização:** Servidor de Intranet (acessível pela rede interna).

  * **Estrutura de Diretórios:**
    Os arquivos devem ser implantados mantendo **estritamente** a estrutura de pastas abaixo (o sistema é *case-sensitive*, respeite maiúsculas e minúsculas):

    ```text
    /var/www/html/intranet/  (ou pasta raiz definida pelo TI)
    ├── index.html           (Arquivo principal)
    ├── style.css            (Folha de estilos)
    ├── script.js            (Lógica de negócios e APIs)
    └── images/              (Pasta de imagens - Obrigatória)
        ├── Itps.png         (Faixa azul do cabeçalho)
        ├── Itpss.png        (Logo quadrada/Favicon)
        ├── Expresso.png
        ├── i-gesp.png
        ├── E-doc Sergipe.png
        └── Diario oficial.png
    ```

-----

2\. Configurações de Rede e Firewall (Whitelist)

Como o site é carregado no navegador do usuário, as máquinas dos colaboradores (clientes) precisam ter permissão de saída HTTP/HTTPS para os seguintes domínios externos. Caso contrário, o site entrará em "Modo Offline".

**Solicitação de Liberação de Acesso (Porta 80/443):**

| Domínio | Finalidade |
| :--- | :--- |
| **`docs.google.com`** | Leitura da planilha de aniversariantes (CSV público). |
| **`api.rss2json.com`** | Conversão do feed de notícias do Inmetro para JSON. |
| **`vlibras.gov.br`** | Carregamento da ferramenta de acessibilidade (LBI). |
| **`corsproxy.io`** | Proxy para contornar bloqueio CORS em imagens externas (Fallback). |
| **`itps.se.gov.br`** | Acesso à API pública do WordPress para notícias institucionais. |

-----

3\. Configuração de CORS (Servidor do Site Institucional)

Para que o carrossel de notícias exiba o conteúdo do portal oficial (`www.itps.se.gov.br`) diretamente na Intranet sem depender de proxies externos, é necessário ajustar os cabeçalhos de resposta no servidor do site principal.

**Ação no Servidor do `itps.se.gov.br` (Apache/Nginx):**
Adicionar o cabeçalho `Access-Control-Allow-Origin` para as rotas da API REST do WordPress (`/wp-json/*`).

  * **Exemplo (Nginx):**
    ```nginx
    location /wp-json/ {
        add_header Access-Control-Allow-Origin "*";
    }
    ```
  * **Alternativa (WordPress):** Instalar o plugin "WP CORS".

-----

4\. Validação Pós-Implantação

Ao acessar o endereço da intranet (ex: `http://intranet.itps`), verificar:

1.  **Cabeçalho:** A faixa azul com a logo deve carregar corretamente.
2.  **Lista de Aniversariantes:** Deve exibir nomes ou a mensagem "Nenhum aniversariante..." (sem erro vermelho).
3.  **Carrossel:** Deve exibir as fotos das notícias recentes. Se aparecer um fundo cinza com a logo do ITPS, significa que houve bloqueio de rede para baixar as imagens externas (Modo Offline Ativado).
