export type Product = {
  type: "product";
  id: string;
  name: string;
  description: string | null;
  keywords: string[];
  price: number;
  mrp: number;
  in_stock: boolean;
  is_live: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductList = {
  type: "product_list";
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type ProductResult = Product | ProductList;
