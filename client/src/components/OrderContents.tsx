import { useRef, useState } from "react";
import { getOrder, updateOrderStatus } from "../api";
import { formatPrice } from "../formatPrice";
import { openDialog } from "../openDialog";
import type { Order, OrderStatus } from "../types";
import { CancelOrderModal } from "./CancelOrderModal";

type OrderContentsProps = {
  order: Order;
  onChange: (order: Order) => void;
};

export function OrderContents({ order, onChange }: OrderContentsProps) {
  const cancelModalRef = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  async function reloadOrder() {
    try {
      onChange(await getOrder(String(order.id)));
    } catch (error) {
      setError((error as Error).message);
    }
  }

  async function changeStatus(status: OrderStatus) {
    setIsUpdating(true);
    setError("");

    try {
      onChange(await updateOrderStatus(order.id, status));
    } catch (error) {
      await reloadOrder();
      setError((error as Error).message);
    }

    setIsUpdating(false);
  }

  return (
    <div className="order-contents">
      <ul className="item-list">
        {order.items.map((item) => (
          <li key={item.productId} className="order-item">
            <div className="item-info">
              <h2>{item.name}</h2>
              <p className="unit-price">
                {item.quantity} × {formatPrice(item.unitPriceCents)}
              </p>
            </div>
            <p className="subtotal">{formatPrice(item.subtotalCents)}</p>
          </li>
        ))}
      </ul>
      <div className="summary">
        <p className="total">
          Total <strong>{formatPrice(order.totalCents)}</strong>
        </p>
        <div className="actions">
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {order.status === "pending" && (
            <>
              <button
                type="button"
                className="button button-secondary"
                disabled={isUpdating}
                onClick={() => openDialog(cancelModalRef.current)}
              >
                Cancel order
              </button>
              <button
                type="button"
                className="button button-primary"
                disabled={isUpdating}
                onClick={() => changeStatus("paid")}
              >
                Pay now
              </button>
              <p className="note">
                The payment is simulated. No real money is charged.
              </p>
            </>
          )}
        </div>
      </div>
      <CancelOrderModal
        ref={cancelModalRef}
        orderId={order.id}
        onConfirm={() => changeStatus("cancelled")}
      />
    </div>
  );
}
