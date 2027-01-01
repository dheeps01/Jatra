
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers.itinerary import router as itinerary_router
from routers.chatbot import router as chatbot_router
from routers.rewards import router as rewards_router
from routers.workspace import router as workspace_router
from routers.vendor_portal import router as vendor_portal_router

app = FastAPI(title="JATRA API")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://jatra-6k98gi2xz-dheeps.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to JATRA API!",
        "status": "running"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


# Register API routers
app.include_router(itinerary_router)
app.include_router(chatbot_router)
app.include_router(rewards_router)
app.include_router(workspace_router)
app.include_router(vendor_portal_router, include_in_schema=True)
