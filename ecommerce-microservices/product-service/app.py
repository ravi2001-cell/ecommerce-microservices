from flask import Flask, request, jsonify
from database import get_db_connection

app = Flask(__name__)


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "service": "Product Service",
        "status": "UP"
    }), 200


@app.route("/products", methods=["GET"])
def get_products():

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    cursor.execute("SELECT * FROM products")
    products = cursor.fetchall()

    cursor.close()
    connection.close()

    return jsonify(products), 200


@app.route("/products", methods=["POST"])
def create_product():

    data = request.get_json()

    name = data.get("name")
    description = data.get("description", "")
    price = data.get("price")
    quantity = data.get("quantity", 0)

    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO products (name, description, price, quantity)
        VALUES (%s, %s, %s, %s)
        """,
        (name, description, price, quantity)
    )

    connection.commit()

    product_id = cursor.lastrowid

    cursor.close()
    connection.close()

    return jsonify({
        "message": "Product created successfully",
        "product_id": product_id
    }), 201


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001)
