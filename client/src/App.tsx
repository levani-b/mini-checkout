import { Link, Route, Routes } from "react-router";
import { useCart } from "./CartContext";
import { CartPage } from "./pages/CartPage";
import { CatalogPage } from "./pages/CatalogPage";
import { OrderPage } from "./pages/OrderPage";

export function App() {
  const { totalUnits } = useCart();

  return (
    <>
      <header className="header">
        <Link to="/" className="brand">
          Mini Checkout
        </Link>
        <Link to="/cart" className="cart-link">
          Cart ({totalUnits})
        </Link>
      </header>

      <main className="page">
        <Routes>
          <Route path="/" element={<CatalogPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/orders/:id" element={<OrderPage />} />
          <Route path="*" element={<h1>Page not found</h1>} />
        </Routes>
      </main>
    </>
  );
}
