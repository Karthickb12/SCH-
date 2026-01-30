import firebase_admin
from firebase_admin import auth, credentials
import os
from config import read_json, write_json, USERS_FILE

# Initialize standalone
if not firebase_admin._apps:
    cred = credentials.Certificate("serviceAccountKey.json")
    firebase_admin.initialize_app(cred)

def create_user(email, password, name, role, department=None, className=None, year=None):
    try:
        # 1. Create Auth User
        try:
            user = auth.create_user(
                email=email,
                password=password,
                display_name=name
            )
            print(f"Created Auth User: {email} ({user.uid})")
        except auth.EmailAlreadyExistsError:
            print(f"User {email} already exists in Auth. Fetching UID...")
            user = auth.get_user_by_email(email)
            
        # 2. Create JSON Profile
        users = read_json(USERS_FILE)
        
        # Check if user already exists in JSON
        existing = next((u for u in users if u['uid'] == user.uid), None)
        
        user_data = {
            "uid": user.uid,
            "name": name,
            "email": email,
            "role": role,
        }
        if department: user_data["department"] = department
        if className: user_data["className"] = className
        if year: user_data["year"] = year
        
        if existing:
            # Update existing
            users = [u if u['uid'] != user.uid else user_data for u in users]
            print(f"Updated JSON Profile for {name} ({role})")
        else:
            # Add new
            users.append(user_data)
            print(f"Created JSON Profile for {name} ({role})")
        
        write_json(USERS_FILE, users)
        
    except Exception as e:
        print(f"Error creating {email}: {e}")

if __name__ == "__main__":
    print("Seeding Database...")
    
    # 1. Principal
    create_user("principal@college.edu", "password123", "Dr. Principal", "principal")
    
    # 2. HOD (CSE)
    create_user("hod.cse@college.edu", "password123", "HOD CSE", "hod", department="CSE")
    
    # 3. Class Advisor (CSE-A-2)
    create_user("advisor.csea2@college.edu", "password123", "Advisor CSE-A-2", "advisor", department="CSE", className="CSE-A-2")
    
    # 4. Student (CSE-A-2)
    create_user("student.csea2@college.edu", "password123", "Student Johny", "student", department="CSE", className="CSE-A-2", year=2)

    print("Done! You can now login with these credentials.")
