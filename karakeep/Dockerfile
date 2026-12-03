# check=skip=SecretsUsedInArgOrEnv

FROM ghcr.io/karakeep-app/karakeep:0.35.0

# Environment variables
ENV \
    DATA_DIR="/share/karakeep" \
    MEILI_DIR="/config/meili" \
    DISABLE_NEW_RELEASE_CHECK=true \
    BROWSER_WEB_URL="http://127.0.0.1:9222" \
    MEILI_ADDR="http://127.0.0.1:7700" \
    MEILI_MASTER_KEY="0uIHQXWthY2L2yqCWGVGu2axN+l4qcDEc+Of/7e8X7bEyZ8k" \
    MEILI_NO_ANALYTICS=true

ENV \
    CHROME_BIN=/usr/bin/chromium \
    CHROME_PATH=/usr/lib/chromium/ \
    CHROMIUM_FLAGS="--disable-software-rasterizer --disable-dev-shm-usage" \
    MEILI_HTTP_ADDR=0.0.0.0:7700 \
    MEILI_SERVER_PROVIDER=docker \
    MEILI_ENV=production

ENV \
    SERVICE_PORT=3000 \
    NGINX_PORT=8080

# NGINX Install
RUN \
	apt-get update; \
	apt-get install -y --no-install-recommends \
        bash \
        openssl \
        nginx; \
    apt-get clean; \
    rm -rf /etc/nginx

# Set shell
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

# Addon base configuration
ARG BUILD_ARCH=amd64
# renovate: datasource=github-releases packageName=hassio-addons/bashio
ARG BASHIO_VERSION="v0.20.0"
# renovate: datasource=github-releases packageName=home-assistant/tempio
ARG TEMPIO_VERSION="2024.11.2"
RUN \
    apt-get update \
    \
    && apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
        jq \
        tzdata \
    \
    && curl -J -L "https://github.com/hassio-addons/bashio/archive/${BASHIO_VERSION}.tar.gz" -o /tmp/bashio.tar.gz \
    && mkdir /tmp/bashio \
    && tar zxvf /tmp/bashio.tar.gz --strip 1 -C /tmp/bashio \
    \
    && mv /tmp/bashio/lib /usr/lib/bashio \
    && ln -s /usr/lib/bashio/bashio /usr/bin/bashio \
    \
    && curl -L -s "https://github.com/home-assistant/tempio/releases/download/${TEMPIO_VERSION}/tempio_${BUILD_ARCH}" -o /usr/bin/tempio \
    && chmod a+x /usr/bin/tempio \
    \
    && apt-get purge -y --auto-remove \
        xz-utils \
    && apt-get clean \
    && rm -fr \
        /tmp/* \
        /var/{cache,log}/* \
        /var/lib/apt/lists/*

# bashio treats the global LOG_LEVEL as a numeric (syslog-style) level, while
# Karakeep uses winston string levels (e.g. "warn"). A string value would crash
# every bashio-based script ("unbound variable" in lib/log.sh), so fall back to
# bashio's default when LOG_LEVEL is not numeric.
RUN \
    printf "%s\n" \
    "if [[ ! \"${__BASHIO_LOG_LEVEL:-}\" =~ ^[0-9]+$ ]]; then" \
    "    __BASHIO_LOG_LEVEL=\"${__BASHIO_DEFAULT_LOG_LEVEL}\"" \
    "fi" \
    >> /usr/lib/bashio/bashio.sh

# Meilisearch 1.58 requires GLIBC 2.38, but this Debian 12 image provides 2.36.
# renovate: datasource=github-releases packageName=meilisearch/meilisearch
ARG MEILI_VERSION="v1.57.0"

# Install Meilisearch
RUN \
    set -eux; \
    curl -J -L "https://github.com/meilisearch/meilisearch/releases/download/${MEILI_VERSION}/meilisearch-linux-${BUILD_ARCH}" -o /bin/meilisearch; \
    chmod +x /bin/meilisearch

# Installs latest Chromium package.
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
        chromium \
        fonts-freefont-ttf \
        fonts-noto-color-emoji \
        fonts-wqy-zenhei && \
    rm -rf /var/lib/apt/lists/* && \
    mkdir -p /usr/src/chrome && \
    useradd -m -s /bin/bash chrome && \
    chown -R chrome:chrome /usr/src/chrome

COPY .common/addon-config /
COPY .common/nginx /

COPY rootfs/ /

ARG BUILD_VERSION \
    BUILD_DATE \
    BUILD_DESCRIPTION \
    BUILD_NAME \
    BUILD_REF \
    BUILD_REPOSITORY

LABEL \
    io.hass.name="${BUILD_NAME}" \
    io.hass.description="${BUILD_DESCRIPTION}" \
    io.hass.arch="${BUILD_ARCH}" \
    io.hass.type="addon" \
    io.hass.version="${BUILD_VERSION}" \
    maintainer="Fabio Garavini <info@fabiogaravini.dev>" \
    org.opencontainers.image.title="${BUILD_NAME}" \
    org.opencontainers.image.description="${BUILD_DESCRIPTION}" \
    org.opencontainers.image.vendor="Fabio Garavini Hassio Apps" \
    org.opencontainers.image.authors="Fabio Garavini <info@fabiogaravini.dev>" \
    org.opencontainers.image.licenses="MIT" \
    org.opencontainers.image.url="https://github.com/fabio-garavini" \
    org.opencontainers.image.source="https://github.com/${BUILD_REPOSITORY}" \
    org.opencontainers.image.documentation="https://github.com/${BUILD_REPOSITORY}/blob/main/README.md" \
    org.opencontainers.image.created=${BUILD_DATE} \
    org.opencontainers.image.revision=${BUILD_REF} \
    org.opencontainers.image.version=${BUILD_VERSION}
