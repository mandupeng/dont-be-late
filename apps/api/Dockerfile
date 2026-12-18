FROM node:22-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY tsconfig.json ./
COPY src ./src
RUN npm install -D typescript @types/node tsx && npm run build && npm prune --omit=dev

ENV NODE_ENV=production
EXPOSE 4000
CMD ["node", "dist/index.js"]
