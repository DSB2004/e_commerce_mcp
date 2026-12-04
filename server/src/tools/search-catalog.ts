import { searchCatalogSchema } from "../dto";
import { mcp } from "../mcp";
import { searchCatalog } from "../services/catalog";

mcp.tool(
  {
    name: "search-catalog",
    description: "Returns list of product based on the query given by the user",
    input: searchCatalogSchema,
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
