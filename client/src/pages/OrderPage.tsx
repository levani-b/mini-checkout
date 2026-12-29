import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getOrder, updateOrderStatus } from "../api";
import { formatPrice } from "../formatPrice";
import type { Order, OrderStatus } from "../types";

function formatDate(date: string) {
  return new Date(date).toLocaleString("en-US", {
    dateStyle: "long",
    timeStyle: "short",
  });
}

export function OrderPage() {
  const { id = "" } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  async function loadOrder() {
    try {
      setOrder(await getOrder(id));
    } catch (error) {
      setError((error as Error).message);
    }
  }

  async function changeStatus(orderId: number, status: OrderStatus) {
    setIsUpdating(true);
    setError("");

    try {
      setOrder(await updateOrderStatus(orderId, status));
    } catch (error) {
      await loadOrder();
      setError((error as Error).message);
    }

    setIsUpdating(false);
  }

  function cancelOrder(orderId: number) {
    if (window.confirm("Do you want to cancel this order?")) {
      changeStatus(orderId, "cancelled");
    }
  }

  useEffect(() => {
    loadOrder();
  }, [id]);

  if (!order && error) {
    return (
      <div className="message">
        <p role="alert">{error}</p>
        <Link to="/">Back to the catalog</Link>
      </div>
    );
  }

  if (!order) {
    return <p className="message">Loading order...</p>;
  }

  return (
    <>
      <div className="order-header">
        <h1>Order #{order.id}</h1>
        <span className={`status status-${order.status}`} role="status">
          {order.status}
        </span>
      </div>
      <p className="order-date">{formatDate(order.createdAt)}</p>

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
              onClick={() => cancelOrder(order.id)}
            >
              Cancel order
            </button>
            <button
              type="button"
              className="button button-primary"
              disabled={isUpdating}
              onClick={() => changeStatus(order.id, "paid")}
            >
              Pay now
            </button>
            <p className="note">
              The payment is simulated. No real money is charged.
            </p>
          </>
        )}
      </div>
    </>
  );
}
