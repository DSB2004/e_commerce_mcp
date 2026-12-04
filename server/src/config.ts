function port(name: string, fallback: number) {
  const value = process.env[name];
  if (value === undefined) return fallback;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535)
    throw new Error(`${name} must be a valid port`);
  return parsed;
}

export const config = {
  mcpPort: port("MCP_PORT", 8000),
  expressPort: port("EXPRESS_PORT", 3000),
};
