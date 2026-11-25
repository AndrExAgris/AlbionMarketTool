FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY web/index.html /usr/share/nginx/html/index.html
COPY web/app.css /usr/share/nginx/html/app.css
COPY web/open-design/ /usr/share/nginx/html/open-design/
EXPOSE 80
