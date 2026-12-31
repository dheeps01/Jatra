
import sqlite3
from pathlib import Path
from typing import Literal
from verification_ledger import record_event, verify_ledger

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr

router = APIRouter(prefix="/api/vendor-portal", tags=["Vendor Portal"])

DB_PATH = Path(__file__).resolve().parent.parent / "jatra_vendor.db"


def get_db():
    db = sqlite3.connect(DB_PATH)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")
    return db


def initialize_db():
    with get_db() as db:
        db.execute("""
            CREATE TABLE IF NOT EXISTS accounts (
                user_id TEXT PRIMARY KEY,
                email TEXT NOT NULL,
                name TEXT DEFAULT '',
                role TEXT NOT NULL CHECK(role IN ('tourist', 'vendor'))
            )
        """)

        db.execute("""
            CREATE TABLE IF NOT EXISTS businesses (
                user_id TEXT PRIMARY KEY,
                business_name TEXT DEFAULT '',
                category TEXT DEFAULT '',
                location TEXT DEFAULT '',
                description TEXT DEFAULT '',
                contact TEXT DEFAULT '',
                image_url TEXT DEFAULT '',
                views INTEGER DEFAULT 0,
                FOREIGN KEY(user_id) REFERENCES accounts(user_id)
            )
        """)

        db.execute("""
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                name TEXT NOT NULL,
                description TEXT DEFAULT '',
                price TEXT DEFAULT '',
                image_url TEXT DEFAULT '',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES accounts(user_id)
            )
        """)

        db.execute("""
            CREATE TABLE IF NOT EXISTS business_likes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                vendor_id TEXT NOT NULL,
                user_id TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(vendor_id, user_id)
            )
        """)

        db.execute("""
            CREATE TABLE IF NOT EXISTS enquiries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                vendor_id TEXT NOT NULL,
                customer_id TEXT DEFAULT '',
                customer_name TEXT NOT NULL,
                customer_email TEXT NOT NULL,
                message TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(vendor_id) REFERENCES accounts(user_id)
            )
        """)

        # Add columns if an older database already exists.
        columns = {
            row["name"]
            for row in db.execute("PRAGMA table_info(businesses)").fetchall()
        }

        for column, definition in [
            ("image_url", "TEXT DEFAULT ''"),
            ("views", "INTEGER DEFAULT 0"),
        ]:
            if column not in columns:
                db.execute(
                    f"ALTER TABLE businesses ADD COLUMN {column} {definition}"
                )

        product_columns = {
            row["name"]
            for row in db.execute("PRAGMA table_info(products)").fetchall()
        }

        if "image_url" not in product_columns:
            db.execute(
                "ALTER TABLE products ADD COLUMN image_url TEXT DEFAULT ''"
            )


initialize_db()


# ---------------- REQUEST MODELS ----------------

class AccountRequest(BaseModel):
    user_id: str
    email: EmailStr
    name: str = ""
    role: Literal["tourist", "vendor"]


class BusinessRequest(BaseModel):
    business_name: str = ""
    category: str = ""
    location: str = ""
    description: str = ""
    contact: str = ""
    image_url: str = ""


class ProductRequest(BaseModel):
    name: str
    description: str = ""
    price: str = ""
    image_url: str = ""


class LikeRequest(BaseModel):
    user_id: str


class EnquiryRequest(BaseModel):
    customer_id: str = ""
    customer_name: str
    customer_email: EmailStr
    message: str


# ---------------- HELPERS ----------------

def require_vendor(db, user_id):
    account = db.execute(
        "SELECT * FROM accounts WHERE user_id = ?",
        (user_id,)
    ).fetchone()

    if not account:
        raise HTTPException(status_code=404, detail="Account not found")

    if account["role"] != "vendor":
        raise HTTPException(status_code=403, detail="Vendor account required")

    return account


def get_products(db, user_id):
    rows = db.execute("""
        SELECT id, name, description, price, image_url
        FROM products
        WHERE user_id = ?
        ORDER BY id DESC
    """, (user_id,)).fetchall()

    return [dict(row) for row in rows]


# ---------------- ACCOUNT ----------------

