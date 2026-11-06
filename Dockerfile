FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY albion_market_explorer.html /usr/share/nginx/html/index.html
COPY albion.css /usr/share/nginx/html/albion.css
COPY brasa/ /usr/share/nginx/html/brasa/
EXPOSE 80
