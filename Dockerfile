FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY web/index.html /usr/share/nginx/html/index.html
COPY web/app.css /usr/share/nginx/html/app.css
COPY web/brasa/ /usr/share/nginx/html/brasa/
EXPOSE 80
