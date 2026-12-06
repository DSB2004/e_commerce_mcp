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
  databaseUrl: process.env.DATABASE_URL,
  nodeEnv: process.env.NODE_ENV,
  redisHost: process.env.REDIS_HOST ?? "app-redis",
  redisPort: Number(process.env.REDIS_PORT ?? "6379"),
  redisUsername: process.env.REDIS_USERNAME ?? "default",
  redisPassword: process.env.REDIS_PASSWORD || "12345678",
  razorpayKeyId: process.env.RAZORPAY_KEY_ID,
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET,
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET,
  agentUrl: process.env.AGENT_URL,
  agentInternalToken: process.env.AGENT_INTERNAL_TOKEN || process.env.AGENT_API_SECRET,
  serverInternalToken: process.env.SERVER_INTERNAL_TOKEN,
  jwtSecret: process.env.JWT_SECRET,
  jwtIssuer: process.env.JWT_ISSUER ?? "e-commerce-mcp",
  jwtAudience: process.env.JWT_AUDIENCE ?? "e-commerce-client",
  jwtSessionAudience: process.env.JWT_SESSION_AUDIENCE ?? "e-commerce-session",
};
