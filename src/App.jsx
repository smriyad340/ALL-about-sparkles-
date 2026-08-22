import { useEffect, useState } from "react";

import Navbar from "./components/Navbar";
import ProductCard from "./components/ProductCard";
import Cart from "./components/Cart";
import Checkout from "./components/Checkout";

import Admin from "./pages/Admin";

import PaymentSuccess from "./pages/payment/Success";
import PaymentFail from "./pages/payment/Fail";
import PaymentCancel from "./pages/payment/Cancel";

import { supabase } from "./supabase";

import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";

import "./App.css";

/* =========================================================
   SUPABASE STORAGE
   ========================================================= */

const SUPABASE_STORAGE_URL =
  "https://ojkumvjgtquknpktezsm.supabase.co/storage/v1/object/public/product-images";

/*
  Product 1  -> Media (21).jpeg
  Product 2  -> Media (22).jpeg
  ...
  Product 23 -> Media (43).jpeg
*/

const productImages = Array.from(
  { length: 23 },
  (_, index) =>
    `${SUPABASE_STORAGE_URL}/Media%20(${index + 21}).jpeg`
);

/* =========================================================
   STORE APP
   ========================================================= */

function StoreApp() {
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] =
    useState(false);

  const [category, setCategory] =
    useState("All");

  const [products, setProducts] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  /* =======================================================
     FETCH PRODUCTS
     ======================================================= */

  useEffect(() => {
    const fetchProducts = async () => {
      console.log(
        "===================================="
      );

      console.log(
        "🔍 SUPABASE PRODUCT DEBUG START"
      );

      console.log(
        "===================================="
      );

      setLoading(true);
      setError("");

      try {
        const {
          data,
          error: supabaseError,
        } = await supabase
          .from("products")
          .select("*")
          .order("id", {
            ascending: true,
          });

        /* =================================================
           ERROR
           ================================================= */

        if (supabaseError) {
          console.error(
            "❌ SUPABASE ERROR:",
            supabaseError
          );

          setError(
            supabaseError.message ||
              "Unable to load products."
          );

          setProducts([]);

          return;
        }

        /* =================================================
           SUCCESS
           ================================================= */

        console.log(
          "✅ SUPABASE CONNECTION SUCCESS"
        );

        console.log(
          "📦 RAW PRODUCTS DATA:",
          data
        );

        console.log(
          "🛍️ PRODUCT COUNT:",
          data?.length || 0
        );

        /* =================================================
           CREATE FINAL PRODUCTS
           ================================================= */

        const productsWithImages =
          (data || []).map(
            (product, index) => {
              const imageUrl =
                productImages[index] ||
                product.image ||
                "";

              const cleanedProduct = {
                ...product,

                price:
                  product.price !== null &&
                  product.price !== undefined
                    ? Number(product.price)
                    : 0,

                old_price:
                  product.old_price !==
                    null &&
                  product.old_price !==
                    undefined
                    ? Number(
                        product.old_price
                      )
                    : null,

                discount:
                  product.discount !==
                    null &&
                  product.discount !==
                    undefined
                    ? Number(
                        product.discount
                      )
                    : 0,

                rating:
                  product.rating !==
                    null &&
                  product.rating !==
                    undefined
                    ? Number(
                        product.rating
                      )
                    : 0,

                image: imageUrl,
              };

              console.log(
                `👜 PRODUCT ${
                  index + 1
                }:`,
                cleanedProduct.name
              );

              console.log(
                `🖼️ IMAGE:`,
                cleanedProduct.image
              );

              return cleanedProduct;
            }
          );

        /* =================================================
           FINAL DEBUG
           ================================================= */

        console.log(
          "===================================="
        );

        console.log(
          "👜 FINAL PRODUCT LIST"
        );

        console.log(
          "===================================="
        );

        productsWithImages.forEach(
          (product, index) => {
            console.log(
              `${index + 1}. ${
                product.name
              } → ${product.image}`
            );
          }
        );

        console.log(
          "===================================="
        );

        console.log(
          "✅ TOTAL PRODUCTS:",
          productsWithImages.length
        );

        console.log(
          "===================================="
        );

        setProducts(
          productsWithImages
        );
      } catch (err) {
        console.error(
          "❌ UNEXPECTED PRODUCT ERROR:",
          err
        );

        setError(
          err?.message ||
            "Something went wrong while loading products."
        );

        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  /* =======================================================
     CATEGORIES
     ======================================================= */

  const categories = [
    "All",
    "Handbags",
    "Shoulder Bags",
    "Tote Bags",
    "Crossbody Bags",
    "Mini Bags",
  ];

  /* =======================================================
     FILTER PRODUCTS
     ======================================================= */

  const filteredProducts =
    category === "All"
      ? products
      : products.filter(
          (product) =>
            product.category ===
            category
        );

  /* =======================================================
     CART
     ======================================================= */

  const openCart = () => {
    setCartOpen(true);
  };

  const closeCart = () => {
    setCartOpen(false);
  };

  /* =======================================================
     CHECKOUT
     ======================================================= */

  const openCheckout = () => {
    setCartOpen(false);
    setCheckoutOpen(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const backToShopping = () => {
    setCheckoutOpen(false);

    setTimeout(() => {
      document
        .getElementById("shop")
        ?.scrollIntoView({
          behavior: "smooth",
        });
    }, 100);
  };

  /* =======================================================
     WISHLIST
     ======================================================= */

  const goToWishlist = () => {
    setTimeout(() => {
      document
        .getElementById("shop")
        ?.scrollIntoView({
          behavior: "smooth",
        });
    }, 50);
  };

  /* =======================================================
     CHECKOUT PAGE
     ======================================================= */

  if (checkoutOpen) {
    return (
      <div className="app">

        <Navbar
          onCartClick={openCart}
          onWishlistClick={goToWishlist}
        />

        <Checkout
          onBack={backToShopping}
        />

      </div>
    );
  }

  /* =======================================================
     MAIN STORE
     ======================================================= */

  return (
    <div className="app">

      {/* =================================================
          NAVBAR
          ================================================= */}

      <Navbar
        onCartClick={openCart}
        onWishlistClick={goToWishlist}
      />

      {/* =================================================
          HERO
          ================================================= */}

      <section
        className="hero"
        id="home"
      >

        <div className="hero-content">

          <p className="hero-small">
            ✦ LUXURY WOMEN'S BAGS ✦
          </p>

          <h1>
            Carry Your
            <span>
              {" "}
              Sparkle.
            </span>
          </h1>

          <p className="hero-description">
            Discover elegant bags designed
            to make every moment feel
            extraordinary. From timeless
            classics to statement pieces,
            find the perfect bag for your
            style.
          </p>

          <div className="hero-buttons">

            <a
              href="#shop"
              className="hero-button"
            >
              Shop Collection
            </a>

            <a
              href="#categories"
              className="hero-secondary-button"
            >
              Explore Categories
            </a>

          </div>

        </div>

        <div className="hero-decoration">

          <div className="hero-circle"></div>

          <div className="hero-inner-circle">
            <span>✦</span>
          </div>

          <div className="hero-floating-text">
            ALL ABOUT
            <br />
            SPARKLES
          </div>

        </div>

      </section>

      {/* =================================================
          CATEGORIES
          ================================================= */}

      <section
        className="categories-section"
        id="categories"
      >

        <div className="section-heading">

          <p>
            EXPLORE OUR COLLECTION
          </p>

          <h2>
            Find Your Perfect Bag
          </h2>

          <span className="heading-line"></span>

        </div>

        <div className="category-buttons">

          {categories.map(
            (item) => (
              <button
                key={item}
                type="button"
                className={
                  category === item
                    ? "category-button active"
                    : "category-button"
                }
                onClick={() =>
                  setCategory(item)
                }
              >
                {item}
              </button>
            )
          )}

        </div>

      </section>

      {/* =================================================
          SHOP
          ================================================= */}

      <section
        className="shop-section"
        id="shop"
      >

        <div className="section-heading">

          <p>
            OUR COLLECTION
          </p>

          <h2>
            Shop The Collection
          </h2>

          <span className="heading-line"></span>

        </div>

        <div className="products-grid">

          {/* LOADING */}

          {loading && (
            <div className="no-products">

              <h3>
                Loading products...
              </h3>

            </div>
          )}

          {/* ERROR */}

          {!loading &&
            error && (
              <div className="no-products">

                <h3>
                  Unable to load products
                </h3>

                <p>
                  {error}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    window.location.reload()
                  }
                >
                  Try Again
                </button>

              </div>
            )}

          {/* PRODUCTS */}

          {!loading &&
            !error &&
            filteredProducts.length >
              0 &&
            filteredProducts.map(
              (product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              )
            )}

          {/* NO PRODUCTS */}

          {!loading &&
            !error &&
            filteredProducts.length ===
              0 && (
              <div className="no-products">

                <h3>
                  No products found
                </h3>

                {category !== "All" && (
                  <button
                    type="button"
                    onClick={() =>
                      setCategory("All")
                    }
                  >
                    View All Products
                  </button>
                )}

              </div>
            )}

        </div>

      </section>

      {/* =================================================
          PROMOTION
          ================================================= */}

      <section className="promotion-section">

        <div className="promotion-content">

          <p>
            ✦ SPECIAL OFFER ✦
          </p>

          <h2>
            Your Style.
            <br />
            Your Sparkle.
            <br />
            Your Bag.
          </h2>

          <span>
            Enjoy exclusive deals on selected
            collections.
          </span>

          <a
            href="#shop"
            className="promotion-button"
          >
            Shop Now
          </a>

        </div>

        <div className="promotion-decoration">
          <span>
            SALE
          </span>
        </div>

      </section>

      {/* =================================================
          ABOUT
          ================================================= */}

      <section
        className="about-section"
        id="about"
      >

        <div className="about-content">

          <div className="about-label">

            <span></span>

            ABOUT US

            <span></span>

          </div>

          <h2>
            Elegance in
            <span>
              Every Bag.
            </span>
          </h2>

          <p>
            ALL about sparkles is created
            for women who love timeless
            fashion, confidence, and a
            little sparkle in every step.
          </p>

          <p>
            We believe the right bag isn't
            just an accessory. It's a
            reflection of your personality,
            your confidence, and your unique
            style.
          </p>

          <a
            href="#shop"
            className="about-button"
          >
            Discover Our Collection
          </a>

        </div>

      </section>

      {/* =================================================
          CONTACT
          ================================================= */}

      <section
        className="contact-section"
        id="contact"
      >

        <div className="section-heading">

          <p>
            GET IN TOUCH
          </p>

          <h2>
            Let's Talk About
            <br />
            Your Next Favorite Bag.
          </h2>

          <span className="heading-line"></span>

        </div>

        <p className="contact-description">
          Have a question about an order
          or product?
          <br />
          We'd love to hear from you.
        </p>

        <a
          href="mailto:hello@allaboutsparkles.com"
          className="contact-email"
        >
          hello@allaboutsparkles.com
        </a>

      </section>

      {/* =================================================
          FOOTER
          ================================================= */}

      <footer>

        <div className="footer-brand">

          <div className="footer-logo">
            <span>✦</span>
          </div>

          <div>

            <h3>
              ALL about sparkles
            </h3>

            <p>
              Elegance in Every Bag
            </p>

          </div>

        </div>

        <div className="footer-links">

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

        </div>

        <div className="footer-bottom">

          <p>
            ©{" "}
            {new Date().getFullYear()}{" "}
            ALL about sparkles.
            All rights reserved.
          </p>

          <p>
            Made with ✦ for bag lovers.
          </p>

        </div>

      </footer>

      {/* =================================================
          CART
          ================================================= */}

      {cartOpen && (
        <Cart
          onClose={closeCart}
          onCheckout={openCheckout}
        />
      )}

    </div>
  );
}

/* =========================================================
   ROOT APP
   ========================================================= */

function App() {
  const path =
    window.location.pathname;

  /* =======================================================
     PAYMENT SUCCESS
     ======================================================= */

  if (
    path ===
    "/payment/success"
  ) {
    return <PaymentSuccess />;
  }

  /* =======================================================
     PAYMENT FAILED
     ======================================================= */

  if (
    path ===
    "/payment/fail"
  ) {
    return <PaymentFail />;
  }

  /* =======================================================
     PAYMENT CANCELLED
     ======================================================= */

  if (
    path ===
    "/payment/cancel"
  ) {
    return <PaymentCancel />;
  }

  /* =======================================================
     ADMIN
     ======================================================= */

  if (path === "/admin") {
    return <Admin />;
  }

  /* =======================================================
     CUSTOMER STORE
     ======================================================= */

  return (
    <CartProvider>

      <WishlistProvider>

        <StoreApp />

      </WishlistProvider>

    </CartProvider>
  );
}

export default App;