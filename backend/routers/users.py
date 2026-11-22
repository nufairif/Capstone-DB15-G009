from fastapi import APIRouter, HTTPException

from database import get_db_connection
from models.schemas import UserCreatePayload, UserUpdatePayload
from services.auth_service import hash_password

router = APIRouter(prefix="/users", tags=["users"])

_USER_SELECT = "SELECT id, username, email, full_name, role, created_at FROM users"


@router.get("")
def list_users():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(f"{_USER_SELECT} ORDER BY id DESC")
    rows = [dict(r) for r in cur.fetchall()]
    conn.close()
    return rows


@router.post("")
def create_user(payload: UserCreatePayload):
    username = payload.username.strip().lower()
    email = payload.email.strip().lower()
    full_name = payload.full_name.strip()
    role_name = payload.role.strip()

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        "SELECT id FROM users WHERE LOWER(username) = ? OR LOWER(email) = ?",
        (username, email),
    )
    if cur.fetchone():
        conn.close()
        raise HTTPException(
            status_code=400,
            detail="Username atau email sudah digunakan.",
        )

    cur.execute("SELECT name FROM roles WHERE LOWER(name) = LOWER(?)", (role_name,))
    role_row = cur.fetchone()
    resolved_role = role_row["name"] if role_row else role_name

    cur.execute(
        "INSERT INTO users (username, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)",
        (username, email, hash_password(payload.password), full_name, resolved_role),
    )
    conn.commit()
    user_id = cur.lastrowid
    cur.execute(f"{_USER_SELECT} WHERE id = ?", (user_id,))
    created = dict(cur.fetchone())
    conn.close()
    return created


@router.put("/{user_id}")
def update_user(user_id: int, payload: UserUpdatePayload):
    username = payload.username.strip().lower()
    email = payload.email.strip().lower()
    full_name = payload.full_name.strip()
    role_name = payload.role.strip()

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    existing = cur.fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="Pengguna tidak ditemukan.")

    cur.execute(
        "SELECT id FROM users WHERE (LOWER(username) = ? OR LOWER(email) = ?) AND id != ?",
        (username, email, user_id),
    )
    if cur.fetchone():
        conn.close()
        raise HTTPException(
            status_code=400,
            detail="Username atau email sudah digunakan pengguna lain.",
        )

    cur.execute("SELECT name FROM roles WHERE LOWER(name) = LOWER(?)", (role_name,))
    role_row = cur.fetchone()
    resolved_role = role_row["name"] if role_row else role_name

    if existing["username"] == "admin":
        if username != "admin":
            conn.close()
            raise HTTPException(
                status_code=400,
                detail="Username akun admin utama tidak dapat diubah.",
            )
        if resolved_role.strip().lower() != "super admin":
            conn.close()
            raise HTTPException(
                status_code=400,
                detail="Role akun admin utama harus tetap Super Admin.",
            )
    elif (
        (existing["role"] or "").strip().lower() == "super admin"
        and resolved_role.strip().lower() != "super admin"
    ):
        cur.execute(
            "SELECT COUNT(*) as cnt FROM users WHERE LOWER(role) = 'super admin'"
        )
        if cur.fetchone()["cnt"] <= 1:
            conn.close()
            raise HTTPException(
                status_code=400,
                detail="Minimal harus tersisa satu pengguna dengan role Super Admin.",
            )

    if payload.password and payload.password.strip():
        if len(payload.password.strip()) < 3:
            conn.close()
            raise HTTPException(
                status_code=400,
                detail="Password minimal 3 karakter.",
            )
        cur.execute(
            """
            UPDATE users
            SET username = ?, email = ?, full_name = ?, role = ?, password_hash = ?
            WHERE id = ?
            """,
            (
                username,
                email,
                full_name,
                resolved_role,
                hash_password(payload.password.strip()),
                user_id,
            ),
        )
    else:
        cur.execute(
            """
            UPDATE users
            SET username = ?, email = ?, full_name = ?, role = ?
            WHERE id = ?
            """,
            (username, email, full_name, resolved_role, user_id),
        )

    conn.commit()
    cur.execute(f"{_USER_SELECT} WHERE id = ?", (user_id,))
    updated = dict(cur.fetchone())
    conn.close()
    return updated


@router.delete("/{user_id}")
def delete_user(user_id: int):
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    existing = cur.fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="Pengguna tidak ditemukan.")

    if existing["username"] == "admin":
        conn.close()
        raise HTTPException(
            status_code=400,
            detail="Akun admin utama tidak dapat dihapus.",
        )

    cur.execute("DELETE FROM users WHERE id = ?", (user_id,))
    conn.commit()
    conn.close()
    return {"status": "deleted", "id": user_id}
