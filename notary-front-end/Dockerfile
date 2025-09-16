# Multi-stage
# 1) Node image for building frontend assets
# 2) nginx stage to serve frontend assets
FROM node:18-alpine AS build
# Set working directory
WORKDIR /app

COPY package.json yarn.lock ./
# install node modules
RUN yarn install
# Copy all files from current directory to working dir in image
COPY . .
# Build 
RUN yarn build:staging

# nginx state for serving content
FROM nginx:stable-alpine
# Set working directory to nginx asset directory
WORKDIR /usr/share/nginx/html
# Remove default nginx static assets
RUN rm -rf ./*

# Copy build
COPY --from=build /app/dist .
COPY --from=build /app/nginx/nginx.conf /etc/nginx/conf.d/default.conf
# Containers run nginx with global directives and daemon off
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]