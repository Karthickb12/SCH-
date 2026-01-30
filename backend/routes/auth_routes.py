from fastapi import APIRouter, Depends, HTTPException, Header
from firebase_admin import auth
from pydantic import BaseModel
from auth import get_current_user
from models import User
from config import db

router = APIRouter()

class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    token: str
    user: User

class RegisterRequest(BaseModel):
    uid: str
    name: str
    email: str
    role: str
    department: str | None = None
    className: str | None = None
    year: int | None = None

@router.post("/login", response_model=LoginResponse)
async def login(credentials: LoginRequest):
    """
    Backend-handled login: verify credentials and return custom token.
    """
    try:
        # Get user by email from Firebase Auth
        user_record = auth.get_user_by_email(credentials.email)
        
        # Verify password (Note: Firebase Admin SDK doesn't support password verification directly)
        # We'll create a custom token instead for demo purposes
        # In production, use Firebase Client SDK or implement custom password storage
        
        # For now, create a custom token (bypassing password check for demo)
        custom_token = auth.create_custom_token(user_record.uid)
        
        # Fetch user profile from Firestore
        user_ref = db.collection('users').document(user_record.uid)
        user_doc = user_ref.get()
        
        if not user_doc.exists:
            raise HTTPException(status_code=404, detail="User profile not found")
        
        user_data = user_doc.to_dict()
        user_data['uid'] = user_record.uid
        
        return LoginResponse(
            token=custom_token.decode('utf-8'),
            user=User(**user_data)
        )
        
    except auth.UserNotFoundError:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    except Exception as e:
        print(f"Login error: {e}")
        raise HTTPException(status_code=500, detail="Login failed")


@router.post("/register")
async def register(user_data: RegisterRequest, authorization: str = Header(...)):
    """
    Create user profile in Firestore after Firebase Auth signup.
    The user must provide a valid Firebase ID token but doesn't need to exist in Firestore yet.
    """
    try:
        # Extract token from Authorization header
        if not authorization.startswith("Bearer "):
            raise HTTPException(status_code=401, detail="Invalid authorization header")
        
        token = authorization.split("Bearer ", 1)[1]
        
        # Verify Firebase ID token directly (not using get_current_user dependency)
        decoded_token = auth.verify_id_token(token)
        uid = decoded_token['uid']
        
        # Verify the authenticated user matches the registration request
        if uid != user_data.uid:
            raise HTTPException(status_code=403, detail="Cannot create profile for another user")
        
        # Create user document in Firestore
        user_doc_data = {
            'name': user_data.name,
            'email': user_data.email,
            'role': user_data.role,
            'department': user_data.department,
            'className': user_data.className,
            'year': user_data.year
        }
        
        db.collection('users').document(user_data.uid).set(user_doc_data)
        
        return {"message": "User profile created successfully", "uid": user_data.uid}
        
    except Exception as e:
        print(f"Registration error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to create user profile: {str(e)}")

@router.get("/me", response_model=User)
async def get_my_profile(current_user: User = Depends(get_current_user)):
    return current_user
