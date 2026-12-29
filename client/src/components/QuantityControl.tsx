import { useRef } from "react";
import { useCart } from "../CartContext";
import type { Product } from "../types";

type QuantityControlProps = {
  product: Product;
  quantity: number;
  canRemove?: boolean;
};

export function QuantityControl({
  product,
  quantity,
  canRemove = false,
}: QuantityControlProps) {
  const { addItem, removeItem, updateQuantity } = useCart();
  const plusButtonRef = useRef<HTMLButtonElement>(null);
  const removesItem = canRemove && quantity === 1;

  function decrease() {
    if (removesItem) {
      removeItem(product.id);
      plusButtonRef.current?.focus();
    } else {
      updateQuantity(product.id, quantity - 1);
    }
  }

  return (
    <div className="quantity">
      {quantity > 0 && (
        <>
          <button
            type="button"
            aria-label={
              removesItem
                ? `Remove ${product.name} from cart`
                : `Decrease quantity of ${product.name}`
            }
            disabled={quantity === 1 && !canRemove}
            onClick={decrease}
          >
            -
          </button>
          <span>{quantity}</span>
        </>
      )}
      <button
        ref={plusButtonRef}
        type="button"
        className="plus-button"
        aria-label={
          quantity === 0
            ? `Add ${product.name} to cart`
            : `Increase quantity of ${product.name}`
        }
        disabled={quantity >= product.stock}
        onClick={() => addItem(product.id)}
      >
        +
      </button>
    </div>
  );
}
