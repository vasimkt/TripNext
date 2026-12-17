FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

RUN npm --prefix backend ci --omit=dev && npm --prefix frontend install
COPY backend ./backend
COPY frontend ./frontend
RUN npm --prefix frontend run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=5000

COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/backend ./backend
COPY --from=builder /app/frontend/dist ./frontend/dist

EXPOSE 5000
CMD ["node", "backend/src/server.js"]
