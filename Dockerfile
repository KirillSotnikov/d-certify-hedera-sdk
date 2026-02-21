ARG IMAGE=node:22.17-alpine

FROM ${IMAGE} as build

WORKDIR /app

RUN npm i -g --save-exact pnpm@${PNPM_VERSION}; pnpm -v; node -v
COPY package.json pnpm-lock.yaml ./

RUN pnpm install

COPY ./lib ./lib
COPY ./src ./src
COPY ./nest-cli.json .
COPY ./tsconfig.json .
COPY ./tsconfig.build.json .

RUN pnpm build

COPY . .

FROM ${IMAGE}
WORKDIR /app

RUN npm i -g --save-exact pnpm@${PNPM_VERSION}; pnpm -v; node -v
COPY --from=build /app/dist /app/dist
COPY --from=build /app/tsconfig.json /app
COPY --from=build /app/tsconfig.build.json /app

COPY package.json pnpm-lock.yaml start.sh ./

RUN pnpm install

EXPOSE 8080

CMD ["sh", "start.sh"]
