import React from "react";
import { Link } from "react-router-dom";

export default function Success() {
  return (
    <main className="container page empty-state">

      <div className="success-icon">
        ✓
      </div>

      <h1>Payment Successful!</h1>

      <p>
        Thank you for shopping with ShopEase.
        Your demo payment has been processed successfully.
      </p>

      <div className="success-actions">

        <Link to="/orders" className="primary-btn">
          View Orders
        </Link>

        <Link to="/" className="secondary-btn">
          Continue Shopping
        </Link>

      </div>

    </main>
  );
}
