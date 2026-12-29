import { useEffect, useState } from "react";
import { getProducts } from "../api";
import { ProductCard } from "../components/ProductCard";
import type { Product } from "../types";

export function CatalogPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch((error: Error) => setError(error.message));
  }, []);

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

  return (
    <>
      <h1>Snowboard gear</h1>
      <ul className="product-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </ul>
    </>
  );
}
