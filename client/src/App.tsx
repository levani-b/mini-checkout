import { useLayoutEffect, useState } from "react";
import {
  Link,
  Route,
  Routes,
  useLocation,
  useMatch,
  useNavigationType,
  useSearchParams,
} from "react-router";
import { useCart } from "./CartContext";
import { CartDrawer } from "./components/CartDrawer";
import { Footer } from "./components/Footer";
import { CartIcon, HeartIcon } from "./components/icons";
import { Logo } from "./components/Logo";
import { useFavorites } from "./FavoritesContext";
import { CartPage } from "./pages/CartPage";
import { CatalogPage } from "./pages/CatalogPage";
import { OrderPage } from "./pages/OrderPage";
import type { Order } from "./types";

export function App() {
  const { totalUnits } = useCart();
  const { favoriteIds } = useFavorites();
  const location = useLocation();
  const navigationType = useNavigationType();
  const isCartPage = useMatch("/cart") !== null;
  const [searchParams] = useSearchParams();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const showsFavorites =
    location.pathname === "/" && searchParams.get("favorites") === "1";

  useLayoutEffect(() => {
    setIsCartOpen(false);

    if (navigationType !== "POP") {
      window.scrollTo(0, 0);
    }

    if (location.pathname === `/orders/${placedOrder?.id}`) {
      setPlacedOrder(null);
    }
  }, [location]);

  function openCart() {
    if (placedOrder?.status !== "pending") {
      setPlacedOrder(null);
    }

    setIsCartOpen(true);
  }

  function showPlacedOrder(order: Order) {
    setPlacedOrder(order);
    setIsCartOpen(true);
  }

  return (
    <>
      <header className="header">
        <Link to="/" className="brand">
          <Logo />
        </Link>
        <nav className="header-links">
          <Link
            to={showsFavorites ? "/" : "/?favorites=1"}
            className={
              showsFavorites ? "header-button active" : "header-button"
            }
            aria-label={
              showsFavorites
                ? `Show all products, favorites: ${favoriteIds.length}`
                : `Show favorites, ${favoriteIds.length}`
            }
          >
            <HeartIcon />
            {favoriteIds.length > 0 && (
              <span className="badge">{favoriteIds.length}</span>
            )}
          </Link>
          <button
            type="button"
            className="header-button"
            aria-label={`Cart, items: ${totalUnits}`}
            aria-haspopup="dialog"
            disabled={isCartPage}
            onClick={openCart}
          >
            <CartIcon />
            {totalUnits > 0 && <span className="badge">{totalUnits}</span>}
          </button>
        </nav>
      </header>

      <main className="page">
        <Routes>
          <Route path="/" element={<CatalogPage placedOrder={placedOrder} />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/orders/:id" element={<OrderPage />} />
          <Route path="*" element={<h1>Page not found</h1>} />
        </Routes>
      </main>

      <Footer />

      {isCartOpen && (
        <CartDrawer
          placedOrder={placedOrder}
          onOrderChange={setPlacedOrder}
          onOrderPlaced={showPlacedOrder}
          onClose={() => setIsCartOpen(false)}
        />
      )}
    </>
  );
}
