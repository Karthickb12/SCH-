from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import auth_routes, request_routes

app = FastAPI(title="College Event Tracker API")

# CORS Setup
origins = [
    "http://localhost:5173", # Vite Default
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router, prefix="/api/auth", tags=["Auth"])
app.include_router(request_routes.router, prefix="/api/requests", tags=["Requests"])

@app.get("/")
def read_root():
    return {"message": "College Event Tracker API is running"}
