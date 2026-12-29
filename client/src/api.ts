import type { Product } from "./types";

const GENERAL_ERROR = "Something went wrong. Please try again.";

async function request<T>(url: string): Promise<T> {
  let response;
  let data;

  try {
    response = await fetch(url);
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
