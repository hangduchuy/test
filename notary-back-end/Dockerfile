# ========== Build Stage ==========
FROM node:20-alpine AS dist

ARG ENV
ARG PORT

COPY package.json yarn.lock ./
RUN yarn install --network-timeout=30000

COPY . ./

RUN yarn run build:$ENV

# ========== Install dependencies ==========
FROM node:20-alpine AS node_modules

ARG ENV
ARG PORT

COPY package.json yarn.lock ./
RUN yarn install --prod --network-timeout=30000

# ============ Notary Image ============
FROM node:20-alpine

ARG ENV
ARG PORT

WORKDIR /usr/src/app

COPY --from=dist dist-$ENV ./dist
COPY --from=node_modules node_modules ./node_modules

ENV NODE_ENV=$ENV

EXPOSE $PORT

CMD ["node","dist/main.js"]
