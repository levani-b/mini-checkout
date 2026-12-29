import { useCart } from "../CartContext";
import { formatPrice } from "../formatPrice";
import type { Product } from "../types";

function getStockText(stock: number) {
  if (stock === 0) {
    return "Out of stock";
  }

  if (stock <= 3) {
    return `Only ${stock} left`;
  }

  return "In stock";
}

export function ProductCard({ product }: { product: Product }) {
  const { items, addItem } = useCart();
  const cartItem = items.find((item) => item.productId === product.id);
  const inCart = cartItem?.quantity ?? 0;
  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 3;

  return (
    <li className={isOutOfStock ? "product-card out-of-stock" : "product-card"}>
      <h2>{product.name}</h2>
      <p className="description">{product.description}</p>
      <div className="product-footer">
        <span className="price">{formatPrice(product.priceCents)}</span>
        <span className={isLowStock ? "stock low-stock" : "stock"}>
          {getStockText(product.stock)}
        </span>
      </div>
      <div className="product-actions">
        <button
          type="button"
          className="add-button"
          aria-label={`Add to cart: ${product.name}`}
          disabled={inCart >= product.stock}
          onClick={() => addItem(product.id)}
        >
          Add to cart
        </button>
        {inCart > 0 && <span className="in-cart">In cart: {inCart}</span>}
      </div>
    </li>
  );
}
