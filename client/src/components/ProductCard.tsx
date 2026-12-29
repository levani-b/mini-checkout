import { useState, type PointerEvent } from "react";
import { useCart } from "../CartContext";
import { useFavorites } from "../FavoritesContext";
import { formatPrice } from "../formatPrice";
import type { Product } from "../types";
import { HeartIcon } from "./icons";
import { QuantityControl } from "./QuantityControl";

export function ProductCard({ product }: { product: Product }) {
  const { items } = useCart();
  const { favoriteIds, toggleFavorite } = useFavorites();
  const [isFlipped, setIsFlipped] = useState(false);
  const cartItem = items.find((item) => item.productId === product.id);
  const quantity = cartItem?.quantity ?? 0;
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
      <div className="price-row">
        <p className="price">{formatPrice(product.priceCents)}</p>
        {isOutOfStock ? (
          <p className="sold-out">Out of stock</p>
        ) : (
          <QuantityControl product={product} quantity={quantity} canRemove />
        )}
      </div>
      <p className="description">{product.description}</p>
      {isLowStock && <p className="low-stock">Only {product.stock} left</p>}
    </li>
  );
}
