
import sqlite3
from pathlib import Path
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(
    prefix="/api/rewards",
    tags=["Sustainability Rewards"]
)

BASE_DIR = Path(__file__).resolve().parents[1]
DB_PATH = BASE_DIR / "jatra_rewards.db"


def get_connection():
    connection = sqlite3.connect(DB_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    connection = get_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS users (
            user_id TEXT PRIMARY KEY,
            points INTEGER NOT NULL DEFAULT 0
        )
    """)

    connection.execute("""
        CREATE TABLE IF NOT EXISTS vendors (
            vendor_id TEXT PRIMARY KEY,
            vendor_name TEXT NOT NULL,
            qr_token TEXT UNIQUE NOT NULL,
            points INTEGER NOT NULL DEFAULT 10,
            active INTEGER NOT NULL DEFAULT 1
        )
    """)

    connection.execute("""
        CREATE TABLE IF NOT EXISTS reward_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            vendor_id TEXT NOT NULL,
            points INTEGER NOT NULL,
            action TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.execute("""
        INSERT OR IGNORE INTO vendors
        (vendor_id, vendor_name, qr_token, points)
        VALUES (
            'vendor001',
            'JATRA Eco Artisan',
            'JATRA-DEMO-ECO-001',
            10
        )
    """)

    connection.commit()
    connection.close()


initialize_database()


class ScanRequest(BaseModel):
    user_id: str
    qr_token: str


class UserRequest(BaseModel):
    user_id: str


@router.get("/")
def rewards_home():
    return {
        "message": "JATRA Sustainability Rewards API",
        "status": "running"
    }


@router.get("/balance/{user_id}")
def get_balance(user_id: str):
    connection = get_connection()

    try:
        user = connection.execute(
            "SELECT points FROM users WHERE user_id = ?",
            (user_id,)
        ).fetchone()

        return {
            "user_id": user_id,
            "points": user["points"] if user else 0
        }
    finally:
        connection.close()


@router.post("/scan")
def scan_qr(request: ScanRequest):
    connection = get_connection()

    try:
        # Prevent simultaneous duplicate reward claims.
        connection.execute("BEGIN IMMEDIATE")

        vendor = connection.execute(
            """
            SELECT * FROM vendors
            WHERE qr_token = ? AND active = 1
            """,
            (request.qr_token.strip(),)
        ).fetchone()

        if not vendor:
            raise HTTPException(
                status_code=400,
                detail="Invalid or inactive vendor QR code."
            )

        # One reward per vendor per user per day.
        # SQLite timestamps are UTC; convert to India time.
        previous_scan = connection.execute(
            """
            SELECT id
            FROM reward_history
            WHERE user_id = ?
              AND vendor_id = ?
              AND action = 'EARN'
              AND date(
                  created_at,
                  '+5 hours',
                  '+30 minutes'
              ) = date(
                  'now',
                  '+5 hours',
                  '+30 minutes'
              )
            LIMIT 1
            """,
            (request.user_id, vendor["vendor_id"])
        ).fetchone()

        if previous_scan:
            raise HTTPException(
                status_code=400,
                detail=(
                    "You've already earned points from this "
                    "shop today. Come back tomorrow!"
                )
            )

        points = vendor["points"]

        connection.execute(
            """
            INSERT OR IGNORE INTO users (user_id, points)
            VALUES (?, 0)
            """,
            (request.user_id,)
        )

        connection.execute(
            """
            UPDATE users
            SET points = points + ?
            WHERE user_id = ?
            """,
            (points, request.user_id)
        )

        connection.execute(
            """
            INSERT INTO reward_history
            (user_id, vendor_id, points, action)
            VALUES (?, ?, ?, 'EARN')
            """,
            (request.user_id, vendor["vendor_id"], points)
        )

        connection.commit()

        return {
            "message": "Sustainability points earned!",
            "vendor": vendor["vendor_name"],
            "points_earned": points
        }

    except HTTPException:
        connection.rollback()
        raise

    except sqlite3.Error:
        connection.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not process your reward. Please try again."
        )

    finally:
        connection.close()


@router.get("/history/{user_id}")
def get_history(user_id: str):
    connection = get_connection()

    try:
        history = connection.execute(
            """
            SELECT vendor_id, points, action, created_at
            FROM reward_history
            WHERE user_id = ?
            ORDER BY id DESC
            """,
            (user_id,)
        ).fetchall()

        return {
            "history": [dict(item) for item in history]
        }
    finally:
        connection.close()


@router.get("/vendors")
def get_vendors():
    connection = get_connection()

    try:
        vendors = connection.execute(
            """
            SELECT vendor_id, vendor_name, points
            FROM vendors
            WHERE active = 1
            """
        ).fetchall()

        return {
            "vendors": [dict(item) for item in vendors]
        }
    finally:
        connection.close()
