import { Link } from "react-router";
import { Logo } from "./Logo";

export function Footer() {
  function scrollToTop() {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "instant" : "smooth",
    });
  }

  return (
    <footer className="footer">
      <Link to="/" className="brand">
        <Logo />
      </Link>
      <button type="button" className="footer-button" onClick={scrollToTop}>
        Back to top
      </button>
    </footer>
  );
}
