import type { Product, ProductCategory } from "./types";

export type CategoryChoice = ProductCategory | "all";

export type Filters = {
  minPriceCents: number | null;
  maxPriceCents: number | null;
  inStockOnly: boolean;
};

type FilterOptions = Filters & {
  search: string;
  category: CategoryChoice;
  favoriteIds: number[] | null;
};

export const NO_FILTERS: Filters = {
  minPriceCents: null,
  maxPriceCents: null,
  inStockOnly: false,
};

export function filterProducts(products: Product[], options: FilterOptions) {
  const { category, minPriceCents, maxPriceCents, inStockOnly, favoriteIds } =
    options;
  const search = options.search.trim().toLowerCase();

  return products.filter(
    (product) =>
      product.name.toLowerCase().includes(search) &&
      (category === "all" || product.category === category) &&
      (minPriceCents === null || product.priceCents >= minPriceCents) &&
      (maxPriceCents === null || product.priceCents <= maxPriceCents) &&
      (!inStockOnly || product.stock > 0) &&
      (favoriteIds === null || favoriteIds.includes(product.id)),
  );
}
