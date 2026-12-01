# Give a Bot access to files on the OpenBot host

The Compose stack includes a filesystem MCP server. It can read and write one directory on the machine
running OpenBot. The folder is mounted read-write, and the MCP containers are on a separate Docker
network so Bot computers cannot call them directly.

## Start the file server

In `.env`, choose the host directory and set a private token:

```dotenv
OPENBOT_FILESYSTEM_ROOT=/srv/openbot-docs
OPENBOT_FILESYSTEM_MCP_TOKEN=<64 hexadecimal characters>
OPENBOT_FILESYSTEM_MCP_BIND_IP=192.168.50.29
OPENBOT_FILESYSTEM_MCP_PORT=3011
```

Generate the token with `openssl rand -hex 32`. Start the two services from the directory containing
`docker-compose.yml`:

```sh
docker compose --profile filesystem-mcp up -d filesystem-mcp filesystem-mcp-gateway
```

The gateway listens on `127.0.0.1:3011` only. It requires the token in an `Authorization: Bearer`
header and forwards only `/mcp` to the filesystem server. The filesystem server sees the selected
host folder as `/docs`, read-write.

## Route it through Cloudflare Tunnel

In Cloudflare Zero Trust, add a public hostname to the tunnel that already serves
`openbot.pathfindertech.work`:

| Setting | Value |
| --- | --- |
| Hostname | `files.pathfindertech.work` |
| Service type | HTTP |
| Service URL | `http://192.168.50.29:3011` |

The bind IP must match the LAN address on the machine running OpenBot. If it changes, update
`OPENBOT_FILESYSTEM_MCP_BIND_IP` and recreate the gateway. If `OPENBOT_FILESYSTEM_MCP_PORT` is not
`3011`, use that port in the service URL. The gateway accepts only `/mcp`, checks the bearer token,
then forwards the request to the private filesystem server.

## Add it to OpenBot and a Bot

1. In OpenBot, open **Connections → Add server**.
2. Enter a name such as **Host files**, and use
   `https://files.pathfindertech.work/mcp` as the server address.
3. Enter the same `OPENBOT_FILESYSTEM_MCP_TOKEN` as the key, then add the server.
4. On the Bot's **Apps** page, give it the filesystem tools it needs, including write tools when
   appropriate. The mounted directory is read-write, subject to the host directory's permissions.

OpenBot keeps the key in its encrypted credential vault and applies the Bot's normal tool grants,
policy checks and audit trail. To revoke access, remove the grant from the Bot or remove the server
from Connections. To change which files are available, change `OPENBOT_FILESYSTEM_ROOT` and restart
the two Compose services.
