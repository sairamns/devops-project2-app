
import os
from contextlib import closing

import psycopg
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException

# Load database configuration from backend/.env
load_dotenv()

# Create the FastAPI application
app = FastAPI(
    title="Product Management API",
    description="Backend API for our three-tier DevOps project",
    version="1.0.0",
)


# Create a PostgreSQL connection using environment variables
def get_db_connection():
    return psycopg.connect(
        host=os.environ["DB_HOST"],
        port=os.environ["DB_PORT"],
        dbname=os.environ["DB_NAME"],
        user=os.environ["DB_USER"],
        password=os.environ["DB_PASSWORD"],
        connect_timeout=5,
    )


# Basic application health endpoint
@app.get("/health")
def health_check():
    return {"status": "healthy"}


# Retrieve products from PostgreSQL
@app.get("/api/products")
def list_products():
    try:
        with closing(get_db_connection()) as conn:
            with conn.transaction():
                with conn.cursor() as cur:
                    cur.execute(
                        """
                        SELECT id, name, price
                        FROM products
                        ORDER BY id
                        """
                    )

                    rows = cur.fetchall()

                    return {
                        "products": [
                            {
                                "id": row[0],
                                "name": row[1],
                                "price": float(row[2]),
                            }
                            for row in rows
                        ]
                    }

    except (psycopg.Error, KeyError):
        raise HTTPException(
            status_code=503,
            detail="Product database is temporarily unavailable",
        )

