import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { paymentApi, orderApi } from "../services/api";

export default function Payment() {
  const navigate = useNavigate();

  const orders = JSON.parse(
    sessionStorage.getItem("checkoutOrders") || "[]"
  );

  const [method, setMethod] = useState("UPI");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function processPayment() {
    if (orders.length === 0) {
      setError("No pending checkout orders found.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      for (const order of orders) {
        const orderId = order.order_id || order.id;

        const response = await paymentApi.post("/", {
          order_id: orderId,
          payment_method: method
        });

        if (
          response.data.status !== "SUCCESS" &&
          response.data.status !== "COMPLETED"
        ) {
          throw new Error("Payment was not successful.");
        }

        await orderApi.put(`/${orderId}/status`, {
          status: "CONFIRMED"
        });
      }

      sessionStorage.removeItem("checkoutOrders");
      sessionStorage.removeItem("checkoutTotal");

      navigate("/payment-success");

    } catch (err) {
      console.error("Payment error:", err);

      setError(
        err.response?.data?.error ||
        err.message ||
        "Payment failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container page">

      <div className="form-card">

        <span className="eyebrow">SECURE CHECKOUT</span>

        <h1>Payment</h1>

        <h3>Select Payment Method</h3>

        {["UPI", "CARD", "NETBANKING"].map(option => (
          <label className="payment-option" key={option}>

            <input
              type="radio"
              name="payment"
              value={option}
              checked={method === option}
              onChange={() => setMethod(option)}
            />

            {option}

          </label>
        ))}

        <div className="summary-row total">
          <span>Amount</span>

          <strong>
            ₹{Number(
              sessionStorage.getItem("checkoutTotal") || 0
            ).toLocaleString("en-IN")}
          </strong>
        </div>

        {error && <p className="error">{error}</p>}

        <button
          className="primary-btn full-btn"
          disabled={loading || orders.length === 0}
          onClick={processPayment}
        >
          {loading ? "Processing..." : "Pay Now"}
        </button>

        <p className="muted">
          Demo payment only. No real money is charged.
        </p>

      </div>

    </main>
  );
}
