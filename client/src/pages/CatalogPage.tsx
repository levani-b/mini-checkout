import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { getProducts } from "../api";
import { FilterModal } from "../components/FilterModal";
import {
  AllItemsIcon,
  BindingsIcon,
  BootsIcon,
  CloseIcon,
  FilterIcon,
  GlovesIcon,
  GogglesIcon,
  HelmetIcon,
  SearchIcon,
  SnowboardIcon,
} from "../components/icons";
import { ProductCard } from "../components/ProductCard";
import { useFavorites } from "../FavoritesContext";
import {
  filterProducts,
  NO_FILTERS,
  type CategoryChoice,
} from "../filterProducts";
import type { Order, Product } from "../types";

const CATEGORIES = [
  { value: "all", label: "All items", Icon: AllItemsIcon },
  { value: "snowboards", label: "Snowboards", Icon: SnowboardIcon },
  { value: "bindings", label: "Bindings", Icon: BindingsIcon },
  { value: "boots", label: "Boots", Icon: BootsIcon },
  { value: "helmets", label: "Helmets", Icon: HelmetIcon },
  { value: "goggles", label: "Goggles", Icon: GogglesIcon },
  { value: "gloves", label: "Gloves", Icon: GlovesIcon },
] as const;

export function CatalogPage({ placedOrder }: { placedOrder: Order | null }) {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryChoice>("all");
  const [filters, setFilters] = useState(NO_FILTERS);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { favoriteIds } = useFavorites();

  const favoritesOnly = searchParams.get("favorites") === "1";

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch((error: Error) => setError(error.message));
  }, [placedOrder]);

  function clearSearch() {
    setSearch("");
    searchInputRef.current?.focus();
  }

  function clearAll() {
    setSearch("");
    setCategory("all");
    setFilters(NO_FILTERS);
    setSearchParams({});
  }

  if (error) {
    return (
      <p className="message" role="alert">
        {error}
      </p>
    );
  }

  if (!products) {
    return <p className="message">Loading products...</p>;
  }

  if (products.length === 0) {
    return <p className="message">There are no products yet.</p>;
  }

  const visibleProducts = filterProducts(products, {
    ...filters,
    search,
    category,
    favoriteIds: favoritesOnly ? favoriteIds : null,
  });

  const activeFilters = [
    filters.minPriceCents !== null,
    filters.maxPriceCents !== null,
    filters.inStockOnly,
  ].filter(Boolean).length;

  return (
    <>
      <div className="catalog-bar">
        <div className="toolbar" role="search">
          <div className="search">
            <SearchIcon />
            <input
              ref={searchInputRef}
              type="search"
              placeholder="Search"
              aria-label="Search products"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <button
                type="button"
                className="icon-button"
                aria-label="Clear search"
                onClick={clearSearch}
              >
                <CloseIcon />
              </button>
            )}
          </div>
          <button
            type="button"
            className="button button-secondary"
            aria-label={`Filter, ${activeFilters} active`}
            onClick={() => setIsFilterOpen(true)}
          >
            <FilterIcon />
            Filter
            {activeFilters > 0 && (
              <span className="badge">{activeFilters}</span>
            )}
          </button>
        </div>
        <div className="categories" role="group" aria-label="Categories">
          {CATEGORIES.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              className="category"
              aria-pressed={category === value}
              onClick={() => setCategory(value)}
            >
              <Icon />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="results-header">
        <h1>{favoritesOnly ? "Your favorites" : "Snowboard gear"}</h1>
        <p role="status">
          {visibleProducts.length}{" "}
          {visibleProducts.length === 1 ? "product" : "products"} found
        </p>
      </div>

      {visibleProducts.length === 0 ? (
        <div className="message">
          <p>No products match your choices.</p>
          <button
            type="button"
            className="button button-secondary"
            onClick={clearAll}
          >
            Clear all
          </button>
        </div>
      ) : (
        <ul className="product-grid">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </ul>
      )}

      {isFilterOpen && (
        <FilterModal
          filters={filters}
          onApply={setFilters}
          onClose={() => setIsFilterOpen(false)}
        />
      )}
    </>
  );
}
