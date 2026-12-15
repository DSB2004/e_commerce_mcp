import type { Product } from "../../../../shared/catalog";
import { ProductCartActions } from "./ProductCartActions";

const price = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  trailingZeroDisplay: "stripIfInteger",
});

export function ProductCards({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return <p className="text-sm text-muted-foreground">No products found.</p>;
  }

  return (
    <ul aria-label="Products" className={products.length > 1 ? "grid gap-3 sm:grid-cols-2" : "max-w-md"}>
      {products.map((product) => (
        <li key={product.id} className="flex min-w-0 flex-col rounded-xl border bg-card p-4 text-sm">
          <p className="font-medium leading-5 wrap-break-word">{product.name}</p>
          {product.description && (
            <p className="mt-1.5 line-clamp-2 leading-5 text-muted-foreground wrap-break-word">
              {product.description}
            </p>
          )}
          <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pt-4">
            <div className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
              <span className="font-semibold">{price.format(product.price / 100)}</span>
              {product.mrp > product.price && (
                <del className="text-xs text-muted-foreground">
                  <span className="sr-only">MRP </span>{price.format(product.mrp / 100)}
                </del>
              )}
            </div>
            <span className="text-xs text-muted-foreground">
              {product.in_stock ? "In stock" : "Out of stock"}
            </span>
          </div>
          {product.in_stock && product.is_live && <ProductCartActions product={product} />}
        </li>
      ))}
    </ul>
  );
}
