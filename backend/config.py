import firebase_admin
from firebase_admin import credentials, firestore
import os
import json
from typing import List, Dict, Any

# Initialize Firebase Admin (for Auth + Firestore)
SERVICE_ACCOUNT_PATH = "serviceAccountKey.json"

if not firebase_admin._apps:
    if os.path.exists(SERVICE_ACCOUNT_PATH):
        cred = credentials.Certificate(SERVICE_ACCOUNT_PATH)
        firebase_admin.initialize_app(cred, {
            'projectId': 'event-management-for-college',
        })
        print("Firebase Admin initialized (Auth + Firestore)")
    else:
        print(f"Warning: {SERVICE_ACCOUNT_PATH} not found. Auth and Firestore will not work.")

# Initialize Firestore client
db = firestore.client()

# JSON Storage utilities
STORAGE_DIR = "storage"
USERS_FILE = os.path.join(STORAGE_DIR, "users.json")
REQUESTS_FILE = os.path.join(STORAGE_DIR, "requests.json")

def read_json(filepath: str) -> List[Dict[str, Any]]:
    """Read JSON file and return list of records."""
    if not os.path.exists(filepath):
        return []
    with open(filepath, 'r', encoding='utf-8') as f:
        return json.load(f)

def write_json(filepath: str, data: List[Dict[str, Any]]):
    """Write list of records to JSON file."""
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
