# Stage 1: Install production dependencies
FROM node:22-alpine AS dependencies

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev \
    && npm cache clean --force

# Stage 2: Production runtime
FROM node:22-alpine AS runtime

# Patch Alpine packages
USER root
RUN apk update && apk upgrade --no-cache

# Remove unused package managers from runtime
RUN rm -rf /usr/local/lib/node_modules/npm \
    /usr/local/lib/node_modules/corepack \
    /usr/local/bin/npm \
    /usr/local/bin/npx \
    /usr/local/bin/corepack
ENV NODE_ENV=production
ENV PORT=5001

WORKDIR /app

COPY --from=dependencies --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node package*.json ./
COPY --chown=node:node src ./src

USER node

EXPOSE 5001

CMD ["node", "src/server.js"]
