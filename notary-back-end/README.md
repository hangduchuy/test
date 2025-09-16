# Notary server

## Stack:
- PostgreSQL Database
- NestJS base on [boilerplate](https://narhakobyan.github.io/awesome-nest-boilerplate/)
- Adminer
- Swagger
- Docker

## Dev

```bash

# 1. Run development server and open http://localhost:3000
PORT=3000 docker-compose -f docker-compose.dev.yml up

# 2. Read the documentation linked below for "Setup and development".
```

## Build

```bash

# 1. Staging
PORT=3000 docker-compose -f docker-compose.staging.yml up

# 2. Production
PORT=3000 docker-compose -f docker-compose.prod.yml up
```

# Logs

## Description
This api to read logs, error, warning and stream logs from server

## Setup
Add these lines to .env file
```sh
LOGGER_USERNAME=notary
LOGGER_PASSWORD=notary
```

## How to run
- Stream logs
```sh
curl "localhost:3001/api/logger/stream?username=notary&password=notary"
```
- Read logs
```sh
curl "localhost:3001/api/logger/logs?username=notary&password=notary"
```
- Read error logs
```sh
curl "localhost:3001/api/logger/error?username=notary&password=notary"
```
- Read warning logs
```sh
curl "localhost:3001/api/logger/warn?username=notary&password=notary"
```

## Features

<dl>
  <dt><b>Quick scaffolding</b></dt>
  <dd>Create modules, services, controller - right from the CLI!</dd>

  <dt><b>Instant feedback</b></dt>
  <dd>Enjoy the best DX (Developer eXperience) and code your app at the speed of thought! Your saved changes are reflected instantaneously.</dd>

  <dt><b>JWT Authentication</b></dt>
  <dd>Installed and configured JWT authentication.</dd>

  <dt><b>Next generation Typescript</b></dt>
  <dd>Always up to date typescript version.</dd>

  <dt><b>Industry-standard routing</b></dt>
  <dd>It's natural to want to add pages (e.g. /about`) to your application, and routing makes this possible.</dd>

  <dt><b>Environment Configuration</b></dt>
  <dd>development, staging and production environment configurations</dd>

  <dt><b>Swagger Api Documentation</b></dt>
  <dd>Already integrated API documentation. To see all available endpoints visit http://localhost:3000/documentation</dd>

  <dt><b>Linter</b></dt>  
  <dd>eslint + prettier = ❤️</dd>
</dl>

## Documentation

This project includes a `docs` folder with more details on:

1.  [Setup and development](https://narhakobyan.github.io/awesome-nest-boilerplate/docs/development.html#first-time-setup)
1.  [Architecture](https://narhakobyan.github.io/awesome-nest-boilerplate/docs/architecture.html)
