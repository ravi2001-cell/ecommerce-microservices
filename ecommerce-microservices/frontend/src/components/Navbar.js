import React from "react";
import { Link, NavLink } from "react-router-dom";

export default function Navbar({ cartCount }) {
  return (
    <header className="navbar">
      <Link to="/" className="logo">
        ShopEase<span>.</span>
      </Link>

      <nav>
        <NavLink to="/" end>Products</NavLink>

        <NavLink to="/orders">My Orders</NavLink>

        <NavLink to="/cart" className="cart-link">
          Cart
          <span className="cart-count">{cartCount}</span>
        </NavLink>
      </nav>
    </header>
  );
}
