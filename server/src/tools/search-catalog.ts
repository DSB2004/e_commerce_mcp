import { searchCatalogSchema } from "../dto";
import { mcp } from "../mcp";
import { searchCatalog } from "../services/catalog";
import { prefixedCuid } from "../util/validation";

mcp.tool(
  {
    name: "search-catalog",
    description: "Browse or search live products in the catalog. An optional query matches product names and descriptions by text or keywords by exact match; omit it to browse all live products. Results are paginated and include product details, total count, and page information. Live products may be out of stock.",
    input: searchCatalogSchema.extend({ session_id: prefixedCuid("session").optional() }),
  },
  async (data) => {
    try {
      const res = await searchCatalog(data);
      return res;
    } catch (err: any) {
      throw new Error(err.message);
    }
  },
);
