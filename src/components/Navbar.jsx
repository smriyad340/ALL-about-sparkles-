import { useState } from "react";

import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

function Navbar({
  onCartClick,
  onWishlistClick,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const { cartCount } = useCart();

  const { wishlistCount } = useWishlist();

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleWishlist = () => {
    closeMenu();

    if (onWishlistClick) {
      onWishlistClick();
    }
  };

  const handleCart = () => {
    closeMenu();

    if (onCartClick) {
      onCartClick();
    }
  };

  return (
    <header className="navbar">

      <div className="navbar-inner">

        {/* BRAND */}

        <a
          href="#home"
          className="brand"
          onClick={closeMenu}
        >
          <div className="brand-icon">
            <ShoppingBag size={23} />
          </div>

          <div className="brand-text">
            <h1>ALL about sparkles</h1>

            <p>
              Elegance in Every Bag
            </p>
          </div>
        </a>

        {/* DESKTOP NAV */}

        <nav className="desktop-nav">

          <a href="#home">
            Home
          </a>

          <a href="#shop">
            Shop
          </a>

          <a href="#categories">
            Categories
          </a>

          <a href="#about">
            About
          </a>

          <a href="#contact">
            Contact
          </a>

        </nav>

        {/* ACTIONS */}

        <div className="nav-actions">

          {/* SEARCH */}

          <button
            type="button"
            className="nav-icon"
            aria-label="Search"
          >
            <Search size={20} />
          </button>

          {/* WISHLIST */}

          <button
            type="button"
            className="nav-icon icon-with-badge"
            onClick={handleWishlist}
            aria-label="Wishlist"
          >
            <Heart size={20} />

            {wishlistCount > 0 && (
              <span>
                {wishlistCount}
              </span>
            )}
          </button>

          {/* CART */}

          <button
            type="button"
            className="nav-icon icon-with-badge"
            onClick={handleCart}
            aria-label="Shopping Cart"
          >
            <ShoppingBag size={21} />

            {cartCount > 0 && (
              <span>
                {cartCount}
              </span>
            )}
          </button>

        </div>

        {/* MOBILE BUTTON */}

        <button
          type="button"
          className="mobile-menu-button"
          onClick={() =>
            setMenuOpen(
              (current) => !current
            )
          }
          aria-label={
            menuOpen
              ? "Close menu"
              : "Open menu"
          }
        >
          {menuOpen ? (
            <X size={24} />
          ) : (
            <Menu size={24} />
          )}
        </button>

      </div>

      {/* MOBILE MENU */}

      {menuOpen && (
        <div className="mobile-menu">

          <a
            href="#home"
            onClick={closeMenu}
          >
            Home
          </a>

          <a
            href="#shop"
            onClick={closeMenu}
          >
            Shop
          </a>

          <a
            href="#categories"
            onClick={closeMenu}
          >
            Categories
          </a>

          <a
            href="#about"
            onClick={closeMenu}
          >
            About
          </a>

          <a
            href="#contact"
            onClick={closeMenu}
          >
            Contact
          </a>

          <button
            type="button"
            onClick={handleWishlist}
          >
            <Heart size={18} />

            Wishlist

            {wishlistCount > 0 && (
              <span>
                ({wishlistCount})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={handleCart}
          >
            <ShoppingBag size={18} />

            Cart

            {cartCount > 0 && (
              <span>
                ({cartCount})
              </span>
            )}
          </button>

        </div>
      )}

    </header>
  );
}

export default Navbar;