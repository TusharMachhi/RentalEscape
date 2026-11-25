
FROM node:24-alpine3.23 AS base

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED =1

FROM base AS dependencies

COPY package.json package-lock.json ./

RUN npm ci

FROM base AS development

COPY --from=dependencies app/node_modules ./node_modules

COPY . . 

CMD ["npm","run", "dev"]


