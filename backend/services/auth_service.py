import hashlib
import json
import secrets
from typing import Any, Dict

PERMISSION_PAGE_IDS = (
    "dashboard",
    "create-order",
    "orders",
    "customers",
    "rag",
    "datasets",
    "users",
    "roles",
)


def _perm(create: bool = False, read: bool = False, update: bool = False, delete: bool = False) -> Dict[str, bool]:
    return {"create": create, "read": read, "update": update, "delete": delete}


DEFAULT_ROLE_PERMISSIONS: Dict[str, Dict[str, Dict[str, bool]]] = {
    "Super Admin": {
        page_id: _perm(True, True, True, True) for page_id in PERMISSION_PAGE_IDS
    },
    "CS & Order Specialist": {
        "dashboard": _perm(read=True),
        "create-order": _perm(create=True, read=True, update=True, delete=False),
        "orders": _perm(create=True, read=True, update=True, delete=False),
        "customers": _perm(create=True, read=True, update=True, delete=False),
        "rag": _perm(read=True),
        "datasets": _perm(read=True),
        "users": _perm(),
        "roles": _perm(),
    },
    "Production Lead": {
        "dashboard": _perm(read=True),
        "create-order": _perm(),
        "orders": _perm(create=False, read=True, update=True, delete=False),
        "customers": _perm(),
        "rag": _perm(read=True),
        "datasets": _perm(),
        "users": _perm(),
        "roles": _perm(),
    },
}


def normalize_permissions(raw: Any, role_name: str = "") -> Dict[str, Dict[str, bool]]:
    """Menormalisasi peta permission CRUD per halaman agar selalu lengkap."""
    if isinstance(raw, str):
        try:
            raw = json.loads(raw)
        except json.JSONDecodeError:
            raw = {}
    if not isinstance(raw, dict):
        raw = {}

    fallback = DEFAULT_ROLE_PERMISSIONS.get(role_name, {})
    normalized: Dict[str, Dict[str, bool]] = {}
    for page_id in PERMISSION_PAGE_IDS:
        entry = raw.get(page_id) if isinstance(raw.get(page_id), dict) else fallback.get(page_id, {})
        normalized[page_id] = {
            "create": bool(entry.get("create", False)),
            "read": bool(entry.get("read", False)),
            "update": bool(entry.get("update", False)),
            "delete": bool(entry.get("delete", False)),
        }
    return normalized


def hash_password(raw_password: str) -> str:
    """Mengembalikan SHA-256 hash dari password teks mentah."""
    return hashlib.sha256(raw_password.encode("utf-8")).hexdigest()


def generate_session_token() -> str:
    """Membuat token sesi acak aman untuk autentikasi."""
    return f"frz_{secrets.token_hex(16)}"

