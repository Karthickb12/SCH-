import requests
import time

# Wait for server reload if needed
time.sleep(2)

API_KEY = "AIzaSyDHLECjqttI4K3cVSSNS7y5kHG2_a22Ny8"

def get_id_token(email, password):
    url = f"https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key={API_KEY}"
    payload = {"email": email, "password": password, "returnSecureToken": True}
    try:
        res = requests.post(url, json=payload, timeout=10)
        if res.status_code != 200:
            print("Login failed:", res.text)
            return None
        return res.json()['idToken']
    except Exception as e:
        print(f"Login connection error: {e}")
        return None

def test_endpoint():
    print("🔐 Logging in as Advisor...")
    token = get_id_token("advisor@college.edu", "advisor123")
    if not token: exit(1)
    
    print("✅ Logged in! Fetching pending requests...")
    headers = {"Authorization": f"Bearer {token}"}
    try:
        res = requests.get("http://127.0.0.1:8000/api/requests/pending/advisor", headers=headers, timeout=5)
        
        print(f"Status: {res.status_code}")
        if res.status_code == 200:
            requests_list = res.json()
            print(f"✅ Success! Found {len(requests_list)} pending requests:")
            for r in requests_list:
                print(f"- {r['student_name']} ({r['request_type']}): {r['status']}")
            if len(requests_list) == 0:
                print("(List is empty, which is valid if no pending requests exist)")
        else:
            print("❌ Failed:", res.text)
    except Exception as e:
        print(f"API connection error: {e}")

if __name__ == "__main__":
    test_endpoint()
