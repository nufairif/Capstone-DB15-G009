from datetime import datetime
from typing import Optional
from fastapi import APIRouter
from config import VALID_STATUSES, VALID_CATEGORIES
from database import get_db_connection

router = APIRouter(prefix="/stats", tags=["stats"])

_MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]


@router.get("")
def get_dashboard_stats(year: Optional[int] = None):
    target_year = str(year or datetime.now().year)
    conn = get_db_connection()
    cur = conn.cursor()

    cur.execute("SELECT COUNT(*) as total FROM orders")
    total_orders = cur.fetchone()["total"]

    cur.execute("SELECT COUNT(*) as total FROM customers")
    total_customers = cur.fetchone()["total"]

    cur.execute("SELECT COALESCE(SUM(quantity), 0) as total FROM order_items")
    total_pcs = cur.fetchone()["total"]

    status_counts = {st: 0 for st in VALID_STATUSES}
    cur.execute("SELECT status, COUNT(*) as cnt FROM orders GROUP BY status")
    for r in cur.fetchall():
        status_counts[r["status"]] = r["cnt"]

    category_counts = {cat: 0 for cat in VALID_CATEGORIES}
    cur.execute("SELECT category, COUNT(*) as cnt FROM orders GROUP BY category")
    for r in cur.fetchall():
        category_counts[r["category"]] = r["cnt"]

    monthly_map = {
        m: {"month": m, "label": _MONTH_LABELS[m - 1], "orders": 0, "pcs": 0}
        for m in range(1, 13)
    }
    cur.execute(
        """
        SELECT
            CAST(strftime('%m', o.created_at) AS INTEGER) AS month_num,
            COUNT(DISTINCT o.id) AS order_count,
            COALESCE(SUM(oi.quantity), 0) AS pcs_count
        FROM orders o
        LEFT JOIN order_items oi ON oi.order_id = o.id
        WHERE strftime('%Y', o.created_at) = ?
        GROUP BY month_num
        """,
        (target_year,),
    )
    for r in cur.fetchall():
        m_num = r["month_num"]
        if m_num in monthly_map:
            monthly_map[m_num]["orders"] = int(r["order_count"] or 0)
            monthly_map[m_num]["pcs"] = int(r["pcs_count"] or 0)

    conn.close()
    return {
        "total_orders": total_orders,
        "total_customers": total_customers,
        "total_pcs": total_pcs,
        "by_status": status_counts,
        "by_category": category_counts,
        "chart_year": int(target_year),
        "by_month": [monthly_map[m] for m in range(1, 13)],
    }

