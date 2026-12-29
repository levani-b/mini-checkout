import { useCart } from "../CartContext";
import { formatPrice } from "../formatPrice";
import type { Product } from "../types";

type CartItemRowProps = {
  product: Product;
  quantity: number;
};

export function CartItemRow({ product, quantity }: CartItemRowProps) {
  const { removeItem, updateQuantity } = useCart();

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

      <div className="quantity">
        <button
          type="button"
          aria-label={`Decrease quantity of ${product.name}`}
          disabled={quantity <= 1}
          onClick={() => updateQuantity(product.id, quantity - 1)}
        >
          -
        </button>
        <span>{quantity}</span>
        <button
          type="button"
          aria-label={`Increase quantity of ${product.name}`}
          disabled={quantity >= product.stock}
          onClick={() => updateQuantity(product.id, quantity + 1)}
        >
          +
        </button>
      </div>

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
