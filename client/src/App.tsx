import { Link, Route, Routes } from "react-router";
import { CatalogPage } from "./pages/CatalogPage";

export function App() {
  return (
    <>
      <header className="header">
        <Link to="/" className="brand">
          Mini Checkout
        </Link>
      </header>

      <main className="page">
        <Routes>
          <Route path="/" element={<CatalogPage />} />
          <Route path="*" element={<h1>Page not found</h1>} />
        </Routes>
      </main>
    </>
  );
}
