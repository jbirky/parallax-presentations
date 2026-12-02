# Build stage: compile the React client
FROM node:22-alpine AS builder
WORKDIR /app

# Copy workspace manifests first for better layer caching
COPY package.json package-lock.json ./
COPY client/package.json ./client/
COPY server/package.json ./server/
COPY e2e/package.json ./e2e/

RUN npm ci

# Copy source and build the client
COPY client/ ./client/
COPY server/ ./server/

ARG VITE_PARALLAX_MODE=selfhosted
ARG VITE_CLERK_PUBLISHABLE_KEY=
ENV VITE_PARALLAX_MODE=$VITE_PARALLAX_MODE
ENV VITE_CLERK_PUBLISHABLE_KEY=$VITE_CLERK_PUBLISHABLE_KEY

RUN npm run build

# Production stage
FROM node:22-alpine
WORKDIR /app

# Install ffmpeg for video transcoding, and libreoffice + poppler-utils for PowerPoint import;
# su-exec lets the entrypoint drop from root to the node user; a headless Chromium and fonts
# draw slides (server/services/slide-thumbnail.js): Liberation has Arial's widths, so text wraps as it does for people
RUN apk add --no-cache ffmpeg libreoffice poppler-utils su-exec chromium-headless-shell font-dejavu font-liberation

# Copy workspace manifests
COPY package.json package-lock.json ./
COPY server/package.json ./server/
COPY e2e/package.json ./e2e/

# Install only server (production) dependencies
RUN npm ci --workspace=server --omit=dev

# Copy server source, docs, and the compiled client
COPY server/ ./server/
# Builds from a git URL skip .dockerignore, so drop the sample data it would exclude
RUN rm -rf server/data/* server/uploads/*
# The server runs as node (docker-entrypoint.sh) and writes only here; the app's
# own files stay root's
RUN mkdir -p server/data server/uploads && chown node:node server/data server/uploads
COPY docker-entrypoint.sh /usr/local/bin/parallax-entrypoint
COPY docs/ ./docs/
COPY --from=builder /app/client/dist ./client/dist

# Persist uploaded images and presentation data via a named volume
VOLUME ["/app/server/data", "/app/server/uploads"]

ENV NODE_ENV=production
ENV PORT=3002
# Inside the container: the port is published to the host from here
ENV PARALLAX_HOST=0.0.0.0
EXPOSE 3002

ENTRYPOINT ["parallax-entrypoint"]
CMD ["node", "server/index.js"]
