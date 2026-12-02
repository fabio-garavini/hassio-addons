# check=skip=SecretsUsedInArgOrEnv
ARG BUILD_VERSION=0.7.1-ha3

# renovate: datasource=gitlab-tags depName=futo-notes/futo-notes-server registryUrl=https://gitlab.futo.org
ARG FUTO_NOTES_VERSION=v0.7.1

FROM futotech/notes-server:${FUTO_NOTES_VERSION} AS futo-notes

FROM debian:bookworm-slim

# Global addon environment.
ENV \
    TERM="xterm-256color" \
    HOME="/root" \
    LANG="C.UTF-8" \
    PS1="$(whoami)@$(hostname):$(pwd)$ " \
    S6_BEHAVIOUR_IF_STAGE2_FAILS=2 \
    S6_CMD_WAIT_FOR_SERVICES_MAXTIME=0 \
    S6_CMD_WAIT_FOR_SERVICES=1 \
    S6_SERVICES_READYTIME=50

# FUTO Notes runtime environment (consumed by `bun dist/index.js`).
# hadolint ignore=DL3064
ENV \
    NODE_ENV=production \
    PORT=3000 \
    SERVICE_PORT=3000 \
    NGINX_PORT=8080 \
    SERVER_PORT=3000 \
    BLOB_DIR=/data/blobs \
    AUTH_MODE=password

# Bundled Postgres runtime environment (consumed by .common/postgres' s6
# services: init-postgres/run reads PGDATA / POSTGRES_USER / POSTGRES_DB / PG_MAJOR).
# hadolint ignore=DL3064
ENV \
    PG_MAJOR=16 \
    PGDATA=/data/postgres \
    POSTGRES_DB=futo_notes \
    POSTGRES_USER=futo_notes \
    POSTGRES_PASSWORD=futo_notes \
    POSTGRES_INITDB_ARGS="--data-checksum"

ENV DATABASE_URL="postgresql:///${POSTGRES_DB:-futo_notes}?host=/var/run/postgresql&user=${POSTGRES_USER:-futo_notes}&password=${POSTGRES_PASSWORD}&options=-csearch_path=public"

RUN \
    apt-get update; \
    apt-get install -y --no-install-recommends \
        bash; \
    apt-get clean; \
    rm -fr \
        /tmp/* \
        /var/{cache,log}/* \
        /var/lib/apt/lists/*

SHELL ["/bin/bash", "-o", "pipefail", "-c"]

# App base configuration
ARG BUILD_ARCH=amd64
# renovate: datasource=github-releases packageName=hassio-addons/bashio
ARG BASHIO_VERSION="v0.20.0"
# renovate: datasource=github-releases packageName=just-containers/s6-overlay versioning=regex:^(?<major>\d+)\.(?<minor>\d+)\.(?<patch>\d+)\.(?<other>\d+)$
ARG S6_OVERLAY_VERSION="3.2.1.0"
# renovate: datasource=github-releases packageName=home-assistant/tempio
ARG TEMPIO_VERSION="2024.11.2"
COPY .common/addon-base /
RUN /usr/local/bin/install-app-base-debian.sh

#---------------------------------------------- Postgres & Redis ------------------------------------------------------------#

ENV PATH="$PATH:/usr/lib/postgresql/$PG_MAJOR/bin:/usr/lib/bin"

# install Postgres & Redis
RUN set -eux; \
    mkdir /docker-entrypoint-initdb.d; \
    apt-get update; \
    apt-get install -y --no-install-recommends libnss-wrapper lsb-release; \
    mkdir -p /usr/share/postgresql-common/pgdg; \
    curl -o /usr/share/postgresql-common/pgdg/apt.postgresql.org.asc --fail https://www.postgresql.org/media/keys/ACCC4CF8.asc; \
    codename="$(lsb_release -cs)"; \
    case "${BUILD_ARCH}" in \
        aarch64) pg_arch="arm64" ;; \
        amd64) pg_arch="amd64" ;; \
        *) echo "Unsupported BUILD_ARCH: ${BUILD_ARCH}" >&2; exit 1 ;; \
    esac; \
    printf '%s\n' \
        "Types: deb deb-src" \
        "URIs: https://apt.postgresql.org/pub/repos/apt" \
        "Suites: ${codename}-pgdg" \
        "Architectures: ${pg_arch}" \
        "Components: main" \
        "Signed-By: /usr/share/postgresql-common/pgdg/apt.postgresql.org.asc" \
    > /etc/apt/sources.list.d/pgdg.sources; \
    apt-get update; \
    apt-get install -y --no-install-recommends \
        logrotate \
        postgresql-common \
        postgresql-$PG_MAJOR \
        redis-server; \
    rm -rf /var/lib/apt/lists/*; \
    \
    postgres --version

RUN install --verbose --directory --owner postgres --group postgres --mode 3777 /var/run/postgresql && \
    install --verbose --directory --owner postgres --group postgres --mode 1777 "$PGDATA"

#---------------------------------------------- App artifacts ------------------------------------------------------------#

RUN \
    groupadd --gid 1000 notes; \
    useradd --uid 1000 --gid notes --home-dir /nonexistent --shell /usr/sbin/nologin notes; \
    mkdir -p /data/blobs /data/db; \
    chown -R notes:notes /data

COPY --from=futo-notes /usr/local/bin/futo-notes-server /usr/local/bin/

#---------------------------------------------- App services ------------------------------------------------------------#
COPY .common/addon-config /
COPY .common/postgres /
COPY .common/nginx /

COPY rootfs/ /


ENTRYPOINT ["/init"]
CMD []

#---------------------------------------------- Image metadata ------------------------------------------------------------#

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
