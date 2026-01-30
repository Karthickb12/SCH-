# College Event Tracker System

## Setup

### Prerequisites
- Python 3.9+
- Node.js 18+
- Firebase Project with `serviceAccountKey.json`

### Backend
1. Navigate to `backend/`
2. Place `serviceAccountKey.json` in `backend/`
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run server:
   ```bash
   uvicorn main:app --reload
   ```
   Server runs on `http://127.0.0.1:8000`

### Frontend
1. Navigate to `frontend_new/`
2. Install dependencies (if not done):
   ```bash
   npm install
   ```
3. Run dev server:
   ```bash
   npm run dev
   ```
   App runs on `http://localhost:5173`

## Usage
1. **Login**: Use Firebase Email/Password.
2. **Dashboard**: automatically loads based on your role defined in Firestore `users/uid` document.
3. **Roles**:
   - `student`: Create requests, view status.
   - `advisor`: Approve ≤ 2 days, pass others.
   - `hod`: Approve ≤ 5 days or HOD level requests.
   - `principal`: Final approval.
