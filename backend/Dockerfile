FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY *.js craftGroups.json ./
EXPOSE 4000
CMD ["node", "server.js"]
