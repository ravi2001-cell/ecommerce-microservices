import axios from "axios";

const PRODUCT_API =
  process.env.REACT_APP_PRODUCT_API || "/api/products";

const ORDER_API =
  process.env.REACT_APP_ORDER_API || "/api/orders";

const PAYMENT_API =
  process.env.REACT_APP_PAYMENT_API || "/api/payments";

export const productApi = axios.create({
  baseURL: PRODUCT_API,
  timeout: 10000
});

export const orderApi = axios.create({
  baseURL: ORDER_API,
  timeout: 10000
});

export const paymentApi = axios.create({
  baseURL: PAYMENT_API,
  timeout: 10000
});
