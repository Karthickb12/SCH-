import requests
import json
import time

API_KEY = "AIzaSyDHLECjqttI4K3cVSSNS7y5kHG2_a22Ny8"

def get_id_token(email, password):
    url = f"https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key={API_KEY}"
    payload = {"email": email, "password": password, "returnSecureToken": True}
    try:
        res = requests.post(url, json=payload, timeout=10)
        if res.status_code != 200:
            print(f"Login failed for {email}:", res.text)
            return None
        return res.json()['idToken']
    except Exception as e:
        print(f"Login error: {e}")
        return None

def main():
    print("👨‍🏫 Logging in as Advisor...")
    token = get_id_token("advisor@college.edu", "advisor123")
    if not token: return

    # Fetch a pending request first (we need ID of a real pending request)
    # Since previous requests failed/succeeded, try to fetch one.
    headers = {"Authorization": f"Bearer {token}"}
    
    # We'll create a new request as student first to guarantee a pending one
    print("🎓 Logging in as Student...")
    st_token = get_id_token("student@college.edu", "student123")
    
    print("Creating new request...")
    st_headers = {"Authorization": f"Bearer {st_token}"}
    req_data = {
        "request_type": "Leave",
        "leave_sub_type": "Normal",
        "start_date": "2026-03-01",
        "end_date": "2026-03-03",
        "total_days": 3,
        "reason": "Debug Request"
    }
    res = requests.post("http://127.0.0.1:8000/api/requests/", headers=st_headers, json=req_data)
    if res.status_code != 200:
        print("Create failed:", res.text)
        return
    req_id = res.json()['request_id']
    print(f"Created Request: {req_id}")

    print(f"Approving Request {req_id}...")
    params = {"decision": "Approved", "remarks": "Debug Approve"}
    res = requests.put(f"http://127.0.0.1:8000/api/requests/{req_id}/approve", headers=headers, params=params)
    
    print(f"Status: {res.status_code}")
    print("Response Text:", res.text[:2000]) # Print first 2000 chars

if __name__ == "__main__":
    main()
