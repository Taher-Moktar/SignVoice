# 1) Build de l'application React
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci
COPY . .
ARG REACT_APP_PREDICT_API_URL=http://localhost:5000
ARG REACT_APP_AUTH_API_URL=http://localhost:5001
ENV REACT_APP_PREDICT_API_URL=$REACT_APP_PREDICT_API_URL \
    REACT_APP_AUTH_API_URL=$REACT_APP_AUTH_API_URL \
    CI=false
RUN npm run build

# 2) Fichiers statiques servis par Nginx
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
