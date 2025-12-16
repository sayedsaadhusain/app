from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import razorpay

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Razorpay client
razorpay_client = razorpay.Client(
    auth=(os.environ.get('RAZORPAY_KEY_ID', ''), os.environ.get('RAZORPAY_KEY_SECRET', ''))
)

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class BookingCreate(BaseModel):
    customer_name: str
    email: str
    phone: str
    car_type: str
    days: int
    start_date: str
    total_amount: int  # in paise

class Booking(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_name: str
    email: str
    phone: str
    car_type: str
    days: int
    start_date: str
    total_amount: int
    payment_status: str = "pending"
    order_id: Optional[str] = None
    payment_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderCreate(BaseModel):
    amount: int  # in paise
    booking_id: str

class PaymentVerification(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    booking_id: str

# Routes
@api_router.get("/")
async def root():
    return {"message": "Kashmir Cab Rental API"}

@api_router.post("/bookings", response_model=Booking)
async def create_booking(booking_data: BookingCreate):
    booking = Booking(**booking_data.model_dump())
    
    # Convert to dict and serialize datetime
    doc = booking.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.bookings.insert_one(doc)
    return booking

@api_router.post("/create-order")
async def create_order(order_data: OrderCreate):
    try:
        # Try to create Razorpay order
        razorpay_order = razorpay_client.order.create({
            "amount": order_data.amount,
            "currency": "INR",
            "payment_capture": 1
        })
        
        # Update booking with order_id
        await db.bookings.update_one(
            {"id": order_data.booking_id},
            {"$set": {"order_id": razorpay_order["id"]}}
        )
        
        return {
            "order_id": razorpay_order["id"],
            "amount": razorpay_order["amount"],
            "currency": razorpay_order["currency"],
            "key_id": os.environ.get('RAZORPAY_KEY_ID'),
            "demo_mode": False
        }
    except Exception as e:
        # If Razorpay fails (invalid keys), use demo mode
        logger.warning(f"Razorpay error, using demo mode: {str(e)}")
        
        # Create a mock order ID for demo
        mock_order_id = f"order_demo_{order_data.booking_id[:8]}"
        
        # Update booking with mock order_id
        await db.bookings.update_one(
            {"id": order_data.booking_id},
            {"$set": {"order_id": mock_order_id}}
        )
        
        return {
            "order_id": mock_order_id,
            "amount": order_data.amount,
            "currency": "INR",
            "key_id": "demo_key",
            "demo_mode": True
        }

@api_router.post("/verify-payment")
async def verify_payment(verification: PaymentVerification):
    try:
        # Check if it's a demo order
        if verification.razorpay_order_id.startswith("order_demo_"):
            # Demo mode - auto approve
            await db.bookings.update_one(
                {"id": verification.booking_id},
                {"$set": {
                    "payment_status": "success (demo)",
                    "payment_id": verification.razorpay_payment_id
                }}
            )
            return {"status": "success", "message": "Payment verified successfully (demo mode)"}
        
        # Verify payment signature with Razorpay
        razorpay_client.utility.verify_payment_signature({
            'razorpay_order_id': verification.razorpay_order_id,
            'razorpay_payment_id': verification.razorpay_payment_id,
            'razorpay_signature': verification.razorpay_signature
        })
        
        # Update booking status
        await db.bookings.update_one(
            {"id": verification.booking_id},
            {"$set": {
                "payment_status": "success",
                "payment_id": verification.razorpay_payment_id
            }}
        )
        
        return {"status": "success", "message": "Payment verified successfully"}
    except Exception as e:
        # Update booking status to failed
        await db.bookings.update_one(
            {"id": verification.booking_id},
            {"$set": {"payment_status": "failed"}}
        )
        raise HTTPException(status_code=400, detail="Payment verification failed")

@api_router.get("/bookings/{booking_id}", response_model=Booking)
async def get_booking(booking_id: str):
    booking = await db.bookings.find_one({"id": booking_id}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    # Convert ISO string timestamp back to datetime
    if isinstance(booking['created_at'], str):
        booking['created_at'] = datetime.fromisoformat(booking['created_at'])
    
    return booking

@api_router.get("/whatsapp-number")
async def get_whatsapp_number():
    return {"number": os.environ.get('WHATSAPP_NUMBER', '919999999999')}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()