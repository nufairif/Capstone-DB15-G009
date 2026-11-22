from typing import Dict, List, Optional
from pydantic import BaseModel, Field


class CustomerPayload(BaseModel):
    name: str = Field(..., min_length=2)
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None


class OrderItemPayload(BaseModel):
    product_type: str = Field(..., min_length=2)
    quantity: int = Field(default=1, ge=1)
    color: Optional[str] = None
    size: Optional[str] = None
    custom_text: Optional[str] = None
    font_style: Optional[str] = None
    layout_notes: Optional[str] = None


class OrderCreatePayload(BaseModel):
    customer_id: Optional[int] = None
    customer_name: str = Field(..., min_length=2)
    customer_phone: Optional[str] = None
    customer_address: Optional[str] = None
    raw_message: Optional[str] = None
    category: str = "Custom Sajadah"
    ai_confidence: float = 0.95
    status: str = "New"
    greeting_card_requested: bool = False
    greeting_occasion: Optional[str] = None
    greeting_sender: Optional[str] = None
    greeting_recipient: Optional[str] = None
    greeting_draft: Optional[str] = None
    additional_notes: Optional[str] = None
    items: List[OrderItemPayload] = Field(default_factory=list)


class StatusUpdatePayload(BaseModel):
    status: str


class RAGQueryPayload(BaseModel):
    query: str = Field(..., min_length=3)
    top_k: int = Field(default=2, ge=1, le=5)
    category_filter: Optional[str] = None


class LoginPayload(BaseModel):
    username: str = Field(..., min_length=2)
    password: str = Field(..., min_length=3)


class PagePermissionPayload(BaseModel):
    create: bool = False
    read: bool = False
    update: bool = False
    delete: bool = False


class RolePayload(BaseModel):
    name: str = Field(..., min_length=2, max_length=60)
    description: Optional[str] = ""
    permissions: Dict[str, PagePermissionPayload] = Field(default_factory=dict)


class UserCreatePayload(BaseModel):
    username: str = Field(..., min_length=2, max_length=60)
    email: str = Field(..., min_length=3, max_length=120)
    full_name: str = Field(..., min_length=2, max_length=120)
    password: str = Field(..., min_length=3)
    role: str = Field(..., min_length=2, max_length=60)


class UserUpdatePayload(BaseModel):
    username: str = Field(..., min_length=2, max_length=60)
    email: str = Field(..., min_length=3, max_length=120)
    full_name: str = Field(..., min_length=2, max_length=120)
    password: Optional[str] = None
    role: str = Field(..., min_length=2, max_length=60)


class ProfileUpdatePayload(BaseModel):
    user_id: int
    username: str = Field(..., min_length=2, max_length=60)
    email: str = Field(..., min_length=3, max_length=120)
    full_name: str = Field(..., min_length=2, max_length=120)
    current_password: Optional[str] = None
    new_password: Optional[str] = None

