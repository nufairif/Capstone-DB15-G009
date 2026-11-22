import json
from fastapi import APIRouter, HTTPException

from database import get_db_connection
from models.schemas import RolePayload
from services.auth_service import normalize_permissions

router = APIRouter(prefix="/roles", tags=["roles"])


def _serialize_role(row) -> dict:
    item = dict(row)
    item["is_system"] = bool(item.get("is_system"))
    item["permissions"] = normalize_permissions(
        item.pop("permissions_json", "{}"),
        role_name=item["name"],
    )
    return item


@router.get("")
def list_roles():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """
        SELECT r.*, COUNT(u.id) AS user_count
        FROM roles r
        LEFT JOIN users u ON LOWER(u.role) = LOWER(r.name)
        GROUP BY r.id
        ORDER BY r.id ASC
        """
    )
    rows = [_serialize_role(r) for r in cur.fetchall()]
    conn.close()
    return rows


@router.post("")
def create_role(payload: RolePayload):
    name = payload.name.strip()
    perms = normalize_permissions(
        {k: v.model_dump() for k, v in payload.permissions.items()},
        role_name=name,
    )
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT id FROM roles WHERE LOWER(name) = LOWER(?)", (name,))
    if cur.fetchone():
        conn.close()
        raise HTTPException(status_code=400, detail="Nama role sudah terdaftar.")

    cur.execute(
        "INSERT INTO roles (name, description, permissions_json, is_system) VALUES (?, ?, ?, 0)",
        (name, (payload.description or "").strip(), json.dumps(perms)),
    )
    conn.commit()
    role_id = cur.lastrowid
    cur.execute("SELECT *, 0 AS user_count FROM roles WHERE id = ?", (role_id,))
    created = _serialize_role(cur.fetchone())
    conn.close()
    return created


@router.put("/{role_id}")
def update_role(role_id: int, payload: RolePayload):
    name = payload.name.strip()
    perms = normalize_permissions(
        {k: v.model_dump() for k, v in payload.permissions.items()},
        role_name=name,
    )
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM roles WHERE id = ?", (role_id,))
    existing = cur.fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="Role tidak ditemukan.")

    if existing["name"].strip().lower() == "super admin":
        conn.close()
        raise HTTPException(
            status_code=400,
            detail="Role Super Admin bersifat permanen dan tidak dapat diubah.",
        )

    cur.execute(
        "SELECT id FROM roles WHERE LOWER(name) = LOWER(?) AND id != ?",
        (name, role_id),
    )
    if cur.fetchone():
        conn.close()
        raise HTTPException(status_code=400, detail="Nama role sudah digunakan role lain.")

    old_name = existing["name"]
    cur.execute(
        "UPDATE roles SET name = ?, description = ?, permissions_json = ? WHERE id = ?",
        (name, (payload.description or "").strip(), json.dumps(perms), role_id),
    )
    if old_name != name:
        cur.execute("UPDATE users SET role = ? WHERE role = ?", (name, old_name))

    conn.commit()
    cur.execute(
        """
        SELECT r.*, COUNT(u.id) AS user_count
        FROM roles r
        LEFT JOIN users u ON LOWER(u.role) = LOWER(r.name)
        WHERE r.id = ?
        GROUP BY r.id
        """,
        (role_id,),
    )
    updated = _serialize_role(cur.fetchone())
    conn.close()
    return updated


@router.delete("/{role_id}")
def delete_role(role_id: int):
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM roles WHERE id = ?", (role_id,))
    existing = cur.fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="Role tidak ditemukan.")

    if existing["name"].strip().lower() == "super admin":
        conn.close()
        raise HTTPException(
            status_code=400,
            detail="Role Super Admin tidak dapat dihapus.",
        )

    cur.execute(
        "SELECT COUNT(*) as cnt FROM users WHERE LOWER(role) = LOWER(?)",
        (existing["name"],),
    )
    if cur.fetchone()["cnt"] > 0:
        conn.close()
        raise HTTPException(
            status_code=400,
            detail="Role masih dipakai oleh pengguna. Pindahkan pengguna terlebih dahulu.",
        )

    cur.execute("DELETE FROM roles WHERE id = ?", (role_id,))
    conn.commit()
    conn.close()
    return {"status": "deleted", "id": role_id}
