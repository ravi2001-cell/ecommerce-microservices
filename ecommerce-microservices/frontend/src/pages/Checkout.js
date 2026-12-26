import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { orderApi } from "../services/api";

export default function Checkout({ cart, clearCart }) {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.cartQuantity,
    0
  );

  async function placeOrder() {
    if (cart.length === 0) return;

    setLoading(true);
    setError("");

    try {
      const response = await orderApi.post("/", {
        items: cart.map(item => ({
          product_id: item.id,
          quantity: item.cartQuantity
        }))
      });

      const orders = response.data;

      sessionStorage.setItem(
        "checkoutOrders",
        JSON.stringify(Array.isArray(orders) ? orders : [orders])
      );

      sessionStorage.setItem("checkoutTotal", String(total));

      clearCart();

      navigate("/payment");

    } catch (err) {
      console.error("Order creation error:", err);

      setError(
        err.response?.data?.error ||
        "Unable to create order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  if (cart.length === 0) {
    return (
      <main className="container page empty-state">
        <h2>No items to checkout</h2>

        <button
          className="primary-btn"
          onClick={() => navigate("/")}
        >
          Shop Now
        </button>
      </main>
    );
  }

  return (
    <main className="container page">

      <div className="form-card">

        <span className="eyebrow">FINAL STEP</span>

        <h1>Checkout</h1>

        <p>Review your order before proceeding.</p>

        {cart.map(item => (
          <div className="summary-row" key={item.id}>
            <span>
              {item.name} × {item.cartQuantity}
            </span>

            <strong>
              ₹{(
                Number(item.price) * item.cartQuantity
              ).toLocaleString("en-IN")}
            </strong>
          </div>
        ))}

        <hr />

        <div className="summary-row total">
          <span>Total</span>

          <strong>
            ₹{total.toLocaleString("en-IN")}
          </strong>
        </div>

        {error && <p className="error">{error}</p>}

        <button
          className="primary-btn full-btn"
          disabled={loading}
          onClick={placeOrder}
        >
          {loading ? "Creating Order..." : "Place Order"}
        </button>

      </div>

    </main>
  );
}
