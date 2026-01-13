from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
from emergentintegrations.llm.chat import LlmChat, UserMessage
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'dealit-secret-key-change-in-production')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 720  # 30 days

# Security
security = HTTPBearer()

# Create the main app
app = FastAPI(title="DeaLiT API")
api_router = APIRouter(prefix="/api")

# ==================== MODELS ====================

class UserCreate(BaseModel):
    name: str
    phone: str
    city: Optional[str] = None
    password: str

class UserLogin(BaseModel):
    phone: str
    otp: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    city: Optional[str] = None
    password_hash: str
    is_verified: bool = False
    aadhaar_verified: bool = False
    aadhaar_image: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserProfile(BaseModel):
    id: str
    name: str
    phone: str
    city: Optional[str] = None
    is_verified: bool
    aadhaar_verified: bool
    created_at: datetime

class ItemCreate(BaseModel):
    title: str
    description: str
    condition: str  # new, like_new, good, fair, poor
    images: List[str]  # base64 images (minimum 6)
    category: Optional[str] = None

class Item(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    description: str
    condition: str
    images: List[str]
    category: Optional[str] = None
    estimated_value_min: Optional[int] = None  # in INR
    estimated_value_max: Optional[int] = None  # in INR
    ai_analysis: Optional[str] = None
    status: str = "available"  # available, bartered, removed
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ItemResponse(BaseModel):
    id: str
    user_id: str
    user_name: str
    user_city: Optional[str]
    title: str
    description: str
    condition: str
    images: List[str]
    category: Optional[str]
    estimated_value_min: Optional[int]
    estimated_value_max: Optional[int]
    status: str
    created_at: datetime

class BarterRequestCreate(BaseModel):
    offered_item_id: str  # item user is offering
    requested_item_id: str  # item user wants

class BarterRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    requester_id: str
    requester_name: str
    owner_id: str
    owner_name: str
    offered_item_id: str
    offered_item_title: str
    requested_item_id: str
    requested_item_title: str
    status: str = "pending"  # pending, accepted, rejected, completed, cancelled
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BarterStatusUpdate(BaseModel):
    status: str  # accepted, rejected, completed, cancelled

class AadhaarUpload(BaseModel):
    aadhaar_image: str  # base64 image

class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    barter_request_id: str
    sender_id: str
    sender_name: str
    message: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatMessageCreate(BaseModel):
    barter_request_id: str
    message: str

class SupportChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    user_name: str
    message: str
    is_from_user: bool = True
    is_escalated: bool = False
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SupportChatCreate(BaseModel):
    message: str

class SupportChatEscalate(BaseModel):
    chat_id: str

# ==================== HELPER FUNCTIONS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str) -> str:
    payload = {
        "user_id": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_token(token: str) -> str:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload["user_id"]
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    user_id = verify_token(credentials.credentials)
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

def generate_otp() -> str:
    """Generate a 6-digit OTP (mock for MVP)"""
    return str(random.randint(100000, 999999))

async def estimate_item_value(title: str, description: str, condition: str, category: Optional[str]) -> tuple:
    """Use AI to estimate item value in INR"""
    try:
        chat = LlmChat(
            api_key=os.environ['EMERGENT_LLM_KEY'],
            session_id=f"value-estimation-{uuid.uuid4()}",
            system_message="You are an expert at estimating the resale value of used items in Indian Rupees (INR). Provide realistic price ranges based on condition and description."
        ).with_model("openai", "gpt-5.2")
        
        prompt = f"""Estimate the resale value of this item in INR:
Title: {title}
Description: {description}
Condition: {condition}
Category: {category or 'Not specified'}

Provide ONLY a JSON response with min and max values in INR, and a brief analysis:
{{"min": <number>, "max": <number>, "analysis": "<brief reasoning>"}}"""

        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        # Parse AI response
        import json
        response_text = response.strip()
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0].strip()
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0].strip()
        
        data = json.loads(response_text)
        return data.get("min", 500), data.get("max", 5000), data.get("analysis", "AI analysis unavailable")
    except Exception as e:
        logging.error(f"AI estimation error: {e}")
        # Fallback values based on condition
        condition_values = {
            "new": (3000, 10000),
            "like_new": (2000, 8000),
            "good": (1000, 5000),
            "fair": (500, 3000),
            "poor": (100, 1000)
        }
        min_val, max_val = condition_values.get(condition.lower(), (500, 5000))
        return min_val, max_val, "Estimated based on condition"

# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/request-otp")
async def request_otp(phone: str):
    """Send OTP to phone (mock for MVP - returns OTP in response)"""
    otp = generate_otp()
    
    # Store OTP in database (expires in 10 minutes)
    await db.otps.update_one(
        {"phone": phone},
        {
            "$set": {
                "otp": otp,
                "created_at": datetime.now(timezone.utc),
                "expires_at": datetime.now(timezone.utc) + timedelta(minutes=10)
            }
        },
        upsert=True
    )
    
    # In production, send SMS here. For MVP, return OTP
    return {"message": "OTP sent successfully", "otp": otp, "note": "This is a mock OTP for MVP"}

@api_router.post("/auth/verify-otp")
async def verify_otp(login: UserLogin):
    """Verify OTP and login/register user"""
    # Check OTP
    otp_record = await db.otps.find_one({"phone": login.phone})
    if not otp_record:
        raise HTTPException(status_code=400, detail="OTP not found")
    
    if otp_record["otp"] != login.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    # Handle datetime comparison - convert to UTC if needed
    expires_at = otp_record["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    
    if datetime.now(timezone.utc) > expires_at:
        raise HTTPException(status_code=400, detail="OTP expired")
    
    # Check if user exists
    user = await db.users.find_one({"phone": login.phone}, {"_id": 0})
    
    if not user:
        # Create new user (first time login)
        new_user = User(
            name=f"User_{login.phone[-4:]}",
            phone=login.phone,
            password_hash="",  # OTP-based auth
            is_verified=True
        )
        await db.users.insert_one(new_user.model_dump())
        user = new_user.model_dump()
    
    # Generate token
    token = create_token(user["id"])
    
    # Delete used OTP
    await db.otps.delete_one({"phone": login.phone})
    
    return {
        "token": token,
        "user": UserProfile(**user)
    }

@api_router.get("/auth/me", response_model=UserProfile)
async def get_me(current_user: dict = Depends(get_current_user)):
    """Get current user profile"""
    return UserProfile(**current_user)

@api_router.put("/auth/profile")
async def update_profile(name: Optional[str] = None, city: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    """Update user profile"""
    update_data = {}
    if name:
        update_data["name"] = name
    if city:
        update_data["city"] = city
    
    if update_data:
        await db.users.update_one(
            {"id": current_user["id"]},
            {"$set": update_data}
        )
    
    updated_user = await db.users.find_one({"id": current_user["id"]}, {"_id": 0})
    return UserProfile(**updated_user)

@api_router.post("/auth/upload-aadhaar")
async def upload_aadhaar(aadhaar: AadhaarUpload, current_user: dict = Depends(get_current_user)):
    """Upload Aadhaar for verification"""
    await db.users.update_one(
        {"id": current_user["id"]},
        {"$set": {"aadhaar_image": aadhaar.aadhaar_image, "aadhaar_verified": False}}
    )
    return {"message": "Aadhaar uploaded successfully. Awaiting admin verification."}

# ==================== ITEM ENDPOINTS ====================

@api_router.post("/items", response_model=Item)
async def create_item(item: ItemCreate, current_user: dict = Depends(get_current_user)):
    """Create a new item listing"""
    # Validate minimum 6 images
    if len(item.images) < 6:
        raise HTTPException(status_code=400, detail="Minimum 6 images required")
    
    # Estimate value using AI
    min_val, max_val, analysis = await estimate_item_value(
        item.title, item.description, item.condition, item.category
    )
    
    new_item = Item(
        user_id=current_user["id"],
        title=item.title,
        description=item.description,
        condition=item.condition,
        images=item.images,
        category=item.category,
        estimated_value_min=min_val,
        estimated_value_max=max_val,
        ai_analysis=analysis
    )
    
    await db.items.insert_one(new_item.model_dump())
    return new_item

@api_router.get("/items", response_model=List[ItemResponse])
async def get_items(
    min_value: Optional[int] = None,
    max_value: Optional[int] = None,
    condition: Optional[str] = None,
    category: Optional[str] = None,
    city: Optional[str] = None,
    search: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    """Get all available items with filters"""
    query = {"status": "available", "user_id": {"$ne": current_user["id"]}}
    
    if min_value or max_value:
        query["$or"] = []
        if min_value:
            query["$or"].append({"estimated_value_max": {"$gte": min_value}})
        if max_value:
            query["$or"].append({"estimated_value_min": {"$lte": max_value}})
    
    if condition:
        query["condition"] = condition
    
    if category:
        query["category"] = category
    
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    
    items = await db.items.find(query, {"_id": 0}).to_list(100)
    
    # Enrich with user data
    result = []
    for item in items:
        user = await db.users.find_one({"id": item["user_id"]}, {"_id": 0})
        if user and (not city or user.get("city") == city):
            result.append(ItemResponse(
                **item,
                user_name=user["name"],
                user_city=user.get("city")
            ))
    
    return result

@api_router.get("/items/my", response_model=List[Item])
async def get_my_items(current_user: dict = Depends(get_current_user)):
    """Get current user's items"""
    items = await db.items.find({"user_id": current_user["id"]}, {"_id": 0}).to_list(100)
    return [Item(**item) for item in items]

@api_router.get("/items/{item_id}", response_model=ItemResponse)
async def get_item(item_id: str, current_user: dict = Depends(get_current_user)):
    """Get item details"""
    item = await db.items.find_one({"id": item_id}, {"_id": 0})
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    user = await db.users.find_one({"id": item["user_id"]}, {"_id": 0})
    return ItemResponse(
        **item,
        user_name=user["name"],
        user_city=user.get("city")
    )

@api_router.get("/items/{item_id}/suggestions", response_model=List[ItemResponse])
async def get_item_suggestions(item_id: str, current_user: dict = Depends(get_current_user)):
    """Get similar value items for bartering"""
    item = await db.items.find_one({"id": item_id}, {"_id": 0})
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    # Find items within ±20% of the value range
    min_range = int(item["estimated_value_min"] * 0.8)
    max_range = int(item["estimated_value_max"] * 1.2)
    
    query = {
        "status": "available",
        "user_id": current_user["id"],
        "id": {"$ne": item_id},
        "$and": [
            {"estimated_value_min": {"$lte": max_range}},
            {"estimated_value_max": {"$gte": min_range}}
        ]
    }
    
    suggestions = await db.items.find(query, {"_id": 0}).limit(10).to_list(10)
    
    result = []
    for sugg in suggestions:
        user = await db.users.find_one({"id": sugg["user_id"]}, {"_id": 0})
        result.append(ItemResponse(
            **sugg,
            user_name=user["name"],
            user_city=user.get("city")
        ))
    
    return result

@api_router.delete("/items/{item_id}")
async def delete_item(item_id: str, current_user: dict = Depends(get_current_user)):
    """Delete an item"""
    item = await db.items.find_one({"id": item_id})
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    if item["user_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    await db.items.update_one({"id": item_id}, {"$set": {"status": "removed"}})
    return {"message": "Item deleted successfully"}

# ==================== BARTER ENDPOINTS ====================

@api_router.post("/barters", response_model=BarterRequest)
async def create_barter_request(barter: BarterRequestCreate, current_user: dict = Depends(get_current_user)):
    """Create a barter request"""
    # Validate items exist
    offered_item = await db.items.find_one({"id": barter.offered_item_id}, {"_id": 0})
    requested_item = await db.items.find_one({"id": barter.requested_item_id}, {"_id": 0})
    
    if not offered_item or not requested_item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    if offered_item["user_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="You can only offer your own items")
    
    if requested_item["user_id"] == current_user["id"]:
        raise HTTPException(status_code=400, detail="Cannot barter with yourself")
    
    # Check for existing pending request
    existing = await db.barter_requests.find_one({
        "offered_item_id": barter.offered_item_id,
        "requested_item_id": barter.requested_item_id,
        "status": "pending"
    })
    if existing:
        raise HTTPException(status_code=400, detail="Request already exists")
    
    owner = await db.users.find_one({"id": requested_item["user_id"]}, {"_id": 0})
    
    new_barter = BarterRequest(
        requester_id=current_user["id"],
        requester_name=current_user["name"],
        owner_id=requested_item["user_id"],
        owner_name=owner["name"],
        offered_item_id=barter.offered_item_id,
        offered_item_title=offered_item["title"],
        requested_item_id=barter.requested_item_id,
        requested_item_title=requested_item["title"]
    )
    
    await db.barter_requests.insert_one(new_barter.model_dump())
    return new_barter

@api_router.get("/barters/sent", response_model=List[BarterRequest])
async def get_sent_requests(current_user: dict = Depends(get_current_user)):
    """Get barter requests sent by current user"""
    requests = await db.barter_requests.find(
        {"requester_id": current_user["id"]}, {"_id": 0}
    ).to_list(100)
    return [BarterRequest(**req) for req in requests]

@api_router.get("/barters/received", response_model=List[BarterRequest])
async def get_received_requests(current_user: dict = Depends(get_current_user)):
    """Get barter requests received by current user"""
    requests = await db.barter_requests.find(
        {"owner_id": current_user["id"]}, {"_id": 0}
    ).to_list(100)
    return [BarterRequest(**req) for req in requests]

@api_router.put("/barters/{barter_id}/status")
async def update_barter_status(
    barter_id: str,
    status_update: BarterStatusUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update barter request status"""
    barter = await db.barter_requests.find_one({"id": barter_id}, {"_id": 0})
    if not barter:
        raise HTTPException(status_code=404, detail="Barter request not found")
    
    # Only owner can accept/reject, both can complete/cancel
    if status_update.status in ["accepted", "rejected"]:
        if barter["owner_id"] != current_user["id"]:
            raise HTTPException(status_code=403, detail="Only the owner can accept/reject")
    elif status_update.status in ["completed", "cancelled"]:
        if barter["requester_id"] != current_user["id"] and barter["owner_id"] != current_user["id"]:
            raise HTTPException(status_code=403, detail="Not authorized")
    
    await db.barter_requests.update_one(
        {"id": barter_id},
        {"$set": {"status": status_update.status, "updated_at": datetime.now(timezone.utc)}}
    )
    
    # If completed, mark items as bartered
    if status_update.status == "completed":
        await db.items.update_many(
            {"id": {"$in": [barter["offered_item_id"], barter["requested_item_id"]]}},
            {"$set": {"status": "bartered"}}
        )
    
    return {"message": f"Barter request {status_update.status}"}

@api_router.get("/barters/{barter_id}", response_model=BarterRequest)
async def get_barter(barter_id: str, current_user: dict = Depends(get_current_user)):
    """Get barter request details"""
    barter = await db.barter_requests.find_one({"id": barter_id}, {"_id": 0})
    if not barter:
        raise HTTPException(status_code=404, detail="Barter request not found")
    
    if barter["requester_id"] != current_user["id"] and barter["owner_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    return BarterRequest(**barter)

# ==================== CHAT ENDPOINTS ====================

@api_router.post("/chat/send")
async def send_message(msg: ChatMessageCreate, current_user: dict = Depends(get_current_user)):
    """Send a chat message"""
    # Verify barter request exists and is accepted
    barter = await db.barter_requests.find_one({"id": msg.barter_request_id}, {"_id": 0})
    if not barter:
        raise HTTPException(status_code=404, detail="Barter request not found")
    
    if barter["status"] != "accepted":
        raise HTTPException(status_code=400, detail="Chat only available for accepted barters")
    
    if barter["requester_id"] != current_user["id"] and barter["owner_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    chat_message = ChatMessage(
        barter_request_id=msg.barter_request_id,
        sender_id=current_user["id"],
        sender_name=current_user["name"],
        message=msg.message
    )
    
    await db.chat_messages.insert_one(chat_message.model_dump())
    return chat_message

@api_router.get("/chat/{barter_id}", response_model=List[ChatMessage])
async def get_chat_messages(barter_id: str, current_user: dict = Depends(get_current_user)):
    """Get chat messages for a barter"""
    barter = await db.barter_requests.find_one({"id": barter_id}, {"_id": 0})
    if not barter:
        raise HTTPException(status_code=404, detail="Barter request not found")
    
    if barter["requester_id"] != current_user["id"] and barter["owner_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    messages = await db.chat_messages.find(
        {"barter_request_id": barter_id}, {"_id": 0}
    ).sort("timestamp", 1).to_list(1000)
    
    return [ChatMessage(**msg) for msg in messages]

# ==================== SUPPORT CHATBOT ====================

@api_router.post("/support/chat")
async def support_chat(msg: SupportChatCreate, current_user: dict = Depends(get_current_user)):
    """Chat with AI support bot"""
    # Save user message
    user_msg = SupportChatMessage(
        user_id=current_user["id"],
        user_name=current_user["name"],
        message=msg.message,
        is_from_user=True
    )
    await db.support_chats.insert_one(user_msg.model_dump())
    
    # Generate AI response
    try:
        chat = LlmChat(
            api_key=os.environ['EMERGENT_LLM_KEY'],
            session_id=f"support-{current_user['id']}",
            system_message="""You are DeaLiT's helpful support assistant. DeaLiT is a barter system platform where users exchange items.
            
Key features:
- Phone OTP login
- List items with 6+ photos
- AI estimates item value in INR
- Request barters with similar value items
- Built-in chat after barter acceptance
- Aadhaar verification before deal completion

Help users with questions about listing items, making barter requests, using chat, and understanding the process. 
Be friendly, concise, and helpful. If you can't help, suggest they escalate to customer care."""
        ).with_model("openai", "gpt-5.2")
        
        user_message = UserMessage(text=msg.message)
        response = await chat.send_message(user_message)
        
        # Save bot response
        bot_msg = SupportChatMessage(
            user_id=current_user["id"],
            user_name="DeaLiT Support Bot",
            message=response,
            is_from_user=False
        )
        await db.support_chats.insert_one(bot_msg.model_dump())
        
        return {"message": response}
    except Exception as e:
        logging.error(f"Support chat error: {e}")
        return {"message": "I'm having trouble right now. Please try escalating to customer care."}

@api_router.post("/support/escalate")
async def escalate_to_customer_care(escalate: SupportChatEscalate, current_user: dict = Depends(get_current_user)):
    """Escalate support chat to customer care"""
    # Mark chat as escalated
    await db.support_chats.update_many(
        {"user_id": current_user["id"]},
        {"$set": {"is_escalated": True}}
    )
    
    return {"message": "Your chat has been escalated to customer care. They will reach out to you soon."}

@api_router.get("/support/history", response_model=List[SupportChatMessage])
async def get_support_history(current_user: dict = Depends(get_current_user)):
    """Get support chat history"""
    messages = await db.support_chats.find(
        {"user_id": current_user["id"]}, {"_id": 0}
    ).sort("timestamp", 1).to_list(100)
    
    return [SupportChatMessage(**msg) for msg in messages]

# ==================== ROOT & HEALTH ====================

@api_router.get("/")
async def root():
    return {"message": "DeaLiT API - Someone's Waste Is Someone Else's Treasure"}

@api_router.get("/health")
async def health():
    return {"status": "healthy"}

# Include router
app.include_router(api_router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
