FROM node:24-slim
WORKDIR /app

# O Prisma precisa do OpenSSL, que não vem na imagem slim
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci

COPY apps/api apps/api
RUN  npm run build -w apps/api

EXPOSE 3333
CMD ["sh", "-c", "npm run migrate:deploy -w apps/api && npm run start -w apps/api"]
