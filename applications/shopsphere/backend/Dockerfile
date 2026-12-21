# Stage 1: Install production dependencies
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src

# Stage 2: Minimal production image
FROM node:22-alpine AS production

# Apply available Alpine security updates
RUN apk upgrade --no-cache

WORKDIR /app

# Copy only application files and production dependencies
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/src ./src

# npm is not required at runtime
RUN rm -rf /usr/local/lib/node_modules/npm \
    /usr/local/bin/npm \
    /usr/local/bin/npx

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

USER node

CMD ["node", "src/server.js"]
