import {
  Minus,
  Plus,
  Trash2,
  X,
  ShoppingBag,
} from "lucide-react";
import { useCart } from "../context/CartContext";

function Cart({ onClose, onCheckout }) {
  const {
    cartItems,
    cartTotal,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
  } = useCart();

  return (
    <div className="cart-overlay" onClick={onClose}>
      <aside
        className="cart-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cart-header">
          <div>
            <h2>Your Bag</h2>
            <p>{cartItems.length} item(s)</p>
          </div>

          <button onClick={onClose} className="close-button">
            <X />
          </button>
        </div>

        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <ShoppingBag size={48} />
            <h3>Your bag is empty</h3>
            <p>Add something beautiful to your bag.</p>
            <button onClick={onClose}>
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cartItems.map((item) => (
                <div className="cart-item" key={item.id}>
                  <img src={item.image} alt={item.name} />

                  <div className="cart-item-info">
                    <h3>{item.name}</h3>
                    <p>৳{item.price.toLocaleString()}</p>

                    <div className="quantity-controls">
                      <button
                        onClick={() =>
                          decreaseQuantity(item.id)
                        }
                      >
                        <Minus size={14} />
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() =>
                          increaseQuantity(item.id)
                        }
                      >
                        <Plus size={14} />
                      </button>

                      <button
                        className="delete-button"
                        onClick={() =>
                          removeFromCart(item.id)
                        }
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-footer">
              <div className="cart-total">
                <span>Total</span>
                <strong>
                  ৳{cartTotal.toLocaleString()}
                </strong>
              </div>

              <button
                className="checkout-button"
                onClick={onCheckout}
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export default Cart;