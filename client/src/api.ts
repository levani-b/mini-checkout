import type { CartItem, Order, OrderStatus, Product } from "./types";

const GENERAL_ERROR = "Something went wrong. Please try again.";

async function request<T>(
  url: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  let response;
  let data;

  try {
    response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    data = await response.json();
  } catch {
    throw new Error(GENERAL_ERROR);
  }

  if (!response.ok) {
    throw new Error(data?.error ?? GENERAL_ERROR);
  }

  return data;
}

export function getProducts() {
  return request<Product[]>("/api/products");
}

export function createOrder(cartItems: CartItem[]) {
  const items = cartItems.map(({ productId, quantity }) => ({
    productId,
    quantity,
  }));

  return request<Order>("/api/orders", "POST", { items });
}

export function getOrder(id: string) {
  return request<Order>(`/api/orders/${encodeURIComponent(id)}`);
}

export function updateOrderStatus(id: number, status: OrderStatus) {
  return request<Order>(`/api/orders/${id}/status`, "PATCH", { status });
}
