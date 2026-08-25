# AgroMart Frontend

Plain HTML/CSS/JavaScript frontend for local development.

## Run

Use a local static server (do not open index.html directly because Firebase ES modules need HTTP).

### Option 1: VS Code Live Server
Open this folder and use Live Server.

### Option 2: Python
```powershell
cd frontend
python -m http.server 5500
```
Then open http://localhost:5500

## Services expected
- user-service: http://localhost:8081
- product-service: http://localhost:8082
- chat-service: http://localhost:8083

## Firebase
The Firebase web configuration is in `config.js`. It contains the project's public web configuration. Do not put Firebase Admin service-account JSON here.

## Current limitation
The existing User Service endpoints exposed in the current backend are authentication endpoints. Profile data is sent through the authentication request. If dedicated profile update/get endpoints are added later, connect them in `app.js`.

The admin page intentionally checks that the returned AgroMart JWT contains `ADMIN`; it does not grant admin access itself.
