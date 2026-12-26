import os
import requests

from flask import Flask, request, jsonify
from database import get_db_connection, initialize_database

app = Flask(__name__)

PRODUCT_SERVICE_URL = os.getenv(
    "PRODUCT_SERVICE_URL",
    "http://localhost:5001"
)


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "service": "Order Service",
        "status": "UP"
    }), 200


@app.route("/orders", methods=["GET"])
def get_orders():

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    cursor.execute("SELECT * FROM orders")
    orders = cursor.fetchall()

    cursor.close()
    connection.close()

    return jsonify(orders), 200


@app.route("/orders/<int:order_id>", methods=["GET"])
def get_order(order_id):

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    cursor.execute(
        "SELECT * FROM orders WHERE id = %s",
        (order_id,)
    )

    order = cursor.fetchone()

    cursor.close()
    connection.close()

    if not order:
        return jsonify({"error": "Order not found"}), 404

    return jsonify(order), 200


@app.route("/orders", methods=["POST"])
def create_order():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Valid JSON required"}), 400

    product_id = data.get("product_id")
    quantity = data.get("quantity")

    try:
        product_id = int(product_id)
        quantity = int(quantity)

        if product_id <= 0 or quantity <= 0:
            raise ValueError()

    except (ValueError, TypeError):
        return jsonify({"error": "Invalid product_id or quantity"}), 400

    try:
        response = requests.get(
            f"{PRODUCT_SERVICE_URL}/products/{product_id}",
            timeout=5
        )

        if response.status_code == 404:
            return jsonify({"error": "Product not found"}), 404

        response.raise_for_status()
        product = response.json()

    except requests.RequestException:
        return jsonify({
            "error": "Product Service unavailable"
        }), 503

    if product["quantity"] < quantity:
        return jsonify({
            "error": "Insufficient product quantity"
        }), 400

    total_price = float(product["price"]) * quantity

    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute("""
        INSERT INTO orders (
            product_id,
            product_name,
            quantity,
            total_price,
            status
        )
        VALUES (%s, %s, %s, %s, %s)
    """, (
        product_id,
        product["name"],
        quantity,
        total_price,
        "PENDING"
    ))

    connection.commit()
    order_id = cursor.lastrowid

    cursor.close()
    connection.close()

    return jsonify({
        "message": "Order created successfully",
        "order_id": order_id,
        "product_name": product["name"],
        "quantity": quantity,
        "total_price": total_price,
        "status": "PENDING"
    }), 201


@app.route("/orders/<int:order_id>/status", methods=["PUT"])
def update_order_status(order_id):

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Valid JSON required"}), 400

    status = data.get("status")

    allowed_statuses = [
        "PENDING",
        "CONFIRMED",
        "SHIPPED",
        "DELIVERED",
        "CANCELLED"
    ]

    if status not in allowed_statuses:
        return jsonify({
            "error": "Invalid order status"
        }), 400

    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute("""
        UPDATE orders
        SET status = %s
        WHERE id = %s
    """, (status, order_id))

    connection.commit()
    updated_rows = cursor.rowcount

    cursor.close()
    connection.close()

    if updated_rows == 0:
        return jsonify({"error": "Order not found"}), 404

    return jsonify({
        "message": "Order status updated",
        "status": status
    }), 200


@app.route("/orders/<int:order_id>", methods=["DELETE"])
def cancel_order(order_id):

    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute("""
        UPDATE orders
        SET status = 'CANCELLED'
        WHERE id = %s
          AND status NOT IN ('CANCELLED', 'DELIVERED')
    """, (order_id,))

    connection.commit()
    updated_rows = cursor.rowcount

    cursor.close()
    connection.close()

    if updated_rows == 0:
        return jsonify({
            "error": "Order not found or cannot be cancelled"
        }), 404

    return jsonify({
        "message": "Order cancelled successfully"
    }), 200


if __name__ == "__main__":
    initialize_database()
    app.run(host="0.0.0.0", port=5002)
