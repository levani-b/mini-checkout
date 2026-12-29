import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getProducts } from "../api";
import { useCart } from "../CartContext";
import { CartItemRow } from "../components/CartItemRow";
import { formatPrice } from "../formatPrice";
import type { Product } from "../types";

export function CartPage() {
  const { items, removeItem } = useCart();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch((error: Error) => setError(error.message));
  }, []);

  useEffect(() => {
    if (!products) {
      return;
    }

    for (const item of items) {
      if (!products.some((product) => product.id === item.productId)) {
        removeItem(item.productId);
      }
    }
  }, [products, items, removeItem]);

  if (items.length === 0) {
    return (
      <div className="message">
        <p>Your cart is empty.</p>
        <Link to="/">Back to the catalog</Link>
      </div>
    );
  }

  if (error) {
    return (
      <p className="message" role="alert">
        {error}
      </p>
    );
  }

  if (!products) {
    return <p className="message">Loading cart...</p>;
  }

  const rows = items.flatMap(({ productId, quantity }) => {
    const product = products.find((product) => product.id === productId);
    return product ? [{ product, quantity }] : [];
  });

  const totalCents = rows.reduce(
    (sum, { product, quantity }) => sum + product.priceCents * quantity,
    0,
  );

  return (
    <>
      <h1>Your cart</h1>
      <ul className="cart-items">
        {rows.map(({ product, quantity }) => (
          <CartItemRow key={product.id} product={product} quantity={quantity} />
        ))}
      </ul>
      <p className="cart-total">
        Total <strong>{formatPrice(totalCents)}</strong>
      </p>
    </>
  );
}
