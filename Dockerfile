FROM node:26.13.0-slim
WORKDIR /app
RUN chown node:node /app
USER node
ENV NG_CLI_ANALYTICS=false
COPY --chown=node:node package.json package-lock.json .npmrc ./
RUN npm ci
COPY --chown=node:node . .
