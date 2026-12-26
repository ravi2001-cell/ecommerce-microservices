import os
import uuid
import requests

from flask import Flask, request, jsonify
from database import get_db_connection, initialize_database

app = Flask(__name__)

ORDER_SERVICE_URL = os.getenv(
    "ORDER_SERVICE_URL",
    "http://localhost:5002"
)


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "service": "Payment Service",
        "status": "UP"
    }), 200


@app.route("/payments", methods=["GET"])
def get_payments():

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    cursor.execute("SELECT * FROM payments")
    payments = cursor.fetchall()

    cursor.close()
    connection.close()

    return jsonify(payments), 200


@app.route("/payments/<int:payment_id>", methods=["GET"])
def get_payment(payment_id):

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    cursor.execute(
        "SELECT * FROM payments WHERE id = %s",
        (payment_id,)
    )

    payment = cursor.fetchone()

    cursor.close()
    connection.close()

    if not payment:
        return jsonify({"error": "Payment not found"}), 404

    return jsonify(payment), 200


@app.route("/payments", methods=["POST"])
def create_payment():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Valid JSON required"}), 400

    order_id = data.get("order_id")
    payment_method = data.get("payment_method")

    try:
        order_id = int(order_id)

        if order_id <= 0:
            raise ValueError()

    except (ValueError, TypeError):
        return jsonify({"error": "Invalid order ID"}), 400

    allowed_methods = ["CARD", "UPI", "NETBANKING"]

    if payment_method not in allowed_methods:
        return jsonify({"error": "Invalid payment method"}), 400

    try:
        response = requests.get(
            f"{ORDER_SERVICE_URL}/orders/{order_id}",
            timeout=5
        )

        if response.status_code == 404:
            return jsonify({"error": "Order not found"}), 404

        response.raise_for_status()
        order = response.json()

    except requests.RequestException:
        return jsonify({
            "error": "Order Service unavailable"
        }), 503

    if order["status"] in ["CANCELLED", "DELIVERED"]:
        return jsonify({
            "error": "Payment cannot be processed for this order"
        }), 400

    amount = float(order["total_price"])

    transaction_id = str(uuid.uuid4())

    # Simulated payment processing
    payment_status = "SUCCESS"

    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute("""
        INSERT INTO payments (
            order_id,
            amount,
            payment_method,
            transaction_id,
            status
        )
        VALUES (%s, %s, %s, %s, %s)
    """, (
        order_id,
        amount,
        payment_method,
        transaction_id,
        payment_status
    ))

    connection.commit()
    payment_id = cursor.lastrowid

    cursor.close()
    connection.close()

    return jsonify({
        "message": "Payment processed successfully",
        "payment_id": payment_id,
        "order_id": order_id,
        "amount": amount,
        "transaction_id": transaction_id,
        "payment_method": payment_method,
        "status": payment_status
    }), 201


if __name__ == "__main__":
    initialize_database()
    app.run(host="0.0.0.0", port=5003)
