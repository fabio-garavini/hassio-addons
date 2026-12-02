# check=skip=SecretsUsedInArgOrEnv
ARG BUILD_VERSION=0.26.0-ha4

FROM ghcr.io/immich-power-tools/immich-power-tools:${BUILD_VERSION%-ha*} AS immich_power_tools

FROM alpine:latest

# Generic Addon variables
ENV \
    TERM="xterm-256color" \
    HOME="/root" \
    LANG="C.UTF-8" \
    PS1="$(whoami)@$(hostname):$(pwd)$ " \
    S6_BEHAVIOUR_IF_STAGE2_FAILS=2 \
    S6_CMD_WAIT_FOR_SERVICES_MAXTIME=0 \
    S6_CMD_WAIT_FOR_SERVICES=1 \
    S6_SERVICES_READYTIME=50

ARG BUILD_VERSION

ENV \
    NODE_ENV=production \
    NODE_VERSION=18.20.8 \
    NEXT_TELEMETRY_DISABLED=1 \
    VERSION=${BUILD_VERSION%-ha*} \
    HOSTNAME='0.0.0.0'

# hadolint ignore=DL3064
ENV \
    DB_USERNAME=immich \
    DB_PASSWORD=immich \
    DB_PORT=5432 \
    DB_DATABASE_NAME=immich \
    SECURE_COOKIE=true

ENV \
    PORT=80 \
    SERVICE_PORT=80 \
    NGINX_PORT=8080

# Bash install
RUN apk add --no-cache bash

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
RUN /usr/local/bin/install-app-base-alpine.sh

RUN \
    apk add --no-cache --repository http://dl-cdn.alpinelinux.org/alpine/v3.18/main \
        nodejs \
        npm; \
    rm -fr /tmp/*

RUN addgroup -g 1000 node \
  && adduser -u 1000 -G node -s /bin/sh -D node \
  && addgroup -g 1001 -S nodejs \
  && adduser -S nextjs -u 1001 \
  && node --version \
  && npm --version

COPY --from=immich_power_tools /app /app

COPY .common/addon-config /
COPY .common/nginx /

COPY rootfs/ /

# Entrypoint & CMD
ENTRYPOINT ["/init"]

ARG BUILD_DATE \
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
