import { FastMCP, VerificationUnavailableError } from "@prefecthq/fastmcp-ts/server";
import { config } from "./config";
import { INTERNAL_TOKEN_HEADER, matchesInternalToken } from "./middleware/internal";

export const mcp = new FastMCP({
  name: "e-commerce-mcp",
  version: "1.0.0",
  http: { redactHeaders: [INTERNAL_TOKEN_HEADER] },
  auth: {
    async verifyRequest({ headers }) {
      const expected = config.serverInternalToken;
      if (!expected) throw new VerificationUnavailableError();
      if (!matchesInternalToken(headers.get(INTERNAL_TOKEN_HEADER) ?? "", expected)) {
        throw new Error("Invalid internal token");
      }
      return { token: "internal", scopes: [], claims: {} };
    },
  },
});
