import React, { useEffect, useState } from "react";
import { productApi } from "../services/api";
import ProductCard from "../components/ProductCard";

export default function Home({ addToCart }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    productApi
      .get("/")
      .then((response) => {
        setProducts(response.data);
      })
      .catch((err) => {
        console.error("Product API Error:", err);
        setError("Unable to load products. Please try again.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <main className="container">

      <section className="hero">
        <div>
          <span className="eyebrow">WELCOME TO SHOPEASE</span>

          <h1>
            Everything you need,
            <br />
            all in one place.
          </h1>

          <p>
            Discover products you'll love at prices you'll appreciate.
          </p>
        </div>
      </section>

      <section className="section">

        <div className="section-heading">
          <div>
            <span className="eyebrow">OUR COLLECTION</span>
            <h2>Featured Products</h2>
          </div>

          <span>{products.length} Products</span>
        </div>

        {loading && <p>Loading products...</p>}

        {error && <p className="error">{error}</p>}

        {!loading && !error && products.length === 0 && (
          <p>No products available.</p>
        )}

        <div className="product-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAdd={addToCart}
            />
          ))}
        </div>

      </section>

    </main>
  );
}