@router.post("/register")
def register_account(request: AccountRequest):
    with get_db() as db:
        existing = db.execute(
            "SELECT role FROM accounts WHERE user_id = ?",
            (request.user_id,)
        ).fetchone()

        if existing:
            if existing["role"] != request.role:
                raise HTTPException(
                    status_code=409,
                    detail="This account already has a different account type."
                )

            return {
                "message": "Account already registered",
                "role": existing["role"]
            }

        db.execute("""
            INSERT INTO accounts (user_id, email, name, role)
            VALUES (?, ?, ?, ?)
        """, (
            request.user_id,
            str(request.email),
            request.name,
            request.role
        ))

        if request.role == "vendor":
            db.execute(
                "INSERT INTO businesses (user_id) VALUES (?)",
                (request.user_id,)
            )

    return {"message": "Account registered", "role": request.role}


@router.get("/account/{user_id}")
def get_account(user_id: str):
    with get_db() as db:
        account = db.execute("""
            SELECT user_id, email, name, role
            FROM accounts
            WHERE user_id = ?
        """, (user_id,)).fetchone()

    if not account:
        raise HTTPException(status_code=404, detail="Account not found")

    return dict(account)


# ---------------- BUSINESS PROFILE ----------------

@router.get("/business/{user_id}")
def get_business(user_id: str):
    with get_db() as db:
        require_vendor(db, user_id)

        business = db.execute("""
            SELECT *
            FROM businesses
            WHERE user_id = ?
        """, (user_id,)).fetchone()

    return dict(business) if business else {}


@router.put("/business/{user_id}")
def update_business(user_id: str, request: BusinessRequest):
    with get_db() as db:
        require_vendor(db, user_id)

        db.execute("""
            UPDATE businesses
            SET business_name = ?,
                category = ?,
                location = ?,
                description = ?,
                contact = ?,
                image_url = ?
            WHERE user_id = ?
        """, (
            request.business_name,
            request.category,
            request.location,
            request.description,
            request.contact,
            request.image_url,
            user_id
        ))

    return {"message": "Business profile updated"}


# ---------------- PRODUCTS ----------------

@router.get("/products/{user_id}")
def list_products(user_id: str):
    with get_db() as db:
        require_vendor(db, user_id)
        return get_products(db, user_id)


@router.post("/products/{user_id}")
def add_product(user_id: str, request: ProductRequest):
    name = request.name.strip()

    if not name:
        raise HTTPException(status_code=400, detail="Product name is required")

    with get_db() as db:
        require_vendor(db, user_id)

        cursor = db.execute("""
            INSERT INTO products (user_id, name, description, price, image_url)
            VALUES (?, ?, ?, ?, ?)
        """, (
            user_id,
            name,
            request.description,
            request.price,
            request.image_url
        ))

        product_id = cursor.lastrowid

    return {"message": "Product added", "id": product_id}


@router.delete("/products/{user_id}/{product_id}")
def delete_product(user_id: str, product_id: int):
    with get_db() as db:
        require_vendor(db, user_id)

        cursor = db.execute("""
            DELETE FROM products
            WHERE id = ? AND user_id = ?
        """, (product_id, user_id))

        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Product not found")

    return {"message": "Product deleted"}


# ---------------- DASHBOARD STATISTICS ----------------

@router.get("/dashboard/{user_id}")
def dashboard(user_id: str):
    with get_db() as db:
        require_vendor(db, user_id)

        business = db.execute("""
            SELECT business_name, category, location, description,
                   contact, image_url, views
            FROM businesses
            WHERE user_id = ?
        """, (user_id,)).fetchone()

        likes = db.execute("""
            SELECT COUNT(*) AS total
            FROM business_likes
            WHERE vendor_id = ?
        """, (user_id,)).fetchone()["total"]

        enquiries = db.execute("""
            SELECT COUNT(*) AS total
            FROM enquiries
            WHERE vendor_id = ?
        """, (user_id,)).fetchone()["total"]

        product_count = db.execute("""
            SELECT COUNT(*) AS total
            FROM products
            WHERE user_id = ?
        """, (user_id,)).fetchone()["total"]

        recent_enquiries = db.execute("""
            SELECT id, customer_name, customer_email, message, created_at
            FROM enquiries
            WHERE vendor_id = ?
            ORDER BY id DESC
            LIMIT 10
        """, (user_id,)).fetchall()

    return {
        "business": dict(business) if business else {},
        "stats": {
            "views": business["views"] if business else 0,
            "likes": likes,
            "products": product_count,
            "enquiries": enquiries
        },
        "recent_enquiries": [dict(row) for row in recent_enquiries]
    }


