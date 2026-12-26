import React from "react";
import { Link } from "react-router-dom";

export default function Cart({ cart, updateQuantity, removeItem }) {

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.cartQuantity,
    0
  );

  return (
    <main className="container page">

      <h1>Shopping Cart</h1>

      {cart.length === 0 ? (

        <div className="empty-state">
          <h2>Your cart is empty</h2>

          <p>
            Explore our products and add something you love.
          </p>

          <Link to="/" className="primary-btn">
            Continue Shopping
          </Link>
        </div>

      ) : (

        <div className="cart-layout">

          <div className="cart-items">

            {cart.map((item) => (

              <div className="cart-item" key={item.id}>

                <div>
                  <h3>{item.name}</h3>

                  <p>
                    ₹{Number(item.price).toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="quantity-control">

                  <button
                    onClick={() => updateQuantity(item.id, -1)}
                  >
                    −
                  </button>

                  <span>{item.cartQuantity}</span>

                  <button
                    disabled={item.cartQuantity >= item.quantity}
                    onClick={() => updateQuantity(item.id, 1)}
                  >
                    +
                  </button>

                </div>

                <button
                  className="remove-btn"
                  onClick={() => removeItem(item.id)}
                >
                  Remove
                </button>

              </div>

            ))}

          </div>

          <aside className="summary-card">

            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Subtotal</span>
              <strong>
                ₹{total.toLocaleString("en-IN")}
              </strong>
            </div>

            <div className="summary-row">
              <span>Shipping</span>
              <strong>Free</strong>
            </div>

            <hr />

            <div className="summary-row total">
              <span>Total</span>
              <strong>
                ₹{total.toLocaleString("en-IN")}
              </strong>
            </div>

            <Link to="/checkout" className="primary-btn full-btn">
              Proceed to Checkout
            </Link>

          </aside>

        </div>

      )}

    </main>
  );
}
