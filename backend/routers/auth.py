from fastapi import APIRouter, HTTPException
from database import get_db_connection
from models.schemas import LoginPayload, ProfileUpdatePayload
from services.auth_service import (
    generate_session_token,
    hash_password,
    normalize_permissions,
)

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login")
def login_user(payload: LoginPayload):
    conn = get_db_connection()
    cur = conn.cursor()
    ident = payload.username.strip().lower()
    pw_hash = hash_password(payload.password)

    cur.execute(
        """
        SELECT u.id, u.username, u.email, u.full_name, u.role, r.permissions_json
        FROM users u
        LEFT JOIN roles r ON LOWER(r.name) = LOWER(u.role)
        WHERE (LOWER(u.username) = ? OR LOWER(u.email) = ?) AND u.password_hash = ?
        """,
        (ident, ident, pw_hash),
    )
    row = cur.fetchone()
    conn.close()

    if not row:
        raise HTTPException(
            status_code=401,
            detail="Username/Email atau password tidak sesuai.",
        )

    row_dict = dict(row)
    perms = normalize_permissions(row_dict.pop("permissions_json", None), row_dict["role"])
    row_dict["permissions"] = perms
    return {
        "status": "authenticated",
        "token": generate_session_token(),
        "user": row_dict,
    }


@router.post("/logout")
def logout_user():
    return {"status": "logged_out", "message": "Sesi berhasil diakhiri."}


@router.put("/profile")
def update_own_profile(payload: ProfileUpdatePayload):
    """Memperbarui profil & password akun pengguna yang sedang login tanpa mengubah role."""
    username = payload.username.strip().lower()
    email = payload.email.strip().lower()
    full_name = payload.full_name.strip()

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM users WHERE id = ?", (payload.user_id,))
    existing = cur.fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="Akun pengguna tidak ditemukan.")

    if existing["username"] == "admin" and username != "admin":
        conn.close()
        raise HTTPException(
            status_code=400,
            detail="Username akun admin utama tidak dapat diubah.",
        )

    cur.execute(
        "SELECT id FROM users WHERE (LOWER(username) = ? OR LOWER(email) = ?) AND id != ?",
        (username, email, payload.user_id),
    )
    if cur.fetchone():
        conn.close()
        raise HTTPException(
            status_code=400,
            detail="Username atau email sudah digunakan akun lain.",
        )

    new_pw = (payload.new_password or "").strip()
    if new_pw:
        curr_pw = payload.current_password or ""
        if not curr_pw or hash_password(curr_pw) != existing["password_hash"]:
            conn.close()
            raise HTTPException(
                status_code=400,
                detail="Password saat ini tidak sesuai.",
            )
        if len(new_pw) < 3:
            conn.close()
            raise HTTPException(
                status_code=400,
                detail="Password baru minimal 3 karakter.",
            )
        cur.execute(
            """
            UPDATE users
            SET username = ?, email = ?, full_name = ?, password_hash = ?
            WHERE id = ?
            """,
            (username, email, full_name, hash_password(new_pw), payload.user_id),
        )
    else:
        cur.execute(
            "UPDATE users SET username = ?, email = ?, full_name = ? WHERE id = ?",
            (username, email, full_name, payload.user_id),
        )

    conn.commit()
    cur.execute(
        """
        SELECT u.id, u.username, u.email, u.full_name, u.role, r.permissions_json
        FROM users u
        LEFT JOIN roles r ON LOWER(r.name) = LOWER(u.role)
        WHERE u.id = ?
        """,
        (payload.user_id,),
    )
    updated_row = dict(cur.fetchone())
    conn.close()

    updated_row["permissions"] = normalize_permissions(
        updated_row.pop("permissions_json", None),
        updated_row["role"],
    )
    return {
        "status": "updated",
        "user": updated_row,
    }

