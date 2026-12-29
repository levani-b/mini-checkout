export type Product = {
  id: number;
  name: string;
  description: string;
  priceCents: number;
  stock: number;
};

export type CartItem = {
  productId: number;
  quantity: number;
};
