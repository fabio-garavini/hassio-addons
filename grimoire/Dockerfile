# todo: when an official docker image is available switch to it

## ---------------------------------------------- ##

# Build stage: frontend bundle + daemon dependencies
FROM oven/bun:1 AS builder

# renovate: datasource=github-releases packageName=goniszewski/grimoire versioning=regex:^v(?<major>\d+)\.(?<minor>\d+)\.(?<patch>\d+)$
ARG GRIMOIRE_VERSION="v1.4.0"

WORKDIR /app

ADD "https://github.com/goniszewski/grimoire/archive/refs/tags/${GRIMOIRE_VERSION}.tar.gz" /tmp/grimoire-src.tar.gz

RUN \
    tar -xzf /tmp/grimoire-src.tar.gz --strip-components=1 -C /app \
    && rm -f /tmp/grimoire-src.tar.gz \
    && bun install \
    && cd daemon \
    && bun install

RUN bun run build

# Runtime stage
FROM oven/bun:1-slim AS runtime

RUN groupadd -r littleimp && useradd -r -g littleimp littleimp

# Install necessary system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# todo: remove all 3 copy
# Application
COPY --from=builder /app/dist /app/dist
COPY --from=builder /app/daemon /app/daemon
COPY --from=builder /app/package.json /app/package.json

## ---------------------------------------------- ##

# hadolint ignore=DL3002,DL3066
USER root

ENV \
    PORT=3210 \
    SERVICE_PORT=3210 \
    NIGNX_PORT=8080

ENV \
    HOST="0.0.0.0" \
    DATA_DIR="/config" \
    XDG_CONFIG_HOME="/config/config" \
    HOME="/config" \
    NODE_ENV=production \
    LOG_FORMAT=json \
    LITTLEIMP_IN_CONTAINER=1

# Create config directory
RUN mkdir -p /config && chown littleimp:littleimp /config

RUN \
	apt-get update; \
	apt-get install -y --no-install-recommends bash; \
	apt-get clean; \
	rm -rf /var/lib/apt/lists/*

# Shell
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

# Addon base configuration
ARG BUILD_ARCH=amd64
# renovate: datasource=github-releases packageName=hassio-addons/bashio
ARG BASHIO_VERSION="v0.20.0"
# renovate: datasource=github-releases packageName=just-containers/s6-overlay versioning=regex:^(?<major>\d+)\.(?<minor>\d+)\.(?<patch>\d+)\.(?<other>\d+)$
ARG S6_OVERLAY_VERSION="3.2.1.0"
# renovate: datasource=github-releases packageName=home-assistant/tempio
ARG TEMPIO_VERSION="2024.11.2"
COPY .common/addon-base /
RUN /usr/local/bin/install-app-base-debian.sh

COPY .common/addon-config /
COPY .common/nginx /

COPY rootfs/ /

ENTRYPOINT ["/init"]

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
