import "dotenv/config";
import { defineConfig } from "prisma/config";
import { config } from "./src/config";

if (!config.databaseUrl) throw new Error("DATABASE_URL is missing");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: config.databaseUrl,
  },
});
