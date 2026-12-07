# ==============================================================================
# Stage 1: Build Ohmwork (React + TypeScript + Vite + MDX) under /circuits/
# ==============================================================================
FROM node:22-alpine AS ohmwork-builder

WORKDIR /build/ohmwork
COPY apps/ohmwork/package.json apps/ohmwork/package-lock.json ./
COPY apps/ohmwork/vendor ./vendor
RUN npm ci --no-audit --no-fund
COPY apps/ohmwork/ ./
ENV VITE_BASE=/circuits/
RUN npm run build

# ==============================================================================
# Stage 2: Production lightweight Nginx image serving all static apps + /circuits/ + /games/
# ==============================================================================
FROM nginx:1.27-alpine

RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

WORKDIR /usr/share/nginx/html
COPY index.html sw.js manifest.webmanifest ./
COPY assets ./assets
COPY explore ./explore
COPY diagnose ./diagnose
COPY children ./children
COPY learn ./learn
COPY vocab ./vocab
COPY algorithms ./algorithms
COPY labs ./labs
COPY games ./games
COPY data ./data

# Mount compiled Ohmwork interactive electronics curriculum at /circuits/
COPY --from=ohmwork-builder /build/ohmwork/dist ./circuits

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/index.html >/dev/null 2>&1 || exit 1
