import React, { useState } from "react";
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Payment from "./pages/Payment";
import Orders from "./pages/Orders";
import Success from "./pages/Success";

export default function App() {
  const [cart, setCart] = useState([]);

  function addToCart(product) {
    setCart(current => {
      const existing = current.find(item => item.id === product.id);

      if (existing) {
        if (existing.cartQuantity >= product.quantity) return current;

        return current.map(item =>
          item.id === product.id
            ? { ...item, cartQuantity: item.cartQuantity + 1 }
            : item
        );
      }

      return [...current, { ...product, cartQuantity: 1 }];
    });
  }

  function updateQuantity(id, amount) {
    setCart(current =>
      current.map(item =>
        item.id === id
          ? {
              ...item,
              cartQuantity: Math.min(
                item.quantity,
                Math.max(1, item.cartQuantity + amount)
              )
            }
          : item
      )
    );
  }

  function removeItem(id) {
    setCart(current => current.filter(item => item.id !== id));
  }

  function clearCart() {
    setCart([]);
  }

  const cartCount = cart.reduce(
    (total, item) => total + item.cartQuantity,
    0
  );

  return (
    <>
      <Navbar cartCount={cartCount} />

      <Routes>
        <Route path="/" element={<Home addToCart={addToCart} />} />

        <Route
          path="/cart"
          element={
            <Cart
              cart={cart}
              updateQuantity={updateQuantity}
              removeItem={removeItem}
            />
          }
        />

        <Route
          path="/checkout"
          element={
            <Checkout cart={cart} clearCart={clearCart} />
          }
        />

        <Route path="/payment" element={<Payment />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/payment-success" element={<Success />} />
      </Routes>

      <footer className="footer">
        <p>© 2026 ShopEase. Built with React and Flask Microservices.</p>
      </footer>
    </>
  );
}
