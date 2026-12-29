import {
  Link,
  Route,
  Routes,
  useLocation,
  useSearchParams,
} from "react-router";
import { useCart } from "./CartContext";
import { HeartIcon } from "./components/icons";
import { useFavorites } from "./FavoritesContext";
import { CartPage } from "./pages/CartPage";
import { CatalogPage } from "./pages/CatalogPage";
import { OrderPage } from "./pages/OrderPage";

export function App() {
  const { totalUnits } = useCart();
  const { favoriteIds } = useFavorites();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();

  const showsFavorites =
    pathname === "/" && searchParams.get("favorites") === "1";

  return (
    <>
      <header className="header">
        <Link to="/" className="brand">
          Mini Checkout
        </Link>
        <nav className="header-links">
          <Link
            to={showsFavorites ? "/" : "/?favorites=1"}
            className={showsFavorites ? "favorites-link active" : "favorites-link"}
            aria-label={
              showsFavorites
                ? `Show all products, favorites: ${favoriteIds.length}`
                : `Show favorites, ${favoriteIds.length}`
            }
          >
            <HeartIcon />
            {favoriteIds.length}
          </Link>
          <Link to="/cart" className="cart-link">
            Cart ({totalUnits})
          </Link>
        </nav>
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
