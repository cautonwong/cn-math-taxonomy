FROM nginx:1.27-alpine

# Remove default nginx config and install SPA/PWA-ready static config
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy static site assets (whitelist matching Cloudflare Pages deployment)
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
COPY data ./data

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/index.html >/dev/null 2>&1 || exit 1
