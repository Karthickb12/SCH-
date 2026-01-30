"""
Script to create a HOD demo account in Firebase Auth and Firestore.
Run this script once to set up the HOD account.
"""

from firebase_admin import auth, firestore
from config import db

def create_hod_account():
    """Create HOD demo account."""
    
    # HOD account details
    email = "hod.cs@college.edu"
    password = "hod123456"  # Change this after first login!
    name = "Dr. Rajesh Kumar"
    department = "Computer Science"
    
    try:
        # Step 1: Create Firebase Auth user
        print(f"Creating Firebase Auth user: {email}")
        try:
            user = auth.create_user(
                email=email,
                password=password,
                display_name=name
            )
            uid = user.uid
            print(f"✅ Firebase Auth user created with UID: {uid}")
        except auth.EmailAlreadyExistsError:
            print(f"⚠️  Email already exists. Fetching existing user...")
            user = auth.get_user_by_email(email)
            uid = user.uid
            print(f"✅ Using existing user with UID: {uid}")
        
        # Step 2: Create/Update Firestore user document
        print(f"Creating Firestore user document...")
        user_data = {
            'name': name,
            'email': email,
            'role': 'hod',
            'department': department,
            'className': None,  # HOD doesn't have a specific class
            'year': None
        }
        
        db.collection('users').document(uid).set(user_data, merge=True)
        print(f"✅ Firestore user document created")
        
        # Print login credentials
        print("\n" + "="*60)
        print("🎓 HOD DEMO ACCOUNT CREATED SUCCESSFULLY!")
        print("="*60)
        print(f"Email:      {email}")
        print(f"Password:   {password}")
        print(f"Name:       {name}")
        print(f"Role:       HOD")
        print(f"Department: {department}")
        print(f"UID:        {uid}")
        print("="*60)
        print("\n⚠️  IMPORTANT: Change the password after first login!")
        print(f"\nLogin at: http://localhost:5173")
        print("\n")
        
        return uid
        
    except Exception as e:
        print(f"❌ Error creating HOD account: {e}")
        raise

if __name__ == "__main__":
    print("Starting HOD account creation...\n")
    create_hod_account()
    print("\n✅ Done!")
