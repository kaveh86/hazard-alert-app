# Hazard Alert App

A simple mobile app for California that shows hazard alerts (earthquakes, wildfires, floods, storms and tsunamis) in one place, and checks whether a home address is in a danger zone.

## Project structure

- `mobile/` – the phone app (React Native with Expo)
- `backend/` – the API (Python with FastAPI)
- `docs/` – requirements, design and architecture

## How to run

You need Node.js, Python 3.11 or newer, and the Expo Go app on your phone.

### Mobile app

```
cd mobile
npm install
npx expo start
```

Scan the QR code with Expo Go.

### Backend

```
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
fastapi dev app/main.py
```

On macOS or Linux, activate with `source .venv/bin/activate` instead.
Then open http://127.0.0.1:8000/health, which should show `{"status":"ok"}`.