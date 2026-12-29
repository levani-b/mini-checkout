import type { OrderStatus } from "../types";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`status status-${status}`} role="status">
      {status}
    </span>
  );
}
