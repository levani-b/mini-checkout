import { useCart } from "../CartContext";
import { formatPrice } from "../formatPrice";
import type { Product } from "../types";
import { QuantityControl } from "./QuantityControl";

type CartItemRowProps = {
  product: Product;
  quantity: number;
};

export function CartItemRow({ product, quantity }: CartItemRowProps) {
  const { removeItem } = useCart();

  return (
    <li className="cart-item">
      <img src={product.imageFront} alt="" className="item-picture" />

      <div className="item-info">
        <h2>{product.name}</h2>
        <p className="unit-price">{formatPrice(product.priceCents)} each</p>
        {quantity > product.stock && (
          <p className="stock-warning">
            {product.stock === 0
              ? "Out of stock, please remove this item"
              : `Only ${product.stock} left`}
          </p>
        )}
      </div>

      <QuantityControl product={product} quantity={quantity} />

      <p className="subtotal">{formatPrice(product.priceCents * quantity)}</p>

      <button
        type="button"
        className="remove-button"
        aria-label={`Remove ${product.name}`}
        onClick={() => removeItem(product.id)}
      >
        Remove
      </button>
    </li>
  );
}
