import React, { useEffect, useState } from "react";
import { orderApi } from "../services/api";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    orderApi
      .get("/")
      .then(response => {
        setOrders(response.data);
      })
      .catch(err => {
        console.error("Orders API Error:", err);
        setError("Unable to load orders. Please try again.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <main className="container page">

      <h1>My Orders</h1>

      {loading && <p>Loading orders...</p>}

      {error && <p className="error">{error}</p>}

      {!loading && !error && orders.length === 0 && (
        <div className="empty-state">
          <h2>No orders found</h2>
          <p>Your orders will appear here.</p>
        </div>
      )}

      <div className="orders-list">

        {orders.map(order => (
          <article className="order-card" key={order.id}>

            <div>
              <h3>Order #{order.id}</h3>

              <p>
                Product: {order.product_name || order.product_id}
              </p>

              <p>
                Quantity: {order.quantity}
              </p>

              <small>
                {order.created_at
                  ? new Date(order.created_at).toLocaleString()
                  : "Date unavailable"}
              </small>
            </div>

            <div>
              <strong>
                ₹{Number(
                  order.total_price || order.total_amount || 0
                ).toLocaleString("en-IN")}
              </strong>

              <span className="status">
                {order.status || "PENDING"}
              </span>
            </div>

          </article>
        ))}

      </div>

    </main>
  );
}
