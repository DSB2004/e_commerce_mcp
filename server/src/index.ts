import { mcp } from "./mcp";
import { app } from "./app";
import { config } from "./config";
import "./tools";
app.listen(config.expressPort, () =>
  console.log(`Express listening on port ${config.expressPort}`),
);
await mcp.run({ transport: "http", port: config.mcpPort });
