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
    </li>
  );
}
