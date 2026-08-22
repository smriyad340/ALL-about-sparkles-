import {
  Heart,
  ShoppingBag,
  Star,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

function ProductCard({ product }) {
  const { addToCart } = useCart();

  const {
    isInWishlist,
    toggleWishlist,
  } = useWishlist();

  const wishlisted = isInWishlist(
    product.id
  );

  /* =======================================================
     ADD TO CART
     ======================================================= */

  const handleAddToCart = () => {
    console.log(
      "🛒 ADD TO CART:",
      product
    );

    addToCart(product);
  };

  /* =======================================================
     WISHLIST
     ======================================================= */

  const handleWishlist = () => {
    console.log(
      "❤️ WISHLIST:",
      product
    );

    toggleWishlist(product);
  };

  /* =======================================================
     IMAGE FALLBACK
     ======================================================= */

  const handleImageError = (event) => {
    console.error(
      "❌ PRODUCT IMAGE FAILED:",
      product.name,
      product.image
    );

    /*
      Hide broken image instead of breaking
      the entire product card.
    */

    event.currentTarget.style.display =
      "none";
  };

  return (
    <article className="product-card">

      {/* =================================================
          IMAGE
          ================================================= */}

      <div className="product-image-container">

        {/* DISCOUNT */}

        {Number(product.discount) > 0 && (

          <span className="product-discount">
            -{product.discount}%
          </span>

        )}

        {/* WISHLIST */}

        <button
          type="button"
          className={
            wishlisted
              ? "wishlist-button active"
              : "wishlist-button"
          }
          onClick={handleWishlist}
          aria-label={
            wishlisted
              ? "Remove from wishlist"
              : "Add to wishlist"
          }
        >

          <Heart
            size={20}
            fill={
              wishlisted
                ? "currentColor"
                : "none"
            }
          />

        </button>

        {/* IMAGE */}

        {product.image ? (

          <img
            src={product.image}
            alt={product.name}
            className="product-image"
            loading="lazy"
            onError={handleImageError}
          />

        ) : (

          <div
            className="product-image-placeholder"
          >
            <span>
              No Image
            </span>
          </div>

        )}

      </div>

      {/* =================================================
          PRODUCT INFORMATION
          ================================================= */}

      <div className="product-info">

        {/* CATEGORY */}

        <p className="product-category">
          {product.category ||
            "Bags"}
        </p>

        {/* NAME */}

        <h3 className="product-name">
          {product.name ||
            "Unnamed Product"}
        </h3>

        {/* RATING */}

        <div className="product-rating">

          <div className="stars">

            {[1, 2, 3, 4, 5].map(
              (star) => {

                const rating =
                  Number(
                    product.rating || 0
                  );

                return (
                  <Star
                    key={star}
                    size={15}
                    fill={
                      star <=
                      Math.round(
                        rating
                      )
                        ? "currentColor"
                        : "none"
                    }
                  />
                );
              }
            )}

          </div>

          <span>
            {Number(
              product.rating || 0
            ).toFixed(1)}
          </span>

        </div>

        {/* PRICE */}

        <div className="product-price">

          <span className="current-price">
            ৳
            {Number(
              product.price || 0
            ).toLocaleString(
              "en-BD"
            )}
          </span>

          {product.old_price !==
            null &&
            product.old_price !==
              undefined &&
            Number(
              product.old_price
            ) > Number(
              product.price || 0
            ) && (

              <span className="old-price">
                ৳
                {Number(
                  product.old_price
                ).toLocaleString(
                  "en-BD"
                )}
              </span>

            )}

        </div>

        {/* ADD TO CART */}

        <button
          type="button"
          className="add-to-cart-button"
          onClick={
            handleAddToCart
          }
        >

          <ShoppingBag
            size={18}
          />

          <span>
            Add to Cart
          </span>

        </button>

      </div>

    </article>
  );
}

export default ProductCard;