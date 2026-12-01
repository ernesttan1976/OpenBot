import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";

const ENTRYPOINT = `${import.meta.dir}/../scripts/filesystem-mcp-gateway-entrypoint.sh`;
const TOKEN_ERROR =
  "OPENBOT_FILESYSTEM_MCP_TOKEN must be 64 hexadecimal characters.";

test("filesystem MCP gateway refuses missing and malformed tokens", () => {
  for (const token of ["", "not-a-token", "a".repeat(63), "g".repeat(64)]) {
    const result = spawnSync("sh", [ENTRYPOINT], {
      env: { ...process.env, OPENBOT_FILESYSTEM_MCP_TOKEN: token },
      encoding: "utf8",
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain(TOKEN_ERROR);
  }
});
