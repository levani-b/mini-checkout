import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getOrder } from "../api";
import { OrderContents } from "../components/OrderContents";
import { OrderStatusBadge } from "../components/OrderStatusBadge";
import type { Order } from "../types";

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

  useEffect(() => {
    setOrder(null);
    setError("");
    getOrder(id)
      .then(setOrder)
      .catch((error: Error) => setError(error.message));
  }, [id]);

  if (error) {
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
        <OrderStatusBadge status={order.status} />
      </div>
      <p className="order-date">{formatDate(order.createdAt)}</p>
      <OrderContents order={order} onChange={setOrder} />
    </>
  );
}
