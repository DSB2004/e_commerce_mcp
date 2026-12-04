import type { z } from "zod";
import type { Product } from "../generated/prisma/client";
import type { searchCatalogSchema } from "../dto/catalog";
import type { RESPONSE_TYPE } from "../constants/response";

export type SearchCatalogType = z.infer<typeof searchCatalogSchema>;
export type SearchCatalogResponse = {
  type: RESPONSE_TYPE;
  products: (Product & { type: RESPONSE_TYPE })[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};
