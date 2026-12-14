import { searchCatalogSchema } from "../../dto";
import type { SearchCatalogType } from "../../types";
import { prisma } from "../../lib/prisma";
import { RESPONSE_TYPE } from "../../constants/response";
import type { ProductList } from "../../../../shared/catalog";

export async function searchCatalog(
  data: SearchCatalogType = {},
): Promise<ProductList> {
  const {
    query = "",
    page = 1,
    pageSize = 20,
  } = searchCatalogSchema.parse(data);
  if (!Number.isSafeInteger((page - 1) * pageSize)) {
    throw new Error("Invalid pagination");
  }
  const term = query.trim();
  const where = {
    is_live: true,
    ...(term && {
      OR: [
        { name: { contains: term, mode: "insensitive" as const } },
        { description: { contains: term, mode: "insensitive" as const } },
        { keywords: { has: term.toLowerCase() } },
      ],
    }),
  };
  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { id: "asc" },
    }),
    prisma.product.count({ where }),
  ]);
  return {
    type: RESPONSE_TYPE.PRODUCT_LIST,
    products: products.map((product) => ({
      ...product,
      type: RESPONSE_TYPE.PRODUCT,
      created_at: product.created_at.toISOString(),
      updated_at: product.updated_at.toISOString(),
    })),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}
