#!/bin/sh

set -eu

method=''
path=''
content_length=0

IFS=' ' read -r method path _
while IFS= read -r line; do
    line=${line%$'\r'}
    if [[ -z "${line}" ]]; then
        break
    fi
    case "${line}" in
        [Cc]ontent-[Ll]ength:*)
            content_length="${line##*:}"
            content_length="${content_length//[[:space:]]/}"
            ;;
    esac
done

body="$(dd bs=1 count="${content_length}" 2>/dev/null)"

respond() {
    local status="$1"
    local response_body="$2"
    printf 'HTTP/1.1 %s\r\nContent-Type: application/json\r\nContent-Length: %s\r\nConnection: close\r\n\r\n%s' \
        "${status}" "${#response_body}" "${response_body}"
}

if [[ "${method}" == 'GET' && "${path}" == '/health' ]]; then
    respond '200 OK' 'ok'
    exit 0
fi

if [[ "${method}" == 'POST' && "${path}" == '/addons/self/options' ]]; then
    password="$(printf '%s' "${body}" | sed -n 's/.*"IMMICHFRAME_ADMIN_PASSWORD"[[:space:]]*:[[:space:]]*"\([0-9a-f]*\)".*/\1/p')"
    if ! printf '%s' "${password}" | grep -Eq '^[0-9a-f]{48}$'; then
        respond '400 Bad Request' '{}'
        exit 0
    fi
    sed -i "s/^{/{\"IMMICHFRAME_ADMIN_PASSWORD\":\"${password}\",/" /frame-data/options.json
    respond '200 OK' '{}'
    exit 0
fi

respond '404 Not Found' '{}'
