import React from "react";

export default function ProductCard({ product, onAdd }) {
  return (
    <article className="product-card">

      <div className="product-image">
        <span>PRODUCT</span>
      </div>

      <div className="product-info">

        <h3>{product.name}</h3>

        <p>
          {product.description || "Quality product at a great price."}
        </p>

        <div className="product-bottom">

          <strong>
            ₹{Number(product.price).toLocaleString("en-IN")}
          </strong>

          <button
            className="primary-btn"
            disabled={product.quantity <= 0}
            onClick={() => onAdd(product)}
          >
            {product.quantity > 0 ? "Add to Cart" : "Out of Stock"}
          </button>

        </div>

        <small>
          {product.quantity} available
        </small>

      </div>

    </article>
  );
}
