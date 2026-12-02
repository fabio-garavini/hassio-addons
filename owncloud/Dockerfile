# check=skip=SecretsUsedInArgOrEnv

FROM docker.io/owncloud/server:11.1.0

ENV \
    OWNCLOUD_VOLUME_FILES="/share/owncloud" \
    OWNCLOUD_DB_TYPE="sqlite" \
    OWNCLOUD_REDIS_ENABLED=false \
    OWNCLOUD_REDIS_HOST="/var/run/redis/redis.sock" \
    OWNCLOUD_REDIS_PORT=0

ENV \
    SERVICE_PORT=8080 \
    NGINX_PORT=8000

RUN \
	apt-get update; \
	apt-get install -y --no-install-recommends \
        bash \
        redis \
        rsync \
        e2fsprogs \
        cifs-utils \
        nfs-common \
        parted \
        udev; \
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
COPY .common/mount-external-storage /
COPY .common/nginx /
COPY .common/redis /

COPY rootfs/ /

ENTRYPOINT ["/init"]
CMD []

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
