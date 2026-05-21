FROM node:20-alpine AS frontend-build
WORKDIR /app
COPY frontend/package*.json ./frontend/
RUN cd frontend && npm install
COPY frontend ./frontend
RUN cd frontend && npm run build

FROM node:20-alpine AS backend-deps
WORKDIR /app
COPY backend/package*.json ./backend/
RUN cd backend && npm install --omit=dev || true

FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production PORT=3001
COPY --from=backend-deps /app/backend/node_modules ./backend/node_modules
COPY backend ./backend
COPY --from=frontend-build /app/frontend/dist ./backend/public
WORKDIR /app/backend
EXPOSE 3001
CMD ["node", "server.js"]
