import { z } from "zod";

export const searchCatalogSchema = z.object({
  query: z.string().optional().describe("Search names and descriptions by text or keywords by exact match; omit to list all live products."),
  page: z.number().int().min(1).optional().describe("Page number, starting at 1. Defaults to 1."),
  pageSize: z.number().int().min(1).max(100).optional().describe("Products per page, from 1 to 100. Defaults to 20."),
});