# ---------------- PUBLIC MARKETPLACE ----------------

@router.get("/public/vendors")
def public_vendors():
    with get_db() as db:
        rows = db.execute("""
            SELECT
                b.user_id,
                b.business_name,
                b.category,
                b.location,
                b.description,
                b.contact,
                b.image_url,
                b.views,
                (
                    SELECT COUNT(*)
                    FROM business_likes l
                    WHERE l.vendor_id = b.user_id
                ) AS likes
            FROM businesses b
            JOIN accounts a ON a.user_id = b.user_id
            WHERE a.role = 'vendor'
              AND b.business_name != ''
            ORDER BY b.business_name
        """).fetchall()

    return [dict(row) for row in rows]


@router.get("/public/vendors/{user_id}")
def public_vendor_detail(user_id: str):
    with get_db() as db:
        business = db.execute("""
            SELECT
                b.user_id,
                b.business_name,
                b.category,
                b.location,
                b.description,
                b.contact,
                b.image_url,
                b.views
            FROM businesses b
            JOIN accounts a ON a.user_id = b.user_id
            WHERE b.user_id = ? AND a.role = 'vendor'
        """, (user_id,)).fetchone()

        if not business:
            raise HTTPException(status_code=404, detail="Vendor not found")

        db.execute("""
            UPDATE businesses
            SET views = views + 1
            WHERE user_id = ?
        """, (user_id,))

        products = get_products(db, user_id)

        likes = db.execute("""
            SELECT COUNT(*) AS total
            FROM business_likes
            WHERE vendor_id = ?
        """, (user_id,)).fetchone()["total"]

    result = dict(business)
    result["views"] = result["views"] + 1
    result["likes"] = likes
    result["products"] = products

    return result


@router.post("/public/vendors/{user_id}/like")
def like_vendor(user_id: str, request: LikeRequest):
    if not request.user_id.strip():
        raise HTTPException(status_code=400, detail="User ID is required")

    with get_db() as db:
        vendor = db.execute(
            "SELECT user_id FROM accounts WHERE user_id = ? AND role = 'vendor'",
            (user_id,)
        ).fetchone()

        if not vendor:
            raise HTTPException(status_code=404, detail="Vendor not found")

        existing = db.execute("""
            SELECT id
            FROM business_likes
            WHERE vendor_id = ? AND user_id = ?
        """, (user_id, request.user_id)).fetchone()

        if existing:
            db.execute("""
                DELETE FROM business_likes
                WHERE vendor_id = ? AND user_id = ?
            """, (user_id, request.user_id))
            liked = False
        else:
            db.execute("""
                INSERT INTO business_likes (vendor_id, user_id)
                VALUES (?, ?)
            """, (user_id, request.user_id))
            liked = True

        total = db.execute("""
            SELECT COUNT(*) AS total
            FROM business_likes
            WHERE vendor_id = ?
        """, (user_id,)).fetchone()["total"]

    return {"liked": liked, "likes": total}


@router.post("/public/vendors/{user_id}/enquiry")
def send_enquiry(user_id: str, request: EnquiryRequest):
    if not request.customer_name.strip() or not request.message.strip():
        raise HTTPException(
            status_code=400,
            detail="Name and message are required"
        )

    with get_db() as db:
        vendor = db.execute(
            "SELECT user_id FROM accounts WHERE user_id = ? AND role = 'vendor'",
            (user_id,)
        ).fetchone()

        if not vendor:
            raise HTTPException(status_code=404, detail="Vendor not found")

        cursor = db.execute("""
            INSERT INTO enquiries (
                vendor_id, customer_id, customer_name,
                customer_email, message
            )
            VALUES (?, ?, ?, ?, ?)
        """, (
            user_id,
            request.customer_id,
            request.customer_name.strip(),
            str(request.customer_email),
            request.message.strip()
        ))

    return {"message": "Enquiry sent successfully", "id": cursor.lastrowid}
