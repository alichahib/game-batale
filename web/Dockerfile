# web/Dockerfile
# ---------- Dev (CRA server) ----------
FROM node:18-alpine AS dev
WORKDIR /app
ENV NODE_ENV=development
COPY package*.json ./
RUN npm ci
COPY . .
# CRA port
EXPOSE 3001
# Si tu utilises le proxy CRA vers /api, garde la conf package.json
CMD ["npm", "run", "start"]

# ---------- Build ----------
FROM node:18-alpine AS build
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---------- Prod (Nginx) ----------
FROM nginx:1.25-alpine AS prod
# Conf Nginx minimaliste
COPY --from=build /app/build /usr/share/nginx/html
# Option: custom nginx.conf si tu veux router /api -> API:3000
# COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]