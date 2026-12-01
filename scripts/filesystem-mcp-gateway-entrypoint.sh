#!/bin/sh
set -eu

token="${OPENBOT_FILESYSTEM_MCP_TOKEN:-}"
case "$token" in
  ''|*[!0-9a-fA-F]*)
    printf '%s\n' 'OPENBOT_FILESYSTEM_MCP_TOKEN must be 64 hexadecimal characters.' >&2
    exit 1
    ;;
esac
if [ "${#token}" -ne 64 ]; then
  printf '%s\n' 'OPENBOT_FILESYSTEM_MCP_TOKEN must be 64 hexadecimal characters.' >&2
  exit 1
fi

envsubst '${OPENBOT_FILESYSTEM_MCP_TOKEN}' \
  < /etc/nginx/templates/filesystem-mcp.conf.template \
  > /etc/nginx/conf.d/default.conf
exec nginx -g 'daemon off;'
