import os
import mysql.connector


def get_db_connection():

    connection = mysql.connector.connect(
        host=os.getenv("DB_HOST", "localhost"),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", "root123"),
        database=os.getenv("DB_NAME", "product_db"),
        port=int(os.getenv("DB_PORT", "3306"))
    )

    return connection
