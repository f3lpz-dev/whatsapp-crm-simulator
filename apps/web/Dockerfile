FROM node:24-slim
WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci

COPY apps/web apps/web

EXPOSE 5173
CMD ["npm", "run", "dev", "-w", "apps/web", "--", "--host"]
