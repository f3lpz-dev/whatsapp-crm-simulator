FROM node:24-slim
WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci

COPY apps/api apps/api
RUN  npm run build -w apps/api

EXPOSE 3333
CMD ["npm", "run", "start", "-w", "apps/api"]
