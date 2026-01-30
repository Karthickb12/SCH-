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

def create_request(token, days, type="Leave", sub_type="Normal"):
    headers = {"Authorization": f"Bearer {token}"}
    data = {
        "request_type": type,
        "leave_sub_type": sub_type,
        "start_date": "2026-02-10",
        "end_date": "2026-02-12",
        "total_days": days,
        "reason": f"Test Request for {days} days"
    }
    try:
        res = requests.post("http://127.0.0.1:8000/api/requests/", headers=headers, json=data)
        if res.status_code == 200:
            return res.json()
        print("Create failed:", res.status_code, res.text)
        return None
    except Exception as e:
        print(f"Create request exception: {e}")
        return None

def approve_request(token, request_id, decision="Approved"):
    headers = {"Authorization": f"Bearer {token}"}
    params = {"decision": decision, "remarks": "Test Remarks from Script"}
    try:
        res = requests.put(f"http://127.0.0.1:8000/api/requests/{request_id}/approve", headers=headers, params=params)
        return res
    except Exception as e:
        print(f"Approve request exception: {e}")
        return None

def run_test():
    print("🎓 Logging in as Student...")
    student_token = get_id_token("student@college.edu", "student123")
    if not student_token: return

    print("👨‍🏫 Logging in as Advisor...")
    advisor_token = get_id_token("advisor@college.edu", "advisor123")
    if not advisor_token: return

    # 1. Create Request (to be Approved)
    print("\n📝 Creating Request 1 (Normal Leave, 3 days)...")
    req1 = create_request(student_token, 3, "Leave", "Normal")
    if not req1: return
    id1 = req1['request_id']
    print(f"✅ Created Request 1: {id1}")

    # 2. Create Request (to be Rejected)
    print("\n📝 Creating Request 2 (OD, 1 day)...")
    req2 = create_request(student_token, 1, "OD", "CollegeEvent")
    if not req2: return
    id2 = req2['request_id']
    print(f"✅ Created Request 2: {id2}")

    # 3. Advisor Approves Request 1
    print(f"\n✅ Advisor Approving Request 1 ({id1})...")
    res1 = approve_request(advisor_token, id1, "Approved")
    if res1:
        print(f"Status: {res1.status_code}")
        if res1.status_code == 200:
            print("Response:", res1.json())
        else:
            print("Error Response:", res1.text)
    else:
        print("Request failed (None response)")

    # 4. Advisor Rejects Request 2
    print(f"\n❌ Advisor Rejecting Request 2 ({id2})...")
    res2 = approve_request(advisor_token, id2, "Rejected")
    if res2:
        print(f"Status: {res2.status_code}")
        if res2.status_code == 200:
            print("Response:", res2.json())
        else:
            print("Error Response:", res2.text)
    else:
        print("Request failed (None response)")

    # 5. Verify Requests
    print("\n🔍 Verifying final status...")
    headers = {"Authorization": f"Bearer {student_token}"}
    try:
        res = requests.get("http://127.0.0.1:8000/api/requests/", headers=headers)
        if res.status_code == 200:
            all_reqs = res.json()
            r1_final = next((r for r in all_reqs if r['request_id'] == id1), None)
            r2_final = next((r for r in all_reqs if r['request_id'] == id2), None)
            
            print("\n--- Request 1 Final Check ---")
            if r1_final:
                print(f"Status: {r1_final['status']}")
                print(f"Current Level: {r1_final['current_level']}")
            
            print("\n--- Request 2 Final Check ---")
            if r2_final:
                print(f"Status: {r2_final['status']}")
                print(f"Current Level: {r2_final['current_level']}")
        else:
            print("Verification failed:", res.status_code, res.text)
    except Exception as e:
        print(f"Verification exception: {e}")

if __name__ == "__main__":
    run_test()
