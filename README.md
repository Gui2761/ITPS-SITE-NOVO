A arquitetura foi dividida em duas partes simples:

1. Frontend (Interface do Usuário):

Composto por arquivos estáticos (index.html, style.css e script.js).

Pode ser hospedado num servidor web interno padrão (IIS, Apache, Nginx).

2. Backend (API em Python):

A API foi construída usando FastAPI. Ela roda em segundo plano no servidor para ler o Feed RSS de notícias e fazer o web scraping do Diário Oficial (IOSE).

Requisitos do Servidor: A máquina onde a API for rodar precisa ter o Python e o navegador Google Chrome instalados (o Chrome é necessário para a biblioteca Selenium funcionar de forma oculta/headless no background).

Instruções para iniciar a API no Servidor Interno:

Instalar as dependências do projeto:
pip install -r requirements.txt

Iniciar o servidor liberando o acesso para a rede local (exemplo na porta 8000):
uvicorn main:app --host 0.0.0.0 --port 8000

⚠️ Ajustes Críticos para a Rede Local (Atenção na hora de subir):

Apontamento do Frontend: O arquivo script.js está apontando para o meu ambiente de testes (const MEU_BACKEND_URL = "http://127.0.0.1:8000";). Vocês precisam abrir esse arquivo e trocar esse IP para o IP local do servidor onde a API Python for hospedada (ex: http://192.168.X.X:8000 ou um DNS interno).

Login Genérico no Proxy (Importante): No topo do arquivo main.py, as variáveis de ambiente do proxy (HTTP_PROXY/HTTPS_PROXY) estão preenchidas com credenciais de teste. Por favor, lembrem-se de mudar essa parte para um login genérico (usuário de serviço) que tenha permissão de saída para a internet, para que a API consiga raspar o IOSE e as Notícias sem bloqueios.

GPO (Página Inicial): Como o site é leve, podem configurar a URL do frontend via GPO para abrir como aba principal nos navegadores do domínio sem impactar a rede.