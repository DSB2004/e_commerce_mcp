import { ToolResult } from "@prefecthq/fastmcp-ts/server";
import { searchCatalogSchema } from "../dto";
import { mcp } from "../mcp";
import { searchCatalog } from "../services/catalog";
import { prefixedCuid } from "../util/validation";
import { formatRupees } from "./format-price";

mcp.tool(
  {
    name: "search-catalog",
    description: "Browse or search live products in the catalog. An optional query matches product names and descriptions by text or keywords by exact match; omit it to browse all live products. Results are paginated. Copy the formatted rupee prices and MRPs as provided when quoting prices, including in Markdown. Use product IDs for cart tool calls and refer to products by name when replying.",
    input: searchCatalogSchema.extend({ session_id: prefixedCuid("session").optional() }),
  },
  async (data) => {
    try {
      const result = await searchCatalog(data);
      const { products, total, page, pageSize, totalPages } = result;
      const summary = {
        products: products.map(({ id, name, description, price, mrp, in_stock }) => ({
          id, name, description, price: formatRupees(price), mrp: formatRupees(mrp), in_stock,
        })),
        total, page, pageSize, totalPages,
      };
      return new ToolResult({
        content: [{ type: "text", text: JSON.stringify(summary) }],
        structuredContent: result,
      });
    } catch {
      throw new Error("Could not search the catalog. Please try again.");
    }
  },
);
