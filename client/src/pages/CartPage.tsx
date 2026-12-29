import { useNavigate } from "react-router";
import { CartContents } from "../components/CartContents";

export function CartPage() {
  const navigate = useNavigate();

  return (
    <>
      <h1>Your cart</h1>
      <CartContents
        onOrderPlaced={(order) => navigate(`/orders/${order.id}`)}
      />
    </>
  );
}
