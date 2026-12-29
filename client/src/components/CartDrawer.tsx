import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type SyntheticEvent,
} from "react";
import { Link } from "react-router";
import { useCart } from "../CartContext";
import type { Order } from "../types";
import { CartContents } from "./CartContents";
import { CloseIcon } from "./icons";
import { OrderContents } from "./OrderContents";
import { OrderStatusBadge } from "./OrderStatusBadge";

type CartDrawerProps = {
  placedOrder: Order | null;
  onOrderChange: (order: Order) => void;
  onOrderPlaced: (order: Order) => void;
  onClose: () => void;
};

export function CartDrawer({
  placedOrder,
  onOrderChange,
  onOrderPlaced,
  onClose,
}: CartDrawerProps) {
  const { items } = useCart();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isClosing, setIsClosing] = useState(false);
  const order = items.length === 0 ? placedOrder : null;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      const page = document.documentElement;
      const scrollbarWidth = window.innerWidth - page.clientWidth;
      page.style.setProperty("--scrollbar-width", `${scrollbarWidth}px`);
      dialog.showModal();
    }
  }, []);

  function closeOnOutsideClick(event: MouseEvent) {
    if (event.target === dialogRef.current) {
      setIsClosing(true);
    }
  }

  function closeOnEscape(event: SyntheticEvent) {
    if (event.target === dialogRef.current) {
      event.preventDefault();
      setIsClosing(true);
    }
  }

  function closeAfterSlideOut() {
    if (isClosing) {
      dialogRef.current?.close();
    }
  }

  function handleClose(event: SyntheticEvent) {
    if (event.target === dialogRef.current) {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={isClosing ? "cart-drawer closing" : "cart-drawer"}
      aria-labelledby="cart-drawer-title"
      onClick={closeOnOutsideClick}
      onCancel={closeOnEscape}
      onAnimationEnd={closeAfterSlideOut}
      onClose={handleClose}
    >
      <div className="cart-drawer-panel">
        <div className="cart-drawer-header">
          <h2 id="cart-drawer-title">
            {order ? `Order #${order.id}` : "Your cart"}
          </h2>
          {order && <OrderStatusBadge status={order.status} />}
          <button
            type="button"
            className="icon-button"
            aria-label="Close"
            onClick={() => setIsClosing(true)}
          >
            <CloseIcon />
          </button>
        </div>
        {order ? (
          <OrderContents order={order} onChange={onOrderChange} />
        ) : (
          <CartContents onOrderPlaced={onOrderPlaced} />
        )}
        <Link
          to={order ? `/orders/${order.id}` : "/cart"}
          className="full-page-link"
        >
          {order ? "Open full order page" : "Open full cart page"}
        </Link>
      </div>
    </dialog>
  );
}
