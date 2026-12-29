import { useState, type PointerEvent } from "react";
import { useCart } from "../CartContext";
import { useFavorites } from "../FavoritesContext";
import { formatPrice } from "../formatPrice";
import type { Product } from "../types";
import { HeartIcon } from "./icons";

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
  const { favoriteIds, toggleFavorite } = useFavorites();
  const [isFlipped, setIsFlipped] = useState(false);
  const cartItem = items.find((item) => item.productId === product.id);
  const inCart = cartItem?.quantity ?? 0;
  const isFavorite = favoriteIds.includes(product.id);
  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 3;
  const hasBackPicture = product.imageFront !== product.imageBack;

  function flipWithMouse(event: PointerEvent, flipped: boolean) {
    if (event.pointerType === "mouse") {
      setIsFlipped(flipped);
    }
  }

  return (
    <li className={isOutOfStock ? "product-card out-of-stock" : "product-card"}>
      <div
        className="picture-area"
        onPointerEnter={(event) => flipWithMouse(event, true)}
        onPointerLeave={(event) => flipWithMouse(event, false)}
      >
        {hasBackPicture ? (
          <button
            type="button"
            className={
              isFlipped ? "product-picture flipped" : "product-picture"
            }
            aria-label={`Flip the picture of ${product.name}`}
            onClick={() => setIsFlipped(!isFlipped)}
          >
            <span className="picture-sides">
              <img loading="lazy" src={product.imageFront} alt="" />
              <img
                loading="lazy"
                src={product.imageBack}
                alt=""
                className="picture-back"
              />
            </span>
          </button>
        ) : (
          <div className="product-picture">
            <span className="picture-sides">
              <img loading="lazy" src={product.imageFront} alt="" />
            </span>
          </div>
        )}
        <button
          type="button"
          className={isFavorite ? "favorite-button active" : "favorite-button"}
          aria-label={
            isFavorite
              ? `Remove ${product.name} from favorites`
              : `Add ${product.name} to favorites`
          }
          onClick={() => toggleFavorite(product.id)}
        >
          <HeartIcon />
        </button>
      </div>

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
          className="button button-primary"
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
