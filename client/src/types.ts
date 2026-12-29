export type ProductCategory =
  | "snowboards"
  | "bindings"
  | "boots"
  | "helmets"
  | "goggles"
  | "gloves";

export type Product = {
  id: number;
  name: string;
  description: string;
  priceCents: number;
  stock: number;
  category: ProductCategory;
  imageFront: string;
  imageBack: string;
};

export type CartItem = {
  productId: number;
  quantity: number;
};

export type OrderStatus = "pending" | "paid" | "cancelled";

export type OrderItem = {
  productId: number;
  name: string;
  quantity: number;
  unitPriceCents: number;
  subtotalCents: number;
};

export type Order = {
  id: number;
  status: OrderStatus;
  totalCents: number;
  createdAt: string;
  items: OrderItem[];
};
