FROM nginx:alpine

# Copiar os arquivos estáticos do portal para a pasta padrão do Nginx
COPY . /usr/share/nginx/html

# Remover arquivos de desenvolvimento ou scripts Windows que não devem ser expostos na web
RUN rm -rf /usr/share/nginx/html/.git \
    && rm -rf /usr/share/nginx/html/Dockerfile \
    && rm -rf /usr/share/nginx/html/docker-compose.yml

EXPOSE 80
