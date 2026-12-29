import { startTransition, useEffect, useState } from "react";
import { Link } from "react-router";
import { createOrder, getProducts } from "../api";
import { useCart } from "../CartContext";
import { formatPrice } from "../formatPrice";
import type { Order, Product } from "../types";
import { CartItemRow } from "./CartItemRow";

type CartContentsProps = {
  onOrderPlaced: (order: Order) => void;
};

export function CartContents({ onOrderPlaced }: CartContentsProps) {
  const { items, removeItem, clearCart, isPlacingOrder, setIsPlacingOrder } =
    useCart();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");

  async function loadProducts() {
    try {
      setProducts(await getProducts());
    } catch (error) {
      setError((error as Error).message);
    }
  }

  async function placeOrder() {
    setIsPlacingOrder(true);
    setError("");

    try {
      const order = await createOrder(items);
      startTransition(() => {
        setIsPlacingOrder(false);
        clearCart();
        onOrderPlaced(order);
      });
    } catch (error) {
      await loadProducts();
      setError((error as Error).message);
      setIsPlacingOrder(false);
    }
  }

  useEffect(() => {
    loadProducts();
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

  if (!products && error) {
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

  const hasStockProblem = rows.some(
    ({ product, quantity }) => quantity > product.stock,
  );

  return (
    <div className="cart-contents">
      <ul className="item-list">
        {rows.map(({ product, quantity }) => (
          <CartItemRow key={product.id} product={product} quantity={quantity} />
        ))}
      </ul>
      <div className="summary">
        <p className="total">
          Total <strong>{formatPrice(totalCents)}</strong>
        </p>
        <div className="actions">
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button
            type="button"
            className="button button-primary"
            disabled={isPlacingOrder || hasStockProblem}
            onClick={placeOrder}
          >
            Place order
          </button>
        </div>
      </div>
    </div>
  );
}
