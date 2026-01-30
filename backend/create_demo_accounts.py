"""
Create demo accounts for all roles in the system.
Run this once to set up test accounts in Firebase Auth and Firestore.
"""

from firebase_admin import auth, firestore
from config import db

def create_demo_accounts():
    """Create demo accounts for all roles."""
    
    accounts = [
        {
            'email': 'student@college.edu',
            'password': 'student123',
            'name': 'John Doe',
            'role': 'student',
            'department': 'Computer Science',
            'className': 'CS-3A',
            'year': 3
        },
        {
            'email': 'advisor@college.edu',
            'password': 'advisor123',
            'name': 'Prof. Sarah Williams',
            'role': 'advisor',
            'department': 'Computer Science',
            'className': 'CS-3A',
            'year': None
        },
        {
            'email': 'hod.cs@college.edu',
            'password': 'hod123456',
            'name': 'Dr. Rajesh Kumar',
            'role': 'hod',
            'department': 'Computer Science',
            'className': None,
            'year': None
        },
        {
            'email': 'principal@college.edu',
            'password': 'principal123',
            'name': 'Dr. Principal Shah',
            'role': 'principal',
            'department': None,
            'className': None,
            'year': None
        }
    ]
    
    print("="*70)
    print("CREATING DEMO ACCOUNTS")
    print("="*70)
    print()
    
    created_accounts = []
    
    for account in accounts:
        try:
            # Create Firebase Auth user
            print(f"Creating {account['role'].upper()} account: {account['email']}")
            
            try:
                user = auth.create_user(
                    email=account['email'],
                    password=account['password'],
                    display_name=account['name']
                )
                uid = user.uid
                print(f"  ✅ Firebase Auth user created with UID: {uid}")
            except auth.EmailAlreadyExistsError:
                print(f"  ⚠️  Email already exists. Using existing user...")
                user = auth.get_user_by_email(account['email'])
                uid = user.uid
                print(f"  ✅ Using existing user with UID: {uid}")
            
            # Create/Update Firestore user document
            user_data = {
                'name': account['name'],
                'email': account['email'],
                'role': account['role'],
                'department': account['department'],
                'className': account['className'],
                'year': account['year']
            }
            
            db.collection('users').document(uid).set(user_data, merge=True)
            print(f"  ✅ Firestore user document created/updated")
            
            created_accounts.append({
                'email': account['email'],
                'password': account['password'],
                'name': account['name'],
                'role': account['role'],
                'uid': uid
            })
            print()
            
        except Exception as e:
            print(f"  ❌ Error creating {account['email']}: {e}")
            print()
    
    # Print summary
    print()
    print("="*70)
    print("🎉 DEMO ACCOUNTS CREATED SUCCESSFULLY!")
    print("="*70)
    print()
    print("Login at: http://localhost:5173")
    print()
    print("-"*70)
    
    for acc in created_accounts:
        print(f"📧 {acc['role'].upper()}")
        print(f"   Email:    {acc['email']}")
        print(f"   Password: {acc['password']}")
        print(f"   Name:     {acc['name']}")
        print("-"*70)
    
    print()
    print("⚠️  IMPORTANT: Change these passwords after first login!")
    print()
    
    return created_accounts

if __name__ == "__main__":
    print("\nStarting demo account creation...\n")
    accounts = create_demo_accounts()
    print(f"\n✅ Created {len(accounts)} demo accounts!")
    print("\nYou can now login and test all roles!\n")
