FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY web/ /usr/share/nginx/html/
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --start-interval=1s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
